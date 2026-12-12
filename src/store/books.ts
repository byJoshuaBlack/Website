import type { BasePayload } from "payload";
import type { Book, BookOrder } from "@/payload-types";
import { checkPayment, CheckoutError, clean, d1, newReference } from "./checkout";
import { sendBookEmails } from "./email";
import { initializePayment } from "./paystack";
import { isValidEmail } from "./phone";

export const BOOK_PREFIX = "JB-BK";
export const isBookReference = (reference: string) => reference.startsWith(`${BOOK_PREFIX}-`);

export type BookInput = { book: string; firstName: string; lastName: string; email: string; agree: boolean };

export function validateBook(raw: Record<string, unknown>): BookInput {
  const input: BookInput = {
    book: clean(raw.book, 80),
    firstName: clean(raw.firstName, 60),
    lastName: clean(raw.lastName, 60),
    email: clean(raw.email, 200).toLowerCase(),
    agree: raw.agree === true,
  };
  if (!input.firstName) throw new CheckoutError("invalid", "Enter your first name.", "firstName");
  if (!input.lastName) throw new CheckoutError("invalid", "Enter your last name.", "lastName");
  if (!isValidEmail(input.email)) throw new CheckoutError("invalid", "This email doesn't look right. Please check it.", "email");
  if (!input.agree) throw new CheckoutError("invalid", "Please agree to the policies.", "agree");
  return input;
}

export function newDownloadToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function findBook(payload: BasePayload, slug: string): Promise<Book | undefined> {
  const { docs } = await payload.find({
    collection: "books",
    where: { slug: { equals: slug }, _status: { equals: "published" } },
    limit: 1,
    depth: 0,
  });
  return docs[0];
}

/** Records an ebook order awaiting payment and returns Paystack's payment page for it. */
export async function startBookCheckout(payload: BasePayload, input: BookInput, origin: string, admin: boolean) {
  const book = await findBook(payload, input.book);
  const price = book?.price;
  if (!book || !book.file || typeof price !== "number" || price <= 0 || (!book.onSale && !admin)) {
    throw new CheckoutError("unavailable", `${book?.title ?? "This book"} cannot be bought right now.`);
  }
  const reference = newReference(BOOK_PREFIX);
  const order = await payload.create({
    collection: "bookOrders",
    overrideAccess: true,
    data: {
      reference,
      status: "awaiting",
      book: book.id,
      title: book.title,
      price,
      firstName: input.firstName,
      lastName: input.lastName,
      customerName: `${input.firstName} ${input.lastName}`,
      email: input.email,
      downloads: 0,
    },
  });
  const { authorizationUrl } = await initializePayment({
    email: input.email,
    amount: price * 100,
    reference,
    callbackUrl: `${origin}/bookstore/complete`,
    metadata: { bookOrderId: order.id, book: book.slug },
  });
  return { reference, authorizationUrl };
}

export type BookOutcome = { status: "paid" | "pending" | "failed" | "missing"; order?: BookOrder };

/**
 * Confirms an ebook payment and, the first time only, marks the order paid, gives it a download
 * token and sends the emails. The return page and the webhook both call it.
 */
export async function finalizeBookOrder(payload: BasePayload, reference: string): Promise<BookOutcome> {
  const { docs } = await payload.find({
    collection: "bookOrders",
    where: { reference: { equals: reference } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const order = docs[0];
  if (!order) return { status: "missing" };
  if (order.status === "paid") return { status: "paid", order };

  const db = d1(payload);
  const now = new Date().toISOString();
  const check = await checkPayment(payload, reference, order.price);
  if (check.status === "failed") {
    await db
      .prepare("UPDATE book_orders SET status = 'failed', updated_at = ? WHERE reference = ? AND status = 'awaiting'")
      .bind(now, reference)
      .run();
    return { status: "failed", order: { ...order, status: "failed" } };
  }
  if (check.status === "pending") return { status: "pending", order };
  const { payment } = check;

  const token = newDownloadToken();
  const claim = await db
    .prepare(
      "UPDATE book_orders SET status = 'paid', download_token = ?, payment_channel = ?, payment_paid_at = ?, payment_amount = ?, updated_at = ? " +
        "WHERE reference = ? AND status IN ('awaiting', 'failed')",
    )
    .bind(token, payment.channel ?? null, payment.paidAt ?? now, payment.amount / 100, now, reference)
    .run();
  if (claim.meta.changes !== 1) {
    // Another caller won the claim; read the order back for its token.
    const again = await payload.findByID({ collection: "bookOrders", id: order.id, depth: 0, overrideAccess: true });
    return { status: "paid", order: again };
  }
  const paid: BookOrder = {
    ...order,
    status: "paid",
    downloadToken: token,
    payment: { channel: payment.channel, paidAt: payment.paidAt ?? now, amount: payment.amount / 100 },
  };

  try {
    await sendBookEmails(payload, paid);
    await db.prepare("UPDATE book_orders SET emails_sent = 1 WHERE reference = ?").bind(reference).run();
  } catch (error) {
    payload.logger.error({ msg: `Ebook order ${reference}: emails failed`, err: error });
  }
  return { status: "paid", order: paid };
}

const fileName = (title: string) => `${title.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "")}.pdf`;

const HOUR = 3_600_000;

export type LinkState = { status: "valid"; order: BookOrder; hours: number } | { status: "expired" };

/** Whether a download link still works, without starting its clock. */
export async function findLink(payload: BasePayload, token: string, now = new Date()): Promise<LinkState> {
  if (!/^[A-Za-z0-9_-]{40,}$/.test(token)) return { status: "expired" };
  const { docs } = await payload.find({
    collection: "bookOrders",
    where: { downloadToken: { equals: token } },
    limit: 1,
    depth: 2,
    overrideAccess: true,
  });
  const order = docs[0];
  if (!order || order.status !== "paid" || order.linkDisabled) return { status: "expired" };
  const store = await payload.findGlobal({ slug: "bookstore", depth: 0 });
  const started = order.firstDownloadAt ? new Date(order.firstDownloadAt).getTime() : now.getTime();
  if (now.getTime() - started > store.link.hours * HOUR) return { status: "expired" };
  return { status: "valid", order, hours: store.link.hours };
}

/**
 * Serves an order's PDF from the private bucket. The link works for a set number of hours after its first
 * download; the first download starts that clock in one conditional UPDATE, so it starts only once.
 */
export async function serveDownload(payload: BasePayload, token: string, origin: string, bucket: R2Bucket | undefined): Promise<Response> {
  const expired = Response.redirect(`${origin}/bookstore/link-expired`, 303);
  const now = new Date();
  const link = await findLink(payload, token, now);
  if (link.status !== "valid") return expired;
  const { order } = link;

  const db = d1(payload);
  await db
    .prepare("UPDATE book_orders SET first_download_at = ? WHERE id = ? AND first_download_at IS NULL")
    .bind(now.toISOString(), order.id)
    .run();
  // Another request may have started the clock first; its time is the one that counts.
  const row = await db.prepare("SELECT first_download_at FROM book_orders WHERE id = ?").bind(order.id).first<{ first_download_at: string }>();
  const started = new Date(row?.first_download_at ?? now.toISOString());
  if (now.getTime() - started.getTime() > link.hours * HOUR) return expired;

  const book = typeof order.book === "object" ? order.book : undefined;
  const file = book && typeof book.file === "object" ? book.file : undefined;
  const object = file?.filename && bucket ? await bucket.get([file._objectKey, file.filename].filter(Boolean).join("/")) : null;
  if (!object) {
    payload.logger.error({ msg: `Ebook order ${order.reference}: no PDF to serve` });
    return new Response("The ebook could not be found. Please email us and we will send it.", { status: 404 });
  }

  await db.prepare("UPDATE book_orders SET downloads = coalesce(downloads, 0) + 1 WHERE id = ?").bind(order.id).run();
  return new Response(object.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(object.size),
      "Content-Disposition": `attachment; filename="${fileName(order.title)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

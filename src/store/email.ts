import type { BasePayload } from "payload";
import type { BookOrder, Order } from "@/payload-types";
import { formatPrice } from "@/lib/format";
import { downloadPagePath, expiryNote } from "@/store/book-link";
import { buildInvoice, invoiceFileName, invoiceForBookOrder, invoiceForOrder, type InvoiceDetails } from "@/store/invoice";

const naira = (amount: number) => formatPrice({ amount, currency: "NGN" });

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

// Sender addresses must be on the domain onboarded in Cloudflare Email Sending, which is the site's.
const DOMAIN = "byjoshuablack.com";
const FROM_ADDRESS = `orders@${DOMAIN}`;

async function emailBinding(): Promise<SendEmail | undefined> {
  if (typeof navigator === "undefined" || navigator.userAgent !== "Cloudflare-Workers") return undefined;
  const { getCloudflareContext } = await import("@opennextjs/cloudflare");
  const { env } = await getCloudflareContext({ async: true });
  return (env as { EMAIL?: SendEmail }).EMAIL;
}

type Row = [label: string, value: string];

function summary(order: Order, included: string): { rows: Row[]; address: string } {
  return {
    rows: [
      ...order.items.map((item): Row => [`${item.quantity} × ${item.name}`, naira(item.unitPrice * item.quantity)]),
      [`Delivery (${order.zone})`, order.deliveryFee === 0 ? included : naira(order.deliveryFee)],
      ["Total", naira(order.total)],
    ],
    address: `${order.customerName}, ${order.address}, ${order.city}, ${order.state}`,
  };
}

const cell = "padding:10px 0;border-bottom:1px solid #d6d3cb;font-size:15px;line-height:1.4";
const small = "margin:0 0 4px;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#5c5b58";

type Download = { label: string; href: string; note: string };

function buyerHtml(parts: {
  intro: string;
  heading: string;
  rows: Row[];
  delivery?: string;
  download?: Download;
  estimate?: Row;
  note?: string;
  closing: string;
}) {
  const rows = parts.rows
    .map(([label, value], index) => {
      const weight = index === parts.rows.length - 1 ? "font-weight:bold;" : "";
      return `<tr><td style="${cell};${weight}">${escape(label)}</td><td align="right" style="${cell};${weight}">${escape(value)}</td></tr>`;
    })
    .join("");
  const block = (label: string, value: string) => `<p style="${small}">${escape(label)}</p><p style="margin:0 0 20px;font-size:15px;line-height:1.4">${escape(value)}</p>`;
  return (
    `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">` +
    `<div style="margin:0;padding:24px 12px;background:#f5f1e8;font-family:Helvetica,Arial,sans-serif;color:#1a1a1a">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;border-top:4px solid #004f49">` +
    `<tr><td style="padding:28px 0 0">` +
    `<p style="margin:0 0 24px;font-size:16px;line-height:1.4">${escape(parts.intro)}</p>` +
    (parts.download
      ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr><td style="border-radius:999px;background:#004f49">` +
        `<a href="${escape(parts.download.href)}" style="display:inline-block;padding:14px 28px;font-size:16px;font-weight:bold;color:#f5f1e8;text-decoration:none;border-radius:999px">${escape(parts.download.label)}</a>` +
        `</td></tr></table>` +
        `<p style="margin:0 0 32px;font-size:13px;line-height:1.4;color:#5c5b58">${escape(parts.download.note)}</p>`
      : "") +
    `<p style="${small}">${escape(parts.heading)}</p>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;border-top:1px solid #1a1a1a">${rows}</table>` +
    (parts.estimate ? block(parts.estimate[0], parts.estimate[1]) : "") +
    (parts.delivery ? block("Delivering to", parts.delivery) : "") +
    (parts.note ? `<p style="margin:0 0 12px;font-size:15px;line-height:1.4">${escape(parts.note)}</p>` : "") +
    `<p style="margin:0;font-size:15px;line-height:1.4">${escape(parts.closing)}</p>` +
    `</td></tr></table></div></body></html>`
  );
}

// The invoice is a courtesy: if it cannot be built, the emails still go.
async function invoiceAttachment(payload: BasePayload, details: InvoiceDetails): Promise<EmailAttachment[] | undefined> {
  try {
    const invoice = await buildInvoice(details);
    return [{ disposition: "attachment", filename: invoiceFileName(details.order), type: "application/pdf", content: invoice }];
  } catch (error) {
    payload.logger.error({ msg: `Order ${details.order.reference}: invoice failed`, err: error });
    return undefined;
  }
}

// One alert for the whole team: the main address, then any others, each listed once.
function teamAddresses(shop: { alertEmail: string; alertEmails?: { email: string }[] | null }): string[] {
  const team = [shop.alertEmail, ...(shop.alertEmails ?? []).map((row) => row.email)];
  return team.filter((address, index) => team.findIndex((other) => other.toLowerCase() === address.toLowerCase()) === index);
}

/** Sends the buyer's confirmation and the brand's order alert, each with the invoice. Throws if the binding is missing. */
export async function sendOrderEmails(payload: BasePayload, order: Order) {
  const email = await emailBinding();
  if (!email) throw new Error("The EMAIL binding is not available.");
  const [checkout, settings, shop] = await Promise.all([
    payload.findGlobal({ slug: "checkout", depth: 0 }),
    payload.findGlobal({ slug: "siteSettings", depth: 0 }),
    payload.findGlobal({ slug: "shopSettings", depth: 0 }),
  ]);
  const from = { email: FROM_ADDRESS, name: settings.name };
  const replyTo = settings.contact?.email ?? undefined;
  const included = checkout.form.deliveryIncluded;
  const { rows, address } = summary(order, included);
  const heading = `Order ${order.reference}`;
  const time = shop.zones?.find((zone) => zone.name === order.zone)?.estimate ?? undefined;
  const estimate: Row | undefined = time ? [checkout.email.estimateLabel || "Estimated delivery", time] : undefined;
  const lines = [...rows.map(([label, value]) => `${label}: ${value}`), ...(estimate ? [`${estimate[0]}: ${estimate[1]}`] : []), "", `Deliver to: ${address}`, `Phone: ${order.phone}`];

  const attachments = await invoiceAttachment(payload, {
    order: invoiceForOrder(order, included),
    business: { name: settings.name, registration: settings.registration, email: replyTo, website: DOMAIN },
    estimate: time,
  });
  const note = attachments ? (checkout.email.invoiceNote ?? undefined) : undefined;

  await email.send({
    from,
    to: order.email,
    replyTo,
    subject: `${checkout.email.subject} (${order.reference})`,
    text: [checkout.email.intro, "", heading, ...lines, "", ...(note ? [note] : []), checkout.email.closing].join("\n"),
    html: buyerHtml({ intro: checkout.email.intro, heading, rows, delivery: `${address} · ${order.phone}`, estimate, note, closing: checkout.email.closing }),
    attachments,
  });

  await email.send({
    from,
    to: teamAddresses(shop),
    replyTo: order.email,
    subject: `New order ${order.reference}: ${naira(order.total)}`,
    text: [heading, ...lines, `Email: ${order.email}`, "", "See it in the admin under Shop → Orders."].join("\n"),
    attachments,
  });
}

/**
 * Sends an ebook buyer their download link and invoice, and the brand its alert. With `newLink`, only
 * the buyer hears, about the fresh link an admin sent. Throws if the binding is missing.
 */
export async function sendBookEmails(payload: BasePayload, order: BookOrder, { newLink = false } = {}) {
  const email = await emailBinding();
  if (!email) throw new Error("The EMAIL binding is not available.");
  if (!order.downloadToken) throw new Error(`Ebook order ${order.reference} has no download link.`);
  const [store, settings, shop] = await Promise.all([
    payload.findGlobal({ slug: "bookstore", depth: 0 }),
    payload.findGlobal({ slug: "siteSettings", depth: 0 }),
    payload.findGlobal({ slug: "shopSettings", depth: 0 }),
  ]);
  const from = { email: FROM_ADDRESS, name: settings.name };
  const replyTo = settings.contact?.email ?? undefined;
  const heading = `Order ${order.reference}`;
  const rows: Row[] = [[`1 × ${order.title}`, naira(order.price)], ["Total", naira(order.price)]];
  const download: Download = {
    label: store.complete.downloadLabel,
    href: `https://${DOMAIN}${downloadPagePath(order.downloadToken)}`,
    note: expiryNote(store),
  };
  const intro = newLink ? store.email.newLinkIntro : store.email.intro;
  const attachments = newLink
    ? undefined
    : await invoiceAttachment(payload, {
        order: invoiceForBookOrder(order, store.page.format),
        business: { name: settings.name, registration: settings.registration, email: replyTo, website: DOMAIN },
      });

  await email.send({
    from,
    to: order.email,
    replyTo,
    subject: `${store.email.subject} (${order.reference})`,
    text: [
      intro,
      "",
      `${download.label}: ${download.href}`,
      download.note,
      "",
      heading,
      ...rows.map(([label, value]) => `${label}: ${value}`),
      "",
      store.email.closing,
    ].join("\n"),
    html: buyerHtml({ intro, heading, rows, download, closing: store.email.closing }),
    attachments,
  });
  if (newLink) return;

  await email.send({
    from,
    to: teamAddresses(shop),
    replyTo: order.email,
    subject: `New ebook order ${order.reference}: ${naira(order.price)}`,
    text: [heading, `1 × ${order.title}: ${naira(order.price)}`, `Buyer: ${order.customerName}`, `Email: ${order.email}`, "", "See it in the admin under Shop → Ebook orders."].join("\n"),
    attachments,
  });
}

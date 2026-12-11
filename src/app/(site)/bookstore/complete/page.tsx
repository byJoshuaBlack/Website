import type { Metadata } from "next";
import config from "@payload-config";
import { getPayload } from "payload";
import { DownloadButton } from "@/components/store/DownloadButton";
import { ThumbsUp } from "@/components/store/ThumbsUp";
import { Button } from "@/components/ui/Button";
import { getContent } from "@/content";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { expiryNote } from "@/store/book-link";
import { finalizeBookOrder, type BookOutcome } from "@/store/books";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function BookCompletePage(props: PageProps<"/bookstore/complete">) {
  // Paystack returns with ?trxref=…&reference=….
  const query = await props.searchParams;
  const reference = [query.reference, query.trxref].flat().find((value) => typeof value === "string" && value);
  const { bookstore, checkout } = await getContent();
  const payload = await getPayload({ config });

  let outcome: BookOutcome = { status: "missing" };
  if (reference) {
    try {
      outcome = await finalizeBookOrder(payload, reference);
    } catch (error) {
      payload.logger.error({ msg: `Could not confirm ebook order ${reference}`, err: error });
      outcome = { status: "pending" };
    }
  }
  const { order } = outcome;
  const paid = outcome.status === "paid" && order;
  const pending = outcome.status === "pending";
  const title = paid ? checkout.complete.paidTitle : pending ? checkout.complete.pendingTitle : checkout.complete.failedTitle;
  const text = paid
    ? bookstore.complete.paidText.replaceAll("{email}", order.email)
    : pending
      ? checkout.complete.pendingText
      : checkout.complete.failedText;

  return (
    <section className="gutter mx-auto max-w-2xl py-16 text-center lg:py-28">
      {paid && <ThumbsUp />}
      <h1 className={cn("heading-lg", paid && "mt-8")}>{title}</h1>
      <p className="copy-lg mt-5">{text}</p>
      {paid && order.downloadToken && !order.linkDisabled && (
        <div className="mx-auto mt-8 max-w-sm">
          <DownloadButton token={order.downloadToken} label={bookstore.complete.downloadLabel} note={expiryNote(bookstore)} />
        </div>
      )}
      {paid && (
        <dl className="mx-auto mt-10 max-w-sm border-y border-rule py-5 text-left text-body">
          <div className="flex justify-between py-1">
            <dt className="text-mute">Order</dt>
            <dd>{order.reference}</dd>
          </div>
          <div className="flex justify-between gap-6 py-1">
            <dt className="text-mute">1 × {order.title}</dt>
            <dd className="shrink-0">{formatPrice({ amount: order.price, currency: "NGN" })}</dd>
          </div>
          <div className="mt-2 flex justify-between border-t border-rule pt-3 font-bold">
            <dt>Total</dt>
            <dd>{formatPrice({ amount: order.price, currency: "NGN" })}</dd>
          </div>
        </dl>
      )}
      {paid && checkout.complete.homeLabel && (
        <div className="mx-auto mt-8 max-w-sm">
          <Button href="/" variant="outline" replace>
            {checkout.complete.homeLabel}
          </Button>
        </div>
      )}
      {!paid && !pending && (
        <div className="mx-auto mt-10 max-w-sm">
          <Button href="/bookstore" variant="pine">
            {checkout.complete.retryLabel}
          </Button>
        </div>
      )}
    </section>
  );
}

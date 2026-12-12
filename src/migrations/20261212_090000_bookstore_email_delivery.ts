import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

// Delivery is by email only: the download link arrives as soon as the buyer pays, and the paid page
// points there instead of offering its own download.
const SLUG = "dress-classy-without-guessing";
const DETAIL = ["Download it as soon as you have paid; the link also comes by email", "The download link comes by email as soon as you pay"];
const ORDERING = [
  "Pay securely with Paystack. As soon as your payment goes through, you can download the ebook on the next page, and we email you the download link and your invoice.",
  "Pay securely with Paystack. As soon as your payment goes through, we email you the download link and your invoice, and you can download the ebook from that email.",
];
const PAID = [
  "Your ebook is ready. We've also emailed the download link and your invoice to {email}.",
  "We've emailed the download link and your invoice to {email}. Open that email to download your ebook.",
];

// Each text changes only where it still reads as before, so the brand's own edits stay.
async function swap({ payload, req }: MigrateUpArgs, from: 0 | 1, to: 0 | 1) {
  const { docs } = await payload.find({ collection: "books", where: { slug: { equals: SLUG } }, limit: 1, depth: 0, req });
  const book = docs[0];
  if (book?.details?.some((row) => row.line === DETAIL[from])) {
    await payload.update({
      collection: "books",
      id: book.id,
      data: { _status: "published", details: book.details.map(({ line }) => ({ line: line === DETAIL[from] ? DETAIL[to] : line })) },
      context: { skipRevalidate: true },
      req,
    });
  }
  const store = await payload.findGlobal({ slug: "bookstore", depth: 0, req });
  const page = store.page.ordering === ORDERING[from] ? { ...store.page, ordering: ORDERING[to] } : store.page;
  const complete = store.complete.paidText === PAID[from] ? { ...store.complete, paidText: PAID[to] } : store.complete;
  if (page !== store.page || complete !== store.complete) {
    await payload.updateGlobal({
      slug: "bookstore",
      data: { _status: "published", page, complete },
      context: { skipRevalidate: true },
      req,
    });
  }
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await swap(args, 0, 1);
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await swap(args, 1, 0);
}

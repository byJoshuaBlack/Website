import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

// The fila page is gone, so search and the ordering steps stop naming it; the ebook's page count and
// its cards' link are corrected.
const BOOK = "dress-classy-without-guessing";
const PAGES = ["Ebook in PDF, 76 pages", "Ebook in PDF, 91 pages"];
const CARD_LINK = ["Get the ebook", "Get Ebook"];
const BROWSE = ["Browse Pocket Power and the fila and pick the pieces you want.", "Browse Pocket Power and pick the pieces you want."];
const FILA = {
  title: "Traditional: the Fila",
  href: "/traditional",
  text: "fila cap Yoruba traditional agbada kaftan monogram green rose red navy tan",
};

// Each text changes only where it still reads as before, so the brand's own edits stay.
async function swap({ payload, req }: MigrateUpArgs, from: 0 | 1, to: 0 | 1) {
  const context = { skipRevalidate: true };

  const { docs } = await payload.find({ collection: "books", where: { slug: { equals: BOOK } }, limit: 1, depth: 0, req });
  const book = docs[0];
  if (book?.details?.some((row) => row.line === PAGES[from])) {
    const details = book.details.map(({ line }) => ({ line: line === PAGES[from] ? PAGES[to] : line }));
    await payload.update({ collection: "books", id: book.id, data: { _status: "published", details }, context, req });
  }

  const { page } = await payload.findGlobal({ slug: "bookstore", depth: 0, req });
  if (page.cardLink === CARD_LINK[from]) {
    await payload.updateGlobal({ slug: "bookstore", data: { _status: "published", page: { ...page, cardLink: CARD_LINK[to] } }, context, req });
  }

  const { steps } = await payload.findGlobal({ slug: "ordering", depth: 0, req });
  if (steps?.some((step) => step.text === BROWSE[from])) {
    const next = steps.map(({ title, text }) => ({ title, text: text === BROWSE[from] ? BROWSE[to] : text }));
    await payload.updateGlobal({ slug: "ordering", data: { _status: "published", steps: next }, context, req });
  }

  const settings = await payload.findGlobal({ slug: "siteSettings", depth: 0, req });
  const pages = (settings.searchPages ?? []).map(({ title, href, text }) => ({ title, href, text }));
  const others = pages.filter((entry) => entry.href !== FILA.href);
  const searchPages = to === 1 ? others : [FILA, ...others];
  if (searchPages.length !== pages.length) {
    await payload.updateGlobal({ slug: "siteSettings", data: { _status: "published", searchPages }, context, req });
  }
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await swap(args, 0, 1);
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await swap(args, 1, 0);
}

import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const BOOK = "dress-classy-without-guessing";
const WAS_PRICE = 15000;
const RISE = { label: "Learn RISE", href: "/style-guide/the-rise-framework" };

// The eBook shows ₦15,000 struck through before its price, and Learn RISE leaves the menu; edits stay.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const context = { skipRevalidate: true };
  const { docs } = await payload.find({ collection: "books", where: { slug: { equals: BOOK } }, limit: 1, depth: 0, req });
  const book = docs[0];
  if (book && book.wasPrice == null && book.price === 10000) {
    await payload.update({ collection: "books", id: book.id, data: { _status: "published", wasPrice: WAS_PRICE }, context, req });
  }
  const navigation = await payload.findGlobal({ slug: "navigation", depth: 0, req });
  const menu = (navigation.menuLinks ?? []).map(({ label, href }) => ({ label, href }));
  const kept = menu.filter((link) => !(link.label === RISE.label && link.href === RISE.href));
  if (kept.length !== menu.length) {
    await payload.updateGlobal({ slug: "navigation", data: { _status: "published", menuLinks: kept }, context, req });
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  const context = { skipRevalidate: true };
  const { docs } = await payload.find({ collection: "books", where: { slug: { equals: BOOK } }, limit: 1, depth: 0, req });
  const book = docs[0];
  if (book && book.wasPrice === WAS_PRICE) {
    await payload.update({ collection: "books", id: book.id, data: { _status: "published", wasPrice: null }, context, req });
  }
  const navigation = await payload.findGlobal({ slug: "navigation", depth: 0, req });
  const menu = (navigation.menuLinks ?? []).map(({ label, href }) => ({ label, href }));
  if (!menu.some((link) => link.href === RISE.href)) {
    const after = menu.findIndex((link) => link.href === "/world");
    menu.splice(after + 1, 0, RISE);
    await payload.updateGlobal({ slug: "navigation", data: { _status: "published", menuLinks: menu }, context, req });
  }
}

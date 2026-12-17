import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const HERO_LABEL = ["Get Ebook", "Get eBook"];
const BOOKSTORE = { label: "Bookstore", href: "/bookstore" };

// The home hero's button reads Get eBook, and Bookstore leaves the menu; the brand's own edits stay.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const context = { skipRevalidate: true };
  const { intro } = await payload.findGlobal({ slug: "home", depth: 0, req });
  if (intro.link.label === HERO_LABEL[0] && intro.link.href === BOOKSTORE.href) {
    const link = { ...intro.link, label: HERO_LABEL[1] };
    await payload.updateGlobal({ slug: "home", data: { _status: "published", intro: { ...intro, link } }, context, req });
  }
  const navigation = await payload.findGlobal({ slug: "navigation", depth: 0, req });
  const menu = (navigation.menuLinks ?? []).map(({ label, href }) => ({ label, href }));
  const kept = menu.filter((link) => !(link.label === BOOKSTORE.label && link.href === BOOKSTORE.href));
  if (kept.length !== menu.length) {
    await payload.updateGlobal({ slug: "navigation", data: { _status: "published", menuLinks: kept }, context, req });
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  const context = { skipRevalidate: true };
  const { intro } = await payload.findGlobal({ slug: "home", depth: 0, req });
  if (intro.link.label === HERO_LABEL[1]) {
    const link = { ...intro.link, label: HERO_LABEL[0] };
    await payload.updateGlobal({ slug: "home", data: { _status: "published", intro: { ...intro, link } }, context, req });
  }
  const navigation = await payload.findGlobal({ slug: "navigation", depth: 0, req });
  const menu = (navigation.menuLinks ?? []).map(({ label, href }) => ({ label, href }));
  if (!menu.some((link) => link.href === BOOKSTORE.href)) {
    const after = menu.findIndex((link) => link.href === "/style-guide");
    menu.splice(after === -1 ? menu.length : after + 1, 0, BOOKSTORE);
    await payload.updateGlobal({ slug: "navigation", data: { _status: "published", menuLinks: menu }, context, req });
  }
}

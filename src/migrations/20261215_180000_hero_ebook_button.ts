import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const LINKS = [
  { label: "Get Started", href: "/style-guide/the-rise-framework" },
  { label: "Get Ebook", href: "/bookstore" },
];

// The home hero's button changes only where it still reads as before, so the brand's own edits stay.
async function swap({ payload, req }: MigrateUpArgs, from: 0 | 1, to: 0 | 1) {
  const { intro } = await payload.findGlobal({ slug: "home", depth: 0, req });
  if (intro.link.label !== LINKS[from].label || intro.link.href !== LINKS[from].href) return;
  await payload.updateGlobal({
    slug: "home",
    data: { _status: "published", intro: { ...intro, link: { ...intro.link, ...LINKS[to] } } },
    context: { skipRevalidate: true },
    req,
  });
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await swap(args, 0, 1);
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await swap(args, 1, 0);
}

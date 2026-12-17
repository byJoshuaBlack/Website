import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

type Bookstore = Record<string, Record<string, unknown>>;

// Every "Ebook" or "ebook" the bookstore shows or emails reads "eBook", as the brand asked.
const FIELDS: [group: string, field: string][] = [
  ["page", "cardLink"],
  ["page", "ordering"],
  ["link", "expiryNote"],
  ["complete", "paidText"],
  ["complete", "downloadLabel"],
  ["email", "subject"],
  ["email", "intro"],
  ["email", "newLinkIntro"],
];

async function respell({ payload, req }: MigrateUpArgs | MigrateDownArgs, change: (text: string, field: string) => string) {
  const bookstore = (await payload.findGlobal({ slug: "bookstore", depth: 0, req })) as unknown as Bookstore;
  const data: Bookstore = {};
  for (const [group, field] of FIELDS) {
    const text = bookstore[group]?.[field];
    if (typeof text !== "string" || change(text, field) === text) continue;
    data[group] = { ...bookstore[group], ...data[group], [field]: change(text, field) };
  }
  if (Object.keys(data).length === 0) return;
  await payload.updateGlobal({ slug: "bookstore", data: { _status: "published", ...data }, context: { skipRevalidate: true }, req });
}

export const up = (args: MigrateUpArgs) => respell(args, (text) => text.replace(/\b[Ee]book\b/g, "eBook"));
export const down = (args: MigrateDownArgs) =>
  respell(args, (text, field) => text.replace(/\beBook\b/g, field === "cardLink" ? "Ebook" : "ebook"));

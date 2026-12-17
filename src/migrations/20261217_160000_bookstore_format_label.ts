import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const FORMAT = ["Ebook (PDF)", "eBook (PDF)"];

// The book's format reads eBook (PDF); a label the brand changed is left alone.
async function swap({ payload, req }: MigrateUpArgs | MigrateDownArgs, from: string, to: string) {
  const { page } = await payload.findGlobal({ slug: "bookstore", depth: 0, req });
  if (page.format !== from) return;
  const data = { _status: "published" as const, page: { ...page, format: to } };
  await payload.updateGlobal({ slug: "bookstore", data, context: { skipRevalidate: true }, req });
}

export const up = (args: MigrateUpArgs) => swap(args, FORMAT[0], FORMAT[1]);
export const down = (args: MigrateDownArgs) => swap(args, FORMAT[1], FORMAT[0]);

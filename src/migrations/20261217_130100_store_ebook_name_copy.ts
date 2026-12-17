import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const STORE_NAME = "eBook: Dress Classy Without Guessing";

// The store's ebook card gets its own name; an existing one is left alone.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { page } = await payload.findGlobal({ slug: "bookstore", depth: 0, req });
  if (page.storeName) return;
  const data = { _status: "published" as const, page: { ...page, storeName: STORE_NAME } };
  await payload.updateGlobal({ slug: "bookstore", data, context: { skipRevalidate: true }, req });
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  const { page } = await payload.findGlobal({ slug: "bookstore", depth: 0, req });
  if (page.storeName !== STORE_NAME) return;
  const data = { _status: "published" as const, page: { ...page, storeName: null } };
  await payload.updateGlobal({ slug: "bookstore", data, context: { skipRevalidate: true }, req });
}

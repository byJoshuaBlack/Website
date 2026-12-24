import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const BOOK = "dress-classy-without-guessing";
const WAS_PRICE = 15000;

type Args = Pick<MigrateUpArgs, "payload" | "req">;

async function swap({ payload, req }: Args, from: number | null, to: number | null) {
  const { docs } = await payload.find({ collection: "books", where: { slug: { equals: BOOK } }, limit: 1, depth: 0, req });
  const book = docs[0];
  if (!book || (book.wasPrice ?? null) !== from) return;
  await payload.update({
    collection: "books",
    id: book.id,
    data: { _status: "published", wasPrice: to },
    context: { skipRevalidate: true },
    req,
  });
}

// The eBook shows its price alone, without the ₦15,000 struck through before it; edits stay.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await swap({ payload, req }, WAS_PRICE, null);
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await swap({ payload, req }, null, WAS_PRICE);
}

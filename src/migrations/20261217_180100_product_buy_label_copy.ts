import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const BUY_LABEL = "Buy Now";

// Product pages' buy button reads Buy Now; a label the brand already set stays.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const { cart } = await payload.findGlobal({ slug: "checkout", depth: 0, req });
  if (cart.buyLabel) return;
  const data = { _status: "published" as const, cart: { ...cart, buyLabel: BUY_LABEL } };
  await payload.updateGlobal({ slug: "checkout", data, context: { skipRevalidate: true }, req });
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  const { cart } = await payload.findGlobal({ slug: "checkout", depth: 0, req });
  if (cart.buyLabel !== BUY_LABEL) return;
  const data = { _status: "published" as const, cart: { ...cart, buyLabel: null } };
  await payload.updateGlobal({ slug: "checkout", data, context: { skipRevalidate: true }, req });
}

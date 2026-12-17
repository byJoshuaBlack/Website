import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const PAY_LABEL = ["Pay Now", "Get Your eBook"];

// The bookstore's pay buttons read Get Your eBook; a label the brand changed is left alone.
async function swap({ payload, req }: MigrateUpArgs | MigrateDownArgs, from: string, to: string) {
  const { page } = await payload.findGlobal({ slug: "bookstore", depth: 0, req });
  if (page.payLabel !== from) return;
  const data = { _status: "published" as const, page: { ...page, payLabel: to } };
  await payload.updateGlobal({ slug: "bookstore", data, context: { skipRevalidate: true }, req });
}

export const up = (args: MigrateUpArgs) => swap(args, PAY_LABEL[0], PAY_LABEL[1]);
export const down = (args: MigrateDownArgs) => swap(args, PAY_LABEL[1], PAY_LABEL[0]);

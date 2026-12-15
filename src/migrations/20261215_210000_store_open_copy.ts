import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

// The store is open, so product pages and the ordering page stop saying it opens soon.
const DETAILS = [
  "Our online store opens soon. You will be able to order and pay for every piece right here on our website.",
  "Order and pay for your Pocket Power box right here on our website. We deliver across Nigeria and email your order details as soon as you pay.",
];
const INTRO = [
  "Our online store opens soon. When it does, you will choose, order and pay for every piece right here on our website.",
  "Choose, order and pay for Pocket Power right here on our website.",
];
const STEPS_TITLE = ["How ordering will work", "How ordering works"];

// Each text changes only where it still reads as before, so the brand's own edits stay.
async function swap({ payload, req }: MigrateUpArgs, from: 0 | 1, to: 0 | 1) {
  const context = { skipRevalidate: true };
  const store = await payload.findGlobal({ slug: "storeNotice", depth: 0, req });
  if (store.details === DETAILS[from]) {
    await payload.updateGlobal({ slug: "storeNotice", data: { _status: "published", details: DETAILS[to] }, context, req });
  }
  const ordering = await payload.findGlobal({ slug: "ordering", depth: 0, req });
  const intro = ordering.intro === INTRO[from] ? INTRO[to] : ordering.intro;
  const stepsTitle = ordering.stepsTitle === STEPS_TITLE[from] ? STEPS_TITLE[to] : ordering.stepsTitle;
  if (intro !== ordering.intro || stepsTitle !== ordering.stepsTitle) {
    await payload.updateGlobal({ slug: "ordering", data: { _status: "published", intro, stepsTitle }, context, req });
  }
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await swap(args, 0, 1);
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await swap(args, 1, 0);
}

import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const SLUG = "pocket-power";
const INTRO = [
  "Pocket Power features ten pocket squares in a silk-wool blend. Soft to the touch, and it sits well in your pocket so that you look as sharp at 6pm as you did at 8am.",
  "Every edge is hand-rolled and neatly finished, and every square folds seven ways so you get a different look for every occasion.",
  "Pocket Power arrives in a wooden box with an engraved lid and a paper belly band, the perfect gift for yourself or your loved one.",
];
const DETAILS = [
  "Ten pocket squares, ten designs",
  "35% silk, 65% wool",
  "Rolled edges",
  "Each square signed with the JB monogram",
  "Engraved wooden box with a metal clasp",
  "Each square folds up to seven ways",
];

type Rows = { line: string }[] | null | undefined;
const same = (rows: Rows, list: string[]) => JSON.stringify((rows ?? []).map(({ line }) => line)) === JSON.stringify(list);
const rows = (list: string[]) => list.map((line) => ({ line }));

// The box's page opens with the brand's introduction and drops Info & details; edited lists stay.
async function swap({ payload, req }: MigrateUpArgs | MigrateDownArgs, up: boolean) {
  const { docs } = await payload.find({ collection: "products", where: { slug: { equals: SLUG } }, limit: 1, depth: 0, req });
  const box = docs[0];
  if (!box) return;
  const intro = up ? (same(box.intro, []) ? rows(INTRO) : undefined) : same(box.intro, INTRO) ? [] : undefined;
  const details = up ? (same(box.details, DETAILS) ? [] : undefined) : same(box.details, []) ? rows(DETAILS) : undefined;
  if (!intro && !details) return;
  const data = { _status: "published" as const, ...(intro ? { intro } : {}), ...(details ? { details } : {}) };
  await payload.update({ collection: "products", id: box.id, data, context: { skipRevalidate: true }, req });
}

export const up = (args: MigrateUpArgs) => swap(args, true);
export const down = (args: MigrateDownArgs) => swap(args, false);

import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const SLUG = "pocket-power";
const DESCRIPTION = [
  "Pocket Power is the first collection from Joshua Black: ten pocket squares, each a different design, kept together in an engraved wooden box.",
  "The cloth is a silk-wool blend. It is soft, yet structured enough to hold its fold in your pocket.",
  "Every square can be folded up to seven ways, so the same ten pieces look different from one occasion to the next.",
];

type Rows = { line: string }[] | null | undefined;
const same = (rows: Rows, list: string[]) => JSON.stringify((rows ?? []).map(({ line }) => line)) === JSON.stringify(list);

// The box's page drops its older paragraphs, which the introduction replaced; edited ones stay.
async function swap({ payload, req }: MigrateUpArgs | MigrateDownArgs, from: string[], to: string[]) {
  const { docs } = await payload.find({ collection: "products", where: { slug: { equals: SLUG } }, limit: 1, depth: 0, req });
  const box = docs[0];
  if (!box || !same(box.description, from)) return;
  const data = { _status: "published" as const, description: to.map((line) => ({ line })) };
  await payload.update({ collection: "products", id: box.id, data, context: { skipRevalidate: true }, req });
}

export const up = (args: MigrateUpArgs) => swap(args, DESCRIPTION, []);
export const down = (args: MigrateDownArgs) => swap(args, [], DESCRIPTION);

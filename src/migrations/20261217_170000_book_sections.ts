import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const SLUG = "dress-classy-without-guessing";
const CONTENTS = [
  [
    "Introduction: why dressing well can be so confusing",
    "Rhythm: pieces that pair",
    "Interest: one clear hero",
    "Structure: every piece knows its place",
    "Entirety: the final edit",
    "aRISE!: putting it to work",
  ],
  [
    "Bring every element of your outfit together for a polished appearance.",
    "Add personality and character to your outfits.",
    "Make smarter wardrobe choices and get more out of the clothes you already own.",
  ],
];
const DETAILS = [
  [
    "Ebook in PDF, 91 pages",
    "Read it on your phone, tablet or computer",
    "The download link comes by email as soon as you pay",
    "For your personal use only",
  ],
  [
    "eBook in PDF, 91 pages",
    "Read on all your devices",
    "The download link is sent to your email, immediately after payment.",
  ],
];

type Rows = { line: string }[] | null | undefined;
const same = (rows: Rows, list: string[]) => JSON.stringify((rows ?? []).map(({ line }) => line)) === JSON.stringify(list);

// The book's What's inside and Format & delivery lists, as the brand wrote them; edited lists stay.
async function swap({ payload, req }: MigrateUpArgs | MigrateDownArgs, from: 0 | 1, to: 0 | 1) {
  const { docs } = await payload.find({ collection: "books", where: { slug: { equals: SLUG } }, limit: 1, depth: 0, req });
  const book = docs[0];
  if (!book) return;
  const data = {
    _status: "published" as const,
    ...(same(book.contents, CONTENTS[from]) ? { contents: CONTENTS[to].map((line) => ({ line })) } : {}),
    ...(same(book.details, DETAILS[from]) ? { details: DETAILS[to].map((line) => ({ line })) } : {}),
  };
  if (!data.contents && !data.details) return;
  await payload.update({ collection: "books", id: book.id, data, context: { skipRevalidate: true }, req });
}

export const up = (args: MigrateUpArgs) => swap(args, 0, 1);
export const down = (args: MigrateDownArgs) => swap(args, 1, 0);

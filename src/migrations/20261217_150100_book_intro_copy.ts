import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

const SLUG = "dress-classy-without-guessing";
const INTRO = [
  "Dress Classy Without Guessing is a practical guide that teaches you how to dress well with clarity and confidence. Instead of relying on guesswork or copying outfits you see online, you’ll learn the principles behind what makes an outfit work.",
  "At the heart of the book is the RISE Framework: Rhythm, Interest, Structure and Entirety — a simple but powerful approach to understanding how individual clothing pieces come together to create a well-dressed man.",
  "With this book, you won’t simply be learning what to wear. You’ll be learning how to think about what you wear, because dressing well shouldn’t be a guessing game.",
];

async function setIntro({ payload, req }: MigrateUpArgs | MigrateDownArgs, from: string[], to: string[]) {
  const { docs } = await payload.find({ collection: "books", where: { slug: { equals: SLUG } }, limit: 1, depth: 0, req });
  const book = docs[0];
  if (!book || JSON.stringify((book.intro ?? []).map(({ line }) => line)) !== JSON.stringify(from)) return;
  const data = { _status: "published" as const, intro: to.map((line) => ({ line })) };
  await payload.update({ collection: "books", id: book.id, data, context: { skipRevalidate: true }, req });
}

// The bookstore opens with the brand's three-paragraph introduction; one the brand already wrote stays.
export const up = (args: MigrateUpArgs) => setIntro(args, [], INTRO);
export const down = (args: MigrateDownArgs) => setIntro(args, INTRO, []);

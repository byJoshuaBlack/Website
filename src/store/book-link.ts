import type { Bookstore } from "@/payload-types";

// Emails link to the page, which only shows a button: mail scanners that open links never start the
// link's clock. The button posts to the endpoint, which serves the PDF (src/store/books.ts).
export const downloadPagePath = (token: string) => `/bookstore/download/${token}`;
export const downloadApiPath = (token: string) => `/api/bookstore/download/${token}`;

const hours = (n: number) => `${n} ${n === 1 ? "hour" : "hours"}`;

/** Fills in the link's lifetime, such as "24 hours", wherever the copy says {hours}. */
export const withHours = (text: string, store: { link: Pick<Bookstore["link"], "hours"> }) => text.replaceAll("{hours}", hours(store.link.hours));

/** The notice under every download button. */
export const expiryNote = (store: { link: Pick<Bookstore["link"], "hours" | "expiryNote"> }) => withHours(store.link.expiryNote, store);

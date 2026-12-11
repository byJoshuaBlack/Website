import type { Bookstore } from "@/payload-types";

// Emails link to the page, which only shows a button: mail scanners that open links never start the
// link's clock. The button posts to the endpoint, which serves the PDF (src/store/books.ts).
export const downloadPagePath = (token: string) => `/bookstore/download/${token}`;
export const downloadApiPath = (token: string) => `/api/bookstore/download/${token}`;

/** The notice under every download button, with the link's lifetime filled in. */
export const expiryNote = (store: Pick<Bookstore, "link">) => store.link.expiryNote.replaceAll("{minutes}", String(store.link.minutes));

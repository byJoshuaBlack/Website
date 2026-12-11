import type { CollectionConfig } from "payload";
import { isAdmin, signedIn } from "@/payload/access";

// Paid PDFs, kept in a private bucket (BOOKS). Buyers reach them only through their order's link.
export const BookFiles: CollectionConfig = {
  slug: "bookFiles",
  labels: { singular: "Book file", plural: "Book files" },
  admin: {
    group: "Shop",
    useAsTitle: "filename",
    defaultColumns: ["filename", "filesize", "updatedAt"],
    description: "The ebooks' PDFs. Private: only signed-in admins and buyers' download links reach them.",
  },
  access: { read: signedIn, create: signedIn, update: signedIn, delete: isAdmin },
  fields: [],
  upload: { mimeTypes: ["application/pdf"] },
};

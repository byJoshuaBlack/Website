import type { CollectionConfig } from "payload";
import { publishedOrSignedIn, signedIn } from "@/payload/access";
import { image, lines } from "@/payload/fields";
import { revalidateOnDelete, revalidateOnPublish } from "@/payload/revalidate";

export const Books: CollectionConfig = {
  slug: "books",
  admin: {
    group: "Shop",
    useAsTitle: "title",
    defaultColumns: ["title", "price", "onSale", "_status"],
    description: "eBooks sold at /bookstore. The PDF itself lives under Book files, which visitors never see.",
  },
  orderable: true,
  versions: { drafts: true },
  access: { read: publishedOrSignedIn, create: signedIn, update: signedIn, delete: signedIn },
  fields: [
    {
      type: "row",
      fields: [
        { name: "title", type: "text", required: true, maxLength: 80 },
        {
          name: "slug",
          type: "text",
          required: true,
          unique: true,
          index: true,
          validate: (value: string | null | undefined) =>
            !value || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) ? true : "Use lowercase letters, numbers and hyphens.",
        },
      ],
    },
    { name: "subtitle", type: "text", maxLength: 120 },
    {
      name: "summary",
      type: "textarea",
      required: true,
      maxLength: 240,
      admin: { description: "For search engines and link previews; shown on the page only when there is no introduction." },
    },
    lines("intro", {
      long: true,
      label: "Introduction paragraphs",
      description: "Under the price on the bookstore page.",
    }),
    // No longer shown: the brand removed the text under the sections. Kept so the column stays.
    { ...lines("description", { long: true, label: "Description paragraphs" }), admin: { hidden: true } },
    lines("contents", { label: "What's inside", description: "One line per chapter or part." }),
    lines("details", { label: "Format & delivery" }),
    image("cover", { label: "Cover" }),
    {
      type: "row",
      fields: [
        { name: "price", type: "number", min: 0, admin: { description: "In naira, whole numbers." } },
        {
          name: "wasPrice",
          label: "Price before the discount",
          type: "number",
          min: 0,
          admin: { description: "Struck through before the price wherever it shows. Leave empty for no discount." },
        },
        {
          name: "onSale",
          label: "On sale",
          type: "checkbox",
          admin: { description: "Shows the order form. Needs a price and a PDF. Admins can always test it." },
          validate: (value: boolean | null | undefined, { siblingData }: { siblingData: { price?: number | null; file?: unknown } }) => {
            if (!value) return true;
            if (!(typeof siblingData.price === "number" && siblingData.price > 0)) return "Set a price before putting the book on sale.";
            if (!siblingData.file) return "Attach the PDF before putting the book on sale.";
            return true;
          },
        },
      ],
    },
    {
      name: "file",
      label: "PDF",
      type: "upload",
      relationTo: "bookFiles",
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { description: "Upload it under Shop → Book files first. Buyers get a private download link." },
    },
    // Every article now ends with the book's card; kept so the column stays.
    {
      name: "articles",
      label: "Show on articles",
      type: "relationship",
      relationTo: "articles",
      hasMany: true,
      admin: { hidden: true },
    },
  ],
  hooks: {
    afterChange: [revalidateOnPublish],
    afterDelete: [revalidateOnDelete],
  },
};

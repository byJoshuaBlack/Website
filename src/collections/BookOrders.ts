import type { CollectionAfterChangeHook, CollectionConfig, Field, FieldAccess } from "payload";
import type { BookOrder } from "@/payload-types";
import { isAdmin, signedIn } from "@/payload/access";
import { newDownloadToken } from "@/store/books";
import { sendBookEmails } from "@/store/email";

// Everything about an ebook order is fixed once it is paid; only its link is managed by hand.
const fixed: FieldAccess = () => false;

function readOnly(field: Field): Field {
  if (field.type === "row") return { ...field, fields: field.fields.map(readOnly) };
  return { ...field, access: { ...("access" in field ? field.access : {}), update: fixed } } as Field;
}

// Ticking "Send a new download link" replaces the token, so the old link dies, and emails the new one.
const resendLink: CollectionAfterChangeHook<BookOrder> = async ({ doc, req, operation }) => {
  if (operation !== "update" || !doc.resendLink) return doc;
  const db = (req.payload.db as unknown as { client: D1Database }).client;
  const token = newDownloadToken();
  await db
    .prepare("UPDATE book_orders SET download_token = ?, first_download_at = NULL, resend_link = 0, link_disabled = 0 WHERE id = ?")
    .bind(token, doc.id)
    .run();
  const updated: BookOrder = { ...doc, downloadToken: token, firstDownloadAt: null, resendLink: false, linkDisabled: false };
  if (doc.status !== "paid") return updated;
  try {
    await sendBookEmails(req.payload, updated, { newLink: true });
  } catch (error) {
    req.payload.logger.error({ msg: `Ebook order ${doc.reference}: new link email failed`, err: error });
  }
  return updated;
};

export const BookOrders: CollectionConfig = {
  slug: "bookOrders",
  labels: { singular: "eBook order", plural: "eBook orders" },
  admin: {
    group: "Shop",
    useAsTitle: "reference",
    defaultColumns: ["reference", "status", "title", "customerName", "downloads", "createdAt"],
    description: "eBooks bought at /bookstore. Each order has its own download link, which expires soon after its first download.",
  },
  access: {
    read: signedIn,
    // Only the bookstore's checkout creates them, with overrideAccess.
    create: () => false,
    update: signedIn,
    delete: isAdmin,
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "resendLink",
          label: "Send a new download link",
          type: "checkbox",
          admin: { description: "Save to email the buyer a fresh link. Their old link stops working." },
        },
        {
          name: "linkDisabled",
          label: "Turn off the download link",
          type: "checkbox",
          admin: { description: "Stops this order's link from working, such as after a refund." },
        },
      ],
    },
    ...[
      { name: "reference", type: "text", required: true, unique: true, index: true },
      {
        name: "status",
        type: "select",
        required: true,
        defaultValue: "awaiting",
        index: true,
        options: [
          { label: "Awaiting payment", value: "awaiting" },
          { label: "Paid", value: "paid" },
          { label: "Payment failed", value: "failed" },
          { label: "Cancelled", value: "cancelled" },
        ],
      },
      {
        type: "row",
        fields: [
          { name: "book", type: "relationship", relationTo: "books", required: true },
          { name: "title", type: "text", required: true },
          { name: "price", type: "number", required: true, admin: { description: "Naira." } },
        ],
      },
      {
        type: "row",
        fields: [
          { name: "firstName", type: "text", required: true },
          // Buyers may leave it blank; it stays required only so the column keeps its shape.
          { name: "lastName", type: "text", required: true, validate: () => true },
          { name: "customerName", label: "Full name", type: "text", required: true },
        ],
      },
      { name: "email", type: "email", required: true },
      {
        type: "row",
        fields: [
          { name: "downloads", type: "number", defaultValue: 0, admin: { description: "Times the PDF was downloaded." } },
          {
            name: "firstDownloadAt",
            label: "First downloaded",
            type: "date",
            admin: { date: { pickerAppearance: "dayAndTime" }, description: "The link stops working a set time after this (Shop → Bookstore)." },
          },
        ],
      },
      { name: "downloadToken", type: "text", unique: true, index: true, admin: { hidden: true } },
      {
        name: "payment",
        type: "group",
        fields: [
          {
            type: "row",
            fields: [
              { name: "channel", type: "text" },
              { name: "paidAt", type: "date", admin: { date: { pickerAppearance: "dayAndTime" } } },
              { name: "amount", label: "Amount received (naira)", type: "number" },
            ],
          },
        ],
      },
      {
        name: "emailsSent",
        type: "checkbox",
        admin: { position: "sidebar", description: "Whether the confirmation and alert emails went out." },
      },
    ].map((field) => readOnly(field as Field)),
  ],
  hooks: { afterChange: [resendLink] },
};

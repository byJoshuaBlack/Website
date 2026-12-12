import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

// Links now work for a day after the first download, so buyers can fetch the ebook on another device.
const day = {
  hours: 24,
  expiryNote:
    "This link is for you alone. It keeps working for {hours} after your first download, so you can also download the ebook on your other devices before it expires.",
  expiredText:
    "Download links stop working {hours} after the first download, so each copy stays with the person who bought it. Email us your order number and we'll send you a new link.",
};

const before = {
  hours: 24,
  expiryNote:
    "This link is for you alone. It stops working {minutes} minutes after your first download, so save the PDF to your device straight away.",
  expiredText:
    "Download links stop working a few minutes after the first download, so each copy stays with the person who bought it. Email us your order number and we'll send you a new link.",
};

async function setLink({ payload, req }: MigrateUpArgs, link: typeof day) {
  const store = await payload.findGlobal({ slug: "bookstore", depth: 0, req });
  await payload.updateGlobal({
    slug: "bookstore",
    data: { _status: "published", link: { ...store.link, ...link } },
    context: { skipRevalidate: true },
    req,
  });
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await setLink(args, day);
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await setLink(args, before);
}

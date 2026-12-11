import { readFile } from "node:fs/promises";
import path from "node:path";
import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

// The ebook, its page's wording and the way in from the menu and search. The book starts off sale:
// its PDF never enters git, so the brand uploads it under Shop → Book files and then opens the sale.
const COVER_KEY = "book-dress-classy-cover";
const COVER_FILE = "src/assets/images/editorial/book-dress-classy-cover.webp";
const SLUG = "dress-classy-without-guessing";
const RISE_ARTICLE = "the-rise-framework";
const MENU_LINK = { label: "Bookstore", href: "/bookstore" };
const SEARCH_PAGE = {
  title: "Bookstore",
  href: "/bookstore",
  text: "Dress Classy Without Guessing ebook book PDF RISE framework rhythm interest structure entirety buy",
};

type Link = { label: string; href: string };

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const context = { skipRevalidate: true };
  const { default: sharp } = await import("sharp");

  const data = await readFile(path.resolve(process.cwd(), COVER_FILE));
  const blur = await sharp(data).resize({ width: 8 }).webp({ quality: 70 }).toBuffer();
  const cover = await payload.create({
    collection: "media",
    data: {
      alt: "Cover of Dress Classy Without Guessing by Joshua Black: Joshua in a camel double-breasted suit, seated in a cream armchair",
      key: COVER_KEY,
      blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
    },
    file: { data, mimetype: "image/webp", name: path.basename(COVER_FILE), size: data.length },
    context,
    req,
  });

  const { docs: articles } = await payload.find({ collection: "articles", where: { slug: { equals: RISE_ARTICLE } }, limit: 1, depth: 0, req });
  const line = (text: string) => ({ line: text });

  await payload.create({
    collection: "books",
    data: {
      title: "Dress Classy Without Guessing",
      slug: SLUG,
      subtitle: "The four-part framework behind every outfit that works",
      summary:
        "A practical guide to putting outfits together with RISE: Rhythm, Interest, Structure and Entirety. Learn how to think about what you wear, not just what to wear.",
      description: [
        "Most men were never taught how to put an outfit together. We buy pieces we like, but liking clothes on their own doesn't mean they work together, or on us.",
        "This book gives you a way of thinking you can return to every time you stand in front of your wardrobe. Drawn from design, the RISE framework explains why some outfits work and others don't, so you can stop copying looks and make your own decisions.",
        "Principles, not recipes: whether you wear suits, smart casual or traditional attire, the same thinking applies.",
      ].map(line),
      contents: [
        "Introduction: why dressing well can be so confusing",
        "Rhythm: pieces that pair",
        "Interest: one clear hero",
        "Structure: every piece knows its place",
        "Entirety: the final edit",
        "aRISE!: putting it to work",
      ].map(line),
      details: [
        "Ebook in PDF, 76 pages",
        "Read it on your phone, tablet or computer",
        "Download it as soon as you have paid; the link also comes by email",
        "For your personal use only",
      ].map(line),
      cover: { image: cover.id },
      price: 10000,
      onSale: false,
      articles: articles.map((article) => article.id),
      _status: "published",
    },
    context,
    req,
  });

  await payload.updateGlobal({
    slug: "bookstore",
    data: {
      _status: "published",
      page: {
        title: "Bookstore",
        format: "Ebook (PDF)",
        formTitle: "Get your copy",
        formNote: "We'll send the download link to your email.",
        payLabel: "Pay Now",
        offSale: "Coming soon",
        contentsTitle: "What's inside",
        detailsTitle: "Format & delivery",
        orderingTitle: "Ordering",
        ordering:
          "Pay securely with Paystack. As soon as your payment goes through, you can download the ebook on the next page, and we email you the download link and your invoice.",
        cardLink: "Get the ebook",
      },
      link: {
        minutes: 10,
        expiryNote:
          "This link is for you alone. It stops working {minutes} minutes after your first download, so save the PDF to your device straight away.",
        expiredTitle: "This link has expired",
        expiredText:
          "Download links stop working a few minutes after the first download, so each copy stays with the person who bought it. Email us your order number and we'll send you a new link.",
      },
      complete: {
        paidText: "Your ebook is ready. We've also emailed the download link and your invoice to {email}.",
        downloadLabel: "Download your ebook",
      },
      email: {
        subject: "Your ebook: Dress Classy Without Guessing",
        intro: "Thank you for buying Dress Classy Without Guessing. Your ebook is ready to download:",
        newLinkIntro: "Here is a new link to download your ebook. Your earlier link no longer works.",
        closing: "Enjoy the read. If you need anything, just reply to this email.",
      },
    },
    context,
    req,
  });

  // Bookstore joins the menu after Articles, and search lists it.
  const navigation = await payload.findGlobal({ slug: "navigation", depth: 0, req });
  const menu = (navigation.menuLinks ?? []).map(({ label, href }) => ({ label, href }));
  if (!menu.some((link) => link.href === MENU_LINK.href)) {
    const after = menu.findIndex((link) => link.href === "/style-guide");
    menu.splice(after === -1 ? menu.length : after + 1, 0, MENU_LINK);
    await payload.updateGlobal({ slug: "navigation", data: { _status: "published", menuLinks: menu }, context, req });
  }
  const settings = await payload.findGlobal({ slug: "siteSettings", depth: 0, req });
  const pages = (settings.searchPages ?? []).map(({ title, href, text }) => ({ title, href, text }));
  if (!pages.some((page) => page.href === SEARCH_PAGE.href)) {
    await payload.updateGlobal({ slug: "siteSettings", data: { _status: "published", searchPages: [...pages, SEARCH_PAGE] }, context, req });
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  const context = { skipRevalidate: true };
  const navigation = await payload.findGlobal({ slug: "navigation", depth: 0, req });
  const menu = (navigation.menuLinks ?? []).filter((link: Link) => link.href !== MENU_LINK.href).map(({ label, href }) => ({ label, href }));
  await payload.updateGlobal({ slug: "navigation", data: { _status: "published", menuLinks: menu }, context, req });
  const settings = await payload.findGlobal({ slug: "siteSettings", depth: 0, req });
  const pages = (settings.searchPages ?? []).filter((page) => page.href !== SEARCH_PAGE.href).map(({ title, href, text }) => ({ title, href, text }));
  await payload.updateGlobal({ slug: "siteSettings", data: { _status: "published", searchPages: pages }, context, req });
  await payload.delete({ collection: "books", where: { slug: { equals: SLUG } }, context, req });
  await payload.delete({ collection: "media", where: { key: { equals: COVER_KEY } }, context, req });
}

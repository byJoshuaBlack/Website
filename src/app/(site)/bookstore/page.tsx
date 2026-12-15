import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoreNotice } from "@/components/product/StoreNotice";
import { AdminOnly } from "@/components/store/AdminOnly";
import { BuyBook, PayAtEnd } from "@/components/store/BuyBook";
import { Accordion, type AccordionItem } from "@/components/ui/Accordion";
import { Bullets } from "@/components/ui/Bullets";
import { Frame } from "@/components/ui/Frame";
import { JsonLd } from "@/components/ui/JsonLd";
import { getBook, getContent, picture } from "@/content";
import { formatPrice } from "@/lib/format";
import { absoluteUrl } from "@/lib/seo";
import { sizes } from "@/lib/sizes";

const PATH = "/bookstore";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const book = getBook(content);
  if (!book) return {};
  const cover = picture(book.cover);
  const title = `${book.title}${book.subtitle ? `: ${book.subtitle}` : ""}`;
  return {
    title: `${content.bookstore.page.title}: ${book.title}`,
    description: book.summary,
    alternates: { canonical: PATH },
    openGraph: {
      title: `${title} | ${content.site.name}`,
      description: book.summary,
      url: PATH,
      images: [{ url: cover.src.src, width: cover.src.width, height: cover.src.height, alt: cover.alt }],
    },
  };
}

export default async function BookstorePage() {
  const content = await getContent();
  const { bookstore, checkout, policies, site } = content;
  const book = getBook(content);
  if (!book) notFound();
  const cover = picture(book.cover);
  const { page } = bookstore;

  const accordion: AccordionItem[] = [
    ...(book.contents.length > 0 ? [{ title: page.contentsTitle, content: <Bullets items={book.contents} />, open: true }] : []),
    ...(book.details.length > 0 ? [{ title: page.detailsTitle, content: <Bullets items={book.details} /> }] : []),
    { title: page.orderingTitle, content: <p>{page.ordering}</p> },
  ];

  const form = (
    <BuyBook
      book={book.slug}
      copy={{
        formTitle: page.formTitle,
        formNote: page.formNote,
        payLabel: page.payLabel,
        firstNameLabel: checkout.form.firstNameLabel,
        lastNameLabel: checkout.form.lastNameLabel,
        emailLabel: checkout.form.emailLabel,
        emailInvalid: checkout.form.emailInvalid,
        agreement: checkout.form.agreement,
      }}
      policies={policies.map((policy) => ({ label: policy.title, href: `/policies/${policy.slug}` }))}
    />
  );

  return (
    <>
      <div className="md:cover-columns">
        <Frame
          picture={cover}
          sizes={sizes.half}
          priority
          quality={85}
          aspect="aspect-[2/3]"
          className="md:sticky! md:top-(--header-h) md:self-start"
        />

        <section aria-labelledby="book-title" className="gutter pb-16 pt-8 lg:px-16 lg:pb-24 lg:pt-16 xl:px-24">
          <h1 id="book-title" className="heading-lg">
            {book.title}
          </h1>
          {book.subtitle && <p className="copy-lg mt-3 max-w-md">{book.subtitle}</p>}
          <p className="mt-5 text-label">
            {book.price ? `${formatPrice(book.price)} · ` : ""}
            <span className="text-mute">{page.format}</span>
          </p>
          <p className="copy mt-5 max-w-md text-mute">{book.summary}</p>

          <div className="mt-10 max-w-sm">
            {book.onSale ? form : <AdminOnly fallback={<StoreNotice status={page.offSale} />}>{form}</AdminOnly>}
          </div>

          <div className="mt-12 max-w-md">
            <Accordion items={accordion} />
          </div>
          <div className="copy mt-6 max-w-md space-y-4 text-mute">
            {book.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-10 max-w-sm">
            {book.onSale ? <PayAtEnd label={page.payLabel} /> : <AdminOnly fallback={null}><PayAtEnd label={page.payLabel} /></AdminOnly>}
          </div>
        </section>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Book",
          name: book.title,
          ...(book.subtitle ? { alternativeHeadline: book.subtitle } : {}),
          description: book.summary,
          image: absoluteUrl(cover.src.src),
          author: { "@type": "Person", name: site.founder.name },
          publisher: { "@type": "Organization", name: site.name },
          bookFormat: "https://schema.org/EBook",
          inLanguage: "en",
          url: absoluteUrl(PATH),
          ...(book.price && book.onSale
            ? { offers: { "@type": "Offer", price: book.price.amount, priceCurrency: book.price.currency, url: absoluteUrl(PATH) } }
            : {}),
        }}
      />
    </>
  );
}

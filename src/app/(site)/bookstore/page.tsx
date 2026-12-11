import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoreNotice } from "@/components/product/StoreNotice";
import { AdminOnly } from "@/components/store/AdminOnly";
import { BuyBook } from "@/components/store/BuyBook";
import { Accordion, type AccordionItem } from "@/components/ui/Accordion";
import { Frame } from "@/components/ui/Frame";
import { JsonLd } from "@/components/ui/JsonLd";
import { getBook, getContent, picture } from "@/content";
import { formatPrice } from "@/lib/format";
import { absoluteUrl } from "@/lib/seo";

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

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span aria-hidden="true">–</span>
          {item}
        </li>
      ))}
    </ul>
  );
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
      <div className="lg:grid lg:grid-cols-2">
        <div className="bg-tile lg:sticky lg:top-(--header-h) lg:h-[calc(100svh-var(--header-h))] lg:self-start">
          <div className="mx-auto w-[min(72%,22rem)] py-10 lg:flex lg:h-full lg:w-auto lg:items-center lg:justify-center lg:p-12">
            <Frame
              picture={cover}
              sizes="(min-width: 1024px) 34vw, 72vw"
              priority
              quality={85}
              aspect="aspect-[2/3] lg:h-full lg:max-h-[46rem] lg:w-auto"
            />
          </div>
        </div>

        <section aria-labelledby="book-title" className="gutter pb-16 pt-8 lg:px-16 lg:pb-24 lg:pt-16 xl:px-24">
          <p className="mb-3 text-tiny uppercase text-mute">{page.title}</p>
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

import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { CopyText } from "@/components/ui/CopyText";
import { getContent } from "@/content";
import { withHours } from "@/store/book-link";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function LinkExpiredPage() {
  const { bookstore, contact, site } = await getContent();
  const email = site.contact.email;
  return (
    <section className="gutter mx-auto max-w-2xl py-16 text-center lg:py-28">
      <h1 className="heading-lg">{bookstore.link.expiredTitle}</h1>
      <p className="copy-lg mt-5">{withHours(bookstore.link.expiredText, bookstore)}</p>
      {email && (
        <div className="mx-auto mt-10 max-w-sm">
          <Button href={`mailto:${email}`} variant="pine">
            {contact.emailCta}
          </Button>
          <p className="mt-4 text-tiny text-mute">
            {contact.emailHint} <CopyText text={email} copied={contact.copied} />
          </p>
        </div>
      )}
    </section>
  );
}

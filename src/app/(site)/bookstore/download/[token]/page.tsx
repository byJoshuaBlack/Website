import type { Metadata } from "next";
import { redirect } from "next/navigation";
import config from "@payload-config";
import { getPayload } from "payload";
import { DownloadButton } from "@/components/store/DownloadButton";
import { getContent } from "@/content";
import { expiryNote } from "@/store/book-link";
import { findLink } from "@/store/books";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

// Where the email's link lands. Opening it changes nothing; only the button starts the clock.
export default async function BookDownloadPage(props: PageProps<"/bookstore/download/[token]">) {
  const { token } = await props.params;
  const payload = await getPayload({ config });
  const link = await findLink(payload, token);
  if (link.status !== "valid") redirect("/bookstore/link-expired");
  const { bookstore } = await getContent();

  return (
    <section className="gutter mx-auto max-w-2xl py-16 text-center lg:py-28">
      <p className="text-tiny uppercase text-mute">{link.order.reference}</p>
      <h1 className="heading-lg mt-4">{link.order.title}</h1>
      <div className="mx-auto mt-10 max-w-sm">
        <DownloadButton token={token} label={bookstore.complete.downloadLabel} note={expiryNote(bookstore)} />
      </div>
    </section>
  );
}

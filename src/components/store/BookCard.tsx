import type { ReactNode } from "react";
import Link from "next/link";
import { Frame } from "@/components/ui/Frame";
import type { Picture } from "@/content/types";
import { cn } from "@/lib/cn";
import { sizes } from "@/lib/sizes";

type Props = {
  title: string;
  price?: ReactNode;
  /** A text link under the price. Leave out when a button follows the card. */
  link?: string;
  picture: Picture;
  className?: string;
};

/** The ebook's cover, title and price, leading to the bookstore. */
export function BookCard({ title, price, link, picture, className }: Props) {
  return (
    <Link href="/bookstore" className={cn("group flex items-center gap-4 p-3", className)}>
      <Frame picture={picture} sizes={sizes.thumb} aspect="aspect-[2/3]" className="w-16 shrink-0" />
      <span className="min-w-0">
        <span className="display block text-[1.125rem] tracking-[0.04em]">{title}</span>
        {price && <span className="block text-label text-mute">{price}</span>}
        {link && <span className="link-line mt-1 inline-block text-label text-pine">{link}</span>}
      </span>
    </Link>
  );
}

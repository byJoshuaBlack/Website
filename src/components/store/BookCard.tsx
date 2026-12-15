import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { Frame } from "@/components/ui/Frame";
import type { Picture } from "@/content/types";
import { cn } from "@/lib/cn";
import { sizes } from "@/lib/sizes";

type Props = {
  title: string;
  price?: string;
  link: string;
  picture: Picture;
  /** A full-size pine button instead of a text link. */
  button?: boolean;
  className?: string;
};

/** The ebook's cover, title and price, leading to the bookstore. */
export function BookCard({ title, price, link, picture, button, className }: Props) {
  return (
    <Link href="/bookstore" className={cn("group flex items-center gap-4 p-3", className)}>
      <Frame picture={picture} sizes={sizes.thumb} aspect="aspect-[2/3]" className={cn("shrink-0", button ? "w-24" : "w-16")} />
      <span className="min-w-0 flex-1">
        <span className="display block text-[1.125rem] tracking-[0.04em]">{title}</span>
        {price && <span className="block text-label text-mute">{price}</span>}
        {button ? (
          <span className={buttonClasses("pine", "default", "mt-3 max-w-sm group-hover:bg-transparent group-hover:text-pine")}>{link}</span>
        ) : (
          <span className="link-line mt-1 inline-block text-label text-pine">{link}</span>
        )}
      </span>
    </Link>
  );
}

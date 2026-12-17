import type { ReactNode } from "react";
import Link from "next/link";
import { HoverHint } from "@/components/editorial/HoverHint";
import { Frame } from "@/components/ui/Frame";
import { cn } from "@/lib/cn";
import type { Picture } from "@/content/types";

export type ProductCardData = {
  slug: string;
  kind?: "set" | "piece" | "fila";
  /** Where the card leads, when it is not the product's own page. */
  href?: string;
  name: string;
  descriptor: string;
  number?: string;
  price?: ReactNode;
  picture: Picture;
};

type Props = {
  product: ProductCardData;
  sizes: string;
  eager?: boolean;
  /** A label centred over the photo on hover, with a soft shade, as on the style guide's tiles. */
  hint?: string;
  /** Tailwind aspect class for the photo, when not the usual portrait. */
  aspect?: string;
  /** Rounds the photo's corners (and its hover shade). */
  rounded?: boolean;
};

export function ProductCard({ product, sizes, eager, hint, aspect, rounded }: Props) {
  return (
    <article className="group relative h-full cursor-pointer bg-paper">
      <div className={cn("relative", rounded && "photo-round")}>
        <Frame picture={product.picture} sizes={sizes} eager={eager} aspect={aspect} />
        {hint && <HoverHint label={hint} centred />}
      </div>
      <div className="px-4 pb-6 pt-4 text-center">
        <h3 className="heading-sm truncate">
          <Link href={product.href ?? `/collection/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        {(product.number || product.descriptor) && (
          <p className="truncate text-label text-mute">
            {product.number ? `No. ${product.number} · ${product.descriptor}` : product.descriptor}
          </p>
        )}
        {product.price && <p className="mt-1 text-label">{product.price}</p>}
      </div>
    </article>
  );
}

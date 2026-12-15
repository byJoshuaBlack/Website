"use client";

import { useRouter } from "next/navigation";
import { buttonClasses } from "@/components/ui/Button";
import { setQuantity, useCart } from "@/lib/cart";
import { cn } from "@/lib/cn";

type Props = {
  slug: string;
  label: string;
  /** The most one order may hold. */
  max: number;
  className?: string;
};

// Puts one in the cart, or keeps the quantity already there, and opens checkout, where it can be changed.
export function BuyNow({ slug, label, max, className }: Props) {
  const router = useRouter();
  const inCart = useCart().find((line) => line.slug === slug)?.quantity ?? 1;

  return (
    <button
      type="button"
      onClick={() => {
        setQuantity(slug, Math.max(Math.min(inCart, max), 1));
        router.push("/checkout");
      }}
      className={buttonClasses("pine", "default", cn("max-lg:max-w-xs", className))}
    >
      {label}
    </button>
  );
}

import type { Money } from "@/content/types";
import { formatPrice } from "@/lib/format";

/** A price, after the earlier one struck through when there is a discount. */
export function Price({ price, was }: { price: Money; was?: Money }) {
  if (!was) return formatPrice(price);
  return (
    <>
      <s className="mr-1 text-mute">
        <span className="sr-only">Was </span>
        {formatPrice(was)}
      </s>{" "}
      <span className="sr-only">now </span>
      {formatPrice(price)}
    </>
  );
}

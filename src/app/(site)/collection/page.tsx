import { ProductCard } from "@/components/product/ProductCard";
import { StoreNotice } from "@/components/product/StoreNotice";
import { BuyNow } from "@/components/store/BuyNow";
import { Price } from "@/components/store/Price";
import { Button } from "@/components/ui/Button";
import { getBook, getBox, getContent, picture } from "@/content";
import { formatPrice } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { sizes } from "@/lib/sizes";

export async function generateMetadata() {
  const { collection, site } = await getContent();
  return pageMetadata({ title: collection.title, description: collection.intro, path: "/collection", siteName: site.name });
}

const buy = "mx-auto max-w-xs";
// Both photos take the ebook cover's 2:3 shape, so the cover fills its frame and the cards match.
const cover = "aspect-[2/3]";

// The store sells the Pocket Power box and the ebook: side by side from md, one under the other on phones.
export default async function CollectionPage() {
  const content = await getContent();
  const { bookstore, collection, checkout, shop, store, tileHint } = content;
  const box = getBox(content);
  const book = getBook(content);
  const buyLabel = checkout.cart.buyLabel || checkout.cart.proceed;
  const deliveryFree = shop.zones.length > 0 && shop.zones.every((zone) => zone.fee === 0);

  return (
    <>
      {/* The brand asked for no visible title; screen readers and search engines still get one. */}
      <h1 className="sr-only">{collection.title}</h1>
      <div className="gutter mx-auto grid max-w-xl gap-y-14 pb-16 pt-6 md:max-w-5xl md:grid-cols-2 md:gap-x-8 md:pt-12 lg:pb-24">
        <div className="self-start">
          <ProductCard
            product={{
              slug: box.slug,
              name: box.name,
              // The brand asked for no line under either name here.
              descriptor: "",
              price: box.price
                ? [formatPrice(box.price), deliveryFree ? checkout.cart.priceNote : ""].filter(Boolean).join(" · ")
                : undefined,
              picture: picture(box.tile),
            }}
            sizes={sizes.half}
            eager
            hint={tileHint}
            aspect={cover}
            rounded
          />
          <div className="mt-2">
            {shop.open && box.purchasable ? (
              <BuyNow slug={box.slug} label={buyLabel} max={shop.maxPerOrder} className={buy} />
            ) : (
              <StoreNotice status={store.status} note={store.note} />
            )}
          </div>
        </div>

        {book && (
          <div className="self-start">
            <ProductCard
              product={{
                slug: book.slug,
                href: "/bookstore",
                name: bookstore.page.storeName || book.title,
                descriptor: "",
                price: book.price && <Price price={book.price} was={book.wasPrice} />,
                picture: picture(book.cover),
              }}
              sizes={sizes.half}
              hint={tileHint}
              aspect={cover}
              rounded
            />
            <div className="mt-2">
              {book.onSale ? (
                <Button href="/bookstore#book-form" variant="pine" className={buy}>
                  {buyLabel}
                </Button>
              ) : (
                <StoreNotice status={bookstore.page.offSale} />
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

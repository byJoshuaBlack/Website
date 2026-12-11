import type { MetadataRoute } from "next";
import { getContent } from "@/content";
import { absoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { articles, books, policies, products } = await getContent();
  const paths = [
    "/",
    "/collection",
    "/traditional",
    "/style-guide",
    "/world",
    "/ordering",
    "/contact",
    ...(books.length > 0 ? ["/bookstore"] : []),
    ...products.map((product) => `/collection/${product.slug}`),
    ...articles.map((article) => `/style-guide/${article.slug}`),
    ...policies.map((policy) => `/policies/${policy.slug}`),
  ];
  return paths.map((path) => ({ url: absoluteUrl(path) }));
}

import type { MetadataRoute } from "next";

import { getProducts, shopUrlFor } from "../lib/services/products";

/*
 * The map of the shop, for crawlers.
 *
 * Nothing pointed at the pages before this: robots.txt said "Allow: /" and
 * left Google to find its way from the few pages it had already indexed,
 * through a header whose links were buttons. A sitemap names every page once,
 * with the product pages read from the catalogue rather than typed out, so a
 * garment added to Supabase appears in it without anybody remembering to add
 * a line.
 *
 * It is read at request time by design: the catalogue is the source, and a
 * build made before a piece was added should not be the reason that piece is
 * missing.
 */

const BASE = "https://www.vujlabel.com";

/*
 * Read at request time. A sitemap frozen at build time keeps announcing pages
 * that have been retired until someone redeploys — which is exactly what
 * happened when four products were deactivated and the map still listed them.
 */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/shop`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    {
      url: `${BASE}/wardrobe-27`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: `${BASE}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${BASE}/sizing`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${BASE}/policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/returns`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  /*
   * A catalogue that cannot be read leaves the static pages in the map rather
   * than failing the whole response: an outage is not a reason to tell Google
   * the site has no pages.
   */
  let products: MetadataRoute.Sitemap = [];

  try {
    const result = await getProducts();

    if (result.ok) {
      products = result.products.map((product) => ({
        url: `${BASE}${shopUrlFor(product.slug)}`,
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      }));
    }
  } catch {
    /* Static pages still ship. */
  }

  return [...pages, ...products];
}

import { getProducts, shopUrlFor } from "../../lib/services/products";
import { constructionFor } from "../../lib/product-specs";

import ShopClient from "./ShopClient";

/*
 * /shop, as a server page.
 *
 * The catalogue is read here, before anything is sent, so the grid arrives
 * inside the HTML with an <a href> for every piece. Fetching it in the browser
 * — which is what this page used to do — shipped an empty body to a crawler
 * and left the product pages discoverable only through the sitemap.
 *
 * When the catalogue cannot be read, the empty list and initialError tell the
 * client to show the shop's own unavailable state, which offers a retry: an
 * outage still reads as an outage rather than as an empty brand.
 */
export default async function ShopPage() {
  const result = await getProducts();
  const products = result.ok ? result.products : [];

  /*
   * The grid as a list Google can read: what the page contains, in order,
   * with each piece's own URL. It is the same information the cards carry,
   * stated once for a crawler rather than inferred from a grid of links — and
   * it is what turns six product pages into "this shop has six pieces" rather
   * than six unrelated pages.
   */
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Vúj — the collection",
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: product.name,
      url: `https://www.vujlabel.com${shopUrlFor(product.slug)}`,
      description: constructionFor(product),
    })),
  };

  return (
    <>
      {products.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
        />
      )}

      <ShopClient initialProducts={products} initialError={!result.ok} />
    </>
  );
}

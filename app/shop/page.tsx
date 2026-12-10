import { getProducts } from "../../lib/services/products";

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

  return (
    <ShopClient
      initialProducts={result.ok ? result.products : []}
      initialError={!result.ok}
    />
  );
}

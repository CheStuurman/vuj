import type { Metadata } from "next";

import CollectionPage from "../../components/CollectionPage";
import { getProducts } from "../../lib/services/products";

/*
 * The title and description Google prints for this page — one line of the
 * result, in place of the site name every page used to inherit.
 */
export const metadata: Metadata = {
  title: "Wardrobe 27",
  description:
    "Wardrobe 27: the floor-length gown and the cut-out dress, made in Cape Town.",
  alternates: { canonical: "/wardrobe-27" },
};


/*
 * Wardrobe 27 — both garments, under the one option the Collections menu
 * carries.
 *
 * The menu used to open onto SS27 and AW27 separately; the wardrobe is the
 * unit being sold, so the two lists became one page holding both pieces.
 * /aw27 still exists for the season on its own, and SS27 is the shop grid,
 * but neither is a menu item any more.
 *
 * The order is the order of this array: the gown the wardrobe opens on, then
 * the piece already in the shop.
 */

export default async function Wardrobe27Page() {
  /*
   * Read here rather than in the browser, so the piece cards — each name and
   * price inside an <a href="/shop/…"> — are in the HTML a crawler reads.
   */
  const result = await getProducts();
  const products = result.ok ? result.products : [];

  /*
   * Only the pieces that are actually on sale.
   *
   * This page names its garments rather than deriving them, and it does not
   * ask whether they are active: when the Waist Cut Out Dress was retired it
   * stayed in the list and the wardrobe kept linking to a page that answers
   * 404. Intersecting with the catalogue means a retired piece disappears from
   * here too, and comes back on its own if it is switched on again.
   */
  const onSale = (slug: string) =>
    products.some((product) => product.slug === slug);

  return (
    <CollectionPage
      title="Wardrobe 27"
      slugs={["asymmetric-cut-out-dress", "waist-cut-out-dress"].filter(onSale)}
      initialProducts={products}
    />
  );
}

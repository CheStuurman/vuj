import CollectionPage from "../../components/CollectionPage";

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

export default function Wardrobe27Page() {
  return (
    <CollectionPage
      title="Wardrobe 27"
      slugs={["waist-cut-out-dress", "asymmetric-cut-out-dress"]}
    />
  );
}

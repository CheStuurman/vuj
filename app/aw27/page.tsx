import CollectionPage from "../../components/CollectionPage";

/*
 * AW27 on its own.
 *
 * No longer a menu item — Collections opens onto Wardrobe 27, which holds
 * both garments — but the season still has an address, and it is the page to
 * keep if the seasons ever become the way the site is browsed again.
 */

export default function AW27Page() {
  return (
    <CollectionPage
      title="AW27"
      subtitle="Autumn/Winter 2027"
      slugs={["waist-cut-out-dress"]}
    />
  );
}

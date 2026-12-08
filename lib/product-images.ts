/*
 * Per-product photography.
 *
 * The `products` table carries a single image_url — the shared campaign
 * shot for most pieces — so the shots a garment actually leads with are
 * resolved from its slug via this hardcoded map.
 *
 * This lives apart from lib/services/products.ts on purpose: the home
 * showcase, the product carousel and both add-to-bag call sites are
 * client components, and importing the catalogue module would pull the
 * Supabase client into their bundles. Nothing here touches the database
 * — these are files in public/.
 */

/*
 * Every shot of a garment, in display order. The first entry is the
 * shot the piece leads with: the home hero, the product page's
 * carousel and the bag thumbnail all have to agree on which shot a
 * garment wears, and they used to be decided in three separate places
 * — two component maps and the catalogue row's image_url — which
 * drifted.
 *
 * The catalogue folder name is part of the path on purpose: the shots
 * live in public/, grouped by garment.
 */
export const PRODUCT_GALLERIES: Record<string, string[]> = {
  "waist-cut-out-dress": [
    /*
     * The AW27 piece, and the one garment whose page gallery and card shot
     * disagree: the product page runs the campaign frames from the shoot,
     * while the shop card, the bag thumbnail and search results wear the
     * cut-out — see CARD_IMAGE_OVERRIDE below.
     *
     * Order here is the page order: AKT_1212, the yellow-wall frame; AKT_1502,
     * the dark lift; then bw2, the black-and-white studio frame. All three are
     * 1400×2100 web copies of the originals in the `new` folder beside them,
     * which are never served — 5520×8280, 5332×8280 and 5520×8280. The lift
     * is trimmed very slightly at top and bottom by the 2:3 crop; it was shot
     * a shade wider than the other two.
     *
     * IMG_2990 and IMG_2885 held shots on this page earlier; their web copies
     * are still in the folder, so either is one line away.
     *
     * The cut-out render is not on this page at all: it is the card shot,
     * and a page that opens on photography reads as a season while a page
     * that opens on a studio render reads as a catalogue.
     */
    "/Waist Cut Out Dress/waist-cut-out-1212-web.jpg",
    "/Waist Cut Out Dress/waist-cut-out-1502-web.jpg",
    "/Waist Cut Out Dress/waist-cut-out-bw2-web.jpg",
  ],
  /*
   * Renamed from "Asymmetric Cut Out Dress" — the neckline is off-shoulder,
   * so the name, the slug and the folder now say so.
   *
   * The old slug stays as a second key until the rename migration has been
   * applied: the live row still carries it, and a missing key would drop this
   * piece back to the campaign shot on the hero and the carousel.
   */
  "off-shoulder-cut-out-dress": [
    /*
     * The grey studio render leads: it is what the shop card, the home hero
     * and the bag thumbnail show, and a clean cut-out reads better on the
     * grid than a dark campaign frame. It is NOT shown on the product page —
     * see OMIT_LEAD_ON_PRODUCT_PAGE below.
     *
     * The three frames after it are campaign shots, in the order the product
     * page shows them: _DSC8311 in colour first, then _DSC8317, then
     * _DSC8260. All three are 1400×2100 web copies; the 7–48MB originals in
     * the same folder are never served. _DSC8311's black-and-white companion
     * has been taken out, so off-shoulder-cut-out-3-web.jpg stays in the
     * folder unreferenced.
     */
    "/Off Shoulder Cut Out Dress/Minimalist One-Shoulder Black Evening Gown Grey.png",
    "/Off Shoulder Cut Out Dress/off-shoulder-cut-out-2-web.jpg",
    "/Off Shoulder Cut Out Dress/off-shoulder-cut-out-5-web.jpg",
    "/Off Shoulder Cut Out Dress/off-shoulder-cut-out-4-web.jpg",
  ],
  "asymmetric-cut-out-dress": [
    /*
     * The live slug, resolving to the same four images until the rename is
     * applied to the catalogue.
     */
    "/Off Shoulder Cut Out Dress/Minimalist One-Shoulder Black Evening Gown Grey.png",
    "/Off Shoulder Cut Out Dress/off-shoulder-cut-out-2-web.jpg",
    "/Off Shoulder Cut Out Dress/off-shoulder-cut-out-5-web.jpg",
    "/Off Shoulder Cut Out Dress/off-shoulder-cut-out-4-web.jpg",
  ],
  "tube-strap-dress": [
    /*
     * The render of the gown's own studio shot (asymtube1.jpg). The
     * campaign shot this product used to lead with is a different
     * garment.
     */
    "/Tube Strap Dress/Asymmetric Black Evening Gown.png",
  ],
  "off-shoulder-dress": [
    /*
     * Leads with the newest render of the gown: a pure-white cut-out
     * that fills the 2:3 frame far more than the earlier full-frame
     * studio shot (62% of the width, 93% of the height). The renders
     * it replaces — the un-framed shot and its framed "-cover"
     * derivative — stay in public/ with nothing pointing at them.
     */
    "/Off Shoulder Dress/Elegant Black One-Shoulder Evening Gown.png",
    "/off-shoulder-1.JPG",
    "/off-shoulder-2.JPG",
    "/off-shoulder-3.JPG",
    "/off-shoulder-4.JPG",
    "/off-shoulder-5.JPG",
    "/off-shoulder-8.JPG",
    "/off-shoulder-7.JPG",
    "/off-shoulder-6.JPG",
  ],
  "back-cut-out-dress": [
    /*
     * This piece had no gallery, so the hero, the carousel and the bag
     * all fell back to the shared campaign shot.
     *
     * Leads with the latest render of the gown; nothing points at the
     * renders it replaces.
     */
    "/Back Cut Out Dress/Back-View Black Gown Silhouette.png",
  ],
  "back-cut-out-sleeveless-dress": [
    /*
     * Leads with the latest render of the gown; nothing points at the
     * renders it replaces.
     */
    "/Back Cut Out Sleeveless Dress/Sculpted Black Asymmetric Evening Gown.png",
  ],
};

/*
 * The campaign shot a product wears when nothing better is set.
 */
export const DEFAULT_PRODUCT_IMAGE = "/AKT_1212.JPG";

/*
 * Campaign shots for the products that have no gallery of their own.
 * Shown in the desktop swipeable carousel and as the home hero, the
 * way they always were.
 */
export const DEFAULT_GALLERY = [DEFAULT_PRODUCT_IMAGE, "/bw2.JPG"];

/*
 * The parts of a catalogue row these lookups need. Kept structural so
 * this module never imports the Supabase service.
 */
export interface ProductImageSource {
  slug: string;
  image_url: string;
}

/*
 * Every shot of a garment, in display order.
 */
export function productGalleryFor(product: ProductImageSource): string[] {
  return PRODUCT_GALLERIES[product.slug] ?? DEFAULT_GALLERY;
}

/*
 * Pieces whose product page skips the lead shot.
 *
 * The lead is there for the surfaces that need one image — the shop card,
 * the home hero, the bag thumbnail — and gallery[0] is that shot. The
 * product page shows the campaign frames and leaves the studio render off,
 * because the customer has already seen it on the grid and on the page it
 * competes with the photography.
 *
 * Keyed by slug, like everything else here, so it survives a rename or a
 * reorder of the gallery itself.
 */
const OMIT_LEAD_ON_PRODUCT_PAGE = new Set([
  "off-shoulder-cut-out-dress",
  "asymmetric-cut-out-dress",
]);

/*
 * The shot a piece wears on a card when that is not the first frame of its
 * page gallery.
 *
 * Only the AW27 gown needs this. Its page opens on the campaign frame, as
 * the season was shot, but a card in a grid of six cut-outs needs the
 * cut-out: a dark editorial frame at grid size reads as a hole.
 */
const CARD_IMAGE_OVERRIDE: Record<string, string> = {
  "waist-cut-out-dress":
    "/Waist Cut Out Dress/Elegant Black Cutout Evening Gown.png",
};

/*
 * The gallery a product PAGE shows. Identical to productGalleryFor() unless
 * the piece is listed above, where it starts one shot in.
 */
export function productPageGalleryFor(
  product: ProductImageSource
): string[] {
  const gallery = productGalleryFor(product);

  if (!OMIT_LEAD_ON_PRODUCT_PAGE.has(product.slug)) {
    return gallery;
  }

  return gallery.length > 1 ? gallery.slice(1) : gallery;
}

/*
 * The one shot a product is represented by: what the bag, the cart and
 * the checkout thumbnails store, and what a page leads with.
 *
 * A garment with a gallery of its own leads with its own shot, so the
 * bag shows the piece the customer just looked at rather than the
 * campaign shot the catalogue row happened to carry. Everything else
 * keeps the row's image, so a product added in Supabase still shows its
 * own photograph without a code change.
 */
export function productImageFor(product: ProductImageSource): string {
  const override = CARD_IMAGE_OVERRIDE[product.slug];

  if (override) {
    return override;
  }

  const gallery = PRODUCT_GALLERIES[product.slug];

  return gallery?.[0] || product.image_url || DEFAULT_PRODUCT_IMAGE;
}

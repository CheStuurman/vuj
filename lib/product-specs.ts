import { Product } from "./services/products";

/*
 * TECHNICAL SPECIFICATIONS
 *
 * The catalogue's `description` column holds marketing copy — "a fluid
 * silhouette designed to move effortlessly", "timeless femininity". A
 * product page states what the garment IS, so the panel reads from here.
 *
 * Each fact has its own home on the page, matching therow.com's shape:
 *
 *   description   the construction line, shown open, with no row label
 *   Details       fabric and origin
 *   Size & Fit    the size run
 *   Material & Care  the care instructions and symbols
 *
 * Everything below is either recorded in the catalogue already or visible
 * in the product photography: no fabric weights, measurements, closures or
 * seam detail, because none of those are recorded anywhere. If spec sheets
 * exist, replace the CONSTRUCTION strings and the FIT line with their
 * wording — the rest is assembled from live data and will follow.
 */

const CONSTRUCTION: Record<string, string> = {
  "waist-cut-out-dress":
    "Floor-length gown with cut-out at the waist.",
  "asymmetric-cut-out-dress":
    "Slip-on dress with one-shoulder neckline and cut-out at the waist.",
  "off-shoulder-dress":
    "Floor-length gown with an off-shoulder neckline.",
  "tube-strap-dress":
    "Floor-length gown, tube bodice with shoulder straps.",
  "back-cut-out-dress":
    "Floor-length gown with a cut-out at the back.",
  "back-cut-out-sleeveless-dress":
    "Floor-length, sleeveless gown with a cut-out at the back.",
};

const DEFAULT_CONSTRUCTION = "Floor-length gown.";

/** The line shown open under the price. */
export function constructionFor(product: Product): string {
  return CONSTRUCTION[product.slug] ?? DEFAULT_CONSTRUCTION;
}

/** Details — the fabric, as recorded in the Composition block. */
export const FABRIC = "Outer 100% Bon Bon. Lining 100% Bon Bon.";

/** Details — origin. */
export const ORIGIN = "Made in Cape Town.";

/*
 * FIT — how the garment sits on the body, per piece.
 *
 * Only the pieces that have been described are listed. Anything missing
 * shows the size run alone rather than a guessed fit: a fit line is a
 * promise about how a garment behaves, so it is only written where it has
 * actually been described.
 */
const FIT: Record<string, string> = {
  "asymmetric-cut-out-dress":
    "Fitted bodice, loose from the waist down. Falls to the ankle.",
  "waist-cut-out-dress":
    "Fitted through the bodice and waist, falling straight to the floor.",
};

export function fitFor(product: Product): string {
  return FIT[product.slug] ?? "";
}

/** Material & Care, in words; the same five as the care symbols. */
export const CARE =
  "Hand wash. Do not bleach. Do not tumble dry. Iron low. Dry clean.";

/*
 * Shipping & Returns.
 *
 * The international leg and the duties note are dropped: this states the
 * ground service inside South Africa, then the return window. If the shop
 * ships abroad again, add the line back here — it is rendered in one place.
 */
export const SHIPPING =
  "Complimentary ground shipping within SA. Returns accepted within 14 days of delivery, unworn and in original packaging.";

/*
 * Per-product colour metadata.
 *
 * The `products` table has no colour column, so colour is resolved
 * from the product slug via this hardcoded map. Every current piece
 * is black-only, so the default is Black. Extend the map as more
 * colours are introduced.
 */

export const DEFAULT_COLOUR = {
  name: "Black",
  hex: "#000000",
} as const;

export interface ProductColour {
  name: string;
  hex: string;
}

const PRODUCT_COLOURS: Record<string, ProductColour> = {
  // Example — add entries here as products gain more than one colour:
  // "kavira-top": { name: "White", hex: "#F7FCFE" },
  // "kasem-denim-skirt": { name: "True Blue", hex: "#3B5398" },
};

export function getProductColour(slug: string): ProductColour {
  return PRODUCT_COLOURS[slug] ?? { ...DEFAULT_COLOUR };
}

/*
 * Shared size ordering for every product across the info panel,
 * the mobile size sheet and the sizing page. Kept in one place so
 * the three never drift apart.
 */
export const PRODUCT_SIZES = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
] as const;

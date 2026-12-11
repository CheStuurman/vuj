import { supabase } from "../supabase";
import { Database } from "../../types/supabase";
import { effectivePrice } from "../pricing";
import { displayName } from "../product-names";

/*
 * The catalogue lives in Supabase's products table.
 *
 * Reads fail for reasons that have nothing to do with the data: the
 * Free-plan project pausing itself after a week of low activity, a
 * resolver with no answer, an edge blip. The shop used to hide every
 * one of them behind an empty array, so an outage looked exactly like
 * a brand with nothing to sell, and every /shop/[slug] route 404ed.
 *
 * Failures are reported to the caller now, so the shop can say it is
 * unavailable and offer a retry instead of rendering an empty page.
 */
/*
 * Photography is not in this module: the shots a garment leads with
 * live in lib/product-images.ts. The shop showcase, the product
 * carousel and both add-to-bag call sites are client components, and
 * reading them from here would drag this Supabase client into their
 * bundles.
 */
export type Product =
  Database["public"]["Tables"]["products"]["Row"];

export type CatalogResult =
  | { ok: true; products: Product[] }
  | { ok: false };

/*
 * URL of a product's own page. Built in one place so every product
 * link agrees.
 */
export function shopUrlFor(slug: string): string {
  return `/shop/${slug}`;
}

/*
 * The order the pieces are shown in — the one thing a catalogue row cannot
 * decide for itself.
 *
 * `id` order follows the order rows were added, which is a fact about the
 * database rather than about the collection. This list is the collection's own
 * order for the shop, the API and the sitemap: the Off Shoulder Cut Out Dress
 * first, the Waist Cut Out Dress beneath it.
 *
 * Wardrobe 27 does not use this — that page names its own slugs, in its own
 * order — so the two pages can differ without one dragging the other with it.
 */
const DISPLAY_ORDER = [
  "asymmetric-cut-out-dress",
  "waist-cut-out-dress",
];

function displayRank(slug: string): number {
  const index = DISPLAY_ORDER.indexOf(slug);

  return index === -1 ? DISPLAY_ORDER.length : index;
}

/*
 * Active products, in display order. This order is what the home showcase,
 * the shop grid and the sitemap all walk through, so it is set here and
 * nowhere else.
 */
export async function getProducts(): Promise<CatalogResult> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("id", { ascending: true });

  if (error) {
    console.error("Could not load products:", error);

    return { ok: false };
  }

  const products = (data ?? []).map((product) => ({
    ...product,
    name: displayName(product),
    price: effectivePrice(product),
  }));

  products.sort((a, b) => {
    const byRank = displayRank(a.slug) - displayRank(b.slug);

    return byRank !== 0 ? byRank : a.id - b.id;
  });

  return { ok: true, products };
}
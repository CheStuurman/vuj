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
 * Pieces that are on sale but not listed in the shop grid.
 *
 * The Waist Cut Out Dress is one: it belongs to Wardrobe 27, where it has its
 * own page and its own place, and it is deliberately not one of the cards on
 * /shop. It stays in the catalogue — active, priced, linked, in the sitemap —
 * so its page works and the wardrobe can show it; it is only the shop's own
 * listing that leaves it out.
 *
 * Kept here rather than in the shop page because the catalogue is where "what
 * is on sale" is decided, and a rule about one garment should be readable in
 * the same place as the rest of them.
 */
const WARDROBE_ONLY = ["waist-cut-out-dress"];

/** Whether a piece belongs on the shop grid. */
export function inShopGrid(slug: string): boolean {
  return !WARDROBE_ONLY.includes(slug);
}

/*
 * The order the pieces are shown in — the one thing a catalogue row cannot
 * decide for itself.
 *
 * `id` order follows the order rows were added, which is a fact about the
 * database rather than about the collection. This list is the collection's own
 * order: the Waist Cut Out Dress opens it, the Off Shoulder piece follows.
 * Anything not named here comes after these in id order, so a new garment
 * appears without an edit.
 */
const DISPLAY_ORDER = [
  "waist-cut-out-dress",
  "asymmetric-cut-out-dress",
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
/*
 * NAME OVERRIDES
 *
 * products.name cannot be written by the site: the anon key is blocked by
 * RLS — a PATCH answers 200 with an empty body and changes no rows. So the
 * display name is overridden here, exactly as HOUSE_PRICE overrides the
 * price in lib/pricing.ts.
 *
 * The one-shoulder piece with the waist cut-out still reads "Asymmetric
 * Cut Out Dress" in the catalogue. Its neckline is off-shoulder, and the
 * name it should carry is "Off Shoulder Cut Out Dress". The slug stays as
 * it is, because the slug is the live URL.
 *
 * Delete the entry once products.name is updated in Supabase; the
 * catalogue's own name then takes over with no other change.
 */
const NAME_OVERRIDES: Record<string, string> = {
  "asymmetric-cut-out-dress": "Off Shoulder Cut Out Dress",
};

export function displayName(product: {
  slug: string;
  name: string;
}): string {
  return NAME_OVERRIDES[product.slug] ?? product.name;
}

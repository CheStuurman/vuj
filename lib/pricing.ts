/*
 * THE HOUSE PRICE
 *
 * Every garment on the shop sells for one price: R1,299.99. The catalogue
 * has not caught up, and cannot yet.
 *
 * products.price is still a bigint, so 1299.99 cannot be stored in it at
 * all — Postgres rejects the value outright ("invalid input syntax for
 * type bigint: 1299.99") rather than rounding it. Widening the column is
 * DDL, and the site runs on the anon key, which RLS stops from writing to
 * public.products at all: an update returns 200 with an empty body and
 * changes nothing. So the price has to be applied in code until
 * supabase/migrations/20261015000000_set_garment_price.sql is run.
 *
 * It is applied in exactly one place — effectivePrice() below — and read
 * by both sides that matter:
 *
 *   getProducts()  what the shop shows and what /api/products reports
 *   resolveLines() what a bag is checked against, and what is written to
 *                  the order and its lines
 *
 * Keeping it to one function is what stops the bag quoting a price the
 * order API would then refuse as stale.
 *
 * WHEN THE MIGRATION IS APPLIED: set HOUSE_PRICE to null. The catalogue's
 * own prices take over and this file becomes inert; nothing else changes.
 */
export const HOUSE_PRICE: number | null = 1299.99;

/*
 * The price a garment is sold at. Falls back to whatever the row says, so
 * clearing HOUSE_PRICE restores per-product pricing with no other edit.
 */
export function effectivePrice(row: { price: unknown }): number {
  return HOUSE_PRICE ?? Number(row.price);
}

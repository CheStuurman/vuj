import {
  allowedShippingPrices,
  estimateParcelWeight,
} from "./shipping";

/*
 * What the customer is charged, in one place.
 *
 * Two numbers decide it and neither belongs to the browser: the
 * garments and the freight.
 *
 * The garments are priced in orders.ts, where every line is checked
 * against the catalogue before an order row is written, and the row's
 * subtotal is then held to those prices by a trigger on order_items
 * (supabase/migrations/20261015000002_compute_order_subtotals.sql).
 * That is why this module can charge the stored subtotal: it is the
 * shop's own number rather than the browser's. The order's lines
 * themselves cannot be read here to re-price them — row level
 * security withholds order_items from the shop's own public key —
 * which is the other reason the subtotal has to be trustworthy at
 * the point it is written.
 *
 * The freight used to arrive from the browser and be checked only for
 * being a positive number, so a hand-written request could pay almost
 * nothing for delivery. It now has to be a price on the rate card.
 *
 * Cents throughout: money that has been through a float is how a
 * checkout ends up asking for R6,719.97 instead of R6,719.98.
 */

/*
 * The parts of an order this module reads. Kept structural rather
 * than importing the order type so the webhook, which only wants a
 * yes/no, does not have to load the order service.
 */
export interface ChargeOrder {
  subtotal: number | string | null;
  order_items?: { quantity: number | null }[] | null;
}

function subtotalCents(order: ChargeOrder): number {
  return Math.round(Number(order.subtotal) * 100);
}

/*
 * VAT, at 15%, and it is INCLUDED in the price the shop shows — R1,299.99
 * is what the customer pays, of which R195.00 is VAT and R1,104.99 is the
 * goods. So tax is extracted from the total rather than added to it: the
 * charged amount never moves because of this, and the summary reads
 * Subtotal (net) + Shipping + Duties + Taxes = Total (the price).
 *
 * The split follows the shop's own arithmetic — 15% of the gross, the
 * figure quoted for a garment — rather than a VAT-exclusive rebase.
 */
export const TAX_RATE = 0.15;

export function dutiesCents(): number {
  // Local sales carry no import duty.
  return 0;
}

/** The VAT inside a gross (tax-inclusive) amount, in cents. */
export function vatInsideCents(grossCents: number): number {
  return Math.round(grossCents * TAX_RATE);
}

/** The goods' net value once the VAT above is taken out, in cents. */
export function netOfVatCents(grossCents: number): number {
  return grossCents - vatInsideCents(grossCents);
}

/*
 * The parcel's estimated weight, rebuilt from the order's lines. The
 * rates are flat today, so this changes nothing yet — it is here so
 * that the day a per-kg rate appears, the check still matches what
 * the calculator quoted.
 */
function orderWeightKg(order: ChargeOrder): number {
  const items = (order.order_items ?? []).map((item) => ({
    quantity: Number(item?.quantity) || 0,
  }));

  return estimateParcelWeight(items).weightKg;
}

function rateCardCents(order: ChargeOrder): number[] {
  return allowedShippingPrices(orderWeightKg(order)).map((price) =>
    Math.round(price * 100)
  );
}

/*
 * The amount to charge, in cents, for the shipping price the browser
 * asked for — or null when that price is not on the rate card at all.
 * Null is a refusal, never a zero: the old fallback to "no freight"
 * was the hole this closes.
 */
export function resolveChargeCents(
  order: ChargeOrder,
  requestedShipping: unknown
): number | null {
  const shipping = Number(requestedShipping);
  const shippingCents = Math.round(shipping * 100);

  if (
    !Number.isFinite(shipping) ||
    !rateCardCents(order).includes(shippingCents)
  ) {
    return null;
  }

  /*
   * VAT is inside the goods' price, so the charge is the price plus the
   * freight — the tax split is a presentation of the same money.
   */
  return subtotalCents(order) + shippingCents;
}

/*
 * Every amount this order could legitimately have been charged.
 *
 * PayFast's ITN says what was paid and not what the freight was, so
 * the webhook matches the received amount against each real
 * combination of this order's subtotal and the rate card. A made-up
 * amount matches nothing and the ITN is refused, as before.
 */
export function acceptableChargeCents(order: ChargeOrder): number[] {
  const goods = subtotalCents(order);

  return rateCardCents(order).map(
    (shippingCents) => goods + shippingCents
  );
}

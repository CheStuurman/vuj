/*
 * Shipping estimate service.
 *
 * Rate-card based (no live carrier APIs). Uses typical
 * The Courier Guy (local, South Africa) and DHL
 * (international) pricing so the checkout can show a
 * shipping estimate instantly.
 *
 * The logic is kept behind small functions so live carrier
 * API calls (Courier Guy REST API / DHL API) can be swapped
 * in later without touching the UI.
 */

export type ShippingZone = "local" | "international";

export type ShippingCarrier = "The Courier Guy" | "DHL";

export interface ShippingOption {
  id: string;
  carrier: ShippingCarrier;
  service: string;
  /** Estimated price in ZAR. */
  price: number;
  /** Delivery time range in business days. */
  etaDays: [number, number];
  /** True when this is the cheapest option for its zone. */
  isBest: boolean;
}

export interface ParcelEstimate {
  weightKg: number;
  itemCount: number;
}

/*
 * Products do not have a weight column yet, so every
 * garment is assumed to weigh roughly 0.5 kg plus a
 * fixed packaging allowance.
 */
const WEIGHT_PER_ITEM_KG = 0.5;
const PACKAGING_WEIGHT_KG = 0.25;

/*
 * The Courier Guy — local South Africa (flat national rates).
 *
 * R120 is the confirmed national flat rate. Overnight is priced at
 * R125 so the gateway fee on the freight is recovered rather than
 * absorbed: 2.9% of R120 = R3.48, plus a share of the R1.
 *
 * base: flat delivery charge, perKg: not charged (flat rate).
 */
const COURIER_GUY_RATES = {
  overnight: { base: 125, perKg: 0 },
  economy: { base: 120, perKg: 0 },
} as const;

/*
 * DHL — international (flat rate).
 */
const DHL_RATES = {
  international: { base: 1650, perKg: 0 },
} as const;

export function estimateParcelWeight(
  cart: { quantity: number }[]
): ParcelEstimate {
  const itemCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const raw =
    itemCount === 0
      ? 0
      : itemCount * WEIGHT_PER_ITEM_KG + PACKAGING_WEIGHT_KG;

  const weightKg = Math.round(raw * 10) / 10;

  return { weightKg, itemCount };
}

function priceFor(
  base: number,
  perKg: number,
  weightKg: number
): number {
  return Math.round(base + perKg * weightKg);
}

function markBest(
  options: ShippingOption[]
): ShippingOption[] {
  let bestIndex = 0;

  for (let i = 1; i < options.length; i++) {
    if (options[i].price < options[bestIndex].price) {
      bestIndex = i;
    }
  }

  return options.map((option, index) => ({
    ...option,
    isBest: index === bestIndex,
  }));
}

export function getLocalShippingOptions(
  weightKg: number
): ShippingOption[] {
  const overnight = priceFor(
    COURIER_GUY_RATES.overnight.base,
    COURIER_GUY_RATES.overnight.perKg,
    weightKg
  );

  const economy = priceFor(
    COURIER_GUY_RATES.economy.base,
    COURIER_GUY_RATES.economy.perKg,
    weightKg
  );

  return markBest([
    /*
     * Complimentary ground delivery — the shop's standing offer within
     * South Africa, and the price the checkout actually sends: it has no
     * carrier picker because there is nothing to choose, and it shows
     * "Free" on the summary beside a shipping amount of zero.
     *
     * It has to be ON the card, not just true in policy. The card is what
     * the server refuses amounts against — lib/services/charge.ts charges
     * an order only when its freight is a price the card recognises — and
     * with the paid Courier Guy rates as the only entries, the checkout's
     * own zero was refused as a delivery option that no longer existed.
     * No Paystack transaction was ever created: every attempt died at
     * /api/paystack/initialize with a 400 before the customer saw a
     * payment page. A price of zero is an offer, not a missing value.
     */
    {
      id: "complimentary-ground",
      carrier: "The Courier Guy",
      service: "Ground",
      price: 0,
      etaDays: [3, 4],
      isBest: false,
    },
    {
      id: "courier-guy-economy",
      carrier: "The Courier Guy",
      service: "Economy",
      price: economy,
      etaDays: [3, 4],
      isBest: false,
    },
    {
      id: "courier-guy-overnight",
      carrier: "The Courier Guy",
      service: "Overnight",
      price: overnight,
      etaDays: [1, 2],
      isBest: false,
    },
  ]);
}


export function getInternationalShippingOptions(
  weightKg: number
): ShippingOption[] {
  const price = priceFor(
    DHL_RATES.international.base,
    DHL_RATES.international.perKg,
    weightKg
  );

  return markBest([
    {
      id: "dhl-international",
      carrier: "DHL",
      service: "Express International Delivery",
      price,
      etaDays: [2, 5],
      isBest: false,
    },
  ]);
}

export function getShippingOptions(
  zone: ShippingZone,
  weightKg: number
): ShippingOption[] {
  return zone === "local"
    ? getLocalShippingOptions(weightKg)
    : getInternationalShippingOptions(weightKg);
}

/*
 * Every amount the rate card can charge for one parcel.
 *
 * The payment routes check the shipping price that arrived from the
 * browser against this list, so a hand-written request cannot invent
 * its own freight price. Both zones are included because the Local /
 * International choice belongs to the customer, and the rates stay
 * defined in one place — here.
 */
export function allowedShippingPrices(weightKg: number): number[] {
  return [
    ...getLocalShippingOptions(weightKg),
    ...getInternationalShippingOptions(weightKg),
  ].map((option) => option.price);
}

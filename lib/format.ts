/*
 * Rand formatting for every price the customer sees.
 *
 * Garment prices are R1,299.99 — grouped thousands, a dot for the decimal
 * separator, always two decimals. An explicit locale is used instead of a
 * bare toLocaleString() because the bare form follows the visitor's browser
 * locale: an en-ZA browser renders the same amount as "3 299,99" and a
 * German one as "3.299,99". One format, on every surface.
 */

const AMOUNT = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format a Rand amount, e.g. 1299.99 -> "R 1,299.99", 120 -> "R 120.00".
 *
 * An amount can arrive as a string as well as a number: PostgREST is not
 * obliged to hand a numeric column over as a JSON number, and
 * products.price became numeric when every garment moved to R1,299.99.
 * Without the Number() here a string renders as "R 0.00", which is a
 * price nobody would question and nobody would buy.
 */
export function formatZAR(amount: number | string): string {
  const value = Number(amount);

  return `R ${AMOUNT.format(Number.isFinite(value) ? value : 0)}`;
}

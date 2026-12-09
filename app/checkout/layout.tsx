import type { Metadata } from "next";

/*
 * Checkout is a step in a transaction, not a destination. A result for it
 * would drop a stranger into a form with an empty bag, so it is kept out of
 * the index entirely.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function CheckoutLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

import type { Metadata } from "next";

/*
 * The bag is a customer's own state, not a page: indexed, it is an empty bag
 * competing with the shop in results. /cart is a client component, so the
 * noindex lives in this layer.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function CartLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

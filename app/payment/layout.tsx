import type { Metadata } from "next";

/*
 * The gateway hand-off and its return page are the middle and the end of one
 * payment. Neither means anything to a crawler — /payment without an order id
 * just alerts "Missing order" — so both are noindex.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function PaymentLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

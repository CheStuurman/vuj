import type { Metadata } from "next";

/*
 * The shop page is a client component — it holds the grid, the hover state and
 * the cart — and a client component cannot export metadata. So the title and
 * description for /shop live here, which is what Google reads for the result
 * and what the browser tab carries.
 *
 * Before this every page in the shop had the site name and nothing else, so
 * results read "Vúj" for the shop, the product, the policies and all. This is
 * the smallest layer that gives each of them its own line.
 */
export const metadata: Metadata = {
  title: "Shop",
  description:
    "The collection: floor-length gowns and cut-out dresses, made in Cape Town.",
  alternates: { canonical: "/shop" },
  openGraph: {
    type: "website",
    siteName: "Vújlabel",
    title: "Shop | Vújlabel",
    description:
      "The collection: floor-length gowns and cut-out dresses, made in Cape Town.",
    url: "/shop",
  },
};

export default function ShopLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

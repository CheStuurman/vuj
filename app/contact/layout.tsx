import type { Metadata } from "next";

/*
 * /contact is a client component, so its title and description live here.
 * This is the page most likely to appear as the "Contact" line under a
 * result, and it had nothing of its own to show.
 */
export const metadata: Metadata = {
  title: "Contact",
  description:
    "Questions about an order, a piece or a fitting: reach Vújlabel in Cape Town.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

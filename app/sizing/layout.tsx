import type { Metadata } from "next";

/*
 * /sizing is a client component too. It answers one search — how this label
 * sizes — so it gets the description for it.
 */
export const metadata: Metadata = {
  title: "Sizing",
  description:
    "Measurements and fit for the gowns, and how to choose a size.",
  alternates: { canonical: "/sizing" },
};

export default function SizingLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

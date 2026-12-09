import type { Metadata } from "next";

import Link from "next/link";

/*
 * The title and description Google prints for this page — one line of the
 * result, in place of the site name every page used to inherit.
 */
export const metadata: Metadata = {
  title: "Policies",
  description:
    "Returns, privacy and terms for Vúj, in one place.",
  alternates: { canonical: "/policy" },
};


import LegalPage from "../../components/LegalPage";

/*
 * The index the footer's three policy links used to point at.
 *
 * It held returns, privacy and terms in one column; they are now three pages
 * of their own — /returns, /terms and /privacy — wearing the same shell and
 * in the same order their footer runs them. This page stays because it is
 * the address that has already been shared, and a link that lands on a list
 * of the three is better than one that lands on a redirect to whichever of
 * them we picked.
 */

const entries = [
  {
    href: "/returns",
    title: "Returns & Exchanges",
    note: "Fourteen days from delivery, unworn, with the tags still attached.",
  },
  {
    href: "/terms",
    title: "Terms & Conditions",
    note: "Orders, prices, payment, delivery and liability.",
  },
  {
    href: "/privacy",
    title: "Privacy Policy",
    note: "What we hold, who processes it, your rights, and the cookies we do not set.",
  },
];

export default function PolicyPage() {
  return (
    <LegalPage title="Policy">
      {entries.map((entry) => (
        <div key={entry.href} className="pb-[27px]">

          <h2 className="pb-[7px] text-[80%] uppercase leading-[1.25]">
            <Link
              href={entry.href}
              className="text-black  hover:text-[var(--accent)]"
            >
              {entry.title}
            </Link>
          </h2>

          <p className="text-[13px] leading-[1.5] text-[var(--ink-muted)]">
            {entry.note}
          </p>

        </div>
      ))}
    </LegalPage>
  );
}

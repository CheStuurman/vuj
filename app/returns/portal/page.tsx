import type { Metadata } from "next";

import ReturnsPortalClient from "./ReturnsPortalClient";

/*
 * The returns portal — the page the footer's "Returns Portal" entry means.
 *
 * It is the same first step as the reference's Loop lookup: the order number
 * and the email that paid for it, answered with the pieces and whether the
 * fourteen-day window is still open, then a return started from the order
 * itself rather than from a blank email.
 *
 * noindex: a lookup form with nothing behind it is not a page anyone should
 * arrive at from a search result, and the policy page is the one that should
 * rank for returns questions.
 */
export const metadata: Metadata = {
  title: "Returns portal",
  description:
    "Look up an order and start a return within 14 days of delivery.",
  robots: { index: false, follow: true },
};

export default function ReturnsPortalPage() {
  return <ReturnsPortalClient />;
}

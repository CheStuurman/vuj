"use client";

import Link from "next/link";

import { useSubscribe } from "@/context/SubscribeContext";

/*
 * The footer.
 *
 * Colleen Allen's, structurally: one <footer>, a flex row with
 * justify-content: space-between, holding two lists of links — the first
 * flush left with the terms and the contact, the second flush right with the
 * newsletter and the imprint. Theirs, from the theme:
 *
 *   footer { display:flex; justify-content:space-between; gap:2em;
 *            padding:1.5em 2em 1.75em }
 *   footer > ul { display:flex; width:100%; gap:3em }
 *   footer > ul:first-child { justify-content:flex-start }
 *   footer > ul:last-child  { justify-content:flex-end }
 *
 * which is what the classes below reproduce: 24px 32px 28px of padding, a
 * 2em gap between the two lists, 3em between items, the row wrapping on a
 * phone where two lists of nowrap items cannot share 390px.
 *
 * Their second list carries the newsletter button that opens the popup, so
 * this one does too — the drawer it opens is the same one the line under the
 * hero opens, mounted once in the layout.
 *
 * The order is theirs exactly: Contact, Returns Portal, Returns Policy, EU
 * Contract Withdrawl, Terms & Conditions, Privacy Policy — then, in the
 * second list, Subscribe to Newsletter, Instagram and the imprint as
 * "© Vúj 2026" rather than "© 2026 Vúj", because that is the order their
 * imprint reads in.
 *
 * Two of those entries are ours rather than pages we have: their Returns
 * Portal is an external platform, so ours is the email that starts a return,
 * and their EU withdrawal page is a Shopify template while ours is the 14-day
 * window stated on /returns. Both are linked under their names so the row
 * reads as a customer expects it to.
 */

const footerLink =
  "cursor-pointer text-[13px] leading-[1.25] whitespace-nowrap  hover:text-[var(--accent)]";

export default function SiteFooter() {
  const { openSubscribe } = useSubscribe();

  return (
    <footer
      className="
        mt-auto
        flex
        w-full
        flex-col
        gap-4
        bg-white
        px-5
        pb-7
        pt-6
        text-black

        sm:flex-row
        sm:items-baseline
        sm:justify-between
        sm:gap-8
        sm:px-8
      "
    >
      <ul className="flex flex-wrap gap-x-8 gap-y-2 sm:justify-start">
        <li>
          <Link href="/contact" className={footerLink}>
            Contact
          </Link>
        </li>

        {/*
         * Theirs is an external returns platform (loopreturns). We have no
         * portal, so the portal is the email that starts a return — the same
         * address the returns page gives — and the policy sits beside it under
         * its own name, in their order.
         */}
        <li>
          <a
            href="mailto:info@vujlabel.com?subject=Return%20request"
            className={footerLink}
          >
            Returns Portal
          </a>
        </li>

        <li>
          <Link href="/returns" className={footerLink}>
            Returns Policy
          </Link>
        </li>

        {/*
         * Their EU withdrawal page is Shop's own template. Ours is the 14-day
         * window stated on /returns, which is what a European customer is
         * owed — the same page, under their name for it.
         */}
        <li>
          <Link href="/returns" className={footerLink}>
            EU Contract Withdrawl
          </Link>
        </li>

        <li>
          <Link href="/terms" className={footerLink}>
            Terms &amp; Conditions
          </Link>
        </li>

        <li>
          <Link href="/privacy" className={footerLink}>
            Privacy Policy
          </Link>
        </li>
      </ul>

      <ul className="flex flex-wrap items-baseline gap-x-8 gap-y-2 sm:justify-end">
        <li>
          <button type="button" onClick={openSubscribe} className={footerLink}>
            Subscribe to Newsletter
          </button>
        </li>

        {/*
         * Their second list runs Subscribe to Newsletter, Instagram, then the
         * imprint. Same order here, and the account is the one the contact
         * page already links: instagram.com/vujlabel.
         */}
        <li>
          <a
            href="https://www.instagram.com/vujlabel"
            target="_blank"
            rel="noopener noreferrer"
            className={footerLink}
          >
            Instagram
          </a>
        </li>

        <li className="text-[13px] leading-[1.25] whitespace-nowrap text-[var(--ink-muted)]">
          &copy; Vúj {new Date().getFullYear()}
        </li>
      </ul>
    </footer>
  );
}

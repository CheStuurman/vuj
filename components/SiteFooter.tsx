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
 * The order is theirs exactly, minus the EU withdrawal page this shop does
 * not have: Contact, Returns Portal, Returns Policy, Terms & Conditions,
 * Privacy Policy — then, in the second list, Subscribe to Newsletter,
 * Instagram and the imprint as "© Vúj 2026" rather than "© 2026 Vúj", which
 * is the order their imprint reads in. The imprint is a <p> inside the list,
 * as theirs is, not a list item.
 *
 * Their Returns Portal is an external platform, so ours is the email that
 * starts a return — the same address the returns page gives — linked under
 * their name for it so the row reads as a customer expects.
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
        items-end
        justify-between
        gap-6
        bg-white
        px-5
        pb-7
        pt-6
        text-black

        sm:gap-8
        sm:px-8
      "
    >
      {/*
       * Below sm these are two columns side by side, each stacked — the same
       * shape the reference has at 390px: the policy links down the left, the
       * newsletter above Instagram above the imprint down the right, both
       * columns ending on the same baseline. From sm up each becomes a row
       * again, flush left and flush right.
       */}
      <ul className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-2">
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

      <ul className="flex flex-col items-end gap-4 text-right sm:flex-row sm:flex-wrap sm:justify-end sm:gap-x-8 sm:gap-y-2">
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

        {/*
         * The imprint is a <p> inside the list in their markup, not an <li> —
         * "© Colleen Allen 2026", name first. Ours reads the same way.
         */}
        <p className="text-[13px] leading-[1.25] whitespace-nowrap text-[var(--ink-muted)]">
          &copy; Vúj {new Date().getFullYear()}
        </p>
      </ul>
    </footer>
  );
}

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
 * The links are ours, not theirs: their list is returns, EU withdrawal and
 * terms, which are Shopify pages we do not have, so the three policy entries
 * point at our single policy page under their names. Instagram is theirs too,
 * but we have an account — the one the contact page links — so it goes in the
 * same slot, between the newsletter and the imprint.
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
         * Their list is Returns Portal, Returns Policy, EU Contract
         * Withdrawl, Terms & Conditions, Privacy Policy. Ours are three
         * pages of their own — app/returns, app/terms and app/privacy — and
         * nothing sits behind them: there is no returns portal, and no EU
         * withdrawal form, so a dead link would be worse than an absent one.
         */}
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
          &copy; {new Date().getFullYear()} VÚJ
        </li>
      </ul>
    </footer>
  );
}

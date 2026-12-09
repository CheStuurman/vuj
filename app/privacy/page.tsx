import type { Metadata } from "next";

import LegalPage, { LegalLink, type LegalBlock } from "../../components/LegalPage";

/*
 * The title and description Google prints for this page — one line of the
 * result, in place of the site name every page used to inherit.
 */
export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What this site does with an email address and an order: no accounts, no advertising, no analytics, no cookies.",
  alternates: { canonical: "/privacy" },
};


/*
 * Privacy, in their shape — colleenallen.com/pages/privacy-policy: numbered
 * ground covered in order, ending in contact. Ours covers what this site
 * actually does, which is a shorter list than theirs: no accounts, no
 * advertising, no analytics, no cookies.
 *
 * The processors named here are the ones in the code, not a list copied from
 * a template: Supabase holds the order rows (lib/services/orders.ts),
 * Paystack and PayFast take the money (app/api/paystack, app/api/payfast),
 * and Brevo holds the newsletter list (app/api/subscribe).
 *
 * The Cookies section is deliberately inside this page rather than a page of
 * its own: the honest answer is "none", and a whole page for none would be
 * noise. It says what the bag actually is — browser storage, not a cookie —
 * and what happens on the payment providers' own pages.
 */

const blocks: LegalBlock[] = [
  {
    heading: "Who we are",
    paragraphs: [
      "VÚJ is a womenswear label working from South Africa, and this site is ours. For anything in this policy, or to exercise any of the rights below, write to us at info@vujlabel.com.",
    ],
  },
  {
    heading: "What we collect",
    paragraphs: [
      "When you order, you give us your name, email address, phone number and the address the parcel goes to, along with the pieces you have chosen. If you write to us, we keep the message so we can answer it.",
      "We do not ask for an account, a password or a date of birth, and no card number ever reaches this site: payments are entered on Paystack's or PayFast's own pages.",
    ],
  },
  {
    heading: "Why we hold it",
    bullets: [
      "To take payment and confirm the order.",
      "To pack the order and get it to you, which means passing your name, address and phone number to the courier.",
      "To answer a question, arrange a return or put right something that went wrong.",
      "To send the newsletter — only if you asked for it, and only until you unsubscribe.",
    ],
  },
  {
    heading: "Who processes it",
    paragraphs: [
      "We use four services, and each of them holds only what its job needs:",
    ],
    bullets: [
      "Supabase — the order records, including what was ordered and where it went.",
      "Paystack — card, Apple Pay and Google Pay payments.",
      "PayFast — instant EFT payments.",
      "Brevo — the newsletter list, if you joined it.",
    ],
  },
  {
    paragraphs: [
      "Each is a processor acting on our instructions, and none of them is allowed to use your details for its own marketing. Some of them hold data outside South Africa, which means your details may be transferred to and stored in another country under that provider's own safeguards.",
    ],
  },
  {
    heading: "How long we keep it",
    paragraphs: [
      "Order records are kept for as long as tax and accounting rules require us to keep them, and for as long as we might need them to deal with a return or a query about that order. A newsletter address is kept until you unsubscribe, and then only as a record that you did.",
    ],
  },
  {
    heading: "Your rights",
    paragraphs: [
      "Under the Protection of Personal Information Act you may ask us for a copy of what we hold about you, ask us to correct it, ask us to delete anything we are not required to keep, and withdraw a consent you gave us — unsubscribing from the newsletter, for instance.",
      "Write to info@vujlabel.com and we will answer within 30 days. If you are not satisfied with our answer you may take it to the Information Regulator of South Africa.",
    ],
  },
  {
    heading: "Cookies",
    paragraphs: [
      "This site sets no cookies. There is no analytics, no advertising pixel and no third-party script on any page — you can check: nothing in the site writes a cookie.",
      "Your shopping bag is kept in your own browser's local storage, along with a note of whether you have already been shown the newsletter panel. Neither leaves your device until you check out. They are strictly necessary for the bag to work, which is why there is no consent prompt to click: there is nothing to consent to.",
      "When you pay, you are on Paystack's or PayFast's own page, and those pages set their own cookies under their own privacy policies. That is outside this site and outside this policy.",
      "You can clear site data in any browser's settings. Your bag will empty, and the newsletter panel will offer itself once more; browsing and ordering still work.",
      "If we ever add analytics or advertising, this section will be rewritten and a consent prompt added before anything is set.",
    ],
  },
  {
    heading: "Changes",
    paragraphs: [
      "If this policy changes, the version on this page is the current one, and it applies from the moment it is posted.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      <>
        Anything about your details, or to use any of the rights above:{" "}
        <LegalLink href="mailto:info@vujlabel.com">info@vujlabel.com</LegalLink>
        . Our returns policy is at{" "}
        <LegalLink href="/returns">Returns &amp; Exchanges</LegalLink>.
      </>,
    ],
  },
];

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" blocks={blocks} />;
}

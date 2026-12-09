import type { Metadata } from "next";

import LegalPage, { LegalLink, type LegalBlock } from "../../components/LegalPage";

/*
 * The title and description Google prints for this page — one line of the
 * result, in place of the site name every page used to inherit.
 */
export const metadata: Metadata = {
  title: "Terms",
  description:
    "The terms of sale for Vúj: orders, payment, delivery and the law that applies.",
  alternates: { canonical: "/terms" },
};


/*
 * Terms, in their shape — colleenallen.com/pages/terms: an overview, then
 * numbered sections. Theirs are Shopify's twenty boilerplate sections with
 * the governing law left as "the laws of United States"; this is the same
 * ground covered for a South African label selling through Paystack and
 * PayFast, and it stops at what actually happens here rather than listing
 * sections about accounts and vendors this site does not have.
 */

const blocks: LegalBlock[] = [
  {
    heading: "Overview",
    paragraphs: [
      "This site is run by VÚJ, a womenswear label working from South Africa. By using it, or by ordering from it, you agree to these terms. If you do not agree with them, please do not use the site.",
      "We may change these terms as the label changes; the version on this page is the one that applies.",
    ],
  },
  {
    heading: "Prices and payment",
    paragraphs: [
      "Prices are in South African rand and are shown on each piece and again at checkout. Shipping is calculated at checkout before you pay.",
      "Card payments, Apple Pay and Google Pay are taken by Paystack; instant EFT is taken by PayFast. Your card details are entered with them and never reach this site — we do not see them and cannot store them.",
    ],
  },
  {
    heading: "Orders",
    paragraphs: [
      "An order is an offer to buy. It is accepted when we confirm it, and the pieces remain ours until they are paid for in full. If a piece turns out to be unavailable after you have paid, we will tell you and refund that piece in full.",
    ],
  },
  {
    heading: "Delivery",
    paragraphs: [
      "Orders are packed and dispatched within 2–3 business days. Delivery times depend on where you are and are confirmed at checkout. Any duty or tax charged on arrival is for the recipient.",
    ],
  },
  {
    heading: "Returns",
    paragraphs: [
      <>
        Pieces may be returned within 14 days of delivery, unworn and with
        their tags attached. The conditions, the way to start a return and how
        refunds are paid are set out in{" "}
        <LegalLink href="/returns">Returns &amp; Exchanges</LegalLink>.
      </>,
    ],
  },
  {
    heading: "Photography and text",
    paragraphs: [
      "The photographs, the words and the VÚJ name and mark on this site belong to us. You are welcome to share a link to a page; you may not copy the photography or the text for commercial use without our written permission.",
    ],
  },
  {
    heading: "Liability",
    paragraphs: [
      "Nothing in these terms limits any liability that cannot be limited by law, including for faulty goods. Beyond that, we are not liable for indirect or consequential loss, and our liability for any order is limited to what you paid for it.",
    ],
  },
  {
    heading: "Governing law",
    paragraphs: [
      "These terms are governed by the law of South Africa, and any dispute is for the South African courts.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      <>
        Questions about an order or these terms:{" "}
        <LegalLink href="mailto:info@vujlabel.com">info@vujlabel.com</LegalLink>.
      </>,
    ],
  },
];

export default function TermsPage() {
  return <LegalPage title="Terms & Conditions" blocks={blocks} />;
}

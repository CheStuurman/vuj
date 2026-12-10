import type { Metadata } from "next";

import LegalPage, { LegalLink, type LegalBlock } from "../../components/LegalPage";

/*
 * The title and description Google prints for this page — one line of the
 * result, in place of the site name every page used to inherit.
 */
export const metadata: Metadata = {
  title: "Returns",
  description:
    "Returns within 14 days of delivery: the window, the condition the piece must be in, and how to start one.",
  alternates: { canonical: "/returns" },
};


/*
 * Returns, in their shape — colleenallen.com/pages/order-return-policy:
 * a plain statement of the window and the condition requirements, then the
 * steps. Theirs sends you to a Loop portal to begin; ours begins at
 * /returns/portal, a lookup on the order number and the email that paid for
 * it, so the first paragraph points there.
 *
 * The 14 days and the condition wording are the policy this label already
 * published, kept unchanged.
 */

const blocks: LegalBlock[] = [
  {
    paragraphs: [
      <>
        Returns begin in the{" "}
        <LegalLink href="/returns/portal">returns portal</LegalLink>: enter your
        order number and the email you paid with, and it will show the pieces
        on the order and whether it is still inside the window.
      </>,
      "Pieces bought from this site may be returned within 14 days of delivery. They must come back unworn and unwashed, with every original tag and label still attached and in the packaging they arrived in.",
    ],
  },
  {
    heading: "What we can accept",
    paragraphs: [
      "A return is accepted when the piece is all of the following:",
    ],
    bullets: [
      "Unworn, unwashed and unaltered.",
      "With all original tags and labels attached.",
      "Packed so that it cannot be damaged on its way back to us.",
    ],
  },
  {
    paragraphs: [
      "A piece that arrives back worn, washed, damaged or without its tags cannot be accepted, and it will be sent back to you.",
    ],
  },
  {
    heading: "How to start a return",
    paragraphs: [
      <>
        Email <LegalLink href="mailto:info@vujlabel.com">info@vujlabel.com</LegalLink>{" "}
        from the address the order was placed with, quoting the order number
        and the piece you want to return. We will reply with the address to
        send it to and anything else we need.
      </>,
      "Please do not send anything back before you have that reply — a parcel that arrives unannounced cannot be matched to an order.",
    ],
  },
  {
    heading: "Refunds",
    paragraphs: [
      "Once the piece is back with us and has been checked, the refund goes to the method that paid for it: a card through Paystack, or an instant EFT through PayFast. We email you when it has been issued.",
      "The original shipping is not refunded unless the piece was faulty or was not the one you ordered.",
    ],
  },
  {
    heading: "Exchanges",
    paragraphs: [
      "Pieces are made in small numbers, so we cannot promise a size will still be there by the time a return reaches us. Ask for an exchange in your email and we will tell you what is available in that size; if it has gone, the return is refunded and you can order again.",
    ],
  },
  {
    heading: "Faulty or incorrect pieces",
    paragraphs: [
      "If a piece arrives faulty, or is not the one you ordered, write to us within 14 days of delivery. We will cover the return postage and either replace the piece or refund it in full, including the shipping.",
    ],
  },
  {
    heading: "Questions",
    paragraphs: [
      <>
        Anything unclear, ask before you post anything:{" "}
        <LegalLink href="mailto:info@vujlabel.com">info@vujlabel.com</LegalLink>.
      </>,
    ],
  },
];

export default function ReturnsPage() {
  return <LegalPage title="Returns & Exchanges" blocks={blocks} />;
}

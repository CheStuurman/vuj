import crypto from "crypto";
import { NextResponse } from "next/server";

import { acceptableChargeCents } from "@/lib/services/charge";
import { getOrder, markOrderPaid } from "@/lib/services/orders";
import { orderIdFrom } from "@/lib/services/paystack";
import { sendOrderConfirmationEmail } from "@/lib/services/brevo";

/*
 * Paystack's webhook.
 *
 * Until now a payment was only ever recorded when the customer's browser came
 * back to /payment/success and the page called /api/paystack/verify. A
 * customer who paid and then closed the tab — or lost signal on the redirect —
 * had been charged, and the order sat unpaid until someone re-verified it by
 * hand. Paystack posts charge.success here whether or not anyone comes back,
 * so the order records its own payment.
 *
 * Two things are checked before anything is written:
 *
 *   the signature  x-paystack-signature is an HMAC-SHA512 of the raw request
 *                  body, keyed with the secret key. Without it anyone who
 *                  found this URL could mark orders paid.
 *   the amount     matched against every legitimate subtotal-plus-freight
 *                  combination for that order, the same test the PayFast ITN
 *                  uses — a made-up amount marks nothing.
 *
 * Every path answers 200 once the signature is good, including "order not
 * found" and "amount does not match": a non-2xx makes Paystack retry the same
 * event for hours, and there is nothing to gain by retrying a decision that
 * will not change. The refusal is logged instead.
 */

/** Constant-time compare of two hex digests. */
function sameDigest(a: string, b: string): boolean {
  if (a.length !== b.length) return false;

  let difference = 0;

  for (let i = 0; i < a.length; i += 1) {
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return difference === 0;
}

export async function POST(req: Request) {
  const raw = await req.text();

  const secret = process.env.PAYSTACK_SECRET_KEY ?? "";
  const signature = req.headers.get("x-paystack-signature");

  if (!secret || !signature) {
    return NextResponse.json(
      { error: "Missing signature." },
      { status: 401 }
    );
  }

  const expected = crypto
    .createHmac("sha512", secret)
    .update(raw)
    .digest("hex");

  if (!sameDigest(signature.trim().toLowerCase(), expected)) {
    console.error("Paystack webhook: bad signature.");

    return NextResponse.json(
      { error: "Invalid signature." },
      { status: 401 }
    );
  }

  let event: {
    event?: string;
    data?: { reference?: string; amount?: number; status?: string };
  };

  try {
    event = JSON.parse(raw);
  } catch {
    /* The signature was good, so this is our own body being unreadable. */
    return NextResponse.json({ received: true });
  }

  if (event.event !== "charge.success") {
    return NextResponse.json({ received: true });
  }

  const reference = event.data?.reference;
  const paidCents = Number(event.data?.amount);

  if (!reference || !Number.isFinite(paidCents)) {
    return NextResponse.json({ received: true });
  }

  try {
    const order = await getOrder(orderIdFrom(reference));

    if (order.status === "paid") {
      return NextResponse.json({ received: true, alreadyPaid: true });
    }

    if (!acceptableChargeCents(order).includes(paidCents)) {
      console.error(
        `Paystack webhook: amount ${paidCents} does not match order ${reference}.`
      );

      return NextResponse.json({ received: true });
    }

    await markOrderPaid(order.id);

    try {
      await sendOrderConfirmationEmail(order);
    } catch (emailError) {
      console.error(
        `Order confirmation email failed for order ${order.id}:`,
        emailError
      );
    }

    return NextResponse.json({ received: true, orderId: order.id });
  } catch (error) {
    /*
     * An order id that is not in the catalogue of orders, or a database that
     * refused the update — see the note on markOrderPaid. Logged rather than
     * retried.
     */
    console.error("Paystack webhook:", error);

    return NextResponse.json({ received: true });
  }
}

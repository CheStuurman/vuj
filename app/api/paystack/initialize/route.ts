import { NextResponse } from "next/server";

import { initializeTransaction, referenceFor } from "@/lib/services/paystack";
import { resolveChargeCents } from "@/lib/services/charge";
import { getOrder } from "@/lib/services/orders";
import { appUrlFor } from "@/lib/app-url";

export async function POST(req: Request) {
  try {
    const { orderId, shippingAmount } = await req.json();

    if (!orderId) {
      return NextResponse.json(
        { error: "Missing order ID." },
        { status: 400 }
      );
    }

    const order = await getOrder(orderId);

    /*
     * The amount is rebuilt from the order's own subtotal — written
     * from catalogue prices when the order was created — plus a price
     * from the rate card, never from the totals the browser sent.
     */
    const chargeCents = resolveChargeCents(order, shippingAmount);

    if (chargeCents === null) {
      return NextResponse.json(
        {
          error:
            "That delivery option is not available any more. Please reload the page and choose delivery again.",
        },
        { status: 400 }
      );
    }

    const transaction = await initializeTransaction({
      email: order.customer_email,
      amountInRands: chargeCents / 100,
      /*
       * Unique per attempt, and still resolvable to the order: a retry after
       * a declined card or a closed tab is a new attempt, and Paystack will
       * not accept an old reference twice. See referenceFor.
       */
      reference: referenceFor(String(order.id)),
      callbackUrl: appUrlFor("/payment/success"),
    });

    return NextResponse.json({
      accessCode: transaction.accessCode,
      authorizationUrl: transaction.authorizationUrl,
      reference: transaction.reference,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Unable to initialize payment.",
      },
      {
        status: 500,
      }
    );
  }
}

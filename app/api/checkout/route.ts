import { NextResponse } from "next/server";
import {
  generatePaymentData,
  payfastHost,
} from "../../../lib/services/payfast";
import { resolveChargeCents } from "../../../lib/services/charge";
import { getOrder } from "../../../lib/services/orders";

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

    const payment = generatePaymentData({
      paymentId: String(order.id),
      amount: chargeCents / 100,
      itemName: `VÚJ Order #${order.id}`,
      customerFirstName: order.customer_first_name,
      customerLastName: order.customer_last_name,
      customerEmail: order.customer_email,
    });

    return NextResponse.json({
      gateway: payfastHost(),
      fields: payment,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Unable to create payment.",
      },
      {
        status: 500,
      }
    );
  }
}
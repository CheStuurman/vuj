import { NextResponse } from "next/server";

import { orderIdFrom, verifyTransaction } from "@/lib/services/paystack";
import { resolveChargeCents } from "@/lib/services/charge";
import {
  getOrder,
  markOrderPaid,
} from "@/lib/services/orders";
import { sendOrderConfirmationEmail } from "@/lib/services/brevo";

export async function POST(req: Request) {
  try {
    const { orderId, shippingAmount } = await req.json();

    if (!orderId) {
      return NextResponse.json(
        { error: "Missing order ID." },
        { status: 400 }
      );
    }

    /*
     * The id the success page holds is the Paystack reference — the order id
     * plus the attempt it belongs to — so the transaction is verified under
     * what Paystack was given, and the order is looked up by the id inside
     * it. Both come from one place: orderIdFrom.
     */
    const reference = String(orderId);
    const order = await getOrder(orderIdFrom(reference));
    const transaction = await verifyTransaction(reference);

    /*
     * The amount the payment was started with, rebuilt the same way:
     * the order's own subtotal, plus a price from the rate card.
     * Paystack reports the amount in the currency's smallest unit,
     * which is the unit this already comes back in.
     */
    const chargeCents = resolveChargeCents(order, shippingAmount);

    const paidCents = Number(transaction.amount);

    if (
      transaction.status !== "success" ||
      chargeCents === null ||
      paidCents !== chargeCents
    ) {
      return NextResponse.json(
        { error: "Payment not verified.", status: "pending" },
        { status: 400 }
      );
    }

    const wasAlreadyPaid = order.status === "paid";

    await markOrderPaid(order.id);

    if (!wasAlreadyPaid) {
      try {
        await sendOrderConfirmationEmail(order);
      } catch (emailError) {
        console.error(
          `Order confirmation email failed for order ${order.id}:`,
          emailError
        );
      }
    }

    return NextResponse.json({
      status: "success",
      orderId: order.id,
    });
  } catch (error) {
    console.error("Paystack verify error:", error);

    return NextResponse.json(
      {
        error: "Unable to verify payment.",
      },
      {
        status: 500,
      }
    );
  }
}

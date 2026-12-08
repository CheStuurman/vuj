import { NextRequest, NextResponse } from "next/server";

import {
  verifySignature,
  getMerchantId,
  verifyAmount,
} from "@/lib/services/payfast";

import { acceptableChargeCents } from "@/lib/services/charge";

import {
  getOrder,
  markOrderPaid,
} from "@/lib/services/orders";

import {
  sendOrderConfirmationEmail,
} from "@/lib/services/brevo";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();

    const data = Object.fromEntries(
      form.entries()
    ) as Record<string, string>;

    console.log("==================================");
    console.log("PAYFAST ITN RECEIVED");
    console.log(data);
    console.log("==================================");

    // STEP 1
    // Verify signature
    if (!verifySignature(data)) {
      console.error("Invalid PayFast signature.");

      return new NextResponse(
        "INVALID SIGNATURE",
        {
          status: 400,
        }
      );
    }

    // STEP 2
    // Verify merchant
    if (
      data.merchant_id !== getMerchantId()
    ) {
      console.error("Merchant mismatch.");

      return new NextResponse(
        "INVALID MERCHANT",
        {
          status: 400,
        }
      );
    }

    // STEP 3
    // Find order
    const order = await getOrder(
      data.m_payment_id
    );

    if (!order) {
      console.error("Order not found.");

      return new NextResponse(
        "ORDER NOT FOUND",
        {
          status: 404,
        }
      );
    }

    // STEP 4
    // Verify amount
    /*
     * The ITN reports what was paid, not what the freight was, so the
     * amount is matched against every real combination of this
     * order's subtotal and the rate card.
     *
     * It used to be compared against the goods total alone, which
     * meant any order that paid a delivery charge failed this check
     * and was never marked paid — so this also fixes that.
     */
    const acceptable = acceptableChargeCents(order);

    if (
      !acceptable.some((cents) =>
        verifyAmount(cents / 100, data.amount_gross)
      )
    ) {
      console.error("Amount mismatch.");

      return new NextResponse(
        "INVALID AMOUNT",
        {
          status: 400,
        }
      );
    }

    // STEP 5
    // Mark order paid
    if (
      data.payment_status === "COMPLETE"
    ) {
      const wasAlreadyPaid =
        order.status === "paid";

      await markOrderPaid(order.id);

      console.log(
        `Order ${order.id} marked as PAID`
      );

      // STEP 6
      // Send confirmation email
      // only the first time the order becomes paid.
      if (!wasAlreadyPaid) {
        try {
          await sendOrderConfirmationEmail(
            order
          );

          console.log(
            `Order confirmation email sent for order ${order.id}`
          );
        } catch (emailError) {
          /*
           * Payment has already succeeded.
           *
           * We deliberately do not return an error
           * to PayFast if the email fails.
           */
          console.error(
            `Order confirmation email failed for order ${order.id}:`,
            emailError
          );
        }
      }
    }

    return new NextResponse("OK", {
      status: 200,
    });
  } catch (error) {
    console.error(
      "PayFast ITN Error:",
      error
    );

    return new NextResponse("ERROR", {
      status: 500,
    });
  }
}
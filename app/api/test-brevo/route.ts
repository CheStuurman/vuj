import { NextResponse } from "next/server";
import { sendOrderConfirmationEmail } from "@/lib/services/brevo";

/**
 * The order-confirmation email sent once, as a smoke test for Brevo.
 *
 * SAFETY — this mails a real address, so it never fires by itself. Two things
 * must both be true before it will send:
 *
 *   1. it must be a POST whose body carries the confirmation:
 *        { "confirm": "send-test-email" }
 *   2. NODE_ENV must not be production
 *
 * A bare GET sent a real email until 29 Sep 2026: a crawler, a link preview, a
 * bookmark or an uptime check on the URL was enough to fire it. A GET now sends
 * nothing and says so, and a POST without the confirmation answers 428.
 * `node outreach/verify-send-gates.mjs` fails if this gate is ever removed.
 */
const CONFIRM = "send-test-email";

function refusal(error: string) {
  return NextResponse.json(
    { success: false, sent: false, error },
    { status: 428 }
  );
}

export async function GET() {
  return refusal(
    'GET sends nothing on purpose. POST {"confirm": "' +
      CONFIRM +
      '"} to send the test.'
  );
}

export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return refusal("Disabled in production.");
  }

  const body = (await req.json().catch(() => ({}))) as { confirm?: string };

  if (body.confirm !== CONFIRM) {
    return refusal(
      'Body must carry {"confirm": "' + CONFIRM + '"} — nothing was sent.'
    );
  }

  try {
    await sendOrderConfirmationEmail({
      id: "TEST-001",
      customer_first_name: "VÚJ",
      customer_last_name: "Test",
      customer_email: "chestuurmanmoses@gmail.com",
      subtotal: 1890,
      order_items: [
        {
          product_name: "Test Product",
          size: "S",
          quantity: 1,
          price: 1890,
        },
      ],
    });

    return NextResponse.json({
      success: true,
      message: "Brevo test email sent successfully.",
    });
  } catch (error) {
    console.error("Brevo test failed:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unknown error",
      },
      {
        status: 500,
      }
    );
  }
}
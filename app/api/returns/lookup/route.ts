import { NextResponse } from "next/server";

import { supabaseAdmin } from "@/lib/supabase";

/*
 * The returns lookup.
 *
 * A customer has two things from their confirmation email: the order number,
 * which is the order's id, and the address they paid with. Both are required
 * and both must match, which is the same bar the reference's portal sets —
 * an order number alone is not proof of anything.
 *
 * Order lines are read with the service-role client because row level security
 * withholds order_items from the shop's public key: a customer legitimately
 * needs to see what they bought in order to say what they are sending back.
 * That key never leaves the server, and nothing is returned until the email
 * matches, so the bypass cannot be reached by a browser.
 *
 * A wrong email and a number that does not exist answer identically — one
 * message, no hint about which half was wrong — so the endpoint cannot be used
 * to discover whether an order exists.
 */

const RETURN_WINDOW_DAYS = 14;

function notFound() {
  return NextResponse.json(
    {
      error:
        "We could not find an order with that number and email address. Check both against your confirmation email.",
    },
    { status: 404 }
  );
}

export async function POST(req: Request) {
  let body: { orderNumber?: unknown; email?: unknown };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Malformed request." }, { status: 400 });
  }

  const orderNumber = String(body.orderNumber ?? "").trim().toLowerCase();
  const email = String(body.email ?? "").trim().toLowerCase();

  if (!orderNumber || !email.includes("@")) {
    return NextResponse.json(
      { error: "An order number and the email you paid with, please." },
      { status: 400 }
    );
  }

  try {
    const { data, error } = await supabaseAdmin
      .from("orders")
      .select(
        "id, status, created_at, subtotal, customer_email, order_items(product_name, size, quantity, price)"
      )
      .eq("id", orderNumber)
      .maybeSingle();

    if (error) {
      console.error("Returns lookup error:", error);
      return NextResponse.json(
        { error: "The lookup is not available right now. Please email us." },
        { status: 500 }
      );
    }

    if (!data) {
      return notFound();
    }

    if (String(data.customer_email ?? "").trim().toLowerCase() !== email) {
      return notFound();
    }

    const placedAt = new Date(data.created_at ?? Date.now());
    const daysSince = Math.floor(
      (Date.now() - placedAt.getTime()) / (24 * 60 * 60 * 1000)
    );

    return NextResponse.json({
      order: {
        id: data.id,
        status: data.status,
        placedAt: data.created_at,
        subtotal: Number(data.subtotal),
        items: (data.order_items ?? []).map((item) => ({
          name: item.product_name ?? "Item",
          size: item.size ?? null,
          quantity: Number(item.quantity ?? 0),
          price: Number(item.price ?? 0),
        })),
        daysSince,
        withinWindow: daysSince <= RETURN_WINDOW_DAYS,
        windowDays: RETURN_WINDOW_DAYS,
      },
    });
  } catch (error) {
    console.error("Returns lookup failed:", error);

    return NextResponse.json(
      { error: "The lookup is not available right now. Please email us." },
      { status: 500 }
    );
  }
}

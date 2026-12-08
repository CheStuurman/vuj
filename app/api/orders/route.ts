import { NextRequest, NextResponse } from "next/server";

import {
  createOrder,
  OrderRejectedError,
} from "@/lib/services/orders";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    /*
     * The bag is checked and priced against the catalogue inside
     * createOrder. body.subtotal is deliberately not read: the shop
     * sums its own from the prices it just verified.
     */
    const order = await createOrder(
      {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email,
      },
      body.items
    );

    return NextResponse.json(order);
  } catch (error) {
    /*
     * A bag that no longer matches the catalogue is the customer's to
     * fix, so it answers 409 with the catalogue's own view of the bag
     * — the shop applies it and shows the new total before anything
     * is charged.
     */
    if (error instanceof OrderRejectedError) {
      return NextResponse.json(
        {
          error: error.message,
          items: error.lines ?? undefined,
        },
        {
          status: error.status,
        }
      );
    }

    console.error(error);

    return NextResponse.json(
      {
        error: "Unable to create order.",
      },
      {
        status: 500,
      }
    );
  }
}
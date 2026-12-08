import { NextResponse } from "next/server";

import { getProducts } from "../../../lib/services/products";

/*
 * Today's catalogue: what every garment still on sale costs, and
 * nothing else.
 *
 * A bag lives in localStorage, so it outlives price changes and pieces
 * leaving the shop. The bag asks this on load and brings itself in
 * line, which is what stops the cart, the bag drawer and the checkout
 * quoting a price the order API would refuse — and what makes a price
 * change show up in a returning customer's bag at all.
 *
 * Public and read-only: it repeats what every product page already
 * shows. Prices are coerced because a numeric column arrives as a
 * string over PostgREST.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const result = await getProducts();

  if (!result.ok) {
    return NextResponse.json(
      { error: "The shop could not be reached." },
      { status: 503 }
    );
  }

  return NextResponse.json(
    result.products.map((product) => ({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      /*
       * The catalogue's own photo. Search resolves the shot it actually
       * displays from this plus the slug, through the same map every
       * other surface uses, so the drawer, the hero and the bag agree.
       */
      image_url: product.image_url,
    })),
    { headers: { "Cache-Control": "no-store" } }
  );
}

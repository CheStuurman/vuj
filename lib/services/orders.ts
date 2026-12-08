import { hasServiceRole, supabase, supabaseAdmin } from "../supabase";
import { effectivePrice } from "../pricing";

/*
 * The order API stores what the catalogue says, not what the browser
 * sent.
 *
 * The bag lives in localStorage, so every number in it — price,
 * quantity, size — arrives from a place the customer can edit, and a
 * bag filled last month still holds last month's prices. Both halves
 * of that were the shop's problem: a hand-written request could name
 * its own total, and an old bag could pay a price a garment no longer
 * has.
 *
 * So a line is accepted only when its price matches the catalogue,
 * the subtotal is summed here from catalogue prices, and the rows are
 * written from the catalogue's own name and price. A bag that no
 * longer matches is refused with what the catalogue says instead, so
 * the shop can show the customer the price they are about to pay
 * before they pay it.
 */

/** How many of one garment a single order may hold. */
const MAX_QUANTITY = 99;

export interface CreateOrderInput {
  firstName: unknown;
  lastName: unknown;
  email: unknown;
}

/*
 * One bag line exactly as the browser sent it. Every field is
 * unknown on purpose: each one is checked before it is used.
 */
export interface CreateOrderItemInput {
  productId: unknown;
  size: unknown;
  quantity: unknown;
  price: unknown;
}

/*
 * The catalogue's current view of one bag line, sent back to the
 * browser when its bag is out of date. price and name are null when
 * the garment is no longer on sale, so a stale bag can never be
 * repriced into a free order.
 */
export interface BagLine {
  productId: number;
  size: string;
  price: number | null;
  name: string | null;
  available: boolean;
}

/*
 * A refusal the customer can act on, rather than a 500. 409 means the
 * bag needs updating first; 400 means the request never made sense.
 */
export class OrderRejectedError extends Error {
  readonly status: number;
  readonly lines: BagLine[] | null;

  constructor(
    message: string,
    status = 400,
    lines: BagLine[] | null = null
  ) {
    super(message);
    this.name = "OrderRejectedError";
    this.status = status;
    this.lines = lines;
  }
}

/** A checked bag line, priced from the catalogue and ready to store. */
interface ResolvedLine {
  productId: number;
  name: string;
  size: string;
  quantity: number;
  unitCents: number;
}

function cents(amount: unknown): number | null {
  const value = Number(amount);

  return Number.isFinite(value) ? Math.round(value * 100) : null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/*
 * Check the bag against the catalogue. Throws OrderRejectedError with
 * the catalogue's own numbers when the two disagree.
 */
async function resolveLines(
  items: CreateOrderItemInput[]
): Promise<ResolvedLine[]> {
  if (!Array.isArray(items) || items.length === 0) {
    throw new OrderRejectedError("Your bag is empty.");
  }

  const ids = new Set<number>();

  for (const item of items) {
    const productId = Number(item?.productId);
    const quantity = Number(item?.quantity);

    if (!Number.isInteger(productId) || productId <= 0) {
      throw new OrderRejectedError(
        "A garment in your bag could not be identified."
      );
    }

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY
    ) {
      throw new OrderRejectedError(
        `Quantities must be between 1 and ${MAX_QUANTITY}.`
      );
    }

    if (!text(item?.size)) {
      throw new OrderRejectedError(
        "Every garment in your bag needs a size."
      );
    }

    ids.add(productId);
  }

  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, price, active")
    .in("id", [...ids]);

  if (error) {
    throw error;
  }

  const byId = new Map(
    (products ?? []).map((product) => [product.id, product])
  );

  const lines: ResolvedLine[] = [];
  const catalogue: BagLine[] = [];

  let repriced = false;
  let gone = false;

  for (const item of items) {
    const productId = Number(item.productId);
    const size = text(item.size);
    const product = byId.get(productId);

    if (!product || !product.active) {
      gone = true;

      catalogue.push({
        productId,
        size,
        price: null,
        name: null,
        available: false,
      });

      continue;
    }

    const unitCents = cents(effectivePrice(product)) ?? 0;

    if (cents(item.price) !== unitCents) {
      repriced = true;
    }

    catalogue.push({
      productId,
      size,
      price: unitCents / 100,
      name: product.name,
      available: true,
    });

    lines.push({
      productId,
      name: product.name,
      size,
      quantity: Number(item.quantity),
      unitCents,
    });
  }

  if (repriced || gone) {
    const reasons = [
      repriced ? "prices have changed" : "",
      gone ? "a garment is no longer available" : "",
    ].filter(Boolean);

    throw new OrderRejectedError(
      `Your bag is out of date — ${reasons.join(
        " and "
      )}. It has been updated: please review your total and try again.`,
      409,
      catalogue
    );
  }

  return lines;
}

function validateCustomer(order: CreateOrderInput) {
  const firstName = text(order.firstName);
  const lastName = text(order.lastName);
  const email = text(order.email);

  if (!firstName || !lastName) {
    throw new OrderRejectedError("Please enter your full name.");
  }

  /* The confirmation email is the only receipt, so it has to be real. */
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    throw new OrderRejectedError(
      "Please enter a valid email address."
    );
  }

  return { firstName, lastName, email };
}

export async function createOrder(
  order: CreateOrderInput,
  items: CreateOrderItemInput[]
) {
  const customer = validateCustomer(order);
  const lines = await resolveLines(items);

  const subtotalCents = lines.reduce(
    (total, line) => total + line.unitCents * line.quantity,
    0
  );

  const { data: createdOrder, error: orderError } = await supabase
    .from("orders")
    .insert({
      customer_first_name: customer.firstName,
      customer_last_name: customer.lastName,
      customer_email: customer.email,
      subtotal: subtotalCents / 100,
      status: "pending",
    })
    .select()
    .single();

  if (orderError) {
    throw orderError;
  }

  const orderItems = lines.map((line) => ({
    order_id: createdOrder.id,
    product_id: line.productId,
    product_name: line.name,
    size: line.size,
    quantity: line.quantity,
    price: line.unitCents / 100,
  }));

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItems);

  if (itemsError) {
    throw itemsError;
  }

  return createdOrder;
}

export async function getOrder(id: string) {
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items (*)
    `
    )
    .eq("id", id)
    .single();

  if (error) {
    throw error;
  }

  return data;
}

/*
 * Marking an order paid is the one write the public key cannot make.
 *
 * Orders are written with the shop's public anon key, and row level
 * security withholds updates from it: a patch of a row that certainly
 * exists matches zero rows, answers 200, and changes nothing — so a payment
 * could succeed and the order would never record it, and no confirmation
 * email would go out, because this runs before the email. That is exactly
 * what happened: four orders from one afternoon all sit at pending.
 *
 * The fix is a key that is allowed to write, held only on the server — see
 * supabaseAdmin in lib/supabase.ts. It is deliberately not an open update
 * policy, which would let a browser rewrite an order's totals or mark
 * itself paid.
 *
 * Without SUPABASE_SERVICE_ROLE_KEY this falls back to the anon client and
 * fails the same way it always did; the log says which of the two happened,
 * because "the payment went through and the order did not" is the one
 * failure a shop must never discover from its bank statement.
 */
export async function markOrderPaid(id: string) {
  const order = await getOrder(id);

  if (order.status === "paid") {
    console.log(`Order ${id} already paid.`);
    return order;
  }

  if (!hasServiceRole()) {
    console.error(
      `markOrderPaid(${id}): SUPABASE_SERVICE_ROLE_KEY is not set, so row ` +
        "level security will refuse this update and the order will stay " +
        "pending. See lib/supabase.ts."
    );
  }

  const { data, error } = await supabaseAdmin
    .from("orders")
    .update({
      status: "paid",
      paid_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}


export async function markOrderCancelled(id: string) {
  const order = await getOrder(id);

  if (order.status === "cancelled") {
    console.log(`Order ${id} already cancelled.`);
    return order;
  }

  const { data, error } = await supabaseAdmin
    .from("orders")
    .update({
      status: "cancelled",
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}
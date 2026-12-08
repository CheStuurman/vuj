const secretKey = process.env.PAYSTACK_SECRET_KEY!;

const API_BASE = "https://api.paystack.co";

/*
 * References.
 *
 * The reference used to BE the order id, which reads well and resolves in
 * one step — and broke every retry. Paystack refuses a second transaction
 * under a reference it has already seen ("Duplicate Transaction Reference"),
 * so a customer who reached the payment page and came back — closed the tab,
 * pressed back, lost signal, or simply tried again after a decline — got a
 * 500 from /api/paystack/initialize and could never pay that order at all.
 *
 * A reference is now the order id followed by the attempt it belongs to, so
 * every attempt is its own transaction and the order is still the first 36
 * characters. Both readers of a reference — the verify route and the webhook
 * — go through orderIdFrom, so the format is decided in one place.
 */
const ORDER_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A fresh Paystack reference for one attempt at an order. */
export function referenceFor(orderId: string, at: number = Date.now()): string {
  return `${orderId}-${at.toString(36)}`;
}

/**
 * The order a reference belongs to.
 *
 * Anything that is not a reference this shop minted — a bare order id, an
 * older transaction from before the attempt suffix — comes back unchanged,
 * so an in-flight payment started under the old scheme still resolves.
 */
export function orderIdFrom(reference: string): string {
  if (ORDER_ID_PATTERN.test(reference)) return reference;

  const candidate = reference.slice(0, 36);

  return ORDER_ID_PATTERN.test(candidate) ? candidate : reference;
}


export interface InitializeTransactionInput {
  email: string;
  /** Total amount in Rands (ZAR). Converted to cents for Paystack. */
  amountInRands: number;
  reference: string;
  callbackUrl?: string;
}

export interface InitializeTransactionResult {
  accessCode: string;
  authorizationUrl: string;
  reference: string;
}

/**
 * Convert a ZAR amount to the smallest currency unit (cents),
 * which is what Paystack expects in the `amount` field.
 */
export function toCents(amountInRands: number): number {
  return Math.round(amountInRands * 100);
}

export async function initializeTransaction({
  email,
  amountInRands,
  reference,
  callbackUrl,
}: InitializeTransactionInput): Promise<InitializeTransactionResult> {
  const response = await fetch(`${API_BASE}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      amount: toCents(amountInRands),
      currency: "ZAR",
      reference,
      callback_url: callbackUrl,
    }),
  });

  const json = await response.json();

  if (!response.ok || !json?.status) {
    throw new Error(json?.message ?? "Paystack transaction could not be initialized.");
  }

  return {
    accessCode: json.data.access_code,
    authorizationUrl: json.data.authorization_url,
    reference: json.data.reference,
  };
}

/**
 * Verify a transaction by its reference. Paystack returns the amount
 * in the smallest currency unit (cents for ZAR).
 */
export async function verifyTransaction(reference: string) {
  const response = await fetch(
    `${API_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    }
  );

  const json = await response.json();

  if (!response.ok || !json?.status) {
    throw new Error(json?.message ?? "Paystack transaction could not be verified.");
  }

  return json.data;
}

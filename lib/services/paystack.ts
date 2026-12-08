const secretKey = process.env.PAYSTACK_SECRET_KEY!;

const API_BASE = "https://api.paystack.co";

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

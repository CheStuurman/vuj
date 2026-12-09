import crypto from "crypto";

import { appUrlFor } from "../app-url";

const merchantId = process.env.PAYFAST_MERCHANT_ID!;
const merchantKey = process.env.PAYFAST_MERCHANT_KEY!;
const passphrase = process.env.PAYFAST_PASSPHRASE!;

export interface PayFastPayment {
  amount: number;
  itemName: string;
  paymentId: string;
  customerFirstName: string;
  customerLastName: string;
  customerEmail: string;
}

export function payfastHost() {
  return process.env.PAYFAST_SANDBOX === "true"
    ? "https://sandbox.payfast.co.za/eng/process"
    : "https://www.payfast.co.za/eng/process";
}

export function generatePaymentData(
  payment: PayFastPayment
) {
  const data: Record<string, string> = {
    // Merchant details
    merchant_id: merchantId,
    merchant_key: merchantKey,

    /*
     * Where PayFast sends the customer back to, where it sends them if they
     * cancel, and where it posts the ITN. All three follow NEXT_PUBLIC_APP_URL
     * — see lib/app-url.ts — so a preview deployment or a local run cannot
     * hand PayFast the live domain and get its own customer redirected to
     * production after paying.
     */
    return_url: appUrlFor("/payment/success?gateway=payfast"),

    cancel_url: appUrlFor("/payment/cancel"),

    notify_url: appUrlFor("/api/payfast/notify"),

    // Buyer details
    name_first: payment.customerFirstName,
    name_last: payment.customerLastName,
    email_address: payment.customerEmail,

    // Transaction details
    m_payment_id: payment.paymentId,
    amount: payment.amount.toFixed(2),
    item_name: payment.itemName,
  };

  data.signature = generateSignature(data);

  return data;
}

function signatureString(
  data: Record<string, string>,
  skipEmpty: boolean
) {
  const output = Object.entries(data)
    .filter(
      ([key, value]) =>
        key !== "signature" &&
        (!skipEmpty || value !== "")
    )
    .map(
      ([key, value]) =>
        `${key}=${encodeURIComponent(
          value.trim()
        ).replace(/%20/g, "+")}`
    )
    .join("&");

  return passphrase
    ? `${output}&passphrase=${encodeURIComponent(
        passphrase.trim()
      ).replace(/%20/g, "+")}`
    : output;
}

/*
 * The signature on a payment we send to PayFast, with the empty fields left
 * out — PayFast's submission spec has no room for a blank custom_str1, and
 * an empty field is what a browser would omit anyway.
 */
function generateSignature(
  data: Record<string, string>
) {
  return crypto
    .createHash("md5")
    .update(signatureString(data, true))
    .digest("hex");
}

/*
 * Verifying an ITN.
 *
 * PayFast signs the notification with its empty fields IN — item_description,
 * every custom_str, every custom_int — because it posts them all. Recomputing
 * with the empties stripped can never match: on the first real sandbox ITN the
 * stripped form hashed to fbce7596… while PayFast's signature was 022df293…,
 * and including the blanks reproduces 022df293… exactly.
 *
 * The outgoing form is the opposite case and keeps skipping them, hence the
 * flag: one algorithm, two conventions, decided by direction.
 */
export function verifySignature(
  data: Record<string, string>
) {
  const receivedSignature = data.signature;

  if (!receivedSignature) {
    return false;
  }

  const payload = { ...data };

  delete payload.signature;

  const expectedSignature = crypto
    .createHash("md5")
    .update(signatureString(payload, false))
    .digest("hex");

  return (
    expectedSignature.toLowerCase() ===
    receivedSignature.toLowerCase()
  );
}

export function getMerchantId() {
  return merchantId;
}

export function verifyAmount(
  expected: number,
  received: string
) {
  return (
    expected.toFixed(2) ===
    Number(received).toFixed(2)
  );
}
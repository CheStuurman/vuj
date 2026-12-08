/*
 * The site's own address, in one place.
 *
 * Paystack sends the customer back here after a payment, and PayFast needs
 * the same origin three times over — to return to, to cancel to, and to post
 * its ITN to. Those three were written out as https://www.vujlabel.com in
 * lib/services/payfast.ts, which meant a preview deployment or a local run
 * still handed PayFast the live domain: the customer was sent to production
 * after paying, and the ITN for a test order went with them.
 *
 * NEXT_PUBLIC_APP_URL is the switch. Set it per environment — 
 * http://localhost:3131 locally, the deployment's own origin on Vercel — and
 * everything that has to point back at us follows it. The production domain
 * is the fallback rather than localhost, because falling back to localhost in
 * a deployment would break every payment silently.
 */

export function appUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_APP_URL ?? "")
    .trim()
    .replace(/\/+$/, "");

  return configured || "https://www.vujlabel.com";
}

/** An absolute URL on this site, e.g. appUrlFor("/payment/success"). */
export function appUrlFor(path: string): string {
  return `${appUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

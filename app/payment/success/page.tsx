"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Status = "verifying" | "success" | "error";

function SuccessContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<Status>("verifying");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function verify() {
      /*
       * PayFast sends the customer back here without a reference, because its
       * proof of payment is the ITN posted to /api/payfast/notify, not a
       * redirect we can verify. Sending them through the Paystack check asked
       * for a reference that does not exist and told a paying customer their
       * payment had failed. The order is confirmed server-side either way, so
       * they get the confirmed page and pay nothing more.
       */
      if (searchParams.get("gateway") === "payfast") {
        setStatus("success");
        setMessage("payfast");
        return;
      }

      const reference =
        searchParams.get("reference") ??
        searchParams.get("trxref");

      if (!reference) {
        setStatus("error");
        setMessage("No payment reference was returned.");
        return;
      }

      // Shipping amount lives in the checkout session so the server can
      // confirm the exact amount that was charged.
      const checkoutRaw = sessionStorage.getItem("checkout");
      const checkout = checkoutRaw ? JSON.parse(checkoutRaw) : {};
      const shippingAmount = checkout.shipping?.price ?? 0;

      try {
        const res = await fetch("/api/paystack/verify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ orderId: reference, shippingAmount }),
        });

        const data = await res.json();

        if (!res.ok) {
          setStatus("error");
          setMessage(data.error ?? "Payment could not be verified.");
          return;
        }

        setStatus("success");
      } catch (err) {
        console.error(err);
        setStatus("error");
        setMessage("Unable to confirm payment.");
      }
    }

    verify();
  }, [searchParams]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-8">
      <div className="max-w-lg text-center">
        {status === "verifying" && (
          <>
            <h1 className="mb-6 text-3xl font-light">
              Confirming your payment…
            </h1>
            <p className="text-gray-600">
              Please wait while we verify your payment.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <h1 className="mb-6 text-5xl font-light">
              Payment Successful
            </h1>
            <p className="mb-10 leading-8 text-gray-600">
              Thank you for shopping with VÚJ.
              <br />
              {message === "payfast"
                ? "Your payment has gone through and your order is being processed."
                : "Your order has been received and is being processed."}
            </p>
            <Link
              href="/"
              className="inline-block bg-black px-10 py-4 text-white transition hover:bg-neutral-800"
            >
              Return Home
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <h1 className="mb-6 text-3xl font-light">
              Payment verification failed
            </h1>
            <p className="mb-10 text-gray-600">{message}</p>
            <Link
              href="/"
              className="inline-block bg-black px-10 py-4 text-white transition hover:bg-neutral-800"
            >
              Return Home
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <SuccessContent />
    </Suspense>
  );
}
"use client";

import { useState } from "react";
import Image from "next/image";

import {
  PricedBagLine,
  useCart,
} from "../../context/CartContext";
import { useTransition } from "../../context/TransitionContext";

import { formatZAR } from "../../lib/format";
import SiteHeader from "../../components/SiteHeader";
import PaymentMethodIcons from "../../components/PaymentMethodIcons";
import ExpressCheckout from "../../components/ExpressCheckout";
import { usePostalProvinceAutofill } from "../../lib/use-postal-province";
import { getProductColour } from "../../lib/product-colours";
import { netOfVatCents, vatInsideCents } from "../../lib/services/charge";

/*
 * Country dialling codes used to detect the customer's
 * country from their cell number at checkout.
 */
const DIALING_CODES: [string, string][] = [
  ["1", "United States"],
  ["7", "Russia"],
  ["20", "Egypt"],
  ["27", "South Africa"],
  ["30", "Greece"],
  ["31", "Netherlands"],
  ["32", "Belgium"],
  ["33", "France"],
  ["34", "Spain"],
  ["36", "Hungary"],
  ["39", "Italy"],
  ["40", "Romania"],
  ["41", "Switzerland"],
  ["43", "Austria"],
  ["44", "United Kingdom"],
  ["45", "Denmark"],
  ["46", "Sweden"],
  ["47", "Norway"],
  ["48", "Poland"],
  ["49", "Germany"],
  ["51", "Peru"],
  ["52", "Mexico"],
  ["53", "Cuba"],
  ["54", "Argentina"],
  ["55", "Brazil"],
  ["56", "Chile"],
  ["57", "Colombia"],
  ["60", "Malaysia"],
  ["61", "Australia"],
  ["62", "Indonesia"],
  ["63", "Philippines"],
  ["64", "New Zealand"],
  ["65", "Singapore"],
  ["66", "Thailand"],
  ["81", "Japan"],
  ["82", "South Korea"],
  ["84", "Vietnam"],
  ["86", "China"],
  ["90", "Turkey"],
  ["91", "India"],
  ["92", "Pakistan"],
  ["94", "Sri Lanka"],
  ["98", "Iran"],
  ["212", "Morocco"],
  ["213", "Algeria"],
  ["216", "Tunisia"],
  ["220", "Gambia"],
  ["233", "Ghana"],
  ["234", "Nigeria"],
  ["254", "Kenya"],
  ["255", "Tanzania"],
  ["256", "Uganda"],
  ["260", "Zambia"],
  ["263", "Zimbabwe"],
  ["265", "Malawi"],
  ["267", "Botswana"],
  ["966", "Saudi Arabia"],
  ["971", "United Arab Emirates"],
  ["972", "Israel"],
  ["974", "Qatar"],
  ["976", "Mongolia"],
  ["977", "Nepal"],
  ["994", "Azerbaijan"],
  ["998", "Uzbekistan"],
];

/*
 * Detect the country from a phone number. Longest dialling
 * codes are matched first so "+234..." resolves to Nigeria
 * rather than a shorter prefix. Local numbers starting with
 * "0" are assumed to be South African.
 */
function detectCountryFromPhone(raw: string): string | null {
  const trimmed = raw.trim();

  if (trimmed.startsWith("0")) {
    return "South Africa";
  }

  const digits = trimmed.replace(/[^\d]/g, "");
  if (!digits) return null;

  const codes = [...DIALING_CODES].sort(
    (a, b) => b[0].length - a[0].length
  );

  for (const [code, country] of codes) {
    if (digits.startsWith(code)) {
      return country;
    }
  }

  return null;
}

/*
 * A refused order, carrying the API's response.
 *
 * When the bag no longer matches the catalogue the response also
 * holds the catalogue's current view of it, which is applied before
 * the customer is asked to try again — so the retry costs what the
 * page says it costs.
 */
class OrderCreationError extends Error {
  readonly bagLines: PricedBagLine[] | null;

  constructor(
    message: string,
    bagLines: PricedBagLine[] | null = null
  ) {
    super(message);
    this.name = "OrderCreationError";
    this.bagLines = bagLines;
  }
}

export default function CheckoutPage() {
  const { cart, subtotal, applyPricedLines } = useCart();
  const { navigate } = useTransition();

  const [summaryOpen, setSummaryOpen] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("South Africa");
  const [company, setCompany] = useState("");

  /*
   * The reference puts a grey "?" beside the email field and a news opt-in
   * under it. The popover is local UI state; the opt-in is honoured after
   * the order is created, by adding the address to the Brevo list.
   */
  const [emailHelpOpen, setEmailHelpOpen] = useState(false);
  const [newsOptIn, setNewsOptIn] = useState(true);

  /*
   * Shipping is complimentary ground delivery within South Africa, so the
   * checkout offers no carrier options — there is nothing to choose and
   * nothing to estimate.
   *
   * Duties are nil on a local sale and VAT is 15% of the goods plus duties,
   * in the same order the reference stacks them: Subtotal, Shipping,
   * Duties, Taxes, Total. Rounded in cents exactly as the server does, so
   * what is displayed is what is charged.
   */
  const duties = 0;
  const grossCents = Math.round(subtotal * 100);
  const taxCents = vatInsideCents(grossCents);
  const taxes = taxCents / 100;
  const netSubtotal = netOfVatCents(grossCents) / 100;
  const total = subtotal;

  const address = {
    address1,
    address2,
    company,
    city,
    province,
    postalCode,
    country,
  };

  const { handlePostalChange, markProvinceTouched } =
    usePostalProvinceAutofill({
      country,
      setProvince,
      setPostalCode,
    });

  function handleCountryChange(value: string) {
    setCountry(value);
  }

  function handlePhoneChange(value: string) {
    setPhone(value);

    const detected = detectCountryFromPhone(value);

    if (detected) {
      handleCountryChange(detected);
    }
  }

  async function placeOrder() {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        phone,
        subtotal,
        address,
        shipping: null,
        items: cart.map((item) => ({
          productId: item.id,
          productName: item.name,
          size: item.size,
          quantity: item.quantity,
          price: item.price,
        })),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Order creation failed:", data);

      throw new OrderCreationError(
        data.error ?? "Order creation failed",
        data.items ?? null
      );
    }

    /*
     * The reference's opt-in is a real one: if it is ticked, the address
     * joins the Brevo list. Best-effort — a newsletter failure must never
     * fail a paid order, so it is not awaited into the result.
     */
    if (newsOptIn && email) {
      void fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      }).catch(() => undefined);
    }

    sessionStorage.setItem(
      "checkout",
      JSON.stringify({
        firstName,
        lastName,
        email,
        phone,
        address,
        shipping: null,
      })
    );

    return String(data.id);
  }

  async function startPaystackCheckout() {
    const orderId = await placeOrder();
    const shippingAmount = 0;

    const initRes = await fetch("/api/paystack/initialize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ orderId, shippingAmount }),
    });

    const initData = await initRes.json();

    if (!initRes.ok || !initData.authorizationUrl) {
      console.error("Paystack init failed:", initData);
      alert(initData.error ?? "Unable to start payment.");
      return;
    }

    // Send the customer to Paystack's secure hosted checkout, which
    // shows card + Apple Pay / Google Pay. It returns to the success
    // page where the payment is verified server-side.
    window.location.assign(initData.authorizationUrl);
  }

  /*
   * Reports a refused checkout. When the API answers that the bag is
   * out of date, the catalogue's own view of it is applied first, so
   * the customer reads the new total before they are asked to pay it.
   */
  function reportCheckoutFailure(
    error: unknown,
    fallback: string
  ) {
    if (error instanceof OrderCreationError) {
      if (error.bagLines) {
        applyPricedLines(error.bagLines);
      }

      alert(error.message);
      return;
    }

    alert(fallback);
  }

  async function handlePaystack(e: React.FormEvent) {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your bag is empty.");
      return;
    }

    try {
      await startPaystackCheckout();
    } catch (error) {
      console.error("Checkout error:", error);
      reportCheckoutFailure(error, "Unable to start payment.");
    }
  }

  async function handleExpressCheckout() {
    if (cart.length === 0) {
      alert("Your bag is empty.");
      return;
    }

    try {
      await startPaystackCheckout();
    } catch (error) {
      console.error("Express checkout error:", error);
      reportCheckoutFailure(error, "Unable to start payment.");
    }
  }

  async function handlePayFast(e: React.FormEvent) {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your bag is empty.");
      return;
    }

    try {
      const orderId = await placeOrder();
      navigate(`/payment?order=${orderId}`);
    } catch (error) {
      console.error("Checkout error:", error);
      reportCheckoutFailure(error, "Unable to create your order.");
    }
  }

  return (
    <main className="min-h-screen bg-white">

      {/* HEADER */}
      <SiteHeader
        minimal
        onHomeClick={()=>navigate("/")}
        onShopClick={()=>navigate("/shop")}
      />

      {/* CHECKOUT CONTENT */}
      <div className="mx-auto w-full max-w-[986px] px-5 pt-[calc(var(--chrome-h)+37px)] pb-16 sm:px-6 lg:px-0">

        <form
          onSubmit={handlePaystack}
          className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,506px)_minmax(0,406px)] lg:gap-x-[74px] lg:gap-y-0"
        >

        <div className="order-2 space-y-5 sm:space-y-6 lg:order-1">

          {/*
           * The reference opens the column with the promise, then the
           * one-tap options, then a rule and the form itself.
           */}
          <div>
            <p className="text-[13px] leading-6 text-neutral-600">
              Please note: Orders may be returned within 14 days of the
              delivery date.
            </p>

            <div className="mt-6">
              <ExpressCheckout onSelect={handleExpressCheckout} />

              <div className="mt-6 flex items-center gap-4">
                <span className="h-px flex-1 bg-[#e5e5e5]" />
                <span className="text-[13px] text-neutral-500">OR</span>
                <span className="h-px flex-1 bg-[#e5e5e5]" />
              </div>
            </div>
          </div>

          {/* Contact — email only, with the reference's help marker and
              its news opt-in underneath. */}
          <div>
            <h2 className="mb-4 text-[13px]">Contact</h2>

            <div className="field flex items-center">
              <input
                required
                placeholder=" "
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-none border border-[#d9d9d9] px-2.5 font-[inherit] outline-none transition focus:border-black"
              />
              <label>Email</label>

              <button
                type="button"
                aria-label="Why we ask for your email"
                aria-expanded={emailHelpOpen}
                onClick={() => setEmailHelpOpen((open) => !open)}
                className="absolute right-2 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full border border-[#b3b3b3] text-[10px] leading-none text-neutral-500 transition-opacity hover:opacity-60"
              >
                ?
              </button>

              {/*
               * The reference's tooltip: a dark box sitting ABOVE the field,
               * with its triangle pointing down at the "?" itself. The box is
               * flush with the field's right edge and the arrow is offset to
               * land under the icon (icon is 16px wide at right-2, so its
               * centre is 10px from the edge; a 12px arrow needs 4px).
               */}
              {emailHelpOpen && (
                <div
                  role="tooltip"
                  className="absolute bottom-full right-0 z-10 mb-2.5 w-[262px] bg-[#212121] px-3 py-2.5 text-center text-[13px] leading-[1.35] text-white"
                >
                  Used for your order confirmation and cart reminders

                  <span
                    aria-hidden="true"
                    className="absolute right-[10px] top-full h-0 w-0 border-x-[6px] border-t-[6px] border-x-transparent border-t-[#212121]"
                  />
                </div>
              )}
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-[13px]">
              <input
                type="checkbox"
                checked={newsOptIn}
                onChange={(e) => setNewsOptIn(e.target.checked)}
                className="h-4 w-4 shrink-0 rounded-none border border-[#b3b3b3] accent-black"
              />
              Email me with news and offers
            </label>
          </div>

          {/* Delivery — country, name, company, address, then city /
              province / postal code across one row, phone beneath. */}
          <div>
            <h2 className="mb-4 text-[13px]">Delivery</h2>

            <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-6">

              <div className="field sm:col-span-6">
                <input
                  required
                  placeholder=" "
                  value={country}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full rounded-none border border-[#d9d9d9] px-2.5 font-[inherit] outline-none transition focus:border-black"
                />
                <label>Country/Region</label>
              </div>

              <div className="field sm:col-span-3">
                <input
                  required
                  placeholder=" "
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-none border border-[#d9d9d9] px-2.5 font-[inherit] outline-none transition focus:border-black"
                />
                <label>First name</label>
              </div>

              <div className="field sm:col-span-3">
                <input
                  required
                  placeholder=" "
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-none border border-[#d9d9d9] px-2.5 font-[inherit] outline-none transition focus:border-black"
                />
                <label>Last name</label>
              </div>

              <div className="field sm:col-span-6">
                <input
                  value={company}
                  placeholder=" "
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-none border border-[#d9d9d9] px-2.5 font-[inherit] outline-none transition focus:border-black"
                />
                <label>
                  Company
                  <span className="text-[13px] font-normal normal-case text-neutral-400">
                    (optional)
                  </span>
                </label>
              </div>

              <div className="field sm:col-span-6">
                <input
                  required
                  placeholder=" "
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                  className="w-full rounded-none border border-[#d9d9d9] px-2.5 font-[inherit] outline-none transition focus:border-black"
                />
                <label>Address</label>
              </div>

              <div className="field sm:col-span-6">
                <input
                  value={address2}
                  placeholder=" "
                  onChange={(e) => setAddress2(e.target.value)}
                  className="w-full rounded-none border border-[#d9d9d9] px-2.5 font-[inherit] outline-none transition focus:border-black"
                />
                <label>
                  Apartment, suite, etc.
                  <span className="text-[13px] font-normal normal-case text-neutral-400">
                    (optional)
                  </span>
                </label>
              </div>

              <div className="field sm:col-span-2">
                <input
                  required
                  placeholder=" "
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-none border border-[#d9d9d9] px-2.5 font-[inherit] outline-none transition focus:border-black"
                />
                <label>City</label>
              </div>

              <div className="field sm:col-span-2">
                <input
                  required
                  placeholder=" "
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value);
                    markProvinceTouched();
                  }}
                  className="w-full rounded-none border border-[#d9d9d9] px-2.5 font-[inherit] outline-none transition focus:border-black"
                />
                <label>Province</label>
              </div>

              <div className="field sm:col-span-2">
                <input
                  required
                  placeholder=" "
                  value={postalCode}
                  onChange={(e) => handlePostalChange(e.target.value)}
                  className="w-full rounded-none border border-[#d9d9d9] px-2.5 font-[inherit] outline-none transition focus:border-black"
                />
                <label>Postal code</label>
              </div>

              <div className="field sm:col-span-6">
                <input
                  required
                  placeholder=" "
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  className="w-full rounded-none border border-[#d9d9d9] px-2.5 font-[inherit] outline-none transition focus:border-black"
                />
                <label>Phone</label>
              </div>

            </div>
          </div>

          {/* ACCEPTED PAYMENT METHODS */}
          <PaymentMethodIcons />

          {/* PRIMARY: Paystack — card, Google Pay, Apple Pay */}
          <button
            type="submit"
            className="h-[46px] w-full rounded-none bg-[#212121] font-[inherit] text-[13px] text-white transition hover:bg-black"
          >
            Pay now
          </button>

          {/* DEMOTED: PayFast — Instant EFT / local payment methods */}
          <button
            type="button"
            onClick={handlePayFast}
            className="h-[46px] w-full rounded-none border border-[#d9d9d9] font-[inherit] text-[13px] text-black transition hover:border-black"
          >
            PAY BY EFT (PAYFAST)
          </button>

        </div>

        {/* ORDER SUMMARY (grey box + express checkout on white below) */}
        <div className="order-1 lg:order-2 lg:sticky lg:top-0 lg:self-start">
          <div className="bg-white">

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setSummaryOpen((open) => !open)}
            aria-expanded={summaryOpen}
            className="flex w-full items-center justify-between py-2 lg:hidden"
          >
            <span className="flex items-center gap-3 text-[13px]">
              Order Summary

              <svg
                viewBox="0 0 24 24"
                className={`h-4 w-4 text-black transition-transform duration-500 ease-[cubic-bezier(0.32, 0.72, 0, 1)] ${
                  summaryOpen ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </span>

            <span className="text-[13px] font-medium">
              {formatZAR(total)}
            </span>
          </button>

          <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.32, 0.72, 0, 1)] ${summaryOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"} lg:grid-rows-[1fr]`}>
            <div className="overflow-hidden pt-2">

          {cart.length === 0 ? (
            <p className="text-[13px] text-neutral-500">
              Your bag is empty.
            </p>
          ) : (
            <ul className="space-y-6">
              {cart.map((item) => (
                <li
                  key={`${item.id}-${item.size}`}
                  className="flex gap-4"
                >
                  {/* White box with the whole garment `contain`ed inside
                      it, and the count on a square badge that overlaps the
                      corner. The badge is a sibling of the clipped box, not a
                      child, so it cannot be cut off. */}
                  <div className="relative h-16 w-16 flex-shrink-0">
                    <div className="relative h-full w-full overflow-hidden border border-[#e5e5e5] bg-white">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-contain p-0.5"
                      />
                    </div>

                    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center bg-[#212121] px-1 text-[11px] leading-none text-white">
                      {item.quantity}
                    </span>
                  </div>

                  <div className="flex flex-1 items-start justify-between gap-4">
                    <div>
                      <h3 className="text-[13px]">{item.name}</h3>

                      <p className="mt-1 text-[13px] text-neutral-500">
                        {getProductColour(item.slug).name} / {item.size}
                      </p>
                    </div>

                    <p className="text-[13px]">
                      {formatZAR(item.price * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* COST SUMMARY */}
          <div className="mt-6 space-y-2 border-t border-neutral-200 pt-5">

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[13px] text-neutral-500">
                Subtotal
              </span>

              <span>{formatZAR(netSubtotal)}</span>
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[13px] text-neutral-500">
                Shipping
              </span>

              <span>Free</span>
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[13px] text-neutral-500">
                Duties
              </span>

              <span>{formatZAR(duties)}</span>
            </div>

            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[13px] text-neutral-500">
                Taxes
              </span>

              <span>{formatZAR(taxes)}</span>
            </div>

            <div className="flex items-center justify-between border-t border-neutral-200 pt-3">
              <span className="text-[13px]">
                Total
              </span>

              <span className="text-[13px] font-bold">
                {formatZAR(total)}
              </span>
            </div>

          </div>

            </div>
          </div>
          </div>

        </div>

        </form>
      </div>
    </main>
  );
}
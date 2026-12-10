"use client";

import { useState } from "react";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { formatZAR } from "@/lib/format";
import { useTransition } from "@/context/TransitionContext";

interface ReturnedOrder {
  id: string;
  status: string;
  placedAt: string;
  subtotal: number;
  items: { name: string; size: string | null; quantity: number; price: number }[];
  daysSince: number;
  withinWindow: boolean;
  windowDays: number;
}

const field =
  "mt-2 block w-full border border-neutral-300 bg-white px-3 py-3 text-[13px] outline-none focus:border-black";

const label = "block text-[13px] text-neutral-500";

/*
 * The returns lookup, as the reference has it: two fields, one button, and then
 * the order itself.
 *
 * Theirs is Loop, a third-party portal. This is the same first step — number
 * plus email — against our own order table: it answers with the pieces that
 * were bought, the date, and whether the fourteen-day window is still open.
 * From there the return starts by email, because we have no carrier
 * integration to book it automatically.
 */
export default function ReturnsPortalClient() {
  const { navigate } = useTransition();

  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "found" | "error">(
    "idle"
  );
  const [message, setMessage] = useState("");
  const [order, setOrder] = useState<ReturnedOrder | null>(null);

  async function handleLookup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;

    setStatus("loading");
    setMessage("");
    setOrder(null);

    try {
      const response = await fetch("/api/returns/lookup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ orderNumber, email }),
      });

      const data = (await response.json()) as {
        order?: ReturnedOrder;
        error?: string;
      };

      if (!response.ok || !data.order) {
        setStatus("error");
        setMessage(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setOrder(data.order);
      setStatus("found");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  const mailto = order
    ? `mailto:info@vujlabel.com?subject=${encodeURIComponent(
        `Return request — order ${order.id}`
      )}&body=${encodeURIComponent(
        `Order: ${order.id}\nPlaced: ${new Date(order.placedAt).toDateString()}\nEmail: ${email}\n\nPieces I would like to return:\n${order.items
          .map(
            (item) =>
              `- ${item.name}${item.size ? ` / ${item.size}` : ""} (qty ${item.quantity})`
          )
          .join("\n")}\n\nReason for return:\n`
      )}`
    : "mailto:info@vujlabel.com?subject=Return%20request";


  return (
    <main className="min-h-screen bg-white text-black">
      <SiteHeader onHomeClick={() => navigate("/")} />

      <div className="mx-auto max-w-[560px] px-5 pb-24 pt-[calc(var(--chrome-h)+48px)]">
        <p className="mb-6 text-[12px] text-neutral-500">
          <button
            type="button"
            onClick={() => navigate("/returns")}
            className="cursor-pointer hover:text-[var(--accent)]"
          >
            Returns
          </button>

          <span className="mx-1.5">·</span>

          <span>Start a return</span>
        </p>

        <h1 className="text-[15px]">Start a return</h1>

        <p className="mt-2 text-[13px] leading-[1.6] text-neutral-600">
          Enter your order number and the email address you paid with. Both are
          in your confirmation email.
        </p>

        <form onSubmit={handleLookup} className="mt-8">
          <label htmlFor="order-number" className={label}>
            Order number
          </label>

          <input
            id="order-number"
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            className={field}
            placeholder="From your confirmation email"
            required
          />

          <label htmlFor="order-email" className={`${label} mt-5`}>
            Email address
          </label>

          <input
            id="order-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            className={field}
            placeholder="The address you paid with"
            required
          />

          <button
            type="submit"
            disabled={status === "loading"}
            className="mt-7 w-full cursor-pointer border border-black bg-black px-4 py-3.5 text-[13px] text-white hover:bg-neutral-800 disabled:cursor-default disabled:opacity-60"
          >
            {status === "loading" ? "Looking…" : "Find my order"}
          </button>
        </form>

        {status === "error" && (
          <p className="mt-6 text-[13px] leading-[1.6] text-neutral-600">
            {message}
          </p>
        )}

        {order && (
          <section className="mt-10 border-t border-neutral-200 pt-6">
            <h2 className="text-[13px]">Order {order.id.slice(0, 8)}…</h2>

            <p className="mt-1 text-[13px] text-neutral-500">
              Placed {new Date(order.placedAt).toDateString()} ·{" "}
              {formatZAR(order.subtotal)} · {order.status}
            </p>

            <ul className="mt-5 space-y-2">
              {order.items.length === 0 && (
                <li className="text-[13px] text-neutral-600">
                  The lines on this order could not be read. Email us and we
                  will look it up by hand.
                </li>
              )}

              {order.items.map((item, index) => (
                <li
                  key={`${item.name}-${index}`}
                  className="flex items-baseline justify-between gap-6 text-[13px]"
                >
                  <span>
                    {item.name}
                    {item.size ? ` / ${item.size}` : ""}
                    {item.quantity > 1 ? ` × ${item.quantity}` : ""}
                  </span>

                  <span className="text-neutral-500">
                    {formatZAR(item.price)}
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-6 text-[13px] leading-[1.6] text-neutral-600">
              {order.withinWindow
                ? `Placed ${order.daysSince} day${
                    order.daysSince === 1 ? "" : "s"
                  } ago, so it is inside the ${order.windowDays}-day window.`
                : `Placed ${order.daysSince} days ago, which is outside the ${order.windowDays}-day window. Email us and we will see what is possible.`}
            </p>

            <a
              href={mailto}
              className="mt-5 flex w-full items-center justify-center border border-black px-4 py-3.5 text-[13px] text-black hover:bg-black hover:text-white"
            >
              Start the return
            </a>

            <p className="mt-3 text-center text-[12px] text-neutral-500">
              Opens your email with the order details filled in.
            </p>
          </section>
        )}
      </div>

      <SiteFooter />
    </main>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";

import { useCart } from "../../context/CartContext";
import { useTransition } from "../../context/TransitionContext";

export default function CheckoutPage() {
  const { cart, openBag, subtotal } = useCart();
  const { navigate } = useTransition();

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  async function continueToPayment(e: React.FormEvent) {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your bag is empty.");
      return;
    }

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          subtotal,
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
        alert(data.error ?? "Unable to create order.");
        return;
      }

      sessionStorage.setItem(
        "checkout",
        JSON.stringify({
          firstName,
          lastName,
          email,
        })
      );

      navigate(`/payment?order=${data.id}`);
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Unable to create your order.");
    }
  }

  return (
    <main className="min-h-screen bg-white">

      {/* HEADER */}
      <header className="border-b border-neutral-200 bg-white">

        {/* MOBILE HEADER */}
        <div className="flex flex-col md:hidden">

          {/* Logo */}
          <div className="flex h-24 items-center justify-center">
            <button
              type="button"
              onClick={() => navigate("/")}
              aria-label="Home"
              className="font-[inherit]"
            >
              <Image
                src="/logo.png"
                alt="VÚJ"
                width={100}
                height={40}
                priority
                className="h-auto w-[90px]"
              />
            </button>
          </div>

          {/* Mobile Navigation */}
          <nav className="flex h-14 items-center justify-center gap-5 px-4 pb-4 text-[11px] uppercase tracking-[0.22em]">

            <button
              type="button"
              onClick={() => navigate("/")}
              className="whitespace-nowrap font-[inherit] uppercase"
            >
              HOME
            </button>

            <button
              type="button"
              onClick={() => navigate("/?view=shop")}
              className="whitespace-nowrap font-[inherit] uppercase"
            >
              SHOP
            </button>

            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="whitespace-nowrap font-[inherit] uppercase"
            >
              CONTACT
            </button>

            <button
              type="button"
              onClick={openBag}
              className="whitespace-nowrap font-[inherit] uppercase"
            >
              BAG {String(totalItems).padStart(2, "0")}
            </button>

          </nav>
        </div>

        {/* DESKTOP HEADER */}
        <div className="relative mx-auto hidden h-32 items-center px-10 pt-2 md:flex">

          {/* Centered Logo */}
          <div className="absolute left-1/2 -translate-x-1/2">
            <button
              type="button"
              onClick={() => navigate("/")}
              aria-label="Home"
              className="font-[inherit]"
            >
              <Image
                src="/logo.png"
                alt="VÚJ"
                width={110}
                height={40}
                priority
              />
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="ml-auto flex items-center gap-8 text-sm uppercase tracking-[0.25em]">

            <button
              type="button"
              onClick={() => navigate("/")}
              className="font-[inherit] uppercase"
            >
              HOME
            </button>

            <button
              type="button"
              onClick={() => navigate("/?view=shop")}
              className="font-[inherit] uppercase"
            >
              SHOP
            </button>

            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="font-[inherit] uppercase"
            >
              CONTACT
            </button>

            <button
              type="button"
              onClick={openBag}
              className="font-[inherit] uppercase tracking-[0.25em]"
            >
              BAG {String(totalItems).padStart(2, "0")}
            </button>

          </nav>
        </div>
      </header>

      {/* CHECKOUT CONTENT */}
      <div className="mx-auto w-full max-w-xl px-5 py-12 sm:px-8 sm:py-16 md:py-20">

        <h1 className="mb-10 text-3xl font-light sm:mb-12 sm:text-4xl">
          Checkout
        </h1>

        <form
          onSubmit={continueToPayment}
          className="space-y-7 sm:space-y-8"
        >

          {/* FIRST NAME */}
          <div>
            <label className="mb-2 block text-xs uppercase tracking-[0.2em]">
              First Name
            </label>

            <input
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full border border-neutral-300 p-4 font-[inherit] outline-none focus:border-black"
            />
          </div>

          {/* LAST NAME */}
          <div>
            <label className="mb-2 block text-xs uppercase tracking-[0.2em]">
              Last Name
            </label>

            <input
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full border border-neutral-300 p-4 font-[inherit] outline-none focus:border-black"
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="mb-2 block text-xs uppercase tracking-[0.2em]">
              Email
            </label>

            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-neutral-300 p-4 font-[inherit] outline-none focus:border-black"
            />
          </div>

          {/* PAYMENT BUTTON */}
          <button
            type="submit"
            className="w-full bg-black py-5 font-[inherit] text-xs uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800 sm:text-sm"
          >
            CONTINUE TO PAYMENT
          </button>

        </form>
      </div>
    </main>
  );
}
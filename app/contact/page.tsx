"use client";

import { useEffect } from "react";
import Image from "next/image";
import { Libre_Baskerville } from "next/font/google";

import { useCart } from "../../context/CartContext";
import { useTransition } from "../../context/TransitionContext";

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400"],
});

export default function ContactPage() {
  const { cart, openBag } = useCart();
  const { navigate, hideOverlay } = useTransition();

  useEffect(() => {
    hideOverlay();
  }, [hideOverlay]);

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <main className="min-h-screen bg-white text-black">

      {/* ================================================== */}
      {/* HEADER                                             */}
      {/* ================================================== */}

      <header
        className="
          fixed
          left-0
          top-0
          z-50
          w-full
          box-border
          border-b
          border-black/10
          px-5
          pt-5
          pb-5

          md:relative
          md:border-b-0
          md:px-10
          md:py-8
        "
      >
        <div className="relative w-full">

          {/* ================================================== */}
          {/* MOBILE HEADER                                      */}
          {/* ================================================== */}

          <div
            className="
              flex
              w-full
              items-center
              md:hidden
            "
          >
            {/* MOBILE LOGO */}

            <button
              type="button"
              onClick={() => navigate("/")}
              aria-label="Home"
              className="
                relative
                z-10
                w-[52px]
                shrink-0
              "
            >
              <Image
                src="/logo.png"
                alt="VÚJ"
                width={110}
                height={40}
                priority
                className="h-auto w-full"
              />
            </button>

            {/* MOBILE NAVIGATION */}

            <nav
              className="
                absolute
                left-1/2
                top-1/2
                flex
                -translate-x-1/2
                -translate-y-1/2
                items-center
                gap-[25px]
                whitespace-nowrap
                text-[8px]
                uppercase
                tracking-[0.18em]
              "
            >
              <button
                type="button"
                onClick={() => navigate("/")}
                className="whitespace-nowrap"
              >
                HOME
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/?view=shop&shopTransition=1")
                }
                className="whitespace-nowrap"
              >
                SHOP
              </button>

              <button
                type="button"
                className="whitespace-nowrap"
              >
                CONTACT
              </button>
            </nav>

            {/* MOBILE BAG */}

            <button
              type="button"
              onClick={openBag}
              className="
                ml-auto
                whitespace-nowrap
                text-[8px]
                uppercase
                tracking-[0.18em]
              "
            >
              BAG&nbsp;(
              {String(totalItems).padStart(2, "0")}
              )
            </button>
          </div>


          {/* ================================================== */}
          {/* DESKTOP HEADER                                    */}
          {/* ================================================== */}

          <div
            className="
              hidden
              w-full
              items-center
              md:flex
            "
          >
            {/* DESKTOP LOGO */}

            <button
              type="button"
              onClick={() => navigate("/")}
              aria-label="Home"
              className="
                relative
                z-10
                w-[62px]
                shrink-0
              "
            >
              <Image
                src="/logo.png"
                alt="VÚJ"
                width={110}
                height={40}
                priority
                className="h-auto w-full"
              />
            </button>

            {/* DESKTOP NAVIGATION */}

            <nav
              className="
                ml-auto
                flex
                items-center
                gap-16
                whitespace-nowrap
                text-sm
                uppercase
                tracking-[0.25em]
              "
            >
              <button
                type="button"
                onClick={() => navigate("/")}
                className="whitespace-nowrap"
              >
                HOME
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate("/?view=shop&shopTransition=1")
                }
                className="whitespace-nowrap"
              >
                SHOP
              </button>

              <button
                type="button"
                
                className="whitespace-nowrap"
              >
                CONTACT
              </button>

              <button
                type="button"
                onClick={openBag}
                className="whitespace-nowrap"
              >
                BAG&nbsp;(
                {String(totalItems).padStart(2, "0")}
                )
              </button>
            </nav>
          </div>

        </div>
      </header>


      {/* ================================================== */}
      {/* CONTACT CONTENT                                    */}
      {/* ================================================== */}

      <section
        className="
          flex
          justify-center
          pt-[140px]

          md:pt-20
        "
      >
        <div className="text-center">

          {/* CONTACT */}

          <h1
            className="
              mb-4
              text-[1.75rem]
              font-extralight
              uppercase
              tracking-[0.22em]
            "
          >
            Contact
          </h1>


          {/* TELEPHONE LABEL */}

          <p
            className="
              mb-3
              text-xs
              uppercase
              tracking-[0.3em]
            "
          >
            Tel
          </p>


          {/* TELEPHONE NUMBER */}

          <a
            href="tel:+27725820953"
            className={`
              ${libreBaskerville.className}
              text-xl
              tracking-[0.08em]
              transition-opacity
              duration-300
              hover:opacity-60
            `}
          >
            +27&nbsp;72&nbsp;582&nbsp;09&nbsp;53
          </a>

        </div>
      </section>

    </main>
  );
}
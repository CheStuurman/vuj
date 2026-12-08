"use client";

import Image from "next/image";
import { useEffect } from "react";

import { useCart, type CartItem } from "../../context/CartContext";
import { useTransition } from "../../context/TransitionContext";

import { formatZAR } from "../../lib/format";
import { getProductColour } from "../../lib/product-colours";
import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";

/*
 * The bag, set exactly like Colleen Allen's — colleenallen.com/cart.
 *
 * Their cart is a ruled list rather than a card, and every measurement
 * below is read off their stylesheet and off the rendered page at
 * 1440×900 (body 13.6px, so 1em = 13.6px):
 *
 *   main                     { padding:4.7em 2em 10em; min-height:100svh }
 *   .carttitle               { padding-bottom:2em; text-transform:uppercase }
 *   #empty-cart              { padding-top:4em; text-align:center }
 *   #empty-cart a            { color:#000 }  ·  a:hover { color:#ea4800 }
 *   .notempty article        { display:flex; border:.5pt solid #333;
 *                              border-top:none }
 *   .notempty article:first-child { border-top:.5pt solid #333 }
 *   .imagebox                { width:15%; padding:1em }
 *   .productinfo             { width:85% }
 *   .productnameandprice     { display:flex; justify-content:space-between;
 *                              height:100%; padding:1em 1em 1em 0; gap:1em }
 *   .productname             { width:50%; height:100%;
 *                              justify-content:space-between; gap:.125em }
 *   .product_quantity        { width:40%; justify-content:flex-start;
 *                              gap:.5em }
 *   .product_price           { width:10%; text-align:right }
 *   .product_option,
 *   a.product_remove         { font-size:80%; line-height:1.3em }
 *   #cart-header-proceed     { text-align:center; padding-top:3em }
 *   .totals                  { padding-bottom:3em }
 *   .totals h4               { font-size:80%; line-height:1.25em }
 *   #cart-header-proceed button
 *                            { padding:1em; border:1px solid #000;
 *                              width:100%; text-transform:uppercase;
 *                              font-size:1em; line-height:1.25em }
 *
 * plus their one mobile block (max-width:750px): the picture becomes a
 * quarter of the row with half an em of padding, and the price column
 * loses its fixed width. That is the min-[751px]: pair below.
 *
 * Two things are ours, not theirs. The title is an <h1> — theirs is an h3,
 * but this is the page's heading and the outline should say so; the type is
 * identical. And the stepper, checkout and back-to-shop controls are
 * buttons, because our bag is client state rather than a Shopify session.
 *
 * The row's furniture is theirs exactly: unit price repeated under the
 * options, the line total at the right, "Remove item" pinned to the bottom
 * of the name column by that space-between, and the stepper written out as
 * "Quantity: 2" between its two controls.
 */

export default function CartPage() {
  const {
    cart,
    subtotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    priceNotice,
  } = useCart();

  const { navigate, hideOverlay } = useTransition();

  useEffect(() => {
    hideOverlay();
  }, [hideOverlay]);

  return (
    <main className="flex min-h-[100svh] flex-col bg-white px-[2em] pb-[10em] pt-[calc(var(--chrome-h)+4.7em)] text-black">

      {/* HEADER */}
      <SiteHeader
        onHomeClick={() => navigate("/")}
        onShopClick={() => navigate("/shop")}
      />

      {/* .carttitle — uppercase, two ems under it. */}
      <h1 className="pb-[2em] uppercase">Shopping Bag</h1>

      {/* The bag prices itself against the shop on load, so it can have
          moved since the customer last looked at it. */}
      {priceNotice && (
        <p className="pb-[2em] text-[80%] leading-[1.3] text-[var(--ink-muted)]">
          {priceNotice}
        </p>
      )}

      {cart.length === 0 ? (
        /* #empty-cart — two centred lines, four ems down. */
        <section className="flex-1">
          <article className="pt-[4em] text-center">
            <p>Your Shopping Bag is Empty</p>

            <p>
              <button
                type="button"
                onClick={() => navigate("/shop")}
                className="
                  cursor-pointer
                  text-black
                  underline
                  underline-offset-[2px]
                  hover:text-[var(--accent)]
                "
              >
                &larr; Back to shop
              </button>
            </p>
          </article>
        </section>
      ) : (
        <BagList
          cart={cart}
          subtotal={subtotal}
          onIncrease={increaseQuantity}
          onDecrease={decreaseQuantity}
          onRemove={removeFromCart}
          onOpen={(slug) => navigate(`/shop/${slug}`)}
          onCheckout={() => navigate("/checkout")}
        />
      )}

      <SiteFooter />

    </main>
  );
}

type BagListProps = {
  cart: CartItem[];
  subtotal: number;
  onIncrease: (id: number, size: string) => void;
  onDecrease: (id: number, size: string) => void;
  onRemove: (id: number, size: string) => void;
  onOpen: (slug: string) => void;
  onCheckout: () => void;
};

/*
 * The rows, the total and the button. Split out only to keep the page
 * readable.
 */
function BagList({
  cart,
  subtotal,
  onIncrease,
  onDecrease,
  onRemove,
  onOpen,
  onCheckout,
}: BagListProps) {
  return (
    <div className="flex-1">
      <section>
        {cart.map((item) => (
          <article
            key={`${item.id}-${item.size}`}
            className="
              flex
              border-[0.5pt]
              border-t-0
              border-[#333]

              first:border-t-[0.5pt]
            "
          >
            {/*
             * .imagebox — 15% of the row, an em of padding, and the picture
             * at the full width of that column, which is what gives the row
             * its height. The shot links to the piece, as theirs does.
             */}
            <div className="w-[25%] p-[0.5em] min-[751px]:w-[15%] min-[751px]:p-[1em]">
              <button
                type="button"
                onClick={() => onOpen(item.slug)}
                aria-label={`View ${item.name}`}
                className="block w-full cursor-pointer"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  width={300}
                  height={400}
                  sizes="15vw"
                  className="block h-auto w-full"
                />
              </button>
            </div>

            {/* .productinfo — the remaining 85%, stretched to the row. */}
            <div className="flex w-[75%] min-[751px]:w-[85%]">
              <div
                className="
                  flex
                  h-full
                  w-full
                  justify-between
                  gap-[0.5em]
                  p-[0.5em]

                  min-[751px]:gap-[1em]
                  min-[751px]:py-[1em]
                  min-[751px]:pl-0
                  min-[751px]:pr-[1em]
                "
              >
                {/*
                 * .productname — half the row, running the full height so
                 * that space-between puts "Remove item" on the line of the
                 * picture's base rather than under the size.
                 */}
                <div className="flex h-full w-1/2 flex-col justify-between gap-[0.125em]">
                  <div>
                    <p>{item.name}</p>

                    <p className="text-[80%] leading-[1.3]">
                      Colour: {getProductColour(item.slug).name}
                    </p>

                    <p className="text-[80%] leading-[1.3]">
                      Size: {item.size}
                    </p>

                    {/* The unit price, repeated here as their option line. */}
                    <p className="text-[80%] leading-[1.3]">
                      {formatZAR(item.price)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(item.id, item.size)}
                    className="
                      cursor-pointer
                      self-start
                      text-left
                      text-[80%]
                      leading-[1.3]
                      text-black
                      underline
                      underline-offset-[2px]
                      hover:text-[var(--accent)]
                    "
                  >
                    Remove item
                  </button>
                </div>

                {/*
                 * .product_quantity — "Quantity: 2" between its controls.
                 *
                 * items-start is not decoration: theirs are <a> elements, so
                 * their text sits on the row's first line by default, while
                 * a <button> centres its label down the whole stretched
                 * height. Without it the − and + float at mid-row.
                 */}
                <div className="flex w-2/5 items-start justify-start gap-[0.5em]">
                  <button
                    type="button"
                    onClick={() => onDecrease(item.id, item.size)}
                    aria-label="Decrease quantity"
                    className="cursor-pointer  hover:text-[var(--accent)]"
                  >
                    &minus;
                  </button>

                  <p>
                    Quantity: <span>{item.quantity}</span>
                  </p>

                  <button
                    type="button"
                    onClick={() => onIncrease(item.id, item.size)}
                    aria-label="Increase quantity"
                    className="cursor-pointer  hover:text-[var(--accent)]"
                  >
                    +
                  </button>
                </div>

                {/* .product_price — the line total, right aligned. */}
                <p className="w-auto whitespace-nowrap text-right min-[751px]:w-[10%]">
                  {formatZAR(item.price * item.quantity)}
                </p>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* #cart-header-proceed — centred total, then the button. */}
      <div className="pt-[3em] text-center">
        <div className="pb-[3em]">
          <p>Total: {formatZAR(subtotal)}</p>

          <p className="text-[80%] leading-[1.25]">
            Shipping &amp; taxes calculated at checkout
          </p>
        </div>

        <button
          type="button"
          onClick={onCheckout}
          className="
            inline-block
            w-full
            cursor-pointer
            border
            border-black
            px-[1em]
            py-[1em]
            text-center
            uppercase
            leading-[1.25]
            hover:border-[var(--accent)]
            hover:text-[var(--accent)]
          "
        >
          Checkout
        </button>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Product } from "../../../lib/services/products";
import { formatZAR } from "../../../lib/format";
import SizeGuideTable from "../../../components/SizeGuideTable";
import { productImageFor } from "../../../lib/product-images";
import { setLastProductSlug } from "../../../lib/last-product";
import { useCart } from "../../../context/CartContext";
import { useTransition } from "@/context/TransitionContext";

import ProductSection from "../../../components/product/ProductSection";
import ProductInfoPanel from "../../../components/product/ProductInfoPanel";
import SiteHeader from "../../../components/SiteHeader";
import {
  getProductColour,
  PRODUCT_SIZES,
} from "../../../lib/product-colours";

interface Props {
  product: Product;

  /**
   * The other pieces, handed down by the server page so this page can link to
   * them. A shop whose product pages link to each other is one a crawler can
   * walk in a couple of hops; without it every garment is a dead end that only
   * the sitemap knows about.
   */
  siblings?: Product[];
}

/*
 * Available sizes for a product. Kept in sync with the size
 * buttons rendered by ProductInfoPanel.
 */
const SIZES = PRODUCT_SIZES;

/*
 * One garment per page: /shop/<slug> renders a single gallery and a
 * single set of details. Moving between pieces happens by going back
 * to the shop and opening another product, never by scrolling this
 * page onto a neighbouring one.
 */
/*
 * The other pieces, under the details.
 *
 * Two jobs at once. A customer who has read the size and the material to the
 * bottom of a page is the one most likely to look at a second garment, and a
 * page that links to its siblings is how a crawler reaches all six from any
 * one of them — the reference's own product pages do the same, a row of names
 * and prices beneath the copy.
 */
function MorePieces({ siblings }: { siblings: Product[] }) {
  if (siblings.length === 0) return null;

  return (
    <div className="mt-8 border-t border-neutral-200 pt-5">
      <p className="text-[13px] text-neutral-500">More from the collection</p>

      <ul className="mt-3 space-y-2">
        {siblings.map((piece) => (
          <li key={piece.id}>
            <Link
              href={`/shop/${piece.slug}`}
              className="flex items-baseline justify-between gap-6 text-[13px] leading-[1.5] hover:text-[var(--accent)]"
            >
              <span>{piece.name}</span>
              <span className="text-black/60">{formatZAR(piece.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ProductClient({ product, siblings = [] }: Props) {
  const { addToCart } = useCart();
  const { navigate, hideOverlay } = useTransition();

  const [selectedSize, setSelectedSize] = useState("");

  /*
   * Whether the mobile size-selection sheet is open.
   */
  const [sizeModalOpen, setSizeModalOpen] = useState(false);

  /*
   * The Size Guide drawer. Same shape and the same slide as the size
   * panel, so opening it from the row beside "Size" behaves like opening
   * the sizes from Add to Shopping Bag — rather than sending the customer
   * away to /sizing mid-decision.
   */
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  /*
   * Which control opened the sheet: the "Select size" row or the
   * Add to bag bar. Only the "Select size" entry shows the
   * "Sizing details" link.
   */
  const [sizeModalSource, setSizeModalSource] = useState<
    "select" | "add"
  >("select");

  /*
   * True once the "Details" accordion has been opened on mobile, which
   * reveals the fixed add-to-bag bar.
   *
   * Starts true because the accordion itself now starts open — the flag
   * only changes when the customer collapses it.
   */
  const [detailsOpened, setDetailsOpened] = useState(true);
  const [productInView, setProductInView] = useState(true);

  /*
   * Whether the sticky add-to-bag bar is expanded. When false it
   * drops down to just its chevron handle.
   */
  const [bagBarOpen, setBagBarOpen] = useState(true);

  /*
   * The line under the button, the way colleenallen.com answers an add:
   * "Item added to your Shopping Bag", in the same quiet type as the field
   * labels, sitting directly beneath whichever button was pressed — the
   * panel's on desktop, the panel's or the bar's on a phone.
   *
   * It clears itself after four seconds rather than waiting for something
   * else to happen, so a customer who adds twice sees it again on the second
   * press (the timer restarts) and a customer who adds once is not left with
   * a permanent second line of copy in the panel.
   */
  const [justAdded, setJustAdded] = useState(false);
  const addedTimer = useRef<number | null>(null);


  /* ================================================== */
  /* PAGE TRANSITION                                    */
  /* ================================================== */

  useEffect(() => {
    hideOverlay();
  }, [hideOverlay]);


  /* ================================================== */
  /* REMEMBER LAST PRODUCT                              */
  /* ================================================== */

  /*
   * The shop showcase opens on the piece the visitor last looked at,
   * so note which one this is.
   */
  useEffect(() => {
    setLastProductSlug(product.slug);
  }, [product.slug]);



  /* ================================================== */
  /* DETECT THE SIZE BLOCK IN VIEW                      */
  /* ================================================== */

  /*
   * The add-to-bag bar pops as soon as the size section appears in
   * the viewport, and collapses once it scrolls out. Falls back to
   * "shown" when the block is hidden (desktop layout).
   */
  useEffect(() => {
    const update = () => {
      const sizeBlock = document.getElementById(
        `${product.slug}-size`
      );

      if (
        !sizeBlock ||
        sizeBlock.getBoundingClientRect().height <= 0
      ) {
        setProductInView(true);
        return;
      }

      const rect = sizeBlock.getBoundingClientRect();

      setProductInView(
        rect.top < window.innerHeight && rect.bottom > 0
      );
    };

    queueMicrotask(update);

    window.addEventListener("scroll", update, {
      passive: true,
    });

    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [product.slug]);


  /* ================================================== */
  /* Select size / Add to bag                           */
  /* ================================================== */

  // Selecting a size is an interaction that enables the bar.
  function selectSize(size: string) {
    setSelectedSize(size);
    setDetailsOpened(true);
    setBagBarOpen(true);
    setProductInView(true);
  }

  function handleAddToBag() {
    if (!selectedSize) {
      /*
       * No size yet — slide the size panel in from the right rather than
       * an alert. The customer asked to buy; give them the control they
       * are missing, in place.
       */
      setSizeModalSource("add");
      setSizeModalOpen(true);
      return;
    }

    addToCart({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: productImageFor(product),
      size: selectedSize,
      quantity: 1,
    });

    /*
     * The confirmation, under the button that was pressed. Adding twice
     * restarts the clock rather than stacking timers, and the ref is cleared
     * on unmount so navigating away mid-countdown does not call setState on
     * an unmounted page.
     */
    setJustAdded(true);

    if (addedTimer.current) {
      window.clearTimeout(addedTimer.current);
    }

    addedTimer.current = window.setTimeout(() => {
      setJustAdded(false);
      addedTimer.current = null;
    }, 4000);
  }

  useEffect(() => {
    return () => {
      if (addedTimer.current) {
        window.clearTimeout(addedTimer.current);
      }
    };
  }, []);


  /* ================================================== */
  /* MOBILE SIZE SHEET — LOCK PAGE SCROLL               */
  /* ================================================== */

  useEffect(() => {
    if (!sizeModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [sizeModalOpen]);

  function handleDetailsToggle(isOpen: boolean) {
    if (!isOpen) return;

    setDetailsOpened(true);
    setBagBarOpen(true);
    setProductInView(true);
  }


  /* ================================================== */
  /* RENDER                                             */
  /* ================================================== */

  return (
    <main
      className="
        pb-[120px]

        md:pb-0
      "
    >

      {/* ================================================== */}
      {/* HEADER                                             */}
      {/* ================================================== */}

      {/*
       * sticky, not fixed: the bar stays in the document, so when the page
       * hits its scroll limit the whole window moves together instead of the
       * content sliding under a bar that stays put.
       */}
      <SiteHeader
        variant="sticky"
        onHomeClick={()=>navigate("/")}
      />


      {/* ================================================== */}
      {/* PRODUCT IMAGES + DETAILS                           */}
      {/* ================================================== */}

      <div className="md:flex md:items-start">
        <ProductSection product={product} isActive fluid />

        {/* Desktop details — its own column beside the gallery. The page
            itself no longer scrolls on desktop: the photographs scroll in
            their column and this one scrolls only if the copy outgrows the
            screen, so the product stays put while you move through the
            shots. */}
        {/* Desktop details — pinned beside the gallery while the page
            scrolls. The document is the scroller now, so a wheel or
            trackpad anywhere on the screen moves the photographs behind
            this column rather than being swallowed by a nested pane. */}
        <div
          className="
            hidden
            md:sticky
            md:top-[var(--chrome-h)]
            md:block
            md:w-1/2
            md:self-start
            md:px-14
            md:pt-6
            md:pb-10
          "
        >
          <ProductInfoPanel
            product={product}
            selectedSize={selectedSize}
            onSelectSize={selectSize}
            onAddToBag={handleAddToBag}
            onDetailsToggle={handleDetailsToggle}
            onOpenSizeGuide={() => setSizeGuideOpen(true)}
            justAdded={justAdded}
          />

          <MorePieces siblings={siblings} />
        </div>

        {/* Mobile product information (below the images) */}
        <div
          id={`${product.slug}-info`}
          className="border-b border-neutral-200 px-5 pt-2 pb-24 md:hidden"
        >
          <ProductInfoPanel
            product={product}
            selectedSize={selectedSize}
            onSelectSize={selectSize}
            onAddToBag={handleAddToBag}
            onDetailsToggle={handleDetailsToggle}
            onOpenSizeGuide={() => setSizeGuideOpen(true)}
            justAdded={justAdded}
          />

          <MorePieces siblings={siblings} />
        </div>
      </div>


      {/* STICKY MOBILE ADD-TO-BAG BAR — slides up once "Description" is opened.
          md:hidden: the panel now carries its own Add to bag button, so on a
          desktop window this bar would be a second one for the same action. */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 md:hidden transition-transform duration-500 ease-[cubic-bezier(0.32, 0.72, 0, 1)] pb-[env(safe-area-inset-bottom)] ${
          detailsOpened && productInView
            ? "translate-y-0"
            : "translate-y-full"
        }`}
      >
          {/* CHEVRON — drops the bar down / pulls it back up */}
          <button
            type="button"
            onClick={() => setBagBarOpen((v) => !v)}
            aria-label={bagBarOpen ? "Minimize bar" : "Expand bar"}
            className="flex h-9 w-full items-center justify-center border-t border-neutral-200 bg-white"
          >
            <svg
              viewBox="0 0 24 24"
              className={`h-4 w-4 text-black transition-transform duration-500 ease-[cubic-bezier(0.32, 0.72, 0, 1)] ${
                bagBarOpen ? "" : "rotate-180"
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
          </button>

          {/* BAR BODY — collapses / expands fluidly with the chevron */}
          <div
            className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.32, 0.72, 0, 1)] ${
              bagBarOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div className="overflow-hidden">
              <div className="flex items-center justify-between gap-4 bg-white px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px]">
                    {product.name}
                    {selectedSize ? ` / ${selectedSize}` : ""}
                  </p>

                  <p className="text-[13px] font-medium">
                    {formatZAR(product.price)}
                  </p>
                </div>

                {/* Add to bag — opens the size sheet if no size, otherwise adds */}
                <button
                  type="button"
                  onClick={() => {
                    if (selectedSize) {
                      handleAddToBag();
                    } else {
                      setSizeModalSource("add");
                      setSizeModalOpen(true);
                    }
                  }}
                  className="shrink-0 bg-black px-6 py-3.5 text-[13px] text-white transition hover:bg-neutral-800"
                >
                  Add to Shopping Bag
                </button>
              </div>

              {/* The same confirmation the panel gives, for the customer
                  who added from the bar instead of the page. */}
              <p
                role="status"
                aria-live="polite"
                className={`bg-white pb-2 text-center text-[13px] text-black ${
                  justAdded ? "block" : "hidden"
                }`}
              >
                {justAdded ? "Item added to your Shopping Bag" : ""}
              </p>
            </div>
          </div>
        </div>




      {/* ================================================== */}
      {/* SIZE GUIDE — the same drawer, opening from the right. */}
      <div
        className={`pointer-events-none fixed inset-0 z-50 flex justify-end ${
          sizeGuideOpen ? "" : "invisible"
        }`}
      >
        <div
          onClick={() => setSizeGuideOpen(false)}
          className={`absolute inset-0 bg-black/40 transition-opacity duration-500 ease-[cubic-bezier(0.32, 0.72, 0, 1)] ${
            sizeGuideOpen
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0"
          }`}
          aria-hidden="true"
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-label="Size guide"
          className={`pointer-events-auto relative flex h-full w-[86vw] max-w-[420px] flex-col bg-white transition-transform duration-500 ease-[cubic-bezier(0.32, 0.72, 0, 1)] ${
            sizeGuideOpen ? "translate-x-0" : "translate-x-full"
          }`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-center justify-between px-5 pt-4">
            <h2 className="text-[13px]">Size Guide</h2>

            <button
              type="button"
              aria-label="Close"
              onClick={() => setSizeGuideOpen(false)}
              className="flex h-8 w-8 items-center justify-center text-black transition-opacity hover:opacity-60"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 pb-8 pt-4">
            <SizeGuideTable />
          </div>
        </div>
      </div>

      {/* SIZE SELECTION — slides in from the right          */}
      {/* ================================================== */}

      <div
        className={`pointer-events-none fixed inset-0 z-50 flex justify-end ${
          sizeModalOpen ? "" : "invisible"
        }`}
      >
          {/* BACKDROP */}
          <div
            onClick={() => setSizeModalOpen(false)}
            className={`absolute inset-0 bg-black/40 transition-opacity duration-500 ease-[cubic-bezier(0.32, 0.72, 0, 1)] ${
              sizeModalOpen
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
            aria-hidden="true"
          />

          {/* PANEL — full height, docked to the right edge, sliding in */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Select a size"
            className={`pointer-events-auto relative flex h-full w-[86vw] max-w-[420px] flex-col bg-white transition-transform duration-500 ease-[cubic-bezier(0.32, 0.72, 0, 1)] ${
              sizeModalOpen ? "translate-x-0" : "translate-x-full"
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            {/* CLOSE — the panel has no minimize state now, so this just
                dismisses it */}
            <div className="flex items-center justify-end px-5 pt-4">
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSizeModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center text-black transition-opacity hover:opacity-60"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            {/* CONTENT */}
            <div className="flex-1 overflow-y-auto px-5 pb-8">

            <p className="text-center text-[13px] text-neutral-500">
              {product.name}
            </p>

            <p className="mt-1 text-center text-[13px] text-neutral-500">
              Colour {getProductColour(product.slug).name}
            </p>

            <h3 className="mt-1 text-center text-[13px] font-normal">
              Select a size
            </h3>

            {/* SIZE GRID */}
            <div className="mt-5 grid grid-cols-6 gap-2">
              {SIZES.map((size) => {
                const isSelected = selectedSize === size;

                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => selectSize(size)}
                    className={`
                      flex
                      h-11
                      items-center
                      justify-center
                      rounded-md
                      border
                      text-[13px]
                      leading-none
                      transition

                      ${
                        isSelected
                          ? "border-black bg-black text-white"
                          : "border-black bg-white text-black"
                      }
                    `}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {/* Sizing DETAILS — only when opened from the "Select size" row */}
            {sizeModalSource === "select" && (
              <button
                type="button"
                onClick={() => navigate("/sizing")}
                className="mx-auto mt-4 block text-[13px] text-black underline underline-offset-4 transition hover:text-neutral-600"
              >
                Sizing details
              </button>
            )}

            {/* CONFIRM */}
            <button
              type="button"
              onClick={() => {
                if (!selectedSize) return;
                setSizeModalOpen(false);
                handleAddToBag();
              }}
              disabled={!selectedSize}
              className="mt-6 w-full bg-black px-4 py-3.5 text-[13px] text-white transition hover:bg-neutral-800 disabled:cursor-default disabled:opacity-50"
            >
              {selectedSize ? "Add to Shopping Bag" : "Select size"}
            </button>
            </div>
          </div>
        </div>

    </main>
  );
}


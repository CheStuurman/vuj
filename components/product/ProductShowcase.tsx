"use client";

import { useEffect, useRef, useState } from "react";

import { Product } from "../../lib/services/products";
import {
  getLastProductSlug,
  setLastProductSlug,
} from "../../lib/last-product";
import ProductSection from "./ProductSection";
import ProductInfoPanel from "./ProductInfoPanel";

interface Props {
  products: Product[];
  selectedSizes: Record<string, string>;
  onSelectSize: (productId: number, size: string) => void;
  onAddToBag: (product: Product) => void;
}

/*
 * Time in ms between automatic product transitions.
 */
const AUTO_ADVANCE_MS = 5000;

/*
 * Minimum horizontal drag distance (px) required to treat a
 * swipe / mouse-drag as a product change.
 */
const SWIPE_THRESHOLD = 50;

/*
 * One-product-at-a-time showcase that cross-fades between
 * products. Advances automatically in a loop without user
 * input; the side arrows or a swipe also move between
 * products and reset the timer.
 */
export default function ProductShowcase({
  products,
  selectedSizes,
  onSelectSize,
  onAddToBag,
}: Props) {
  /*
   * Start on the last product the user interacted with (if any),
   * otherwise begin on the first product.
   */
  const [currentIndex, setCurrentIndex] = useState(() => {
    const lastSlug = getLastProductSlug();

    if (!lastSlug) return 0;

    const index = products.findIndex(
      (product) => product.slug === lastSlug
    );

    return index >= 0 ? index : 0;
  });

  /*
   * Bumped whenever the user navigates manually so the
   * auto-advance timer restarts from that interaction.
   */
  const [resetKey, setResetKey] = useState(0);

  const dragRef = useRef({
    dragging: false,
    startX: 0,
  });

  /*
   * Horizontal pixel offset of the active slide while it is
   * being dragged, so the product follows the finger / cursor
   * during a slow swipe.
   */
  const [dragOffsetX, setDragOffsetX] = useState(0);

  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!products.length) return;

    const timer = window.setInterval(() => {
      setCurrentIndex(
        (index) => (index + 1) % products.length
      );
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [products.length, resetKey]);

  /*
   * Remember whichever product is currently shown so returning
   * to the product page lands back on the last one viewed.
   */
  useEffect(() => {
    const product = products[currentIndex];

    if (product) {
      setLastProductSlug(product.slug);
    }
  }, [currentIndex, products]);

  function goToIndex(index: number) {
    const count = products.length;

    if (!count) return;

    setCurrentIndex((index + count) % count);
    setResetKey((key) => key + 1);
  }

  function handlePointerDown(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    if (event.pointerType === "mouse") {
      if (event.button !== 0) return;

      /*
       * Mouse drags that start on the image carousel are left
       * to ProductSection (it switches the product's images).
       */
      const target = event.target as HTMLElement;

      if (target.closest("[data-carousel]")) return;
    }

    dragRef.current = {
      dragging: true,
      startX: event.clientX,
    };

    setIsDragging(true);

    event.currentTarget.setPointerCapture(
      event.pointerId
    );
  }

  function handlePointerMove(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    if (!dragRef.current.dragging) return;

    setDragOffsetX(
      event.clientX - dragRef.current.startX
    );
  }

  function endDrag(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    if (!dragRef.current.dragging) return;

    dragRef.current.dragging = false;
    setIsDragging(false);

    const deltaX =
      event.clientX - dragRef.current.startX;

    if (deltaX <= -SWIPE_THRESHOLD) {
      goToIndex(currentIndex + 1);
    } else if (deltaX >= SWIPE_THRESHOLD) {
      goToIndex(currentIndex - 1);
    }

    setDragOffsetX(0);
  }

  function cancelDrag() {
    dragRef.current.dragging = false;
    setIsDragging(false);
    setDragOffsetX(0);
  }

  if (!products.length) return null;

  return (
    <section className="relative w-full">
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={cancelDrag}
        className="
          grid
          grid-cols-1
          [touch-action:pan-y]
        "
      >
        {products.map((product, index) => (
          <div
            key={product.id}
            aria-hidden={index !== currentIndex}
            className={`
              col-start-1
              row-start-1
              transition-opacity
              duration-[1200ms]
              ease-in-out

              ${
                index === currentIndex
                  ? "z-10 opacity-100"
                  : "pointer-events-none z-0 opacity-0"
              }
            `}
            style={
              index === currentIndex
                ? {
                    transform:
                      dragOffsetX !== 0
                        ? `translateX(${dragOffsetX}px)`
                        : undefined,
                    transition: isDragging
                      ? "opacity 1200ms ease-in-out"
                      : "transform 300ms ease-out, opacity 1200ms ease-in-out",
                  }
                : undefined
            }
          >
            <div
              className="
                relative
                grid
                grid-cols-1

                md:flex
                md:h-[100dvh]
              "
            >
              <ProductSection
                product={product}
                isActive={false}
                compact
                homeOverlay
              />

              {/* MOBILE: white gradient + compact details over the image */}
              <div className="md:hidden">
                {/* WHITE GRADIENT */}
                <div
                  className="
                    pointer-events-none
                    absolute
                    inset-x-0
                    bottom-0
                    z-10
                    h-72
                    bg-gradient-to-t
                    from-white
                    via-white/70
                    to-transparent
                  "
                />

                {/* DETAILS OVERLAY (compact + tight) */}
                <div
                  className="
                    pointer-events-auto
                    absolute
                    inset-x-0
                    bottom-0
                    z-20
                    px-5
                    pb-5
                  "
                  onPointerDown={(event) => event.stopPropagation()}
                >
                  <div className="mx-auto w-full max-w-md">
                    <ProductInfoPanel
                      product={product}
                      selectedSize={selectedSizes[product.id] ?? ""}
                      onSelectSize={(size) =>
                        onSelectSize(product.id, size)
                      }
                      onAddToBag={() => onAddToBag(product)}
                      overlay
                    />
                  </div>
                </div>
              </div>

              {/* DESKTOP: two-column layout — image left, details right */}
              <div
                className="
                  hidden
                  w-full
                  px-5
                  pt-0
                  pb-10

                  md:block
                  md:h-full
                  md:w-1/2
                  md:overflow-y-auto
                  md:px-14
                  md:pt-[50px]
                  md:pb-10
                "
              >
                <ProductInfoPanel
                  product={product}
                  selectedSize={selectedSizes[product.id] ?? ""}
                  onSelectSize={(size) =>
                    onSelectSize(product.id, size)
                  }
                  onAddToBag={() => onAddToBag(product)}
                />
              </div>
            </div>
          </div>
        ))}
      </div>


    </section>
  );
}


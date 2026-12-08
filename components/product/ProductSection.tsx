"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";

import { Product } from "../../lib/services/products";
import {
  productGalleryFor,
  productPageGalleryFor,
} from "../../lib/product-images";
import CarouselArrow from "./CarouselArrow";

interface Props {
  product: Product;
  isActive: boolean;

  /**
   * Reduce the section's top padding. The standalone product
   * page keeps the full fixed-header clearance (140px desktop /
   * 80px mobile); the home-page product copy passes this so the
   * images sit directly below the LATEST ARRIVALS title.
   */
  compact?: boolean;

  /**
   * Remove the bottom padding so the overlaid detail panel sits
   * flush against the bottom of the image. Used by the home
   * showcase on mobile; the desktop slot keeps the two-column
   * image + panel layout.
   */
  homeOverlay?: boolean;

  /**
   * Let the desktop column take the gallery's natural height instead
   * of filling exactly one screen. The product page passes this so the
   * whole page scrolls, with the images beside the details column,
   * rather than scrolling the two columns independently.
   */
  fluid?: boolean;
}

function ProductSection({
  product,
  isActive,
  compact = false,
  homeOverlay = false,
  fluid = false,
}: Props) {
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const dragRef = useRef({
    dragging: false,
    startX: 0,
    startScrollLeft: 0,
  });

  /*
   * requestAnimationFrame handle for the scroll listener so
   * the carousel position is only sampled once per frame.
   */
  const scrollRafRef = useRef<number | null>(null);

  /*
   * Handle for the eased arrow-driven scroll animation so a
   * new click cancels the previous animation before it ends.
   */
  const scrollAnimRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current);
      }

      if (scrollAnimRef.current !== null) {
        cancelAnimationFrame(scrollAnimRef.current);
      }
    };
  }, []);

  const [isDragging, setIsDragging] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  /*
   * Galleries live in lib/services/products.ts, next to the catalogue
   * they belong to: the bag and the checkout store the same lead shot
   * this carousel opens on.
   */
  /*
   * The product page skips a piece's lead shot where one is set aside for
   * the grid — see OMIT_LEAD_ON_PRODUCT_PAGE in lib/product-images.ts. The
   * showcase and any other surface keeps the full gallery.
   */
  const gallery = fluid
    ? productPageGalleryFor(product)
    : productGalleryFor(product);

  const lastIndex = gallery.length - 1;

  function handlePointerDown(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    /*
     * Only the mouse should drag the carousel. Touch keeps
     * native scrolling on mobile.
     */
    if (event.pointerType !== "mouse") return;

    const carousel = carouselRef.current;

    if (!carousel) return;

    dragRef.current = {
      dragging: true,
      startX: event.clientX,
      startScrollLeft: carousel.scrollLeft,
    };

    setIsDragging(true);

    /*
     * Disable CSS snap while dragging so the browser does
     * not fight the manual scrollLeft updates.
     */
    carousel.style.scrollSnapType = "none";

    carousel.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    const carousel = carouselRef.current;
    const drag = dragRef.current;

    if (!carousel || !drag.dragging) return;

    event.preventDefault();

    carousel.scrollLeft =
      drag.startScrollLeft - (event.clientX - drag.startX);
  }

  function endDrag() {
    dragRef.current.dragging = false;

    setIsDragging(false);

    const carousel = carouselRef.current;

    if (carousel) {
      carousel.style.scrollSnapType = "";
    }
  }

  function handleCarouselScroll() {
    const carousel = carouselRef.current;

    if (!carousel || carousel.clientWidth === 0) return;

    /*
     * Only sample the position once per animation frame —
     * the native scroll event can fire far more often than
     * the screen refreshes, which is wasteful.
     */
    if (scrollRafRef.current !== null) return;

    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;

      const index = Math.round(
        carousel.scrollLeft / carousel.clientWidth
      );

      setCurrentIndex(
        Math.max(0, Math.min(lastIndex, index))
      );
    });
  }

  function easeInOutCubic(t: number) {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /*
   * Slow, eased scroll to a horizontal target. The browser's
   * default smooth scroll is quick and its speed can't be
   * tuned, so we animate scrollLeft manually with a ~750ms
   * ease-in-out curve for a gentler swipe.
   */
  function animateCarouselTo(
    carousel: HTMLDivElement,
    target: number
  ) {
    if (scrollAnimRef.current !== null) {
      cancelAnimationFrame(scrollAnimRef.current);
    }

    const start = carousel.scrollLeft;
    const distance = target - start;

    if (Math.abs(distance) < 1) return;

    const duration = 750;
    const startTime = performance.now();

    /*
     * Disable CSS snap while animating so it does not fight
     * the eased scroll; restored when the animation finishes.
     */
    carousel.style.scrollSnapType = "none";

    function frame(now: number) {
      const progress = Math.min(
        (now - startTime) / duration,
        1
      );
      const eased = easeInOutCubic(progress);

      carousel.scrollLeft = start + distance * eased;

      if (progress < 1) {
        scrollAnimRef.current = requestAnimationFrame(frame);
      } else {
        scrollAnimRef.current = null;
        carousel.style.scrollSnapType = "";
      }
    }

    scrollAnimRef.current = requestAnimationFrame(frame);
  }

  function goToSlide(index: number) {
    const carousel = carouselRef.current;

    if (!carousel) return;

    animateCarouselTo(carousel, index * carousel.clientWidth);
  }

  return (
    <section
      id={product.slug}
      className={`
        grid
        scroll-mt-3
        grid-cols-1
        gap-16
        px-5
        ${homeOverlay ? "pb-0" : "pb-8"}
        ${compact ? "pt-0" : "pt-[calc(var(--chrome-h)+16px)]"}

        md:block
        ${fluid ? "md:h-auto" : "md:h-[100dvh]"}
        ${
          fluid
            ? ""
            : "md:overflow-hidden md:[content-visibility:auto] md:[contain-intrinsic-size:auto_100dvh]"
        }
        md:px-10
        ${
          /* The product page's gallery is a fixed-height column, so it gets
             no bottom padding: the padding is the headroom, and headroom
             here would push the column past the fold. */
          fluid ? "md:pb-0" : "md:pb-10"
        }
        ${
          compact
            ? "md:pt-[50px]"
            : fluid
            ? "md:pt-0"
            : "md:pt-[calc(var(--chrome-h)+60px)]"
        }
        md:w-1/2
      `}
    >
      {/* ================================================== */}
      {/* IMAGE CAROUSEL + OVERLAYS                         */}
      {/*                                                  */}
      {/* The relative wrapper below hugs the image area    */}
      {/* exactly, so the arrow overlay (inset-0 with       */}
      {/* items-center) is always centred on the halfway    */}
      {/* point of the product image itself.                */}
      {/* ================================================== */}

      <div
        className={`
          relative
          w-full

          ${
            /* Natural height, so the page scrolls the photographs rather
               than a pane inside the column: a wheel anywhere on screen
               moves them. */
            fluid ? "" : "md:h-full"
          }

          ${
            /* The product page's frame sits on the same warm off-white
               the shop grid cells use — #f8f6f5, therow.com's
               --plp-image-bg-color — so a garment looks the same in the
               listing and on its own page instead of jumping from a
               tinted cell to white. */
            fluid ? "bg-[#f8f6f5]" : ""
          }
        `}
      >
        {/* STACKED GALLERY — the product page runs every shot in one
            column, one beneath the next, so there is nothing to page
            through: no arrows, no counter. */}
        {fluid && (
          <div className="flex flex-col gap-2">
            {gallery.map((src, index) => (
              <div key={src} className="w-full bg-[#f8f6f5]">
                <Image
                  src={src}
                  alt={`${product.name} - Image ${index + 1}`}
                  width={900}
                  height={1350}
                  priority={isActive && index === 0}
                  className="block h-auto w-full object-contain mix-blend-multiply"
                />
              </div>
            ))}
          </div>
        )}

        {!fluid && (
        <div
          ref={carouselRef}
          data-carousel
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onScroll={handleCarouselScroll}
          className={`
            flex
            w-full
            flex-row
            gap-0
            overflow-x-auto
            snap-x
            snap-mandatory
            select-none
            [-ms-overflow-style:none]
            [scrollbar-width:none]
            [&::-webkit-scrollbar]:hidden

            md:h-full
            md:cursor-grab

            ${isDragging ? "md:cursor-grabbing" : ""}
          `}
        >
          {gallery.map((src, index) => (
            <div
              key={src}
              className={`
                w-full
                shrink-0
                snap-center

                md:h-full
              `}
            >
              <Image
                src={src}
                alt={`${product.name} - Image ${index + 1}`}
                width={900}
                height={1350}
                priority={isActive && index === 0}
                className={`
                  block
                  h-auto
                  w-full
                  object-cover

                  md:h-full
                  md:max-h-full
                  md:object-contain

                  ${fluid ? "mix-blend-multiply" : ""}
                `}
              />
            </div>
          ))}
        </div>
        )}

        {/* ================================================== */}
        {/* ARROWS — vertically centred, sitting at the        */}
        {/* image's left / right edges on desktop. Thin black  */}
        {/* arrows in solid white circles.                     */}
        {/* ================================================== */}

        <div
          className={`
            pointer-events-none
            absolute
            inset-0
            z-10
            flex
            items-center
            justify-between
            px-2

            md:px-0

            ${fluid ? "hidden" : ""}
          `}
        >
          <CarouselArrow
            direction="left"
            aria-label="Previous image"
            onClick={() => goToSlide(currentIndex - 1)}
            disabled={currentIndex === 0}
          />

          <CarouselArrow
            direction="right"
            aria-label="Next image"
            onClick={() => goToSlide(currentIndex + 1)}
            disabled={currentIndex === lastIndex}
          />
        </div>

        {/* IMAGE COUNT (overlaid on the image — desktop only) */}
        <div
          className={`
            hidden

            md:absolute
            md:right-5
            md:bottom-3
            md:block

            ${fluid ? "md:hidden" : ""}
          `}
        >
          <span
            className="
              bg-white/70
              px-2
              py-1
              text-[13px]
              
              
              text-gray-500
            "
          >
            {currentIndex + 1} / {gallery.length}
          </span>
        </div>
      </div>

      {/* IMAGE COUNT (below the image — mobile only) */}
      <div
        className={`
          mt-3
          flex
          justify-end

          md:hidden

          ${fluid ? "hidden" : ""}
        `}
      >
        <span
          className="
            bg-white/70
            px-2
            py-1
            text-[13px]
            
            
            text-gray-500
          "
        >
          {currentIndex + 1} / {gallery.length}
        </span>
      </div>
    </section>
  );
}

export default memo(ProductSection);


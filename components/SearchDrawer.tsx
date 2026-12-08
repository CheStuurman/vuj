"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { formatZAR } from "@/lib/format";
import { productImageFor } from "@/lib/product-images";

/*
 * Search, modelled on kwameadusei.com's quick search.
 *
 * Theirs is a 640px drawer that slides in from the right over a dark
 * wash (`.quick-search`, `transition: right 0.66s cubic-bezier(0.33, 0,
 * 0, 1)`), holding a "Search" heading, a 58px bordered input whose
 * placeholder is "What are you looking for?", a 40px close cross in the
 * top-right corner, and results as 60px thumbnails with a truncated
 * title and a faded second line. Typing searches as you go; clicking the
 * wash or pressing Escape closes it.
 *
 * The catalogue is small, so the drawer asks /api/products once per
 * opened session and filters in the browser — no search endpoint, no
 * debounce, no network per keystroke. Results lead with the same shot
 * every other surface shows (lib/product-images.ts), so a garment looks
 * identical here, on the shop and in the bag.
 */

type CatalogueItem = {
  id: number;
  name: string;
  slug: string;
  price: number;
  image_url: string;
};

type SearchDrawerProps = {
  open: boolean;
  onClose: () => void;
};

export default function SearchDrawer({ open, onClose }: SearchDrawerProps) {
  const [catalogue, setCatalogue] = useState<CatalogueItem[] | null>(null);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  /* One fetch per opening; a failed look-up simply leaves the list empty. */
  useEffect(() => {
    if (!open || catalogue) return;

    let cancelled = false;

    fetch("/api/products")
      .then((response) => (response.ok ? response.json() : []))
      .then((items: CatalogueItem[]) => {
        if (cancelled) return;

        /* image_url arrives nullable; the image map only needs a string. */
        setCatalogue(
          items.map((item) => ({ ...item, image_url: item.image_url ?? "" }))
        );
      })
      .catch(() => {
        if (!cancelled) setCatalogue([]);
      });

    return () => {
      cancelled = true;
    };
  }, [open, catalogue]);

  /* Their input takes focus as the drawer opens. */
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  /* Escape closes, as on theirs. */
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  /*
   * Hold the page still while the drawer is open — both the window and
   * the shop's own <main data-scroller>, which is the only page that
   * scrolls a container rather than the document.
   */
  useEffect(() => {
    if (!open) return;

    const scroller = document.querySelector<HTMLElement>("[data-scroller]");
    const bodyOverflow = document.body.style.overflow;
    const scrollerOverflow = scroller?.style.overflow;

    document.body.style.overflow = "hidden";
    if (scroller) scroller.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = bodyOverflow;
      if (scroller) scroller.style.overflow = scrollerOverflow ?? "";
    };
  }, [open]);

  const trimmed = query.trim().toLowerCase();

  const results = trimmed
    ? (catalogue ?? []).filter(
        (item) =>
          item.name.toLowerCase().includes(trimmed) ||
          item.slug.toLowerCase().includes(trimmed)
      )
    : [];

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={`
        fixed
        inset-0
        z-[54]

        ${open ? "" : "pointer-events-none"}
      `}
    >
      {/* The wash: their .quick-search__overlay (opacity .9, click to close). */}
      <button
        type="button"
        aria-label="Close search"
        onClick={onClose}
        className={`
          absolute
          inset-0
          cursor-pointer
          bg-black/70
          transition-opacity
          duration-300

          ${open ? "opacity-100" : "opacity-0"}
        `}
      />

      <div
        aria-label="Search"
        aria-modal="true"
        role="dialog"
        className={`
          absolute
          inset-y-0
          right-0
          flex
          w-full
          max-w-[640px]
          flex-col
          bg-white
          px-5
          py-6
          text-black
          transition-transform
          duration-[660ms]
          ease-[cubic-bezier(0.33,0,0,1)]
          sm:px-8
          lg:p-20

          ${open ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <h2 className="text-2xl font-light leading-none">
          Search
        </h2>

        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="
            absolute
            right-3
            top-3
            flex
            h-10
            w-10
            cursor-pointer
            items-center
            justify-center
            transition-opacity
            duration-300
            hover:opacity-60
          "
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width={28}
            height={28}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.25}
            strokeLinecap="round"
          >
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>

        {/* Their .quick-search__bar: 58px tall, one hairline, and a
            one-pixel ring once the field has focus. */}
        <div
          className="
            mt-8
            flex
            h-[58px]
            w-full
            items-center
            border
            border-neutral-300
            transition-[border-color,box-shadow]
            duration-300
            focus-within:border-neutral-900
            focus-within:shadow-[0_0_0_1px_#171717]
          "
        >
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="What are you looking for?"
            aria-label="Search the collection"
            autoComplete="off"
            className="
              h-[58px]
              w-full
              min-w-0
              flex-1
              border-0
              bg-transparent
              px-5
              text-[13px]
              outline-none
              placeholder:text-current
              placeholder:opacity-50
              [&::-webkit-search-cancel-button]:hidden
            "
          />
        </div>

        {/* Their .quick-search__results: 60px thumbnails, truncated
            title, faded second line, hover wash per row. */}
        <div className="-mx-3 mt-5 flex-1 overflow-y-auto overscroll-contain pb-10">
          {trimmed && results.length === 0 ? (
            <p className="px-3 py-4 text-[13px] opacity-60">
              Nothing in the collection matches “{query.trim()}”.
            </p>
          ) : (
            <ul>
              {results.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/shop/${item.slug}`}
                    onClick={onClose}
                    className="
                      flex
                      items-center
                      px-3
                      py-2
                      hover:bg-neutral-100
                    "
                  >
                    <span className="relative mr-5 flex h-[60px] w-[60px] shrink-0 items-center justify-center bg-neutral-100">
                      <Image
                        src={productImageFor(item)}
                        alt=""
                        width={60}
                        height={60}
                        className="h-full w-full object-cover"
                      />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px]">
                        {item.name}
                      </span>

                      <span className="mt-1 block truncate text-[13px] opacity-60">
                        {formatZAR(item.price)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}


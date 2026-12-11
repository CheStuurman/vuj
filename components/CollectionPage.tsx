"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useTransition } from "../context/TransitionContext";

import { getProducts, type Product } from "../lib/services/products";
import { productImageFor } from "../lib/product-images";
import { formatZAR } from "../lib/format";

import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/*
 * A collection page: the pieces in a drop, each one a photograph with its name
 * and price beneath it.
 *
 * Their equivalent is colleenallen.com/pages/collections-ss27, which is a
 * lookbook rather than a listing — a run of frames, captioned, closed by a
 * branded frame. This is that shape at the scale a collection here actually
 * has: a title, then one cell per piece.
 *
 * The photograph is a frame from the shoot, named per piece in COLLECTION_SHOT
 * below. It used to be the product's card shot, which for these garments meant
 * a render of the gown on a grey ground — not a photograph, and not something
 * that belongs on a collection page.
 *
 * Which pieces belong to a drop is the only thing a page supplies. That is
 * /wardrobe-27 for both garments and /aw27 for the one, and adding a piece is a
 * slug in an array.
 */

type CollectionPageProps = {
  /* The title, uppercase in the nav, so written the way it should read. */
  title: string;
  /* A line under it: the season, or nothing at all. */
  subtitle?: string;
  /* Slugs, in the order the page should show them. */
  slugs: string[];
  /*
   * The catalogue, when a server page has already read it.
   *
   * Passing it means the piece cards — name and price inside an <a href> —
   * are in the HTML, which is the link a crawler follows into a product page.
   * Fetched here instead, the page shipped without them.
   */
  initialProducts?: Product[];
};

export default function CollectionPage({
  title,
  subtitle,
  slugs,
  initialProducts,
}: CollectionPageProps) {
  const { navigate, hideOverlay } = useTransition();

  const [products, setProducts] = useState<Product[]>(initialProducts ?? []);

  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) return;

    let cancelled = false;

    getProducts().then((result) => {
      if (cancelled) return;

      if (result.ok) {
        setProducts(result.products);
      }
    });

    return () => {
      cancelled = true;
    };
    /*
     * Deliberately runs once. initialProducts only decides whether the first
     * run is needed at all — re-running on a new array identity would refetch
     * on every render of the server page.
     */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    hideOverlay();
  }, [hideOverlay]);

  /*
   * Mapped from the slugs rather than filtered from the catalogue, so the
   * order on the page is the order the collection was written in and not whatever
   * order the catalogue happens to come back in.
   */
  const pieces = slugs
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is Product => product !== undefined);

  /*
   * The photograph each piece wears on a collection page.
   *
   * These are the campaign frames from the shoot, named rather than derived:
   * the Waist piece opens on AKT_1212, the Off Shoulder piece on
   * off-shoulder-cut-out-2-web. Anything without an entry falls back to its
   * lead gallery shot, so a new piece still has a picture here.
   *
   * The renders that used to fill these cards — the neat cut-out gowns on a
   * grey ground — are not photographs and do not belong on a collection page.
   */
  const COLLECTION_SHOT: Record<string, string> = {
    "waist-cut-out-dress": "/AKT_1212.JPG",
    "asymmetric-cut-out-dress":
      "/Off Shoulder Cut Out Dress/off-shoulder-cut-out-2-web.jpg",
  };

  return (
    <main className="flex min-h-screen flex-col bg-white text-black">

      <SiteHeader
        onHomeClick={() => navigate("/")}
      />

      <section className="px-[27px] pb-[27px] pt-[calc(var(--chrome-h)+64px)]">
        <h1 className="uppercase">{title}</h1>

        {subtitle && (
          <p className="text-[13px] leading-[1.5] text-[var(--ink-muted)]">
            {subtitle}
          </p>
        )}
      </section>

      {/*
        One cell per piece: the photograph, then the name and the price
        underneath, the whole cell a link into its page. Two columns from md,
        one on a phone — the same card shape the shop uses, with the real
        frame rather than a render.
      */}
      <section className="grid grid-cols-1 gap-x-[27px] gap-y-[27px] px-[27px] pb-[136px] md:grid-cols-2">
        {pieces.map((product) => (
          <Link
            key={product.id}
            href={`/shop/${product.slug}`}
            className="group block w-full cursor-pointer self-start text-left"
          >
            <Image
              src={COLLECTION_SHOT[product.slug] ?? productImageFor(product)}
              alt={`${product.name} — VÚJ campaign`}
              width={1400}
              height={2100}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="block h-auto w-full"
            />

            <span className="block pt-[7px] group-hover:text-[var(--accent)]">
              {product.name}
            </span>

            <span className="block text-[13px] leading-[1.5] text-[var(--ink-muted)]">
              {formatZAR(product.price)}
            </span>
          </Link>
        ))}

      </section>

      <SiteFooter />

    </main>
  );
}

"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { useTransition } from "../context/TransitionContext";

import { getProducts, type Product } from "../lib/services/products";
import { productGalleryFor, productImageFor } from "../lib/product-images";
import { formatZAR } from "../lib/format";

import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/*
 * A collection page: a titled page of campaign frames with the pieces beneath them.
 *
 * Their equivalent is colleenallen.com/pages/collections-ss27, which is a
 * lookbook rather than a listing: a run of full-bleed frames captioned
 * "Spring/Summer 2027 Look 1" and on to Look 27, closed by a branded frame.
 * This is that shape at the scale a collection here actually has — a title, the
 * campaign frames of the pieces in it, then a card per piece.
 *
 * The frames are not written out by hand and neither are the cards: both
 * come from the products themselves, through productGalleryFor and
 * productImageFor, so a drop cannot drift out of step with a product page or
 * with the shot the shop grid wears.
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
};

export default function CollectionPage({ title, subtitle, slugs }: CollectionPageProps) {
  const { navigate, hideOverlay } = useTransition();

  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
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
   * One frame per piece — the first shot in its gallery that is not the shot
   * its card wears. That keeps the page a lookbook rather than a second
   * product page, and leaves the rest of a shoot where it belongs, in the
   * carousel behind the card.
   */
  const frames = pieces
    .map((product) => {
      const cardShot = productImageFor(product);

      return (
        productGalleryFor(product).find((src) => src !== cardShot) ?? null
      );
    })
    .filter((src): src is string => src !== null);

  return (
    <main className="flex min-h-screen flex-col bg-white text-black">

      <SiteHeader
        onHomeClick={() => navigate("/")}
        onShopClick={() => navigate("/shop")}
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
        One grid for the whole collection: the campaign frames first, then a card
        per piece — the shot, the name, the price. Two columns from md, one on
        a phone.
      */}
      <section className="grid grid-cols-1 gap-x-[27px] gap-y-[27px] px-[27px] pb-[136px] md:grid-cols-2">

        {frames.map((src, index) => (
          <Image
            key={src}
            src={src}
            alt={`${title} look ${index + 1}`}
            width={1400}
            height={2100}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="block h-auto w-full self-start"
          />
        ))}

        {pieces.map((product) => (
          <button
            key={product.id}
            type="button"
            onClick={() => navigate(`/shop/${product.slug}`)}
            className="group block w-full cursor-pointer self-start text-left"
          >
            <Image
              src={productImageFor(product)}
              alt={product.name}
              width={1400}
              height={2100}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="block h-auto w-full"
            />

            <span className="block pt-[7px]  group-hover:text-[var(--accent)]">
              {product.name}
            </span>

            <span className="block text-[13px] leading-[1.5] text-[var(--ink-muted)]">
              {formatZAR(product.price)}
            </span>
          </button>
        ))}

      </section>

      <SiteFooter />

    </main>
  );
}

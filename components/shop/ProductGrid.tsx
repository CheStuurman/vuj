"use client";

import Image from "next/image";
import Link from "next/link";

import { Product } from "../../lib/services/products";
import { productImageFor } from "../../lib/product-images";
import { formatZAR } from "../../lib/format";

/*
 * The shop, as a run of frames rather than a grid.
 *
 * Each piece is a large photograph with its name and price on a card beneath
 * it — image, card, image, card — one down the page instead of two across.
 * The reference's collection page is the same idea at a larger scale: you
 * look at the garment, then read what it is and what it costs, and the whole
 * card is the way in.
 *
 * Because it is a single column, a phone and a desktop see the same page at
 * different sizes rather than two arrangements, which is what the grid could
 * never promise.
 *
 * The photograph above a card is the piece's own campaign frame where one
 * exists, and its lead gallery shot otherwise — see EDITORIAL_FOR. Drop a new
 * frame in public/ and add it here and that garment leads with it.
 */

const EDITORIAL_FOR: Record<string, string> = {
  /* The Off Shoulder piece leads with the black-and-white campaign frame. */
  "asymmetric-cut-out-dress": "/hero/bw2b.jpg",
  /* The Waist piece leads with its own black-and-white frame. */
  "waist-cut-out-dress":
    "/Waist Cut Out Dress/waist-cut-out-bw2-web.jpg",
};

interface Props {
  products: Product[];
  onProductClick: (slug: string) => void;
}

export default function ProductGrid({ products, onProductClick }: Props) {
  return (
    <div
      className="
        mx-auto
        flex
        w-full
        max-w-[720px]
        flex-col
        gap-16
        px-5
        pt-6
        pb-20

        md:gap-24
        md:px-8
        md:pt-10
        md:pb-28
      "
    >
      {products.map((product, index) => (
        <section key={product.id}>
          {/*
           * The frame. `data-hero` stays on the picture because the shop page
           * waits on `main [data-hero] img` to decode before it lifts the
           * transition overlay — it is load-bearing, not decoration.
           */}
          <Link
            href={`/shop/${product.slug}`}
            onClick={() => onProductClick(product.slug)}
            className="group block"
          >
            <div
              className="
                relative
                aspect-[2/3]
                w-full
                overflow-hidden
                bg-[#f8f6f5]
              "
            >
              <Image
                src={EDITORIAL_FOR[product.slug] ?? productImageFor(product)}
                alt={product.name}
                data-hero={index}
                fill
                priority={index < 2}
                sizes="(min-width: 768px) 720px, 100vw"
                className="
                  h-full
                  w-full
                  object-cover
                  object-top
                  transition-transform
                  duration-700
                  group-hover:scale-[1.02]
                "
              />
            </div>
          </Link>

          {/* The card under it: the name, then the price, the whole thing the
              way in — the same pair the old grid put beneath its image. */}
          <Link
            href={`/shop/${product.slug}`}
            onClick={() => onProductClick(product.slug)}
            className="group mt-4 block w-full text-left"
          >
            <h2 className="text-[13px] leading-[1.4] group-hover:text-[var(--accent)]">
              {product.name}
            </h2>

            <p className="mt-1 text-[13px] leading-[1.4] text-black/60">
              {formatZAR(product.price)}
            </p>
          </Link>
        </section>
      ))}
    </div>
  );
}

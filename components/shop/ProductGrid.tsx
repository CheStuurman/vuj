"use client";

import Image from "next/image";
import Link from "next/link";

import { Product } from "../../lib/services/products";
import { productImageFor } from "../../lib/product-images";
import { formatZAR } from "../../lib/format";

/*
 * The shop: one row per piece, a campaign frame with the clickable product
 * picture beside it.
 *
 * Each row is two cells of exactly the same size and ratio — the photograph on
 * the left, the piece on the right. The right-hand cell is the link: picture,
 * then the name and the price beneath it, all of it the way in.
 *
 * The left frame is that piece's own campaign shot where one is named in
 * CAMPAIGN_FOR, and its lead gallery shot otherwise, so a new garment is never
 * left with a blank cell.
 */

const CAMPAIGN_FOR: Record<string, string> = {
  /*
   * The Off Shoulder piece. This is the frame that opened the shop before the
   * pairs were introduced — the model in the long-sleeved dress, lit warm —
   * rather than the black-and-white one, which is the Waist piece's.
   */
  "asymmetric-cut-out-dress": "/hero/sit5b-web.jpg",
  /* The Waist piece in black and white. */
  "waist-cut-out-dress":
    "/Waist Cut Out Dress/waist-cut-out-bw2-web.jpg",
};

interface Props {
  products: Product[];
  onProductClick: (slug: string) => void;
}

/*
 * The shared cell: same width, same ratio, whichever side of the row it is on.
 * `object-cover` on the campaign frame because it bleeds; `object-contain`
 * with multiply on the product shot because those renders carry their white
 * sweep baked in and must sit on the tint rather than in a box.
 */
const cell = "relative aspect-[2/3] w-full overflow-hidden bg-[#f8f6f5]";

export default function ProductGrid({ products, onProductClick }: Props) {
  return (
    <div
      className="
        mx-auto
        flex
        w-full
        max-w-[1600px]
        flex-col
        gap-6
        px-5
        pt-6
        pb-20

        md:gap-8
        md:px-8
        md:pt-10
        md:pb-28
      "
    >
      {products.map((product, index) => (
        <div
          key={product.id}
          className="grid grid-cols-2 items-start gap-4 md:gap-6"
        >
          {/* The campaign frame — left, same size as the cell beside it. */}
          <div className={cell}>
            <Image
              src={CAMPAIGN_FOR[product.slug] ?? productImageFor(product)}
              alt={`${product.name} — VÚJ campaign`}
              fill
              sizes="(min-width: 1600px) 780px, 50vw"
              className="h-full w-full object-cover object-top"
            />
          </div>

          {/*
           * The piece — right, the same size, and the whole cell a link.
           * `data-hero` sits on the picture because the shop page waits on
           * `main [data-hero] img` to decode before the page appears.
           */}
          <Link
            href={`/shop/${product.slug}`}
            onClick={() => onProductClick(product.slug)}
            className="group block w-full cursor-pointer text-left"
          >
            <div className={cell}>
              <Image
                src={productImageFor(product)}
                alt={product.name}
                data-hero={index}
                fill
                priority={index < 2}
                sizes="(min-width: 1600px) 780px, 50vw"
                className="
                  h-full
                  w-full
                  object-contain
                  mix-blend-multiply
                  transition-transform
                  duration-700
                  group-hover:scale-[1.02]
                "
              />
            </div>

            <h2 className="mt-3 text-[13px] leading-[1.4] group-hover:text-[var(--accent)]">
              {product.name}
            </h2>

            <p className="mt-1 text-[13px] leading-[1.4] text-black/60">
              {formatZAR(product.price)}
            </p>
          </Link>
        </div>
      ))}
    </div>
  );
}

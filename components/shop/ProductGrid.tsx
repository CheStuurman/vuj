"use client";

import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";

import { Product } from "../../lib/services/products";
import { productImageFor } from "../../lib/product-images";
import { formatZAR } from "../../lib/format";

/*
 * Where the editorial tile sits: two products in, so the campaign frame
 * closes row one flush against the right edge instead of interrupting
 * the run of cards.
 *
 * At xl it takes two columns and two rows: the columns fill the right
 * half of the four-wide row, and the rows let the two dresses that
 * follow it stack beneath the two before it, so four products flank
 * the frame in a two-by-two block rather than spilling under it.
 * Below xl there is no room for that block, so the tile drops back to
 * a single column and closes row one on its own.
 *
 * This is the same idea as the collection slot on therow.com: a
 * campaign frame dropped into the listing so the page reads as a
 * collection rather than a table.
 */
const EDITORIAL_AT = 2;

const EDITORIAL_IMAGE = "/hero/bw2b.jpg";
const EDITORIAL_ALT =
  "VÚJ campaign — model in a black gown, photographed for the collection";

/*
 * The campaign frame that closes the grid.
 *
 * Source is /public/hero/sit5b.jpg — a 24MB 5520x8280 original that is
 * never served. This points at a 1400x2100 downsize beside it, following
 * the split the home hero already uses.
 *
 * sit5b is sit5 without the wordmark across the lower third, so the
 * frame is the photograph alone rather than a branded plate.
 *
 * Encoded through sharp rather than sips: a sips-produced JPEG can make
 * Next's image optimiser hang when a browser asks for WebP (the header
 * sends `Accept: image/webp`), which leaves the frame as an empty tinted
 * cell with no error anywhere.
 *
 * Placement is the whole point of putting it inside the grid rather
 * than in a section beneath it. It opens the grid at xl: two columns by
 * two rows from the top-left corner, so the products sit beside and
 * beneath it rather than above.
 */
const CAMPAIGN_IMAGE = "/hero/sit5b-web.jpg";
const CAMPAIGN_ALT =
  "VÚJ campaign — model in a black long-sleeved dress, lit warm against a pale ground";

interface Props {
  products: Product[];
  onProductClick: (slug: string) => void;
}

/*
 * Two catalogue shots are framed tighter than the rest. Measured against
 * the same 475 × 712 source, the garment covers 71% and 74% of the frame
 * width, where the other four sit at 54–63% — the height is identical
 * (91% vs 93%), so they are not larger, just fuller across. That is enough
 * to make the last row read as a heavier weight than the first.
 *
 * These two are trimmed to bring their width back in line with their
 * neighbours. The trade is height: at 0.90 they end up ~82% tall against
 * ~93% for the others, which is why the trim is 0.90 and not enough to
 * match width exactly — closing the gap completely would have made them
 * visibly shorter than the rest.
 *
 * Keyed by slug rather than array index: catalogue order is not something
 * the layout should depend on, and this note would otherwise be wrong the
 * moment a product is added or reordered.
 */
const FRAMING_TRIM: Record<string, number> = {
  "back-cut-out-dress": 0.9,
  "back-cut-out-sleeveless-dress": 0.9,
};

/*
 * The last two products in the catalogue are pinned to the two columns
 * under the editorial frame at xl, so the grid closes on the right edge
 * the frame sets instead of leaving those columns empty beneath it.
 * Auto-placement would otherwise drop them in columns one and two,
 * directly under the two-by-two block.
 *
 * Explicit starts rather than a trailing wrapper: the pair is pinned as
 * a pair, so an odd product count leaves the straggler on the left
 * instead of sliding the two out of alignment. Below xl the pair falls
 * back to normal flow - three columns at md and two at phone have no
 * frame above them to line up with.
 *
 * A LONE product (the temporary one-product grid) takes BOTH columns to
 * the right of the campaign frame, so its picture is as large as the
 * frame itself. One column left the render at half the frame's width and
 * every pixel of slack on the right of it; spanning two fills that space
 * and the card sits centred on its column pair without needing a
 * transform.
 */
function trailingColumn(index: number, total: number): string {
  if (total === 1) {
    return "xl:col-start-3 xl:col-end-5";
  }

  if (total < 3) return "";

  if (index === total - 2) return "xl:col-start-3";
  if (index === total - 1) return "xl:col-start-4";
  return "";
}

/*
 * The collection grid.
 *
 * Replaces the full-screen hero panels the shop used to stack: those
 * filled the viewport one look at a time, which read as a campaign
 * rather than a product listing. This is the other way round — a padded
 * grid of contained cards, image first with the name and price beneath,
 * closer to how therow.com/en-za/collections lays a collection out.
 *
 * `data-hero` stays on each card because app/shop/page.tsx waits on
 * `main [data-hero] img` to decode before it lifts the transition
 * overlay. Dropping the attribute here would leave the page hidden
 * behind that overlay forever, so it is load-bearing, not decoration.
 *
 * The whole card is the button: on the old panels the only target was
 * the CTA strip at the bottom, but in a grid that strip is exactly what
 * makes it look like a banner rather than a product.
 */
export default function ProductGrid({ products, onProductClick }: Props) {
  return (
    <div
      className="
        mx-auto
        w-full
        max-w-[1600px]
        px-5
        pt-6
        pb-20

        md:px-8
        md:pt-10
        md:pb-28
      "
    >
      <div
        className="
          grid
          grid-cols-2
          items-start
          gap-x-4
          gap-y-10

          md:grid-cols-3
          md:gap-x-6
          md:gap-y-16

          xl:grid-cols-4
        "
      >
        {products.map((product, index) => (
          <Fragment key={product.id}>
            {/* Editorial tile - no data-hero and no name or price: it is
                not a product, and the overlay reveal only waits on the
                cards themselves. Cover rather than contain, because this
                one is meant to bleed like a campaign frame instead of
                sitting neatly inside the product cells.

                At xl it spans two columns and two rows, so the frame is
                flanked by a two-by-two block: the two dresses before it
                ride the top row, the two after it fill the second, both
                on its left. `xl:h-full` is what makes the frame fill
                that block instead of stopping at its own 4:5 height
                and leaving a gap beneath it.

                Two rows deep, the cell lands at 676 x 1038 at 1440 -
                taller than 4:5, so it trims less of the 1322 x 2389
                source than the old 676 x 845 did. The aspect only binds
                below xl, where the tile is a single column. */}
            {index === EDITORIAL_AT && (
              <div
                className="
                  relative
                  col-span-2
                  aspect-[4/5]
                  w-full
                  overflow-hidden
                  bg-neutral-100

                  md:col-span-1

                  xl:row-span-2
                  xl:h-full
                  xl:col-span-2
                "
              >
                <Image
                  src={EDITORIAL_IMAGE}
                  alt={EDITORIAL_ALT}
                  fill
                  sizes="(min-width: 1280px) 50vw, (min-width: 768px) 33vw, 50vw"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            )}

            {/*
              * The card is a link, not a button.
              *
              * It was <button onClick={() => onProductClick(slug)}>, so the
              * shop grid rendered no <a href> at all: every garment page was
              * reachable by JavaScript only, and a crawler reading /shop saw a
              * grid of pictures and no way into the pieces. That is the link
              * Google follows to list a garment under a brand result, so the
              * card is an anchor now — same click for a customer, and one
              * descriptive link per product for everything else.
              *
              * The name is inside the link, which is what gives it anchor text
              * worth reading: "Waist Cut Out Dress", not "/shop/waist…".
              */}
            <Link
              href={`/shop/${product.slug}`}
              onClick={() => onProductClick(product.slug)}
              data-hero={index}
              className={`
                group
                block
                w-full
                cursor-pointer
                text-left
                ${trailingColumn(index, products.length)}
              `}
            >
            {/* The cell matches the sources: they are 2:3, so a 2:3 cell
                lets `contain` fill it exactly — no crop and no letterbox,
                which is the largest the garment can be without losing
                anything. It used to be 3:4, and that extra quarter of
                width cost the picture real size: at a 326px column the
                render sat at 290 × 435 inside a 326 × 435 cell, so the
                gown was ~11% smaller than the space it was given, with
                the margin hidden only because `multiply` blends it into
                the tint.

                The cell is #f8f6f5: `--plp-image-bg-color`, read off the
                plp.css on therow.com. Their grid sits those renders on
                that warm off-white rather than on the page white, and
                the tint is what makes a card read as a photograph
                instead of a cut-out pasted onto the page.

                The renders carry their white sweep baked in - no alpha -
                so the tint by itself would leave a white block inside a
                grey cell. `multiply` is what joins them: white resolves
                to the backdrop, black stays black, and any margin
                disappears just as it did against white. */}
            <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#f8f6f5]">
              <Image
                src={productImageFor(product)}
                alt={product.name}
                fill
                priority={index < 3}
                sizes="(min-width: 1600px) 380px, (min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                style={{ scale: FRAMING_TRIM[product.slug] ?? 1 }}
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

            {/* Name over price, both flush left — spreading them to the
                card's edges put the price a card-width away from the name
                and left a hole between the two.

                The name wears the accent under the cursor, the way the
                titles on the collection page do; the price stays muted so
                the pair still reads as name-then-price rather than as one
                red block. */}
            <div className="mt-3">
              <h2 className="text-[13px] leading-[1.4]  group-hover:text-[var(--accent)]">
                {product.name}
              </h2>

              <p className="mt-1 text-[13px] leading-[1.4] text-black/60">
                {formatZAR(product.price)}
              </p>
            </div>
          </Link>
          </Fragment>
        ))}

        {/* CAMPAIGN FRAME — the same footprint as the editorial tile
            above: 676 x 1038 at 1440, two columns by two rows.

            The height cannot come from `h-full` the way the bw2 tile
            gets it: that tile spans rows one and two, both of which
            hold products, so the rows size themselves. Here the row
            below is empty, so it would collapse and leave the frame at
            one row plus a gap — measured 676 x 551. The aspect is
            therefore stated at xl, 676/1038, which is the ratio the bw2
            tile lands on (0.651) and gives the rows their height back.

            At 0.651 against the source's 0.666, `cover` trims ~2% off
            the sides — the picture is shown whole at the size asked for.

            Below xl it is a single cell: 3:4 on mobile, and `h-full`
            from md so it borrows its neighbour's height there. */}
        <div
          className="
            relative
            order-first
            col-span-2
            aspect-[3/4]
            w-full
            overflow-hidden
            bg-[#f8f6f5]

            md:order-none
            md:col-span-1
            md:aspect-auto
            md:h-full

            xl:col-start-1
            xl:col-span-2
            xl:row-start-1
            xl:h-auto
            xl:aspect-[676/1038]
          "
        >
          <Image
            src={CAMPAIGN_IMAGE}
            alt={CAMPAIGN_ALT}
            fill
            sizes="(min-width: 1600px) 760px, (min-width: 1280px) 50vw, (min-width: 768px) 33vw, 50vw"
            className="h-full w-full object-cover object-top mix-blend-multiply"
          />
        </div>
      </div>
    </div>
  );
}

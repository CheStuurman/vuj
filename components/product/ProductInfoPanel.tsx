"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { Product } from "../../lib/services/products";
import { formatZAR } from "../../lib/format";
import CareIcon from "../CareIcon";
import {
  CARE,
  FABRIC,
  ORIGIN,
  SHIPPING,
  fitFor,
  constructionFor,
} from "../../lib/product-specs";
import {
  getProductColour,
  PRODUCT_SIZES,
} from "../../lib/product-colours";

/*
 * Shared product information panel used by both the
 * standalone product page (/shop/[slug]) and the
 * product-page copy rendered below the newsletter
 * footer on the shop landing page (/shop).
 *
 * Renders name, price, description, material & care,
 * size buttons and the Add to bag button.
 */

const careItems = [
  { type: "hand-wash" as const, label: "Hand Wash" },
  { type: "no-bleach" as const, label: "No Bleach" },
  { type: "no-tumble-dry" as const, label: "No Tumble Dry" },
  { type: "iron-low" as const, label: "Iron Low" },
  { type: "dry-clean" as const, label: "Dry Clean" },
];

interface Props {
  product: Product;
  selectedSize: string;
  onSelectSize: (size: string) => void;
  onAddToBag: () => void;

  /**
   * Open the Size Guide. When provided, the "Size Guide" control opens the
   * product page's right-hand drawer instead of navigating to /sizing —
   * the same slide-in the size row uses.
   */
  onOpenSizeGuide?: () => void;

  /**
   * The shop product page renders its own sticky add-to-bag
   * bar on mobile, so the panel's inline button is hidden on
   * small screens. Defaults to false (button always visible).
   */
  hideAddToBagOnMobile?: boolean;

  /**
   * Hides the inline Add to bag button entirely. Used on the shop
   * product page where a sliding purchase bar provides it.
   */
  hideInlineAddToBag?: boolean;

  /**
   * Compact variant used when the details are overlaid directly
   * on top of the product image (shop showcase). Shrinks the
   * type and controls and drops the long-form accordions.
   */
  overlay?: boolean;

  /**
   * Notifies the parent when the "Details" accordion is toggled,
   * so it can reveal the mobile add-to-bag bar.
   */
  onDetailsToggle?: (open: boolean) => void;

  /**
   * True for a few seconds after an add, so the line under the button can
   * confirm it. The message follows the button's own visibility: where the
   * inline button is hidden, the confirmation has nothing to sit under and
   * is hidden with it.
   */
  justAdded?: boolean;
}

interface AccordionProps {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;

  /**
   * Tighter spacing / smaller that for the compact overlay
   * variant used on the home page.
   */
  compact?: boolean;
}

function Accordion({
  title,
  open,
  onToggle,
  children,
  compact = false,
}: AccordionProps) {
  const [flash, setFlash] = useState(false);

  return (
    <div>
      {/* Collapsible toggle — clickable on all screen sizes */}
      <button
        type="button"
        onClick={() => {
          setFlash(true);
          window.setTimeout(() => setFlash(false), 500);
          onToggle();
        }}
        aria-expanded={open}
        className={`flex w-full items-center justify-between  ${
          compact
            ? "border px-3 py-2.5"
            : "border-t border-neutral-200 px-0 py-3.5 last:border-b"
        } ${
          flash
            ? "border-sky-300 bg-sky-200"
            : compact
            ? "border-neutral-200 bg-neutral-100"
            : "bg-transparent"
        }`}
      >
        <span
          className={`${flash ? "text-sky-700" : "text-neutral-700"} text-[13px]`}
        >
          {title}
        </span>

        {/* therow.com's folded rows carry no disclosure arrow — the line
            above and below is the only structure. The compact overlay
            keeps one, where the row is a control in a tile. */}
        {compact && (
          <svg
            viewBox="0 0 24 24"
            className={`transition-all duration-300 ${
              flash ? "text-sky-500" : "text-neutral-400"
            } ${open ? "rotate-180" : ""} h-3 w-3`}
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M7 10l5 5 5-5H7z" />
          </svg>
        )}
      </button>

      {/* Content — fluid swipe-down animation */}
      <div
        className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className={`${compact ? "px-3 pt-3 pb-3" : "px-0 pt-3 pb-6"}`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductInfoPanel({
  product,
  selectedSize,
  onSelectSize,
  onAddToBag,
  hideAddToBagOnMobile = false,
  hideInlineAddToBag = false,
  onOpenSizeGuide,
  overlay = false,
  onDetailsToggle,
  justAdded = false,
}: Props) {
  const colour = getProductColour(product.slug);

  /*
   * Description starts OPEN: the copy, the composition, the care symbols
   * and the delivery terms are what a product page is for, and making the
   * customer click to reach any of it was a needless step. It can still be
   * collapsed.
   *
   * It is also what feeds onDetailsToggle, so the mobile add-to-bag bar
   * (which rides on that flag) is live from the start rather than waiting
   * for a click that may never come.
   */
  const [open, setOpen] = useState<Record<string, boolean>>({
    details: true,
  });

  /*
   * One row open at a time.
   *
   * The rows used to open independently, so a customer who wanted the
   * material and the delivery terms could open both and push the page past
   * the window, then scroll to read what they had just asked for. Opening a
   * row now closes the rest: the answer appears where the row already was,
   * the panel keeps its height, and nothing has to be scrolled to in order to
   * be read. Pressing the open row again closes it and leaves every row shut.
   *
   * Description is not one of these rows — it runs open above them and has no
   * state to share — so this is only the four sections beneath it.
   */
  function toggle(key: string) {
    setOpen((current) => (current[key] ? {} : { [key]: true }));
  }

  return (
    <div
      className={`
        ${overlay ? "mt-0" : "mt-8 md:mt-0"}
      `}
    >
      {/* ================================================== */}
      {/* PRODUCT NAME / PRICE / Description                 */}
      {/* ================================================== */}

      {/* BREADCRUMB — therow.com opens the panel with a trail rather than
          a heading. Not rendered in the overlay variant, which is a tile
          in the shop grid rather than a page of its own. */}
      {!overlay && (
        <p className="mb-4 text-[12px] text-neutral-500">
          <Link
            href="/shop"
            className="transition-opacity hover:opacity-60"
          >
            Shop
          </Link>

          <span className="mx-1.5">·</span>

          <span>Dresses</span>
        </p>
      )}

      {/* PRODUCT NAME */}

      <h1
        className={`
          mb-3
          w-full
          font-normal

          ${
            overlay
              ? "leading-[0.95] tracking-[-0.035em] text-[18px] md:mb-3 md:text-[28px] md:tracking-[-0.035em]"
              : "leading-[1.65] tracking-normal text-[13px] md:mb-2 md:text-[13px]"
          }
        `}
      >
        {product.name}
      </h1>


      {/* PRICE */}

      <p
        className={`
          mt-3
          leading-none

          ${
            overlay
              ? "text-[13px] md:mt-4 md:text-lg"
              : "text-[12px] leading-[1.65] md:mt-1 md:text-[12px]"
          }
        `}
      >
        {formatZAR(product.price)}
      </p>

      {/* COLOUR */}

      {overlay ? (
        <div className="mt-5 md:mt-6">
          <div className="flex items-baseline gap-3">
            <span className="font-normal text-neutral-400 text-[13px]">
              Color
            </span>

            <span className="text-neutral-400 text-[13px]">
              {colour.name}
            </span>
          </div>

          <button
            type="button"
            aria-label={colour.name}
            aria-pressed="true"
            className="mt-2.5 flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-black ring-offset-3 ring-offset-white md:h-10 md:w-10"
          >
            <span
              className="block h-6 w-6 rounded-full"
              style={{ backgroundColor: colour.hex }}
            />

            <span className="sr-only">{colour.name}</span>
          </button>
        </div>
      ) : (
        /* therow.com shows one small square and the colour name beside it
           — no label, no ring, no swatch size to speak of. */
        <div className="mt-6 flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="block h-3.5 w-3.5 border border-black/25"
            style={{ backgroundColor: colour.hex }}
          />

          <span className="text-[12px]">{colour.name}</span>
        </div>
      )}


      {/* SIZE — inline selectable blocks */}

      <div
        id={`${product.slug}-size`}
        className={`
          mt-6

          ${overlay ? "md:mt-8" : "md:mt-10"}
        `}
      >
        <div className="mb-2 flex items-baseline justify-between md:mb-3">
          <h3
            className={`
              font-normal
              text-black

              ${
                overlay
                  ? "text-[13px]"
                  : "text-[13px]"
              }
            `}
          >
            Size
          </h3>

          {/* therow.com puts a Size Guide link opposite the label, at the
              same weight and size as the section rows. On the product page
              it opens the size drawer rather than leaving for /sizing. */}
          {onOpenSizeGuide ? (
            <button
              type="button"
              onClick={onOpenSizeGuide}
              className="cursor-pointer text-[12px] text-neutral-600 underline underline-offset-2 transition-opacity hover:opacity-60"
            >
              Size Guide
            </button>
          ) : (
            <Link
              href="/sizing"
              className="text-[12px] text-neutral-600 underline underline-offset-2 transition-opacity hover:opacity-60"
            >
              Size Guide
            </Link>
          )}
        </div>

        <div
          className={`flex w-full flex-wrap items-center gap-2.5 md:gap-4 ${
            overlay ? "gap-1.5 md:gap-2" : ""
          }`}
        >
          {PRODUCT_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onSelectSize(size)}
              className={`
                flex
                shrink-0
                items-center
                justify-center
                leading-none

                ${
                  overlay
                    ? "rounded-lg px-3 h-10 text-[13px] md:px-4 md:h-12"
                    : "h-8 px-1.5 text-[12px]"
                }

                ${
                  selectedSize === size
                    ? overlay
                      ? "bg-black text-white"
                      : "underline underline-offset-4"
                    : "bg-transparent text-black"
                }
              `}
            >
              {size}
            </button>
          ))}
        </div>
      </div>


      {/* ADD TO BAG — directly under the sizes, where therow.com puts it,
          so choosing a size and buying it is one movement. The copy below
          at the foot of the panel is the overlay variant's only one, and is
          hidden here. */}
      {!overlay && (
        <div className="mt-6 w-full">
          <button
            type="button"
            onClick={onAddToBag}
            className={`
              h-11
              w-full
              items-center
              justify-center
              border
              border-black
              bg-white
              px-3
              text-[13px]
              text-black
              hover:bg-black
              hover:text-white

              ${
                hideInlineAddToBag
                  ? "hidden"
                  : hideAddToBagOnMobile
                  ? "hidden md:flex"
                  : "flex"
              }
            `}
          >
            Add to Shopping Bag
          </button>

          {/*
            * Their confirmation line, colleenallen.com: plain, centred,
            * the same 13px as everything else in the panel, directly under
            * the button with no colour and no icon.
            *
            * Desktop only, deliberately. On a phone the sticky bar carries
            * the button the customer actually presses, and it carries its own
            * copy of this line; showing both put "Item added to your Shopping
            * Bag" on screen twice at once. The panel's button is the desktop
            * control, so the panel's confirmation is the desktop one.
            *
            * aria-live="polite" so it is announced rather than only seen.
            */}
          <p
            role="status"
            aria-live="polite"
            className={`
              mt-3
              text-center
              text-[13px]
              text-black

              ${
                justAdded && !hideInlineAddToBag
                  ? "hidden md:block"
                  : "hidden"
              }
            `}
          >
            {justAdded ? "Item added to your Shopping Bag" : ""}
          </p>
        </div>
      )}


      {/* SECTIONS — therow.com's shape: the description runs open with no
          row of its own, then Details / Size & Fit / Material & Care /
          Shipping & Returns stack beneath as plain rows. The overlay
          variant keeps everything inside one Description row, because that
          panel is a tile in the shop grid and needs to stay short. */}
      <div className={overlay ? "mt-3" : "mt-6"}>
        {overlay ? (
          <Accordion
            title="Description"
            open={!!open.details}
            onToggle={() => {
              const nextOpen = !open.details;
              toggle("details");
              onDetailsToggle?.(nextOpen);
            }}
            compact
          >
            <p className="text-[13px] leading-[1.4] text-gray-600 md:leading-5">
              {constructionFor(product)}
            </p>

            <h4 className="mt-6 text-[13px] text-neutral-500">Details</h4>

            <p className="mt-2 text-[13px] leading-[1.4] text-gray-600 md:leading-5">
              {FABRIC} {ORIGIN}
            </p>

            {fitFor(product) && (
              <>
                <h4 className="mt-6 text-[13px] text-neutral-500">
                  Size &amp; Fit
                </h4>

                <p className="mt-2 text-[13px] leading-[1.4] text-gray-600 md:leading-5">
                  {fitFor(product)}
                </p>
              </>
            )}

            <h4 className="mt-6 text-[13px] text-neutral-500">
              Material &amp; Care
            </h4>

            <div className="mt-3 flex w-full flex-wrap items-start gap-x-4 gap-y-3">
              {careItems.map((item) => (
                <div
                  key={item.type}
                  className="flex flex-col items-center gap-1.5"
                >
                  <CareIcon type={item.type} size={20} />

                  <span className="text-[13px] text-gray-500">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <h4 className="mt-6 text-[13px] text-neutral-500">
              Shipping &amp; Returns
            </h4>

            <p className="mt-2 text-[13px] leading-[1.4] text-gray-600 md:leading-5">
              {SHIPPING}
            </p>
          </Accordion>
        ) : (
          <>
            {/* DESCRIPTION — open, no row label */}
            <p className="text-[13px] leading-[1.65] text-gray-600">
              {constructionFor(product)}
            </p>

            <Accordion
              title="Details"
              open={!!open.detailsDetail}
              onToggle={() => toggle("detailsDetail")}
            >
              <p className="text-[13px] leading-[1.65] text-gray-600">
                {FABRIC}
              </p>

              <p className="mt-2 text-[13px] leading-[1.65] text-gray-600">
                {ORIGIN}
              </p>
            </Accordion>

            {fitFor(product) && (
              <Accordion
                title="Size & Fit"
                open={!!open.sizeFit}
                onToggle={() => toggle("sizeFit")}
              >
                <p className="text-[13px] leading-[1.65] text-gray-600">
                  {fitFor(product)}
                </p>
              </Accordion>
            )}

            <Accordion
              title="Material & Care"
              open={!!open.material}
              onToggle={() => toggle("material")}
            >
              <p className="text-[13px] leading-[1.65] text-gray-600">
                {CARE}
              </p>

              <div className="mt-4 flex w-full flex-wrap items-start gap-x-7 gap-y-4">
                {careItems.map((item) => (
                  <div
                    key={item.type}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <CareIcon type={item.type} size={22} />

                    <span className="text-[13px] text-gray-500">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </Accordion>

            <Accordion
              title="Shipping & Returns"
              open={!!open.delivery}
              onToggle={() => toggle("delivery")}
            >
              <p className="text-[13px] leading-[1.65] text-gray-600">
                {SHIPPING}
              </p>
            </Accordion>
          </>
        )}
      </div>

      {/* ================================================== */}
      {/* Add to bag (bottom of the panel)                 */}
      {/* ================================================== */}

      <div
        className={`
          w-full

          ${overlay ? "mt-5 md:sticky md:bottom-0 md:bg-white" : "hidden"}
        `}
      >
        {/* Add to bag */}

        <button
          type="button"
          onClick={onAddToBag}
          className={`
            mt-2
            w-full
            items-center
            justify-center
            ${overlay ? "bg-black text-white" : "border border-black bg-white text-black  hover:bg-black hover:text-white"}
            px-3
            


            ${
              overlay
                ? "h-[38px] text-[13px] md:mt-3 md:h-12"
                : "h-[42px] text-[13px] md:mt-3 md:h-11"
            }

            ${
              hideInlineAddToBag
                ? "hidden"
                : hideAddToBagOnMobile
                ? "hidden md:flex"
                : "flex"
            }
          `}
        >
          Add to bag
        </button>

      </div>

    </div>
  );
}


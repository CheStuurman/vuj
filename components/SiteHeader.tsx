"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { useCart } from "@/context/CartContext";
import { useTransition } from "@/context/TransitionContext";
import { formatZAR } from "@/lib/format";
import MobileMenu from "./MobileMenu";

interface SiteHeaderProps {
  onHomeClick: () => void;
  onShopClick: () => void;

  /** Show the "Order summary / total" block (checkout only). */
  orderTotal?: number | null;

  /**
   * How the bar attaches to the page.
   *
   * "fixed" (default) takes the bar out of the document, so a page
   * overscroll bounces the content beneath it and the bar stays put.
   *
   * "sticky" keeps it in the flow and pinned to the top, so the bar is part
   * of the scrolling document and moves with it when the scroll hits its
   * limit — the whole window reads as one surface. A page using it must not
   * offset its first section by --chrome-h, because the bar now occupies
   * that space itself.
   */
  variant?: "fixed" | "sticky";

  /**
   * Checkout chrome: a 51px bar holding nothing but the centred wordmark,
   * as therow.com's checkout has. No nav, no search, no bag — a customer in
   * checkout is finishing a purchase, not browsing.
   */
  minimal?: boolean;
}

/*
 * Shared site header: one white bar holding everything — the wordmark
 * centred on it, nav on the left from md up (a hamburger below md),
 * search and bag on the right. Nothing reacts to scrolling: the same
 * 64px bar at every position, on every route, and each page pads its
 * content by that 64px.
 *
 * Interaction follows kwameadusei.com: nav links fade to 50% opacity on
 * hover, and every control is a pointer target.
 */
export default function SiteHeader({
  onHomeClick,
  onShopClick,
  orderTotal = null,
  variant = "fixed",
  minimal = false,
}: SiteHeaderProps) {
  const { cart } = useCart();
  const { navigate } = useTransition();

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const [menuOpen, setMenuOpen] = useState(false);

  /*
   * Which option's menu is showing, if any. It drives the full-width white
   * panel below the bar, which is how Colleen Allen's drop-down works — see
   * .hover-bg-container in their stylesheet: a white block, width 100%,
   * fixed under the header, with its height animated open. One panel for the
   * whole bar rather than a little card under each word.
   */
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);

  /*
   * The panel is only as tall as the menu that is open — their
   * .hover-bg-container grows to the height of whatever is inside it. The
   * submenus are always in the DOM (collapsed to nothing), so their
   * scrollHeight is the figure to use, measured as the option is entered;
   * nothing is guessed and a menu that gains a second item needs no change.
   */
  const submenuRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [panelHeight, setPanelHeight] = useState(0);
  // Reference nav interaction: their labels are uppercase and go to the
  // accent on hover — header.main { text-transform: uppercase } plus
  // a:hover { color: #ea4800 }. uppercase is set here as well as on
  // .nav-type because the UA stylesheet gives <button> text-transform:none,
  // so the parent's transform never reaches a button's own text.
  const navLinkClass =
    "cursor-pointer whitespace-nowrap uppercase  hover:text-[var(--accent)]";

  /*
   * The three options and the items each one opens onto. Theirs are Shop
   * (eight categories), Collections (their SS27 through FW24) and About
   * (Contact, Stockists). Ours: Shop opens onto Dresses, Collections onto
   * Wardrobe 27 — one option holding both garments — and About onto Contact.
   *
   * The seasons are not menu items any more: the wardrobe is what is being
   * sold, so the two lists became one. /wardrobe-27 lists both pieces, /aw27
   * still holds the AW27 gown alone, and SS27 is the shop grid.
   */
  const navItems = [
    {
      label: "Shop",
      onClick: onShopClick,
      children: [{ label: "Dresses", onClick: onShopClick }],
    },
    {
      label: "Collections",
      /*
       * The word itself goes where its menu's first item goes. Pointing it at
       * the shop made "Collections" a second Dresses link, which is not what
       * the word means: the menu holds Wardrobe 27, so that is where it
       * lands.
       */
      onClick: () => navigate("/wardrobe-27"),
      children: [
        {
          label: "Wardrobe 27",
          onClick: () => navigate("/wardrobe-27"),
        },
      ],
    },
    {
      label: "About",
      onClick: () => navigate("/contact"),
      children: [{ label: "Contact", onClick: () => navigate("/contact") }],
    },
  ];

  return (
    <>
      {/*
       * The bar is --chrome-h tall (which is now just --header-h: the
       * announcement banner that used to occupy a strip above it has been
       * removed) and its content sits --header-h minus the 8px nudge, so
       * every page offsets its first section by the same value.
       */}
      <header
        className={`
          ${
            variant === "sticky"
              ? "sticky top-0"
              : "fixed left-0 top-0"
          }
          z-50
          flex
          w-full
          box-border
          items-center
          border-b
          ${minimal ? "border-[#e5e5e5]" : "border-white"}
          bg-white
          px-[27px]
          text-black
          h-[var(--chrome-h)]
          ${minimal ? "justify-center" : "pt-2"}
        `}
        onMouseLeave={() => setHoveredNav(null)}
      >
        {/*
         * The panel the menus drop onto: full width, flush under the bar,
         * height animated from 0. Painted first so the options and their
         * items sit on top of it.
         */}
        <div
          aria-hidden="true"
          style={{ height: hoveredNav ? panelHeight : 0 }}
          className="
            absolute
            left-0
            right-0
            top-full
            overflow-hidden
            bg-white
            transition-[height]
            duration-150
            ease-out
          "
        />

        <div className="relative w-full">

          <div className="flex w-full items-center">

            {/* The wordmark, centred on the white bar, as it is on both
                references — The Row's mark is dead centre, and so is this
                one. It is absolutely positioned so the nav on the left and
                the bag on the right can change width without moving it. It
                hangs two pixels below true centre: the ink thins out along
                its last fifth (the j's tail), so a mathematically centred box
                reads high. */}
            <button
              type="button"
              onClick={onHomeClick}
              aria-label="Home"
              className="
                absolute
                left-1/2
                top-[calc(50%+2px)]
                z-10
                w-[60px]
                shrink-0
                -translate-x-1/2
                -translate-y-1/2
                cursor-pointer
                transition-opacity
                duration-300
                hover:opacity-70
              "
            >
              <Image
                src="/logo.png"
                alt="VÚJ"
                width={4154}
                height={3348}
                priority
                sizes="60px"
                className="block h-auto w-full"
              />
            </button>

            {/* Hamburger (mobile) — the left slot, where the nav sits
                from md up. Its bars are drawn at the same 30px the other
                controls now take, half the 60px mark. */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className={`
                ml-2
                flex
                h-[38px]
                w-[38px]
                cursor-pointer
                flex-col
                items-center
                justify-center
                gap-[7px]
                transition-[opacity,color]
                duration-300
                hover:opacity-60

                lg:hidden
                ${minimal ? "hidden" : ""}
              `}
            >
              <span className="h-px w-[30px] bg-current" />
              <span className="h-px w-[30px] bg-current" />
              <span className="h-px w-[30px] bg-current" />
            </button>

            {/* Navigation (lg+) — uppercase, starting at the bar's own
                27px inset (px-[27px], their 2em), with a 26px gap between
                options, which is their 2em at the 95% size their nav sets.
                Earlier this started 32px further in, which pushed the row
                away from the left edge the reference sits on. */}
            <nav
              className={`
                nav-type
                relative
                z-10
                hidden
                items-center
                gap-[26px]
                whitespace-nowrap

                lg:flex
                ${minimal ? "lg:hidden" : ""}
              `}
            >
              {/*
               * Their three options, uppercase, each with the drop-down their
               * header has. "Shop" opens onto Dresses; "Collections" onto
               * Wardrobe 27, the one option holding both garments; "About"
               * onto Contact, pointing at the contact page because that is
               * what Colleen Allen's own About link does. Contact is no
               * longer an option of its own; it is the one item under About,
               * as it is in their menu.
               *
               * Their CSS: li { position:relative }, li > ul { position:
               * absolute; top:100%; left:0; padding-top:.25em }, and the
               * panel is a white block that grows. This is that, driven by
               * hover and by focus-within so the keyboard gets it too.
               */}
              {navItems.map((item) => (
                <div
                  key={item.label}
                  className="group relative"
                  onMouseEnter={() => {
                    setHoveredNav(item.label);
                    setPanelHeight(
                      submenuRefs.current[item.label]?.scrollHeight ?? 0
                    );
                  }}
                >
                  <button
                    type="button"
                    onClick={item.onClick}
                    className={navLinkClass}
                  >
                    {item.label}
                  </button>

                  <div
                    ref={(el) => {
                      submenuRefs.current[item.label] = el;
                    }}
                    className="
                      invisible
                      absolute
                      left-0
                      top-full
                      max-h-0
                      overflow-hidden
                      pt-[.25em]
                      opacity-0
                      transition-[max-height]
                      duration-300
                      ease-[cubic-bezier(0.32,0.72,0,1)]

                      group-hover:visible
                      group-hover:max-h-40
                      group-hover:opacity-100
                      group-focus-within:visible
                      group-focus-within:max-h-40
                      group-focus-within:opacity-100
                    "
                  >
                    <ul className="pb-2">
                      {item.children.map((child) => (
                        <li key={child.label} className="pt-2 first:pt-1">
                          <button
                            type="button"
                            onClick={child.onClick}
                            className="
                              cursor-pointer
                              whitespace-nowrap
                              uppercase
                              hover:text-[var(--accent)]
                            "
                          >
                            {child.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </nav>

            {/* Right: order total (checkout) + search + bag. The group is
                nudged 8px further in than the bar's own px-5 inset, so the
                icons sit a little away from the right edge. */}
            <div className={`ml-auto mr-2 items-center gap-5 ${minimal ? "hidden" : "flex"}`}>

              {orderTotal != null && (
                <div className="hidden text-right lg:block">
                  <p className="text-[13px] text-neutral-500">
                    Order summary
                  </p>

                  <p className="text-[13px] font-medium">
                    {formatZAR(orderTotal)}
                  </p>
                </div>
              )}

              {/* Bag — word on desktop, icon below it. The count moves
                  with the form: a floating badge belongs on an icon, but
                  sitting off the corner of a word it just looks
                  misplaced, so desktop carries it inline after the label
                  instead. It goes to the cart page, the way theirs does —
                  there is no slide-in panel behind it. */}
              <button
                type="button"
                onClick={() => navigate("/cart")}
                aria-label={
                  totalItems > 0
                    ? `Shopping bag, ${totalItems} item${totalItems === 1 ? "" : "s"}`
                    : "Shopping bag"
                }
                className="
                  relative
                  flex
                  cursor-pointer
                  items-center
                  justify-center
                  p-1
                "
              >
                {/* Theirs is one text link — "Shopping Bag (0)", with the
                    "Shopping " dropped on a phone so it reads "Bag (0)". No
                    icon, and the count is always there, zero included. */}
                <span className="nav-type hidden lg:inline">
                  Shopping Bag&nbsp;({totalItems})
                </span>

                <span className="nav-type lg:hidden">
                  Bag&nbsp;({totalItems})
                </span>
              </button>

            </div>

          </div>
        </div>
        </header>

      {/* The announcement banner used to be painted here, over the top
          strip of the bar. It has been removed, so the bar is a single
          white band holding the wordmark and the controls. The component
          is still on disk at components/AnnouncementBanner.tsx, unused. */}

      {/* The drawers sit outside both: they are overlays, not chrome. */}
      <MobileMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        onShopClick={() => {
          setMenuOpen(false);
          onShopClick();
        }}
      />
    </>
  );
}


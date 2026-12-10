"use client";

import Link from "next/link";
import { useEffect, type CSSProperties } from "react";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

/*
 * The phone menu, in the reference's shape — read off their stylesheet rather
 * than guessed at:
 *
 *   header.mobile-menu   position fixed, top 0, width 100%, height 100vh,
 *                        padding 4.3em 0, text-align center,
 *                        background #ffffffe6 (white at 90%)
 *   nav > ul             flex column, height 100%, justify-content space-around
 *   a                    uppercase, black, accent on hover
 *   li > ul > li         padding-top 1em
 *
 * So it is a sheet over the whole screen, not a card: the page shows faintly
 * through it, the headings sit evenly down the middle with their sub-items
 * beneath, and the word MENU in the bar above turns into Close to put it away.
 * That bar stays on top — this layer sits *under* the header — which is what
 * makes the word a toggle rather than a one-way door.
 */
export default function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  /* Escape closes it, and the page behind is held still while it is up. */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  /*
   * The same three options as the header, each with the one item it opens
   * onto — the reference lists every sub-item beneath its heading the same
   * way. hrefs, not handlers: on a phone this sheet is the only navigation in
   * the page.
   */
  const sections = [
    { label: "Shop", href: "/shop", items: [{ label: "Dresses", href: "/shop" }] },
    {
      label: "Collections",
      href: "/wardrobe-27",
      items: [{ label: "Wardrobe 27", href: "/wardrobe-27" }],
    },
    {
      label: "About",
      href: "/contact",
      items: [{ label: "Contact", href: "/contact" }],
    },
  ];

  /*
   * Each block rises in after the one above it. Longhands rather than the
   * `animation` shorthand: React reports a shorthand and its delay in the same
   * style object as a styling bug, and it is right to.
   */
  const rise = (index: number): CSSProperties | undefined =>
    isOpen
      ? {
          animationName: "menu-rise",
          animationDuration: "0.5s",
          animationTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
          animationFillMode: "both",
          animationDelay: `${index * 65}ms`,
        }
      : undefined;

  return (
    <div
      aria-hidden={!isOpen}
      className={`
        fixed
        inset-0
        z-40

        md:hidden

        ${isOpen ? "pointer-events-auto" : "pointer-events-none"}
      `}
    >
      <div
        className={`
          h-full
          w-full
          overflow-y-auto
          bg-white/90
          px-8
          py-[4.3em]
          text-center

          ${isOpen ? "block" : "hidden"}
        `}
      >
        <nav className="flex h-full flex-col justify-around">
          {sections.map((section, index) => (
            <div key={section.label} style={rise(index)}>
              <Link
                href={section.href}
                onClick={onClose}
                className="text-[13px] uppercase hover:text-[var(--accent)]"
              >
                {section.label}
              </Link>

              <ul className="mt-[1em]">
                {section.items.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="text-[13px] uppercase hover:text-[var(--accent)]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}

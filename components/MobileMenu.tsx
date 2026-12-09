"use client";

import Link from "next/link";
import { useEffect, type CSSProperties } from "react";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

/*
 * Slide-in navigation drawer for small screens. Replaces the
 * tiny centred nav links that are hard to read / tap on
 * phones. Hidden on md+ where the centred nav is shown.
 *
 * The panel is translucent and the wash over the page is light, so the
 * campaign frame behind it stays visible: the menu reads as a layer over
 * the picture rather than as a page of its own, which is what The Row does
 * with its own menu.
 */
export default function MobileMenu({
  isOpen,
  onClose,
}: MobileMenuProps) {

  /*
   * Close on Escape and lock the page scroll while the
   * menu is open.
   */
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
   * The same three options as the header. Contact is not one of them any
   * more — it is the one item under About, and it is also in the footer, so
   * a phone can still reach it. Their own mobile menu lists the options the
   * header does, with the sub-items beneath them.
   */
  /*
   * The same three options as the header, as hrefs for the same reason: on a
   * phone this drawer is the only navigation in the page, and buttons gave a
   * crawler nothing to follow on mobile any more than on desktop.
   */
  const links = [
    { label: "Shop", href: "/shop" },
    { label: "Collections", href: "/wardrobe-27" },
    { label: "About", href: "/contact" },
  ];

  /*
   * The items rise in one after another as the panel arrives. Written as
   * longhands rather than the `animation` shorthand: React reports a
   * shorthand and one of its longhands (animation + animationDelay) in the
   * same style object on re-render as a styling bug, and it is right to —
   * the delay can end up dropped.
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
        z-[60]

        md:hidden

        ${isOpen ? "pointer-events-auto" : "pointer-events-none"}
      `}
    >
      {/* Overlay */}
      <div
        onClick={onClose}
        className={`
          absolute
          inset-0
          bg-black/20
          transition-opacity
          duration-500
          ease-[cubic-bezier(0.32, 0.72, 0, 1)]

          ${isOpen ? "opacity-100" : "opacity-0"}
        `}
      />

      {/* Panel */}
      <div
        className={`
          absolute
          right-0
          top-0
          flex
          h-full
          w-full
          flex-col
          bg-white/75
          px-8
          pt-5
          pb-8
          shadow-2xl
          transition-transform
          duration-500
          ease-[cubic-bezier(0.32, 0.72, 0, 1)]

          ${isOpen ? "translate-x-0" : "translate-x-full"}
        `}
      >
        <div
          className="mobile-menu-item flex items-center justify-between"
          style={rise(0)}
        >
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-[13px] transition-opacity duration-300 hover:opacity-60"
          >
            Close
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-10 w-10 items-center justify-center text-2xl font-thin leading-none"
          >
            ×
          </button>
        </div>

        <nav className="mt-12 flex flex-col gap-7">
          {links.map((link, index) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={onClose}
              className="mobile-menu-item text-left text-[13px]"
              style={rise(index)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}

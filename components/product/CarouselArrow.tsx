"use client";

import { memo } from "react";

interface CarouselArrowProps {
  direction: "left" | "right";
  onClick: () => void;
  disabled?: boolean;
  "aria-label": string;
  className?: string;
}

/*
 * Shared prev / next arrow button, styled after the reference:
 * a thin black horizontal arrow inside a solid white circle with a
 * soft shadow. Sits vertically centred over a product image.
 */
function CarouselArrow({
  direction,
  onClick,
  disabled = false,
  "aria-label": ariaLabel,
  className = "",
}: CarouselArrowProps) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      className={`
        pointer-events-auto
        flex
        h-12
        w-12
        shrink-0
        select-none
        items-center
        justify-center
        rounded-full
        bg-white
        text-black
        shadow-md
        transition
        duration-200
        hover:scale-105

        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-black/30

        disabled:cursor-default
        disabled:opacity-30
        disabled:hover:scale-100

        md:h-16
        md:w-16

        ${className}
      `}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={
          direction === "left"
            ? "h-6 w-6 -scale-x-100 md:h-7 md:w-7"
            : "h-6 w-6 md:h-7 md:w-7"
        }
      >
        {/* horizontal shaft */}
        <path d="M3 12h17" />
        {/* chevron head */}
        <path d="M13 5l7 7-7 7" />
      </svg>
    </button>
  );
}

export default memo(CarouselArrow);

"use client";

import Image from "next/image";

/*
 * Full-viewport brand hero shown above the product
 * hero grid on the home page. A single static image.
 */
export default function MainHero() {
  return (
    <section
      className="
        relative
        h-[100dvh]
        w-full
        overflow-hidden
        bg-white
      "
    >
      <Image
        src="/DSC_2554.JPG"
        alt="VÚJ"
        fill
        priority
        sizes="100vw"
        className="
          h-full
          w-full
          object-contain
          object-[50%_15%]
        "
      />

      {/* IMAGE OVERLAY */}
      <div
        className="
          pointer-events-none
          absolute
          inset-0
          bg-black/20
        "
      />

      {/* TOP GRADIENT — keeps the fixed white nav readable */}
      <div
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-0
          h-36
          bg-gradient-to-b
          from-black/40
          to-transparent
        "
      />
    </section>
  );
}

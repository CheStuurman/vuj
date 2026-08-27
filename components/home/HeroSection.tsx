"use client";

import Image from "next/image";

import { Product } from "../../lib/services/products";
import { useTransition } from "@/context/TransitionContext";

interface HeroSectionProps {
  product: Product;
  onProductClick?: (slug: string) => void;
}

export default function HeroSection({
  product,
}: HeroSectionProps) {
  const { navigate } = useTransition();

  function handleClick() {
    navigate(`/shop/${product.slug}`);
  }

  return (
    <section
      data-snap
      className="
        relative
        h-[100dvh]
        w-full
        overflow-hidden
        bg-white

        md:h-screen
      "
    >

      {/* ================================================== */}
      {/* HERO IMAGE                                         */}
      {/* ================================================== */}

      <picture
        className="
          absolute
          inset-0
          block
          h-full
          w-full
        "
      >

        {/* ---------------------------------------------- */}
        {/* MOBILE — 1365 × 2048 / 2:3                     */}
        {/* ---------------------------------------------- */}

        <source
          media="(max-width: 767px)"
          srcSet="/AKT_1212.JPG"
        />

        {/* ---------------------------------------------- */}
        {/* DESKTOP                                         */}
        {/* ---------------------------------------------- */}

        <Image
          src={product.image_url}
          alt={product.name}
          fill
          priority
          sizes="100vw"
          className="
            h-full
            w-full
            object-cover
            object-center
          "
        />

      </picture>


      {/* ================================================== */}
      {/* IMAGE OVERLAY                                      */}
      {/* ================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          inset-0
          bg-black/20
        "
      />


      {/* ================================================== */}
      {/* PRODUCT INFORMATION                                */}
      {/* ================================================== */}

      <div
        className="
          absolute
          bottom-[92px]
          left-5
          right-5
          z-10
          text-white

          md:right-auto
          md:bottom-20
          md:left-10
          md:max-w-xl
        "
      >

        {/* ================================================== */}
        {/* PRODUCT NAME                                       */}
        {/* ================================================== */}

        <h1
          className="
            max-w-[350px]
            text-[58px]
            font-light
            leading-[0.92]
            tracking-[-0.045em]

            md:max-w-none
            md:text-8xl
            md:leading-none
          "
        >
          {product.name}
        </h1>


        {/* ================================================== */}
        {/* PRICE                                              */}
        {/* ================================================== */}

        <p
          className="
            mt-6
            text-[20px]
            font-light
            leading-none

            md:text-2xl
          "
        >
          R {product.price.toLocaleString()}
        </p>


        {/* ================================================== */}
        {/* SHOP NOW                                           */}
        {/* ================================================== */}

        <button
          type="button"
          onClick={handleClick}
          className="
            mt-10
            flex
            h-[58px]
            w-full
            items-center
            justify-center
            border
            border-white
            px-8
            text-[12px]
            uppercase
            tracking-[0.22em]
            transition

            hover:bg-white
            hover:text-black

            md:mt-8
            md:inline-flex
            md:h-auto
            md:w-auto
            md:px-8
            md:py-4
          "
        >
          SHOP NOW
        </button>

      </div>

    </section>
  );
}
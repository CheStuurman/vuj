"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Product } from "../../lib/services/products";

interface Props {
  product: Product;
  isActive: boolean;
}

export default function ProductSection({
  product,
  isActive,
}: Props) {
  const logoRef = useRef<HTMLDivElement>(null);
  const [logoVisible, setLogoVisible] = useState(false);

  useEffect(() => {
    const element = logoRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setLogoVisible(entry.isIntersecting);
      },
      {
        threshold: 0,
        rootMargin: "0px 0px -35% 0px",
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section
      id={product.slug}
      className="
        grid
        grid-cols-1
        gap-16
        px-10
        pb-0
        pt-0

        lg:grid-cols-2
        lg:pl-10
        lg:pt-[40px]

        max-lg:px-5
        max-lg:pb-8
        max-lg:pt-[80px]
      "
    >
      {/* ================================================== */}
      {/* PRODUCT IMAGES                                     */}
      {/* ================================================== */}

      <div
        className="
          w-full
          max-lg:w-full
        "
      >
        {/* ================================================== */}
        {/* LOGO + IMAGE 1                                     */}
        {/* ================================================== */}

        <div className="w-full">

          {/* DESKTOP LOGO BANNER */}

          <div
            ref={logoRef}
            data-logo-banner
            className="
              hidden
              lg:block
              relative
              h-[225px]
              w-full
              overflow-hidden
              [perspective:1200px]
            "
          >
            <div
              className={`
                absolute
                inset-x-0
                bottom-4
                flex
                justify-center
                origin-top

                transition-transform
                duration-[1000ms]
                ease-[cubic-bezier(0.16,1,0.3,1)]

                ${
                  logoVisible
                    ? "translate-y-0 rotate-x-0"
                    : "-translate-y-[110%] rotate-x-[-35deg]"
                }
              `}
            >
              <Image
                src="/logo.png"
                alt="VÚJ"
                width={500}
                height={180}
                priority={isActive}
                className="
                  h-auto
                  w-[clamp(140px,18vw,380px)]
                  object-contain
                "
              />
            </div>
          </div>

          {/* ================================================== */}
          {/* IMAGE 1                                             */}
          {/* ================================================== */}

          <div className="w-full">
            <Image
              src="/AKT_1212.JPG"
              alt={`${product.name} - Image 1`}
              width={900}
              height={1350}
              priority={isActive}
              className="
                block
                h-auto
                w-full
                object-cover
              "
            />
          </div>
        </div>

        {/* ================================================== */}
        {/* IMAGE 2                                             */}
        {/* ================================================== */}

        <div className="mt-8 w-full">
          <Image
            src="/bw2.JPG"
            alt={`${product.name} - Image 2`}
            width={900}
            height={1350}
            className="
              block
              h-auto
              w-full
              object-cover
            "
          />
        </div>

        {/* ================================================== */}
        {/* IMAGE 3                                             */}
        {/* ================================================== */}

        <div className="mt-8 w-full">
          <Image
            src="/AKT_1212.JPG"
            alt={`${product.name} - Image 3`}
            width={900}
            height={1350}
            className="
              block
              h-auto
              w-full
              object-cover
            "
          />
        </div>
      </div>
    </section>
  );
}
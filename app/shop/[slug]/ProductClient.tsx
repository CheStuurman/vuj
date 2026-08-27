"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import { Product } from "../../../lib/services/products";
import { useCart } from "../../../context/CartContext";
import { useTransition } from "@/context/TransitionContext";

import ProductSection from "../../../components/product/ProductSection";

interface Props {
  products: Product[];
  currentSlug: string;
}

export default function ProductClient({
  products,
  currentSlug,
}: Props) {
  const { cart, addToCart, openBag } = useCart();
  const { navigate, hideOverlay } = useTransition();

  const [activeSlug, setActiveSlug] = useState(currentSlug);
  const [selectedSize, setSelectedSize] = useState("");
  const [productInfoVisible, setProductInfoVisible] =
    useState(true);

  const previousActiveSlugRef = useRef(currentSlug);
  const isLandingRef = useRef(false);

  const [displayedProduct, setDisplayedProduct] =
    useState<Product | undefined>(
      products.find(
        (product) => product.slug === currentSlug
      ) ?? products[0]
    );

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const activeProduct =
    products.find(
      (product) => product.slug === activeSlug
    ) ?? products[0];


  /* ================================================== */
  /* PAGE TRANSITION                                    */
  /* ================================================== */

  useEffect(() => {
    hideOverlay();
  }, [hideOverlay]);


  /* ================================================== */
  /* URL / ACTIVE PRODUCT                               */
  /* ================================================== */

  useEffect(() => {
    const product = products.find(
      (item) => item.slug === currentSlug
    );

    if (!product) return;

    setActiveSlug(currentSlug);
    setDisplayedProduct(product);

    /*
     * Lock the scroll detector while we perform the
     * initial landing.
     */
    isLandingRef.current = true;

    const timeout = window.setTimeout(() => {
      const section =
        document.getElementById(currentSlug);

      if (!section) {
        isLandingRef.current = false;
        return;
      }

      const isMobile =
        window.innerWidth < 768;

      let targetTop: number;

      if (isMobile) {
        /*
         * MOBILE PRODUCT LANDING
         *
         * Land the product image just below the
         * fixed logo / navigation bar.
         */
        const mobileHeaderGap = 12;

        targetTop =
          section.getBoundingClientRect().top +
          window.scrollY -
          mobileHeaderGap;
      } else {
        /*
         * DESKTOP PRODUCT LANDING
         */
        const logoBlock =
          section.querySelector(
            "[data-logo-banner]"
          ) as HTMLElement | null;

        if (!logoBlock) {
          isLandingRef.current = false;
          return;
        }

        const logoTop =
          logoBlock.getBoundingClientRect().top +
          window.scrollY;

        const logoSpacing = 40;

        targetTop =
          logoTop - logoSpacing;
      }

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "auto",
      });

      window.setTimeout(() => {
        isLandingRef.current = false;
      }, 500);
    }, 100);

    return () => {
      window.clearTimeout(timeout);
      isLandingRef.current = false;
    };
  }, [currentSlug, products]);


  /* ================================================== */
  /* DETECT PRODUCT IN VIEW                             */
  /* ================================================== */

  useEffect(() => {
    if (!products.length) return;

    const updateActiveProduct = () => {
      /*
       * Never let the normal scroll detector override
       * the product that was just selected from Home
       * while its initial landing is happening.
       */
      if (isLandingRef.current) return;

      const isMobile =
        window.innerWidth < 768;

      const activationPoint =
        isMobile ? 120 : 100;

      let nextSlug: string | null = null;

      for (const product of products) {
        const section =
          document.getElementById(product.slug);

        if (!section) continue;

        let rect: DOMRect;

        if (isMobile) {
          /*
           * MOBILE:
           * use the real product section.
           */
          rect = section.getBoundingClientRect();
        } else {
          /*
           * DESKTOP:
           * use the logo banner as the activation point.
           */
          const logoBlock =
            section.querySelector(
              "[data-logo-banner]"
            ) as HTMLElement | null;

          if (!logoBlock) continue;

          rect =
            logoBlock.getBoundingClientRect();
        }

        if (rect.top <= activationPoint) {
          nextSlug = product.slug;
        }
      }

      if (!nextSlug) return;

      setActiveSlug((previousSlug) => {
        if (previousSlug === nextSlug) {
          return previousSlug;
        }

        return nextSlug;
      });

      const nextPath =
        `/shop/${nextSlug}`;

      if (
        window.location.pathname !== nextPath
      ) {
        window.history.replaceState(
          null,
          "",
          nextPath
        );
      }
    };

    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;

      ticking = true;

      requestAnimationFrame(() => {
        updateActiveProduct();
        ticking = false;
      });
    };

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    window.addEventListener(
      "resize",
      updateActiveProduct
    );

    const initialCheck =
      window.setTimeout(() => {
        updateActiveProduct();
      }, 750);

    return () => {
      window.clearTimeout(initialCheck);

      window.removeEventListener(
        "scroll",
        handleScroll
      );

      window.removeEventListener(
        "resize",
        updateActiveProduct
      );
    };
  }, [products]);


  /* ================================================== */
  /* PRODUCT INFORMATION FADE                           */
  /* ================================================== */

  useEffect(() => {
    if (!activeProduct) return;

    if (
      displayedProduct?.slug ===
      activeProduct.slug
    ) {
      setProductInfoVisible(true);
      return;
    }

    const timeout = window.setTimeout(() => {
      setDisplayedProduct(activeProduct);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setProductInfoVisible(true);
        });
      });
    }, 700);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [
    activeProduct,
    displayedProduct?.slug,
    products,
  ]);


  /* ================================================== */
  /* PRODUCT INFORMATION TRANSITION                    */
  /* ================================================== */

  useEffect(() => {
    if (!activeProduct) return;

    if (
      displayedProduct?.slug ===
      activeProduct.slug
    ) {
      previousActiveSlugRef.current =
        activeSlug;

      return;
    }

    const oldProductSlug =
      displayedProduct?.slug;

    const oldIndex = products.findIndex(
      (product) =>
        product.slug === oldProductSlug
    );

    const newIndex = products.findIndex(
      (product) =>
        product.slug === activeProduct.slug
    );

    const scrollingUp =
      oldIndex !== -1 &&
      newIndex !== -1 &&
      newIndex < oldIndex;

    setProductInfoVisible(false);

    if (!scrollingUp) {
      /*
       * Scrolling down.
       */
      const timeout = setTimeout(() => {
        setDisplayedProduct(activeProduct);

        requestAnimationFrame(() => {
          setProductInfoVisible(true);
        });
      }, 700);

      previousActiveSlugRef.current =
        activeSlug;

      return () => clearTimeout(timeout);
    }

    /*
     * SCROLLING UP:
     *
     * Product information waits for the actual
     * logo-banner recoil to finish.
     */
    let completed = false;

    const showNewProduct = () => {
      if (completed) return;

      completed = true;

      window.removeEventListener(
        "vuj-logo-recoil-complete",
        handleLogoRecoilComplete
      );

      setDisplayedProduct(activeProduct);

      requestAnimationFrame(() => {
        setProductInfoVisible(true);
      });
    };

    const handleLogoRecoilComplete = (
      event: Event
    ) => {
      const customEvent =
        event as CustomEvent<{
          slug?: string;
        }>;

      if (
        !oldProductSlug ||
        customEvent.detail?.slug !==
          oldProductSlug
      ) {
        return;
      }

      showNewProduct();
    };

    window.addEventListener(
      "vuj-logo-recoil-complete",
      handleLogoRecoilComplete
    );

    previousActiveSlugRef.current =
      activeSlug;

    return () => {
      window.removeEventListener(
        "vuj-logo-recoil-complete",
        handleLogoRecoilComplete
      );
    };
  }, [
    activeProduct,
    activeSlug,
    displayedProduct?.slug,
    products,
  ]);


  /* ================================================== */
  /* RESET SIZE                                         */
  /* ================================================== */

  useEffect(() => {
    setSelectedSize("");
  }, [activeSlug]);


  /* ================================================== */
  /* ADD TO BAG                                         */
  /* ================================================== */

  const handleAddToBag = () => {
    if (!activeProduct) return;

    if (!selectedSize) {
      alert("Please select a size.");
      return;
    }

    addToCart({
      id: activeProduct.id,
      slug: activeProduct.slug,
      name: activeProduct.name,
      price: activeProduct.price,
      image: activeProduct.image_url,
      size: selectedSize,
      quantity: 1,
    });

    openBag();
  };


  /* ================================================== */
  /* RENDER                                             */
  /* ================================================== */

  return (
    <main
      className="
        pb-[120px]
        md:pb-0
      "
    >

      {/* ================================================== */}
      {/* HEADER                                             */}
      {/* ================================================== */}

      <header
        className="
          fixed
          left-0
          top-0
          z-50
          w-full
          box-border
          px-5
          pt-5

          md:px-10
          md:py-8
          
        "
      >
        <div
          className="
            relative
            flex
            w-full
            items-center
          "
        >

          {/* ================================================== */}
          {/* LOGO                                               */}
          {/* ================================================== */}

          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="Home"
            className="
              relative
              z-10
              w-[52px]
              shrink-0

              md:invisible
            "
          >
            <Image
              src="/logo.png"
              alt="VÚJ"
              width={110}
              height={40}
              priority
              className="
                h-auto
                w-full
              "
            />
          </button>


          {/* ================================================== */}
          {/* MOBILE NAVIGATION                                  */}
          {/* ================================================== */}

          <nav
            className="
              absolute
              left-1/2
              top-1/2
              flex
              -translate-x-1/2
              -translate-y-1/2
              items-center
              gap-[28px]
              whitespace-nowrap

              text-[8px]
              uppercase
              tracking-[0.18em]

              md:hidden
            "
          >
            <button
              type="button"
              onClick={() => navigate("/")}
              className="whitespace-nowrap"
            >
              HOME
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/?view=shop&shopTransition=1")
              }
              className="whitespace-nowrap"
            >
              SHOP
            </button>

            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="whitespace-nowrap"
            >
              CONTACT
            </button>
          </nav>


          {/* ================================================== */}
          {/* MOBILE BAG                                         */}
          {/* ================================================== */}

          <button
            type="button"
            onClick={openBag}
            className="
              ml-auto
              whitespace-nowrap
              text-[8px]
              uppercase
              tracking-[0.18em]

              md:hidden
            "
          >
            BAG&nbsp;(
            {String(totalItems).padStart(2, "0")}
            )
          </button>


          {/* ================================================== */}
          {/* DESKTOP NAVIGATION                                 */}
          {/* ================================================== */}

          <nav
            className="
              ml-auto
              hidden
              items-center
              gap-16
              whitespace-nowrap

              text-sm
              uppercase
              tracking-[0.25em]

              md:flex
              md:-translate-y-0
            "
          >
            <button
              type="button"
              onClick={() => navigate("/")}
              className="whitespace-nowrap"
            >
              HOME
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/?view=shop&shopTransition=1")
              }
              className="whitespace-nowrap"
            >
              SHOP
            </button>

            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="whitespace-nowrap"
            >
              CONTACT
            </button>

            <button
              type="button"
              onClick={openBag}
              className="whitespace-nowrap"
            >
              BAG&nbsp;(
              {String(totalItems).padStart(2, "0")}
              )
            </button>
          </nav>

        </div>
      </header>


      {/* ================================================== */}
      {/* PRODUCT IMAGES                                     */}
      {/* ================================================== */}

      {products.map((product) => (
        <ProductSection
          key={product.id}
          product={product}
          isActive={
            activeSlug === product.slug
          }
        />
      ))}


      {/* ================================================== */}
      {/* PRODUCT INFORMATION                                */}
      {/* ================================================== */}

      {displayedProduct && (
        <div
          className="
            fixed
            left-0
            right-0
            bottom-0
            z-40
            px-5
            pt-10
            pb-5

            bg-gradient-to-t
            from-white
            via-white/95
            to-transparent

            md:top-[300px]
            md:bottom-auto
            md:bg-none
            md:left-[calc(50%+1rem)]
            md:right-10
            md:px-0
            md:pt-4
            md:pb-20
            md:-translate-y-0
          "
        >

          <div
            className={`
              transition-opacity
              duration-700
              ease-in-out

              ${
                productInfoVisible
                  ? "opacity-100"
                  : "opacity-0"
              }
            `}
          >

            {/* ================================================== */}
            {/* PRODUCT NAME / PRICE / DESCRIPTION                 */}
            {/* ================================================== */}

            <div
              className="
                mt-8
                md:mt-0
              "
            >

              {/* PRODUCT NAME */}

              <h1
                className="
                  mb-3
                  w-full
                  text-[20px]
                  font-normal
                  leading-[0.95]
                  tracking-[-0.035em]

                  md:mb-5
                  md:text-[56px]
                  md:leading-[0.9]
                  md:tracking-[-0.045em]
                  md:translate-y-0
                "
              >
                {displayedProduct.name}
              </h1>


              {/* PRICE */}

              <p
                className="
                  mt-3
                  text-[14px]
                  leading-none

                  md:mt-5
                  md:text-lg
                "
              >
                R{" "}
                {displayedProduct.price.toLocaleString()}
              </p>


              {/* DESCRIPTION */}

              <p
                className="
                  mt-3
                  w-full
                  max-w-[700px]
                  text-[11px]
                  font-normal
                  leading-[1.45]
                  tracking-[-0.01em]
                  text-gray-600

                  md:mt-5
                  md:text-sm
                  md:leading-6
                "
              >
                {displayedProduct.description}
              </p>


              {/* ================================================== */}
              {/* DESKTOP SIZE + ADD TO BAG                         */}
              {/* ================================================== */}

              <div
                className="
                  mt-5
                  hidden
                  md:block
                "
              >

                {/* SIZE LABEL */}

                <h3
                  className="
                    mb-1
                    text-[9px]
                    uppercase
                    tracking-[0.2em]
                  "
                >
                  SIZE
                </h3>


                {/* SIZE BUTTONS */}

                <div
                  className="
                    flex
                    w-full
                    items-center
                    gap-4
                  "
                >

                  <div
                    className="
                      flex
                      shrink-0
                      gap-4
                    "
                  >

                    {["6", "8", "10", "12"].map(
                      (size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() =>
                            setSelectedSize(size)
                          }
                          className={`
                            flex
                            h-14
                            w-14
                            shrink-0
                            items-center
                            justify-center
                            border
                            border-black
                            text-sm
                            leading-none

                            ${
                              selectedSize === size
                                ? "bg-black text-white"
                                : "bg-white text-black"
                            }
                          `}
                        >
                          {size}
                        </button>
                      )
                    )}

                  </div>

                </div>


                {/* ADD TO BAG */}

                <button
                  type="button"
                  onClick={handleAddToBag}
                  className="
                    mt-3
                    flex
                    h-auto
                    w-full
                    items-center
                    justify-center
                    bg-black
                    px-4
                    py-5
                    text-sm
                    uppercase
                    tracking-[0.22em]
                    text-white
                  "
                >
                  ADD TO BAG
                </button>

              </div>


              {/* ================================================== */}
              {/* MOBILE SIZE + ADD TO BAG                          */}
              {/* ================================================== */}

              <div
                className="
                  mt-5
                  w-full
                  md:hidden
                "
              >

                {/* SIZE LABEL */}

                <h3
                  className="
                    mb-1
                    text-[9px]
                    uppercase
                    tracking-[0.2em]
                  "
                >
                  SIZE
                </h3>


                <div
                  className="
                    flex
                    w-full
                    items-center
                    gap-2
                  "
                >

                  {/* SIZE BUTTONS */}

                  <div
                    className="
                      flex
                      shrink-0
                      gap-2
                    "
                  >

                    {["6", "8", "10", "12"].map(
                      (size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() =>
                            setSelectedSize(size)
                          }
                          className={`
                            flex
                            h-[42px]
                            w-[42px]
                            shrink-0
                            items-center
                            justify-center
                            border
                            border-black
                            text-[12px]
                            leading-none

                            ${
                              selectedSize === size
                                ? "bg-black text-white"
                                : "bg-white text-black"
                            }
                          `}
                        >
                          {size}
                        </button>
                      )
                    )}

                  </div>


                  {/* MOBILE ADD TO BAG */}

                  <button
                    type="button"
                    onClick={handleAddToBag}
                    className="
                      flex
                      h-[42px]
                      min-w-0
                      flex-1
                      items-center
                      justify-center
                      bg-black
                      px-3
                      text-[9px]
                      uppercase
                      tracking-[0.18em]
                      text-white
                    "
                  >
                    ADD TO BAG
                  </button>

                </div>

              </div>

            </div>

          </div>

        </div>
      )}

    </main>
  );
}
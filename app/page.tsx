"use client";

import {
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import { useCart } from "../context/CartContext";
import { useTransition } from "../context/TransitionContext";
import HeroList from "../components/home/HeroList";
import {
  getProducts,
  Product,
} from "../lib/services/products";

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const { cart, openBag } = useCart();
  const { navigate, hideOverlay } = useTransition();

  const mainRef = useRef<HTMLElement | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts();
        setProducts(data);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  /* ================================================== */
  /* ANIMATED SCROLL                                    */
  /* ================================================== */

  function animateScroll(target: number) {
    if (!mainRef.current) return;

    const main = mainRef.current;

    const start = main.scrollTop;
    const distance = target - start;

    const duration = 1500;

    let startTime: number | null = null;

    function easeInOutCubic(t: number) {
      return t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function animation(currentTime: number) {
      if (startTime === null) {
        startTime = currentTime;
      }

      const elapsed =
        currentTime - startTime;

      const progress = Math.min(
        elapsed / duration,
        1
      );

      const eased =
        easeInOutCubic(progress);

      if (mainRef.current) {
        mainRef.current.scrollTop =
          start + distance * eased;
      }

      if (progress < 1) {
        requestAnimationFrame(animation);
      }
    }

    requestAnimationFrame(animation);
  }


  /* ================================================== */
  /* LOAD / REVEAL HOME                                 */
  /* ================================================== */

  useEffect(() => {
    if (loading || !products.length) {
      return;
    }

    let cancelled = false;

    async function revealHome() {

      /*
       * Wait until HeroList has rendered.
       */

      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            resolve();
          });
        });
      });

      if (cancelled) return;


      /*
       * Wait for the rendered images to decode.
       */

      const images = Array.from(
        document.querySelectorAll(
          "main img"
        )
      ) as HTMLImageElement[];

      await Promise.all(
        images.map(async (image) => {

          if (image.complete) {
            try {
              await image.decode();
            } catch {
              // Ignore decode errors.
            }

            return;
          }

          await new Promise<void>((resolve) => {

            image.addEventListener(
              "load",
              () => resolve(),
              { once: true }
            );

            image.addEventListener(
              "error",
              () => resolve(),
              { once: true }
            );

          });
        })
      );

      if (cancelled) return;


      /* ================================================== */
      /* SHOP TRANSITION FROM PRODUCT / CONTACT             */
      /* ================================================== */

      const shopTransition =
        searchParams.get(
          "shopTransition"
        ) === "1";

      if (shopTransition) {

        /*
         * Always begin at the absolute top
         * of Home.
         */

        if (mainRef.current) {
          mainRef.current.scrollTop = 0;
        }

      } else if (
        searchParams.get("view") === "shop"
      ) {

        /*
         * Fallback for direct ?view=shop
         * navigation.
         *
         * This is kept separate from the
         * animated Shop transition.
         */

        const secondHero =
          document.querySelector(
            '[data-hero="1"]'
          ) as HTMLElement | null;

        if (secondHero) {

          const target =
            secondHero.offsetTop -
            window.innerHeight * 0.18;

          if (mainRef.current) {
            mainRef.current.scrollTop =
              target;
          }
        }

      } else {

        /*
         * Normal Home navigation starts
         * at the very top.
         */

        if (mainRef.current) {
          mainRef.current.scrollTop = 0;
        }

      }


      /* ================================================== */
      /* REVEAL HOME                                        */
      /* ================================================== */

      requestAnimationFrame(() => {

        if (cancelled) return;

        hideOverlay();


        /* ================================================== */
        /* RUN SAME SHOP ANIMATION                           */
        /* ================================================== */

        if (shopTransition) {

          requestAnimationFrame(() => {

            if (cancelled) return;

            const secondHero =
              document.querySelector(
                '[data-hero="1"]'
              ) as HTMLElement | null;

            if (!secondHero) return;

            /*
             * THIS IS THE SAME TARGET USED
             * BY HOME → SHOP.
             */

            const target =
              secondHero.offsetTop -
              60;

            animateScroll(target);

          });

        }

      });

    }

    revealHome();

    return () => {
      cancelled = true;
    };

  }, [
    loading,
    products.length,
    searchParams,
    hideOverlay,
  ]);


  /* ================================================== */
  /* HOME                                                */
  /* ================================================== */

  function scrollHome() {
    router.replace("/");

    animateScroll(0);
  }


  /* ================================================== */
  /* SHOP                                                */
  /* ================================================== */

  function scrollToShop() {

    const main =
      mainRef.current;

    if (!main) return;


    const secondHero =
      document.querySelector(
        '[data-hero="1"]'
      ) as HTMLElement | null;

    if (!secondHero) return;


    /*
     * EXACT SAME TARGET AS THE
     * PRODUCT / CONTACT SHOP TRANSITION.
     */

    const target =
      secondHero.offsetTop -
      60;


    /*
     * Keep the existing Home URL.
     */

    router.replace(
      "/?view=shop"
    );


    /*
     * Existing Home → Shop
     * animated scroll.
     */

    animateScroll(target);
  }


  /* ================================================== */
  /* PRODUCT CLICK                                       */
  /* ================================================== */

  function handleProductClick(
    slug: string
  ) {
    navigate(`/shop/${slug}`);
  }


  /* ================================================== */
  /* RENDER                                              */
  /* ================================================== */

  return (
    <main
      ref={mainRef}
      className="
        relative
        h-screen
        overflow-y-auto
        bg-white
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
      onClick={scrollHome}
      aria-label="Home"
      className="
        relative
        z-10
        w-[52px]
        shrink-0

        md:w-[110px]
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
        gap-[25px]
        whitespace-nowrap

        text-[8px]
        uppercase
        tracking-[0.18em]
        text-white

        md:hidden
      "
    >

      <button
        type="button"
        onClick={scrollHome}
        className="whitespace-nowrap"
      >
        HOME
      </button>

      <button
        type="button"
        onClick={scrollToShop}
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
        text-white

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
    text-white

    md:flex
    md:-translate-y-5
  "
>
  <button
    type="button"
    onClick={scrollHome}
    className="whitespace-nowrap"
  >
    HOME
  </button>

  <button
    type="button"
    onClick={scrollToShop}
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
      {/* HERO CONTENT                                      */}
      {/* ================================================== */}

      {loading ? (

        <section
          aria-hidden="true"
          className="
            h-screen
            bg-white
          "
        />

      ) : (

        <HeroList
          products={products}
          onProductClick={
            handleProductClick
          }
        />

      )}

    </main>
  );
}


/* ================================================== */
/* HOME EXPORT                                         */
/* ================================================== */

export default function Home() {

  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}
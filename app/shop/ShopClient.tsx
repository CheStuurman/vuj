"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { useTransition } from "../../context/TransitionContext";
import ProductGrid from "../../components/shop/ProductGrid";
import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";
import {
  CatalogUnavailable,
  EmptyCollection,
} from "../../components/product/CatalogueStates";
import { getProducts, Product } from "../../lib/services/products";
import { setLastProductSlug } from "../../lib/last-product";


/* ================================================== */
/* Shop LANDING                                        */
/* ================================================== */

/*
 * /shop — the collection. The padded grid of cards comes first, closed by
 * the campaign frame, and the Latest Arrivals showcase sits under it at
 * the bottom of the page.
 *
 * This page loads the catalogue for the grid; LatestArrivals fetches it
 * again for its own showcase rather than being handed the rows, because
 * the block owns its size selection and add-to-bag state and is written
 * to stand on its own. Both requests are tiny and run concurrently.
 *
 * Failure and empty states come from CatalogueStates so a shop that
 * cannot read its data still explains itself rather than rendering
 * nothing at all.
 *
 * Shop always opens this page at the top, and clicking Shop while
 * already here leaves the scroll position exactly where it is.
 */


export default function ShopClient({
  initialProducts,
  initialError = false,
}: {
  /*
   * The catalogue, read on the server by app/shop/page.tsx and handed down.
   *
   * It used to be fetched here on mount, which meant /shop shipped an empty
   * body and filled it from the browser: a crawler reading the shop saw
   * header, footer and no products at all, so no garment page was linked from
   * anywhere in the grid. Rendering the rows server-side puts an <a href> per
   * piece in the HTML, which is what Google follows to list a garment under a
   * brand result.
   */
  initialProducts: Product[];
  /** True when the server could not read the catalogue, so the shop says so. */
  initialError?: boolean;
}) {
  const { navigate, hideOverlay } = useTransition();

  const mainRef = useRef<HTMLElement | null>(null);

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);

  /*
   * True when the catalogue could not be read, so the shop can say so
   * instead of rendering nothing. catalogRetrying only labels the
   * retry button while a retry is in flight.
   */
  const [catalogError, setCatalogError] = useState(initialError);
  const [catalogRetrying, setCatalogRetrying] = useState(false);


  /*
   * The shop page is the only scroller left in the site (Home is a
   * single campaign frame), so its scrollbar always wears the deeper
   * "shop" treatment defined in globals.css — no latch needed.
   */

  const loadCatalog = useCallback(async () => {
    try {
      const result = await getProducts();

      if (result.ok) {
        setProducts(result.products);
        setCatalogError(false);
      } else {

        /*
         * Keep the shop's unavailable state on screen rather than
         * rendering an empty shop that looks like an empty brand.
         */

        setCatalogError(true);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    /*
     * Nothing to load on first paint any more: the rows arrived with the HTML.
     * The fetch stays for the retry path, which is the only thing that needs
     * to ask again.
     */
    if (initialProducts.length > 0 || initialError) {
      return;
    }

    loadCatalog();
  }, [initialProducts.length, initialError, loadCatalog]);

  /*
   * Retry the catalogue from the shop's unavailable state, so a blip —
   * or a project that has just been resumed — can be recovered without
   * a full page reload.
   */
  async function retryCatalog() {
    setCatalogRetrying(true);

    await loadCatalog();

    setCatalogRetrying(false);
  }

  /* ================================================== */
  /* LOAD / REVEAL Shop                                 */
  /* ================================================== */

  useEffect(() => {
    if (loading) {
      return;
    }

    /*
     * The shop is always entered through the opaque transition overlay,
     * so a catalogue that could not be read still has to reveal the
     * page: returning early here left the site behind a blank white
     * screen whenever the products never arrived. Deferred for the same
     * reason as the scrollbar above.
     */
    if (!products.length) {
      queueMicrotask(() => {
        hideOverlay();
      });

      return;
    }

    let cancelled = false;

    async function revealShop() {

      /*
       * Wait until ProductGrid has rendered.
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
          "main [data-hero] img"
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


      /*
       * Shop always opens at the top of the collection. There is no
       * auto-scroll any more: clicking Shop must land on the shop and
       * stay exactly where it landed.
       */

      if (mainRef.current) {
        mainRef.current.scrollTop = 0;
      }


      /* ================================================== */
      /* REVEAL Shop                                        */
      /* ================================================== */

      requestAnimationFrame(() => {

        if (cancelled) return;

        hideOverlay();

      });

    }

    revealShop();

    return () => {
      cancelled = true;
    };

  }, [loading, products.length, hideOverlay]);


  /* ================================================== */
  /* PRODUCT CLICK                                       */
  /* ================================================== */

  /*
   * Remembered so the header's Shop link can return a customer to the piece
   * they were last looking at. The navigation itself belongs to the card's
   * <Link> now — this only records, so the click does not try to happen twice.
   */
  function handleProductClick(
    slug: string
  ) {
    setLastProductSlug(slug);
  }


  /*
   * The whole catalogue, in catalogue order.
   *
   * This page used to filter down to one garment — the SS27 piece — so the
   * grid was a single card and the other five pieces had no link anywhere
   * except the sitemap. A shop page that shows one of six things is also just
   * wrong for a customer deciding whether to stay, and it gives a search
   * engine one page to summarise where the reference gives it dozens.
   *
   * The order is the catalogue's own (oldest first), which is what the home
   * showcase and the grid have always agreed on.
   */
  const shopProducts = products;


  /* ================================================== */
  /* RENDER                                              */
  /* ================================================== */

  return (
    <main
      ref={mainRef}
      data-scroller
      className="
        relative
        h-screen
        overflow-y-auto
        pt-[var(--chrome-h)]
        bg-white
      "
    >

      {/* ================================================== */}
      {/* HEADER                                             */}
      {/* ================================================== */}

      <SiteHeader
        onHomeClick={() => navigate("/")}
        /*
         * Shop is already the current page. Its nav entry is a no-op so
         * clicking it neither scrolls the collection nor re-enters the
         * route — the page stays exactly where it is.
         */
      />

      {/*
        The collection is a padded grid of cards rather than the
        full-screen panels this page used to stack — see ProductGrid for
        why. The header keeps its white band and the grid clears it via
        the scroller's pt-20.
      */}


      {/* ================================================== */}
      {/* COLLECTION GRID                                   */}
      {/* ================================================== */}

      {loading ? (

        <section
          aria-hidden="true"
          className="
            h-[100dvh]
            bg-white
          "
        />

      ) : (

        <>
          <ProductGrid
            products={shopProducts}
            onProductClick={
              handleProductClick
            }
          />

          {/*
           * The bw2 frame, under the listing.
           *
           * It is the waist dress's black-and-white studio frame — the piece
           * is off sale, but the photograph belongs to the campaign, so it
           * runs beneath the grid without a card or a link under it. Kept out
           * of ProductGrid on purpose: that component lists what can be
           * bought, and this is a picture of something that cannot.
           */}
          <div className="mx-auto w-full max-w-[1600px] px-5 pb-20 md:px-8 md:pb-28">
            {/*
             * Portrait on a phone, a band on a desktop. At full width the
             * 2:3 crop measured 1376 × 2064 — two screens of scrolling for a
             * picture with nothing to read on it — so above md it keeps the
             * width and takes a viewport-bounded height instead.
             */}
            <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#f8f6f5] md:aspect-auto md:h-[85vh]">
              <Image
                src="/Waist Cut Out Dress/waist-cut-out-bw2-web.jpg"
                alt="VÚJ campaign — the Waist Cut Out Dress in black and white"
                fill
                sizes="(min-width: 1600px) 1536px, 100vw"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </>

      )}

      {catalogError && (
        <CatalogUnavailable
          retrying={catalogRetrying}
          onRetry={retryCatalog}
        />
      )}

      {!catalogError && !loading && products.length === 0 && (
        <EmptyCollection />
      )}

      {/* The campaign frame that used to close this page in a section of
          its own now lives inside ProductGrid, where it fills the empty
          cells under the first two columns of the final row rather than
          sitting below them. See CAMPAIGN_IMAGE there. */}

      {/*
       * LATEST ARRIVALS — normally the last block on this page. Parked while
       * SS27 is a one-piece grid: it fetches the whole catalogue itself and
       * would print the other garments under a season that does not hold
       * them. To restore: re-import LatestArrivals from
       * ../../components/product/LatestArrivals and uncomment below.
       */}
      {/* <LatestArrivals /> */}

      <SiteFooter />

    </main>
  );
}

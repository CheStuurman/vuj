"use client";

import { useCallback, useEffect, useState } from "react";

import { useCart } from "../../context/CartContext";
import { getProducts, Product } from "../../lib/services/products";
import { productImageFor } from "../../lib/product-images";
import { CatalogUnavailable, EmptyCollection } from "./CatalogueStates";
import ProductShowcase from "./ProductShowcase";

/*
 * LATEST ARRIVALS — the catalogue showcase, at the bottom of /shop.
 *
 * It owns its own catalogue fetch, size selection and add-to-bag rather
 * than being handed them, so the block stays self-contained. That does
 * mean /shop reads the catalogue twice — once for the product grid and
 * once here — because the page keeps its own copy for the grid's kind of
 * failure state. Both requests are tiny and run concurrently.
 *
 * The states live in CatalogueStates so the shop can render the same
 * failure and empty messaging beside its grid.
 */
export default function LatestArrivals() {
  const { addToCart } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(false);
  const [catalogRetrying, setCatalogRetrying] = useState(false);

  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>(
    {}
  );

  const loadCatalog = useCallback(async () => {
    try {
      const result = await getProducts();

      if (result.ok) {
        setProducts(result.products);
        setCatalogError(false);
      } else {
        setCatalogError(true);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  async function retryCatalog() {
    setCatalogRetrying(true);

    await loadCatalog();

    setCatalogRetrying(false);
  }

  function handleAddToBag(product: Product) {
    const size = selectedSizes[product.id];

    if (!size) {
      alert("Please select a size.");
      return;
    }

    addToCart({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: productImageFor(product),
      size,
      quantity: 1,
    });
  }

  return (
    /*
     * bg-white and text-black are set here rather than inherited: on the
     * shop this block sat inside a scroller that already carried them,
     * but the home page's <main> takes the body's colours — which go
     * near-black under prefers-color-scheme: dark (see globals.css). Left
     * to inherit, the catalogue rendered black-on-black on a dark-mode
     * machine. The block now states its own ground.
     */
    <section className="bg-white text-black">
      <div
        className="
          px-5
          pt-4
          pb-3
          text-center
          text-black

          md:pt-6
          md:pb-4
        "
      >
        <h2 className="text-[13px] md:text-[13px]">Latest Arrivals</h2>
      </div>

      {catalogError && (
        <CatalogUnavailable
          retrying={catalogRetrying}
          onRetry={retryCatalog}
        />
      )}

      {!catalogError && !loading && products.length === 0 && (
        <EmptyCollection />
      )}

      {!catalogError && products.length > 0 && (
        <ProductShowcase
          products={products}
          selectedSizes={selectedSizes}
          onSelectSize={(productId, size) =>
            setSelectedSizes((sizes) => ({
              ...sizes,
              [productId]: size,
            }))
          }
          onAddToBag={handleAddToBag}
        />
      )}
    </section>
  );
}

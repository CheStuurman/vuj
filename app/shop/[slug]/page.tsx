import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getProducts,
} from "../../../lib/services/products";

import ProductClient from "./ProductClient";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

/*
 * Shown when the catalogue itself cannot be read, which is a different
 * situation from a missing product. The project behind it pauses after
 * a week of low activity on the Free plan, and the shop used to answer
 * that with a 404 — telling the visitor the piece does not exist.
 */
function CatalogUnavailable() {
  return (
    <main
      className="
        flex
        min-h-screen
        flex-col
        items-center
        justify-center
        gap-6
        bg-white
        px-5
        text-center
        text-black
      "
    >
      <h1
        className="
          text-[13px]
          
          
        "
      >
        The shop is temporarily unavailable
      </h1>

      <p className="max-w-md text-[13px] text-neutral-500">
        We could not load the collection. Please try again.
      </p>

      <Link
        href="/"
        className="
          border
          border-black
          px-8
          py-3
          text-[13px]
          
          
          text-black
          transition

          hover:bg-black
          hover:text-white
        "
      >
        Back to home
      </Link>
    </main>
  );
}

/*
 * Slugs that must still resolve to a product they no longer hold.
 *
 * "Asymmetric Cut Out Dress" was going to be renamed "Off Shoulder Cut
 * Out Dress", and a PERMANENT redirect was added from the old URL to the
 * new one. The rename never ran, so the redirect was removed — but a 308
 * is cached by the browser indefinitely, so anyone who visited while it
 * existed still gets their click rewritten to /shop/off-shoulder-cut-out-
 * dress before the request ever leaves the machine. That URL would 404,
 * and the product would look broken however many times the page is
 * reloaded.
 *
 * Resolving the alias here means both spellings reach the piece, whether
 * the catalogue has been renamed or not, and the cached redirect can no
 * longer strand anyone on a dead URL.
 */
const SLUG_ALIASES: Record<string, string> = {
  "off-shoulder-cut-out-dress": "asymmetric-cut-out-dress",
};

export default async function ProductPage({
  params,
}: PageProps) {
  const { slug } = await params;

  const result = await getProducts();

  if (!result.ok) {
    return <CatalogUnavailable />;
  }

  const currentProduct = result.products.find(
    (product) =>
      product.slug === slug ||
      product.slug === SLUG_ALIASES[slug]
  );

  if (!currentProduct) {
    notFound();
  }

  return (
    <ProductClient product={currentProduct} />
  );
}
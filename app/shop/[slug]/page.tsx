import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getProducts, shopUrlFor } from "@/lib/services/products";
import { constructionFor } from "@/lib/product-specs";
import { productImageFor } from "@/lib/product-images";

import ProductClient from "./ProductClient";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

const BASE = "https://www.vujlabel.com";

/*
 * A product's own title and description.
 *
 * Every product page used to inherit the site name, so a search for the
 * garment could only ever surface "Vúj" — no piece was distinguishable from
 * another, and none of them carried a price into a result. The title is the
 * piece's name, the description is its construction line, and the canonical
 * resolves the slug aliases (an old /asymmetric-cut-out-dress link still
 * works) to one address rather than splitting the page in two.
 */
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProducts();

  const product = result.ok
    ? result.products.find(
        (candidate) =>
          candidate.slug === slug || candidate.slug === SLUG_ALIASES[slug]
      )
    : undefined;

  if (!product) {
    return { title: "Shop" };
  }

  const description = constructionFor(product);
  const image = productImageFor(product);

  return {
    /*
     * Written in full rather than relying on the root layout's template: the
     * shop layout in between sets a plain title, which ends the chain, so a
     * bare name here would ship as "Waist Cut Out Dress" with no brand on it.
     */
    title: `${product.name} | Vújlabel`,
    description,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: {
      type: "website",
      siteName: "Vújlabel",
      title: `${product.name} | Vújlabel`,
      description,
      url: `/shop/${product.slug}`,
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | Vújlabel`,
      description,
      images: [image],
    },
  };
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

  /*
   * The product, stated as data.
   *
   * This is what turns a result from a blue line into something a customer can
   * read before clicking: the price, the currency and whether it is in stock.
   * Google reads it from the Product entity rather than guessing from the
   * page, and the breadcrumb gives it the trail to print under the link.
   *
   * The price is the catalogue's own, in rands, matching what the page and the
   * checkout say — a mismatch between this and the page is the one thing that
   * gets product data ignored.
   */
  const productUrl = `${BASE}${shopUrlFor(currentProduct.slug)}`;
  const imageUrl = `${BASE}${productImageFor(currentProduct)}`;

  const productData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: currentProduct.name,
    image: [imageUrl],
    description: constructionFor(currentProduct),
    sku: String(currentProduct.id),
    brand: { "@type": "Brand", name: "Vújlabel" },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "ZAR",
      price: Number(currentProduct.price).toFixed(2),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Shop", item: `${BASE}/shop` },
      { "@type": "ListItem", position: 2, name: currentProduct.name, item: productUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([productData, breadcrumbData]),
        }}
      />

      <ProductClient
        product={currentProduct}
        siblings={result.products.filter(
          (candidate) => candidate.id !== currentProduct.id
        )}
      />
    </>
  );
}
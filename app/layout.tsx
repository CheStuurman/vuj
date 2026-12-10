import type { Metadata } from "next";
import "./globals.css";

import { CartProvider } from "@/context/CartContext";
import { SubscribeProvider } from "@/context/SubscribeContext";
import {
  TransitionProvider,
} from "@/context/TransitionContext";

import SubscribeDrawer from "@/components/SubscribeDrawer";

/*
 * Type is set in app/globals.css, not here.
 *
 * Playfair Display was loaded only for the announcement banner's 01·D1 and
 * 01·D2s lines. The banner has been removed, so the font is no longer
 * requested — it was a download on every page for two short lines.
 *
 * Geist and Geist Mono went the same way when the body type became Times
 * New Roman (see BODY TYPE in globals.css): the two fonts were fetched on
 * every page and reached the screen only through --font-sans and --font-mono,
 * which no component ever used. The nav still carries its own grotesque
 * stack, and the copy now uses the serif every machine already has, so the
 * page downloads no font at all.
 */

/*
 * The name Google shows.
 *
 * Search results take a site's name from three places, and they have to
 * agree or Google picks for itself: the <title>, og:site_name, and the name
 * on a WebSite entity in structured data. This was "Vújlabel" in the title
 * and absent everywhere else, which is why results said "Vújlabel" rather
 * than the label's own name.
 *
 * They all say Vúj now. The accented spelling is the brand — the logo, the
 * emails and the site header all use it — and alternateName carries the
 * unaccented forms so a search for "vuj" still resolves to the same entity
 * instead of reading as a different business.
 */
const SITE_NAME = "Vújlabel";
const SITE_URL = "https://www.vujlabel.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  /*
   * Search Console's proof that this domain is ours. Without it the property
   * cannot be added, and without the property there is no way to submit the
   * sitemap or ask Google to crawl a page before it chooses to.
   */
  verification: {
    google: "V9b4qq9v2DYZO5Mas1oVW5Xm_EcGx7etmP_8PMgt4ng",
  },
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  applicationName: SITE_NAME,
  description: "Luxury womenswear by Vújlabel, made in Cape Town.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: "Luxury womenswear by Vújlabel, made in Cape Town.",
    url: "/",
    locale: "en_ZA",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: "Luxury womenswear by Vújlabel, made in Cape Town.",
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        {/*
          * The label, as an entity.
          *
          * Two things come out of this. The site name under a result is read
          * from the WebSite below; the panel beside it — logo, a line about
          * what the label does, the link — is read from the Organization, and
          * Google only assembles that for an entity it can identify. So: one
          * @id both blocks share, a square logo it can crop to a circle, the
          * Instagram account that ties the name to the same brand elsewhere,
          *
          * and one sentence describing the business rather than the website.
          *
          * Everything here is checkable against the shop itself. Structured
          * data that disagrees with the page is worse than none — Google drops
          * the lot.
          */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                "@id": `${SITE_URL}/#organization`,
                name: SITE_NAME,
                alternateName: ["Vujlabel", "Vúj", "VÚJ", "Vuj"],
                url: `${SITE_URL}/`,
                logo: {
                  "@type": "ImageObject",
                  url: `${SITE_URL}/icon.png`,
                },
                image: `${SITE_URL}/logo.png`,
                description:
                  "Womenswear made in Cape Town: floor-length gowns and cut-out dresses, sold directly online.",
                email: "info@vujlabel.com",
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Cape Town",
                  addressCountry: "ZA",
                },
                sameAs: ["https://www.instagram.com/vujlabel"],
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: SITE_NAME,
                alternateName: ["Vujlabel", "Vúj", "VÚJ", "Vuj"],
                url: `${SITE_URL}/`,
                publisher: { "@id": `${SITE_URL}/#organization` },
              },
            ]),
          }}
        />

        <CartProvider>
          <TransitionProvider>
            <SubscribeProvider>
              {children}

              {/*
               * The drawer is mounted here, once, because three things open
               * it from three places: the five-second timer on the home page,
               * the line under the hero, and the footer's own button.
               */}
              <SubscribeDrawer />

            </SubscribeProvider>
          </TransitionProvider>
        </CartProvider>
      </body>
    </html>
  );
}
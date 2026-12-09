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
const SITE_NAME = "Vúj";
const SITE_URL = "https://www.vujlabel.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  applicationName: SITE_NAME,
  description: "Luxury womenswear by Vúj, made in Cape Town.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: "Luxury womenswear by Vúj, made in Cape Town.",
    url: "/",
    locale: "en_ZA",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: "Luxury womenswear by Vúj, made in Cape Town.",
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
          * The WebSite entity Google reads a site name from.
          *
          * og:site_name and the title are hints; this is the explicit
          * statement, and Google's Site Names documentation asks for exactly
          * this shape at the site root: a WebSite with a name and the url it
          * belongs to. alternateName covers Vuj / VUJ / Vujlabel so all the
          * spellings a customer might type resolve to one entity.
          */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE_NAME,
              alternateName: ["VÚJ", "Vuj", "Vujlabel"],
              url: `${SITE_URL}/`,
              publisher: {
                "@type": "Organization",
                name: SITE_NAME,
                url: `${SITE_URL}/`,
                logo: `${SITE_URL}/logo.png`,
              },
            }),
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
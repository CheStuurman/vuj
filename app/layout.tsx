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

export const metadata: Metadata = {
  title: "Vújlabel",
  description: "Luxury womenswear by VÚJ",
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
"use client";

import { ReactNode, useEffect } from "react";
import Link from "next/link";

import { useTransition } from "../context/TransitionContext";

import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

/*
 * The shell for the three legal pages — /returns, /terms, /privacy — and the
 * index at /policy.
 *
 * Their details template, which is what every one of their policy pages
 * wears (colleenallen.com/pages/order-return-policy and the two beside it):
 *
 *   .details { padding:1.5em 2em 10em }
 *   h1       { text-transform:uppercase; padding-bottom:3em }
 *   h2       { font-size:80%; text-transform:uppercase }
 *   p        { padding-bottom:1.5em }
 *
 * So one column from the left edge, a small uppercase heading, then the
 * bodies. The measure is capped at 720px because these pages run to
 * paragraphs rather than a line or two, and the three of them share this
 * file so their rhythm cannot drift apart page by page.
 *
 * Colours are the ones already in the stylesheet: black headings, and the
 * muted grey their own stylesheet sets on body copy (html { color:#666 }).
 */

export type LegalBlock = {
  heading?: string;
  paragraphs?: ReactNode[];
  bullets?: ReactNode[];
};

/*
 * A link inside the body copy. Black rather than grey so it reads as
 * something to press, and the accent on hover — the same treatment the
 * contact page gives its addresses.
 */
export function LegalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="text-black  hover:text-[var(--accent)]"
    >
      {children}
    </Link>
  );
}

type LegalPageProps = {
  title: string;
  blocks?: LegalBlock[];
  /* For the index at /policy, which is links rather than prose. */
  children?: ReactNode;
};

export default function LegalPage({ title, blocks, children }: LegalPageProps) {
  const { navigate, hideOverlay } = useTransition();

  useEffect(() => {
    hideOverlay();
  }, [hideOverlay]);

  return (
    <main className="flex min-h-screen flex-col bg-white text-black">

      <SiteHeader
        onHomeClick={() => navigate("/")}
        onShopClick={() => navigate("/shop")}
      />

      <section className="min-h-[100svh] px-[27px] pb-[136px] pt-[calc(var(--chrome-h)+64px)]">
        <div className="max-w-[720px]">

          <h1 className="pb-[27px] uppercase">{title}</h1>

          {children}

          {blocks?.map((block, index) => (
            <div key={block.heading ?? index} className="pb-[27px]">

              {block.heading && (
                <h2 className="pb-[7px] text-[80%] uppercase leading-[1.25]">
                  {block.heading}
                </h2>
              )}

              {block.paragraphs?.map((paragraph, paragraphIndex) => (
                <p
                  key={paragraphIndex}
                  className="pb-[7px] text-[13px] leading-[1.5] text-[var(--ink-muted)]"
                >
                  {paragraph}
                </p>
              ))}

              {block.bullets && (
                <ul className="list-disc pl-[1.25em] text-[13px] leading-[1.5] text-[var(--ink-muted)]">
                  {block.bullets.map((bullet, bulletIndex) => (
                    <li key={bulletIndex} className="pb-[4px]">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}

            </div>
          ))}

        </div>
      </section>

      <SiteFooter />

    </main>
  );
}

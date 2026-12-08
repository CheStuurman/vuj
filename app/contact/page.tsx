"use client";

import Link from "next/link";
import { useEffect } from "react";

import { useTransition } from "../../context/TransitionContext";

import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";

export default function ContactPage() {
  const { navigate, hideOverlay } = useTransition();

  useEffect(() => {
    hideOverlay();
  }, [hideOverlay]);

  return (
    <main className="flex min-h-screen flex-col bg-white text-black">

      {/* ================================================== */}
      {/* HEADER                                             */}
      {/* ================================================== */}

      <SiteHeader onHomeClick={()=>navigate("/")} onShopClick={()=>navigate("/shop")} />


      {/* ================================================== */}
      {/* Contact CONTENT                                    */}
      {/* ================================================== */}

      {/*
       * Their contact page, structurally — colleenallen.com/pages/contact:
       *
       *   #page    { min-height:100svh; padding:5em 2em 0;
       *              text-align:center }
       *   .contact { padding:5em 2em 10em }
       *   h1       { text-transform:uppercase; padding-bottom:3em }
       *   p        { padding-bottom:1.5em }
       *   p a      { color:#000; text-decoration:none }
       *   p a:hover{ color:#ea4800 }
       *
       * So: a left-hand column, a small uppercase heading with three ems under
       * it, then a run of paragraphs — each a label, a line break, the link —
       * 1.5em apart, and a blank paragraph line before Instagram. Their
       * stylesheet centres this page (#page { text-align:center }); left is
       * what was asked for and it reads the same as the other pages here, so
       * left it is.
       *
       * Their three addresses (press, wholesale, general) are theirs; ours is
       * the one address we publish, the Instagram account, and the returns
       * route, which is our policy page.
       */}
      <section className="min-h-[100svh] px-[27px] pb-[136px] pt-[calc(var(--chrome-h)+64px)]">
        <div className="pb-[136px]">
          <h1 className="pb-[41px] uppercase">Contact</h1>

          <p className="pb-5">
            GENERAL
            <br />
            <a
              href="mailto:info@vujlabel.com"
              className="text-black  hover:text-[var(--accent)]"
            >
              info@vujlabel.com
            </a>
          </p>

          <p className="pb-5">
            <br />
            <a
              href="https://www.instagram.com/vujlabel"
              target="_blank"
              rel="noopener noreferrer"
              className="text-black  hover:text-[var(--accent)]"
            >
              @vujlabel
            </a>
          </p>

          <p className="pb-5">
            <br />
            RETURNS
            <br />
            <Link
              href="/returns"
              className="text-black  hover:text-[var(--accent)]"
            >
              Returns &amp; Exchanges
            </Link>
          </p>
        </div>
      </section>

      <SiteFooter />

    </main>
  );
}
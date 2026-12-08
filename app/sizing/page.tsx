"use client";

import { useEffect } from "react";

import { useTransition } from "../../context/TransitionContext";

import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";
import SizeGuideTable from "../../components/SizeGuideTable";

export default function SizingPage() {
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
      {/* Sizing CONTENT                                    */}
      {/* ================================================== */}

      <section
        className="
          flex
          justify-center
          pt-[calc(var(--chrome-h)+60px)]

          md:pt-[calc(var(--chrome-h)+16px)]
        "
      >
        <div className="w-full max-w-xl px-5 pb-16">

          <h1
            className="
              mb-12
              text-center
              text-[1.75rem]
              font-extralight
              
              
            "
          >
            Sizing
          </h1>

          <SizeGuideTable />

        </div>
      </section>

      <SiteFooter />

    </main>
  );
}

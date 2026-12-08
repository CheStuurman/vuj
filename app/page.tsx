"use client";

import { useEffect, useRef, type CSSProperties } from "react";

import { useTransition } from "../context/TransitionContext";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";

/*
 * The home hero — from lg up.
 *
 *   26a-web.jpg — 000945650030_26A.jpg from ~/Downloads, 1481 x 2234,
 *   cropped to 1481 x 1605 and encoded to 227KB with sharp from the 1.9MB
 *   original. One model, seated in a chair on a bare floor, in colour.
 *
 *   The crop is rows 370 to 1975 of the 2234: the top of her head with a
 *   hand's width above it, her sandal with the same below. That is the whole
 *   subject and nothing else — the empty wall and the bare floor either end
 *   of the frame were only ever making her smaller, because the desktop frame
 *   fits the picture by its HEIGHT.
 *
 * It is a PORTRAIT, and the desktop frame is landscape, so the contain rule
 * in app/page.tsx sets it whole at the frame's full height: at 1440 x 900
 * that is 699px of picture in a 1440px frame, which is the largest a complete
 * standing figure can be in a frame that shape. Filling the width instead
 * would crop two thirds of the height — her at the waist.
 *
 * Every earlier frame is still on disk — stone-wall-web.jpg,
 * dsc-6612-web.jpg, img-3015-web.jpg, akt-1324-web.jpg, IMG_0556.jpg,
 * minimalist-black-gown-red-floor-web.jpg, f2466556-web.jpg,
 * test1-vuj49176blk-web.jpg, dsc-8258-web.jpg, dsc-2140-web.jpg,
 * hero-desktop-sofa-web.jpg, hero-desktop-web.jpg, hero-mobile.jpg — so
 * reverting is one line.
 */
const HOME_HERO = "/hero/26a-web.jpg";

/*
 * The home hero — phones and tablets, below lg.
 *
 *   000945650031_27A.jpg from ~/Downloads, 1481 x 2234, encoded to
 *   900 x 1358 (66KB) with sharp from the 1.5MB original, in monochrome.
 *
 * Monochrome on purpose: the desktop frame is a white-sweep portrait and
 * this one is a low-key frame against a dark door, and taking the colour
 * out of it is what lets the two sit in the same campaign instead of
 * reading as two different shoots.
 *
 * A portrait frame, which is what a phone actually wants: the picture is
 * already taller than it is wide, so it needs no cropping to fill a phone.
 * On a 390 x 653 frame it is fitted by height and trims 21px from each
 * side; only on a short window — a 375 x 667 phone leaves a 480px frame —
 * does it start cutting, and the top anchor means what goes is the hem of
 * her dress, not her head.
 *
 * The colour encode (000945650031_27a-mobile-web.jpg) stays on disk, so
 * going back to it is one line.
 */
const HOME_HERO_MOBILE = "/hero/000945650031_27a-bw-mobile-web.jpg";

/*
 * The ground behind the hero.
 *
 * White, because from lg up the photograph no longer fills the frame: it is
 * set inside it as a whole picture with white around it, and that white has
 * to be the page's white or the picture reads as pasted onto a tinted panel.
 *
 * The phone ground is its own value (CAMPAIGN_GROUND_MOBILE) because that
 * frame still fills its screen with a photograph of its own.
 *
 * It has moved with each hero: #020f0e for a shot lit against near-black
 * teal, #efefef and #fafafa for the white-sweep portraits, #7b7b7b for a
 * grey frame shown edge to edge.
 */
const CAMPAIGN_GROUND = "#ffffff";

/*
 * The ground on phones, where the frame is the 27A portrait instead.
 *
 * The mean tone of that frame in monochrome — 69 on all three channels. It
 * only ever shows as a flash while the JPEG decodes, since the picture
 * covers the frame there, but a #fafafa flash under a low-key photograph
 * read as the page breaking before the picture arrived, and a dark flash
 * reads as the frame already being there.
 */
const CAMPAIGN_GROUND_MOBILE = "#454545";

/*
 * Home is a single campaign frame. Phones give it the whole screen, with the
 * sign-up waiting below the fold; from lg up it is fitted to the screen and
 * the sign-up shares it.
 *
 * The frame starts below the fixed chrome (--chrome-h) so the strip the
 * wordmark sits on is never covered by the photograph.
 *
 * Navigation is the header: Shop opens /shop, Home is already here.
 */
export default function HomePage() {
  const { navigate, hideOverlay } = useTransition();

  const heroRef = useRef<HTMLElement | null>(null);

  /*
   * Hold the transition overlay until the campaign photographs have
   * decoded, so Home is never revealed as a bare dark field with the
   * model (or the backdrop behind her) popping in a moment later.
   */
  useEffect(() => {
    let cancelled = false;

    const reveal = () => {
      if (!cancelled) hideOverlay();
      /*
       * There is deliberately no scrolling here. On a phone the page is one
       * screen of photograph with the sign-up below it, and from lg up the
       * three blocks share the viewport; jumping the page on arrival would
       * hide the top of a frame that is composed to start there.
       */
    };

    const images = Array.from(
      heroRef.current?.querySelectorAll("img") ?? []
    );

    if (!images.length) {
      reveal();
      return;
    }

    Promise.all(
      images.map((image) => image.decode().catch(() => undefined))
    ).then(reveal, reveal);

    return () => {
      cancelled = true;
    };
  }, [hideOverlay]);

  return (
    <main className="flex min-h-[100dvh] flex-col bg-white pt-[var(--chrome-h)]">
      {/* ================================================== */}
      {/* HEADER                                             */}
      {/* ================================================== */}

      <SiteHeader
        onHomeClick={() => {}}
        onShopClick={() => navigate("/shop")}
      />

      {/* ================================================== */}
      {/* CAMPAIGN HERO                                      */}
      {/* ================================================== */}

      <section
        ref={heroRef}
        className="
          relative
          w-full
          shrink-0
          overflow-hidden

          hero-frame

          bg-[var(--hero-ground-mobile)]
          lg:bg-[var(--hero-ground)]
        "
        style={
          {
            /*
             * The ground behind the picture, as a pair: the classes above
             * read these, so the phone keeps the dark flash of its own frame
             * and everything from lg up keeps the white one.
             */
            "--hero-ground": CAMPAIGN_GROUND,
            "--hero-ground-mobile": CAMPAIGN_GROUND_MOBILE,
          } as CSSProperties
        }
      >
        {/*
         * Two frames, one element. <picture> lets the browser choose — the
         * monochrome group at the stone wall from lg up, the black-and-white
         * 27A portrait below it — and it downloads only the one it chooses,
         * which a pair of <img>s shown and hidden by class would not.
         *
         * From lg up the picture is set inside the frame as a whole picture —
         * nothing cropped at either end — but flush against the top, directly
         * under the header, at the largest size that still shows all of it:
         * object-contain with no mount and anchored 50% 0%. The frame is wider
         * in proportion than the photograph, so fitting the whole picture
         * leaves white to the left and right of it, and that white is the only
         * margin there is.
         *
         * Below lg the frame is a phone's, and there the 27A portrait covers
         * it — full screen, anchored at the TOP, so where a short window does
         * begin cutting, what goes is the hem of the dress rather than her
         * head. That is the layout asked for on phones: the photograph owns
         * the screen and the subscribe line waits below the fold.
         *
         * The alt is one line for both frames because a <picture> has a
         * single <img> to describe.
         */}
        <picture>
          <source media="(min-width: 64rem)" srcSet={HOME_HERO} />
          <img
            src={HOME_HERO_MOBILE}
            alt="VÚJ campaign — model in a black gown"
            fetchPriority="high"
            className="
              absolute
              inset-0
              h-full
              w-full
              object-cover
              [object-position:50%_0%]

              lg:object-contain
            "
          />
        </picture>
      </section>

      <SiteFooter />

    </main>
  );
}

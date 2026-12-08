"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/*
 * The announcement banner.
 *
 * It is an OVERLAY on the top of the header, not a block stacked above
 * it. The header reserves the space — it is --chrome-h tall and keeps
 * its content in the lower --header-h — so the banner can be painted over
 * the top --banner-h of the bar without ever displacing anything.
 *
 * Because it is an overlay, sliding it away on scroll moves the banner
 * and nothing else: the header stays exactly where it is, and the strip
 * it vacates is simply white header.
 *
 * `atTop` is owned by SiteHeader, which reads the scroll anyway; one
 * listener that both components agree on beats two that might not.
 */
const SWAP_MS = 4000;
const FADE_MS = 300;

const MESSAGES = [
  { className: "banner-d1", text: "Vúj — Spring 2027" },
  { className: "banner-d2s", text: "Free local shipping" },
];

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/*
 * Read through useSyncExternalStore rather than a state-set inside an
 * effect: the media query is external state, and mirroring it into
 * useState needs a setState call in an effect, which the react-hooks
 * lint rule (rightly) rejects. The server snapshot is `false`, so the
 * banner renders rotating-first on the server and corrects on hydration.
 */
function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);

  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia(REDUCED_MOTION).matches;
}

function getReducedMotionOnServer() {
  return false;
}

export default function AnnouncementBanner({ atTop }: { atTop: boolean }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  const reduceMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotion,
    getReducedMotionOnServer
  );

  /*
   * Fade the current message out, swap the text, fade it back in.
   *
   * The first version cross-faded two stacked messages, which meant both
   * were legible at once during the transition — and since one is 20px
   * italic and the other 12px upright, the overlap read as a smear
   * rather than a dissolve. Swapping between the two states sequentially
   * means only ever one message is on screen.
   */
  useEffect(() => {
    if (reduceMotion) return;

    let swap = 0;

    const cycle = window.setInterval(() => {
      setVisible(false);

      swap = window.setTimeout(() => {
        setIndex((current) => (current + 1) % MESSAGES.length);
        setVisible(true);
      }, FADE_MS);
    }, SWAP_MS);

    return () => {
      window.clearInterval(cycle);
      window.clearTimeout(swap);
    };
  }, [reduceMotion]);

  const active = MESSAGES[index];

  return (
    <div
      className={`
        fixed
        left-0
        top-0
        z-[60]
        flex
        w-full
        items-center
        justify-center
        overflow-hidden
        bg-black
        p-[2px]
        text-white
        transition-transform
        duration-300
        ease-out

        ${atTop ? "translate-y-0" : "-translate-y-full"}
      `}
      style={{ height: "var(--banner-h)" }}
    >
      <div className="relative h-full w-full">
        <span
          className={`
            ${active.className}
            absolute
            inset-0
            flex
            items-center
            justify-center
            whitespace-nowrap
            transition-opacity
            ${visible ? "opacity-100" : "opacity-0"}
          `}
          style={{ transitionDuration: `${FADE_MS}ms` }}
        >
          {active.text}
        </span>
      </div>
    </div>
  );
}

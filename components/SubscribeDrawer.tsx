"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { useSubscribe } from "@/context/SubscribeContext";
import { useTransition } from "@/context/TransitionContext";

/*
 * Subscribe — the newsletter drawer.
 *
 * Colleen Allen's version of this idea: a panel that slides in from the
 * right over a soft wash a few seconds after you land, offering the list,
 * then leaves you alone. The motion is the search drawer's, 660ms on
 * cubic-bezier(0.33, 0, 0, 1), so the two read as one system rather than
 * two effects, and the copy is the line the sign-up bar under the hero
 * already carries.
 *
 * It is offered ONCE. The flag is written when the drawer opens, not when
 * it is dismissed, so a visitor who closes it is never chased on a later
 * page view — and a visitor who leaves it open is not shown it again on
 * the next visit either.
 *
 * The open state lives on the home page, not in here, because there is a
 * second way in: the bar under the hero is now just the words "Subscribe
 * to newsletter", and clicking it opens this same panel. The timer below
 * calls the same onOpen the bar does, so both routes lead to one drawer.
 *
 * The five seconds are counted from landing, but the panel only opens once
 * the page is actually there: not while the transition overlay is still up
 * (the home page holds it until the campaign frames decode), and not while
 * another drawer — the bag, the search — has the page held still. If one of
 * those is open when the time comes, this retries rather than interrupting.
 *
 * z-[52] puts it over the fixed header (z-50) and under the search (54).
 */

const SEEN_KEY = "vuj:subscribe-drawer";
const OPEN_AFTER = 5000;

export default function SubscribeDrawer() {
  const { visible } = useTransition();
  const pathname = usePathname();

  /*
   * One drawer, three ways in — the timer below, the line under the hero, and
   * the same words in the footer — so the open state lives in a context and
   * this component is mounted once, in the layout.
   */
  const {
    subscribeOpen: open,
    openSubscribe: onOpen,
    closeSubscribe: onClose,
  } = useSubscribe();

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const inputRef = useRef<HTMLInputElement | null>(null);

  /* The overlay's state, read from the timer rather than from a render. */
  const overlayVisible = useRef(false);
  const retryRef = useRef<number | null>(null);

  useEffect(() => {
    overlayVisible.current = visible;
  }, [visible]);

  /*
   * Offer it. Called from the timer — not from an effect body — because it
   * is a moment, not a render: if the overlay is still over the page or
   * another drawer has it held still, it looks again shortly instead of
   * interrupting. The flag is written as it opens, so closing it is still a
   * decision that is remembered.
   */
  const offer = useCallback(function offer() {
    if (
      overlayVisible.current ||
      document.body.style.overflow === "hidden"
    ) {
      retryRef.current = window.setTimeout(offer, 1500);
      return;
    }

    onOpen();
  }, [onOpen]);

  /*
   * Opening it at all counts as having been offered: the timer, the line under
   * the hero and the footer's button all come through here, and a visitor who
   * found their own way in should not be interrupted by the timer later. It is
   * written on open rather than on close, so closing it is still a decision
   * that is remembered.
   */
  useEffect(() => {
    if (!open) return;

    try {
      window.localStorage.setItem(SEEN_KEY, new Date().toISOString());
    } catch {
      /* Nothing to do: the drawer is already up. */
    }
  }, [open]);

  /*
   * Arm the timer on the first visit only, and only on the home page — the
   * drawer is mounted in the layout now, so without the pathname check every
   * page in the shop would offer it five seconds in. Storage can be denied
   * outright, and then it never opens at all, which beats opening on every
   * visit.
   */
  useEffect(() => {
    if (pathname !== "/") return;

    let seen = true;

    try {
      seen = window.localStorage.getItem(SEEN_KEY) !== null;
    } catch {
      seen = true;
    }

    if (seen) return;

    const timer = window.setTimeout(offer, OPEN_AFTER);

    return () => {
      window.clearTimeout(timer);
      if (retryRef.current) window.clearTimeout(retryRef.current);
    };
  }, [offer, pathname]);

  /* Escape closes, as on the search drawer. */
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  /* The page holds still behind the panel, as it does behind the others. */
  useEffect(() => {
    if (!open) return;

    const scroller = document.querySelector<HTMLElement>("[data-scroller]");
    const bodyOverflow = document.body.style.overflow;
    const scrollerOverflow = scroller?.style.overflow;

    document.body.style.overflow = "hidden";
    if (scroller) scroller.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = bodyOverflow;
      if (scroller) scroller.style.overflow = scrollerOverflow ?? "";
    };
  }, [open]);

  /* The field takes focus as the panel arrives, so typing can start at once. */
  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => inputRef.current?.focus(), 420);

    return () => window.clearTimeout(timer);
  }, [open]);

  async function handleSubscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === "loading") return;

    const trimmedEmail = email.trim();

    if (!trimmedEmail) return;

    setStatus("loading");

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = (await response.json()) as {
        success?: boolean;
      };

      setStatus(response.ok && data.success ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={`
        fixed
        inset-0
        z-[52]

        ${open ? "" : "pointer-events-none"}
      `}
    >
      {/*
       * Their sign-up card, colleenallen.com — a white panel docked to the
       * bottom-right corner with no wash behind it: the page stays legible
       * and the card floats over it on a wide soft shadow.
       *
       *   panel    bottom:0, right:24px, max-width:400px, padding:24px
       *   picture  full width of the card, 4:5, cropped from the top
       *   heading  the offer, two lines
       *   field    no box — a label, then an underline and a grey placeholder
       *   button   full width, .75pt black border, 'Subscribe', accent on hover
       *
       * It is sized to survive a window that is not full height: the card is
       * capped at the viewport and scrolls inside itself, and the picture is
       * capped at 46% of the viewport so the field and the button stay on
       * screen. Before, the picture took a fixed share of the panel and the
       * Submit fell off the bottom of a short window.
       */}
      {/* Clicking anywhere off the card closes it. Theirs has a background
          element for the same job; there is no dim, so the page behind stays
          readable while it is up. */}
      <button
        type="button"
        aria-label="Close subscribe"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      {/*
        * Two behaviours from one panel, because the same card cannot dock the
        * same way at both sizes.
        *
        * Phone — full bleed and from the side. inset-x-0 and w-full take it
        * edge to edge, left and right, and it arrives by sliding in from off
        * the right edge, which is how colleenallen.com answers the same
        * width. It does not fade on the way: the panel is opaque and covers
        * the viewport, so a fade would let the page show through it mid-slide.
        * The docked card's 16px gutter and 400px cap are md-and-up only now.
        *
        * Desktop — unchanged: the card docked bottom-right with 24px of
        * gutter, 400px cap, arriving with the short rise and fade.
        *
        * Closed is translate-x-full at phone size and md:translate-x-0
        * md:translate-y-8 above it; open is translate-x-0 throughout, with
        * the md: overrides gone so nothing is left holding it off-screen.
        */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="subscribe-title"
        className={`
          subscribe-popup

          fixed
          inset-x-0
          bottom-0
          z-[53]
          flex
          max-h-[100dvh]
          w-full
          flex-col
          overflow-y-auto
          bg-white
          p-[24px]
          text-black
          shadow-[0_0_50px_rgba(0,0,0,0.35)]
          transition-[opacity,transform]
          duration-500
          ease-out

          md:inset-x-auto
          md:right-[24px]
          md:w-[calc(100vw-32px)]
          md:max-w-[400px]

          ${
            open
              ? "translate-x-0 opacity-100"
              : "pointer-events-none translate-x-full opacity-100 md:translate-x-0 md:translate-y-8 md:opacity-0"
          }
        `}
      >
        {/* The strip the close sits in, above the picture — on the picture it
            was black on black. */}
        <div className="flex h-[22px] shrink-0 items-start justify-end">
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="
              -mr-[6px]
              -mt-[4px]
              flex
              h-7
              w-7
              cursor-pointer
              items-center
              justify-center
              text-black
              hover:text-[var(--accent)]
            "
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width={18}
              height={18}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.25}
              strokeLinecap="round"
            >
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        <div
          className="
            relative
            aspect-[4/5]
            max-h-[calc(100dvh-260px)]
            w-full
            shrink-0
            overflow-hidden
            bg-[#f2f0ed]
          "
        >
          <Image
            src="/pop-up-web.jpg"
            alt="VÚJ campaign — model in a black one-shoulder cut-out gown"
            width={840}
            height={1390}
            loading="eager"
            className="h-full w-full object-cover object-top"
          />
        </div>

        <div
          className={`
            subscribe-popup-body
            flex
            min-h-0
            flex-col
            transition-[opacity,transform]
            duration-500
            ease-out

            ${open ? "translate-y-0 opacity-100 delay-150" : "translate-y-2 opacity-0 delay-0"}
          `}
        >
          <h2
            id="subscribe-title"
            className="mt-[18px] text-[15px] leading-[1.3]"
          >
            Subscribe To Our Newsletter
          </h2>

          <p className="mt-[6px] text-[13px] leading-[1.3]">
            Be the first to know about new collections.
          </p>

          {status === "success" ? (
            <p className="mt-[22px] text-[13px] leading-[1.4]">
              Thank you — you&rsquo;re on the list.
            </p>
          ) : (
            <form onSubmit={handleSubscribe} className="mt-[20px]">
              <label
                htmlFor="subscribe-email"
                className="block text-[13px] leading-[1.3]"
              >
                Email address
              </label>

              <input
                ref={inputRef}
                id="subscribe-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email address"
                className="
                  mt-[4px]
                  w-full
                  border-b-[0.75pt]
                  border-black
                  bg-transparent
                  pb-[6px]
                  pt-[2px]
                  text-[13px]
                  text-black
                  outline-none
                  placeholder:text-[#aaa]
                "
              />

              <button
                type="submit"
                disabled={status === "loading"}
                className="
                  mt-[24px]
                  w-full
                  cursor-pointer
                  border-[0.75pt]
                  border-black
                  bg-white
                  px-[12px]
                  py-[10px]
                  text-center
                  text-[13px]
                  leading-[1.25]
                  text-black
                  hover:border-[var(--accent)]
                  hover:text-[var(--accent)]
                  disabled:cursor-default
                  disabled:opacity-60
                "
              >
                {status === "loading" ? "Submitting…" : "Subscribe"}
              </button>

              {status === "error" && (
                <p className="mt-[10px] text-[13px] leading-[1.4] text-[var(--ink-muted)]">
                  Something went wrong — please try again.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

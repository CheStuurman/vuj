"use client";

import {
  createContext,
  useCallback,
  useContext,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";

interface TransitionContextType {
  navigate: (href: string) => void;
  hideOverlay: () => void;
  visible: boolean;
}

const TransitionContext =
  createContext<TransitionContextType | null>(null);

/*
 * Navigation, without the fade.
 *
 * This used to be a page-to-page fade: navigate() raised a white sheet,
 * waited 450ms for it to reach full opacity, pushed the route, and the
 * arriving page lowered the sheet once its photographs had decoded. The fade
 * is gone and the route changes on the click, so the waiting period — and the
 * sheet that was only ever waiting behind it — are gone too.
 *
 * `visible` and `hideOverlay` stay because they are still called: every page
 * calls hideOverlay on mount, and the subscribe drawer reads `visible` so it
 * does not open over a page that is still changing. Both are inert now, which
 * is the honest state of things — deleting them would mean editing eight
 * pages to remove a call that does nothing.
 */

export function TransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const visible = false;

  const navigate = useCallback(
    (href: string) => {
      router.push(href);
    },
    [router]
  );

  const hideOverlay = useCallback(() => {
    /* Nothing to hide: the page is never covered any more. */
  }, []);

  return (
    <TransitionContext.Provider
      value={{
        navigate,
        hideOverlay,
        visible,
      }}
    >
      {children}
    </TransitionContext.Provider>
  );
}

export function useTransition() {
  const context = useContext(
    TransitionContext
  );

  if (!context) {
    throw new Error(
      "useTransition must be used inside TransitionProvider."
    );
  }

  return context;
}
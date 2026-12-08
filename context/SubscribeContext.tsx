"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from "react";

/*
 * Whether the newsletter drawer is open.
 *
 * It lives above the pages because three separate things open it and they sit
 * in three different places: the five-second timer on the home page, the
 * "Subscribe to newsletter" line under the hero, and the same words in the
 * footer, which appears on every page. Keeping the state in a component that
 * only one page mounts is what made the footer's button impossible before.
 */

interface SubscribeContextType {
  subscribeOpen: boolean;
  openSubscribe: () => void;
  closeSubscribe: () => void;
}

const SubscribeContext = createContext<SubscribeContextType | null>(null);

export function SubscribeProvider({ children }: { children: ReactNode }) {
  const [subscribeOpen, setSubscribeOpen] = useState(false);

  const openSubscribe = useCallback(() => setSubscribeOpen(true), []);
  const closeSubscribe = useCallback(() => setSubscribeOpen(false), []);

  const value = useMemo(
    () => ({ subscribeOpen, openSubscribe, closeSubscribe }),
    [subscribeOpen, openSubscribe, closeSubscribe]
  );

  return (
    <SubscribeContext.Provider value={value}>
      {children}
    </SubscribeContext.Provider>
  );
}

export function useSubscribe() {
  const context = useContext(SubscribeContext);

  if (!context) {
    throw new Error(
      "useSubscribe must be used inside SubscribeProvider."
    );
  }

  return context;
}

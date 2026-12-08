/*
 * Remembers the last product the user interacted with, so the shop's
 * showcase can open on the piece they last looked at instead of
 * snapping back to the start of the collection.
 *
 * The value lives in sessionStorage, so it clears on a new tab.
 */

const LAST_PRODUCT_KEY = "vuj-last-product";

export function getLastProductSlug(): string | null {
  return readSlug(LAST_PRODUCT_KEY);
}

export function setLastProductSlug(slug: string | null): void {
  writeSlug(LAST_PRODUCT_KEY, slug);
}

function readSlug(key: string): string | null {
  if (typeof window === "undefined") return null;

  return window.sessionStorage.getItem(key);
}

function writeSlug(key: string, slug: string | null): void {
  if (typeof window === "undefined") return;

  if (slug) {
    window.sessionStorage.setItem(key, slug);
  } else {
    window.sessionStorage.removeItem(key);
  }
}

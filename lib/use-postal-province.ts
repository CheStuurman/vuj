"use client";

import { useCallback, useRef } from "react";

import { detectProvinceFromPostal } from "./services/postal-provinces";

interface UsePostalProvinceAutofillOptions {
  country: string;
  setProvince: (value: string) => void;
  setPostalCode: (value: string) => void;
}

/**
 * Reusable autofill: when the customer types a South African postal code,
 * the province/state is filled in. A province the customer has typed
 * manually is never overwritten.
 */
export function usePostalProvinceAutofill({
  country,
  setProvince,
  setPostalCode,
}: UsePostalProvinceAutofillOptions) {
  const provinceTouchedRef = useRef(false);

  /** Mark the province as hand-edited so autofill won't override it. */
  const markProvinceTouched = useCallback(() => {
    provinceTouchedRef.current = true;
  }, []);

  const handlePostalChange = useCallback(
    (value: string) => {
      setPostalCode(value);

      const isSA =
        country.trim().toLowerCase() === "south africa";

      if (!isSA || provinceTouchedRef.current) {
        return;
      }

      const guessed = detectProvinceFromPostal(value);

      if (guessed) {
        setProvince(guessed);
      }
    },
    [country, setProvince, setPostalCode]
  );

  return { handlePostalChange, markProvinceTouched };
}

"use client";

import { useState } from "react";

// Temporary "flash" state that fades a control to a highlighted
// colour then back, matching the DESCRIPTION accordion button's
// sky-blue illumination when clicked.
export function useFlash(duration = 500) {
  const [flash, setFlash] = useState(false);

  const trigger = () => {
    setFlash(true);
    window.setTimeout(() => setFlash(false), duration);
  };

  return [flash, trigger] as const;
}

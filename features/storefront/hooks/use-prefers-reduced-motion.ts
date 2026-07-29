"use client";

import * as React from "react";

function subscribe(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** SSR and first client paint assume reduced motion to avoid a flash of motion. */
function getServerSnapshot() {
  return true;
}

/**
 * True when the user prefers reduced motion.
 * Defaults to true on the server so entrances do not animate before hydration.
 */
export function usePrefersReducedMotion(): boolean {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

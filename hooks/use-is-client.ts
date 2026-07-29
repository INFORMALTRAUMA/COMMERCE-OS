"use client";

import { useSyncExternalStore } from "react";

/**
 * Reusable React hooks — no feature-specific business logic.
 */
export function useIsClient() {
  return useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
}

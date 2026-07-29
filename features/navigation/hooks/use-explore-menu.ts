"use client";

import * as React from "react";

import { exploreNavConfig } from "@/config/explore-nav.config";

type UseExploreMenuOptions = {
  /** Close when the route changes. */
  pathname: string;
};

/**
 * Hover-intent + keyboard state for the desktop explore menu.
 *
 * Open/close delays absorb the gap between trigger and panel so moving
 * between items never flickers. Escape always clears.
 */
export function useExploreMenu({ pathname }: UseExploreMenuOptions) {
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const openTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = React.useCallback(() => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  const open = React.useCallback(
    (id: string, immediate = false) => {
      clearTimers();
      if (immediate) {
        setActiveId(id);
        return;
      }
      openTimer.current = setTimeout(() => {
        setActiveId(id);
      }, exploreNavConfig.openDelayMs);
    },
    [clearTimers],
  );

  const close = React.useCallback(
    (immediate = false) => {
      clearTimers();
      if (immediate) {
        setActiveId(null);
        return;
      }
      closeTimer.current = setTimeout(() => {
        setActiveId(null);
      }, exploreNavConfig.closeDelayMs);
    },
    [clearTimers],
  );

  const cancelClose = React.useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  React.useEffect(() => {
    setActiveId(null);
    clearTimers();
  }, [pathname, clearTimers]);

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveId(null);
        clearTimers();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [clearTimers]);

  React.useEffect(() => () => clearTimers(), [clearTimers]);

  return {
    activeId,
    isOpen: activeId !== null,
    open,
    close,
    cancelClose,
    setActiveId,
  };
}

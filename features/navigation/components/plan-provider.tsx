"use client";

import * as React from "react";

export type PlanMode = "map" | "browse";

/**
 * The Plan opens from two places — the header on desktop, the bottom bar on
 * mobile — so its open state lives above both rather than inside either.
 * Mode lets hamburger open as an accordion browse surface while Shop keeps
 * the department map.
 */
type PlanContextValue = {
  open: boolean;
  mode: PlanMode;
  setOpen: (open: boolean) => void;
  setMode: (mode: PlanMode) => void;
  openPlan: (mode?: PlanMode) => void;
};

const PlanContext = React.createContext<PlanContextValue | null>(null);

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [mode, setMode] = React.useState<PlanMode>("map");

  const value = React.useMemo<PlanContextValue>(
    () => ({
      open,
      mode,
      setOpen,
      setMode,
      openPlan: (nextMode: PlanMode = "map") => {
        setMode(nextMode);
        setOpen(true);
      },
    }),
    [open, mode],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan(): PlanContextValue {
  const context = React.useContext(PlanContext);
  if (!context) {
    throw new Error("usePlan must be used inside PlanProvider");
  }
  return context;
}

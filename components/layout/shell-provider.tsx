"use client";

import * as React from "react";

type ShellContextValue = {
  adminNavOpen: boolean;
  setAdminNavOpen: (open: boolean) => void;
  toggleAdminNav: () => void;
};

const ShellContext = React.createContext<ShellContextValue | null>(null);

/**
 * Shell UI state (mobile drawer). No business logic.
 */
export function ShellProvider({ children }: { children: React.ReactNode }) {
  const [adminNavOpen, setAdminNavOpen] = React.useState(false);

  return (
    <ShellContext.Provider
      value={{
        adminNavOpen,
        setAdminNavOpen,
        toggleAdminNav: () => setAdminNavOpen((current) => !current),
      }}
    >
      {children}
    </ShellContext.Provider>
  );
}

export function useShell() {
  const context = React.useContext(ShellContext);

  if (!context) {
    throw new Error("useShell must be used within ShellProvider");
  }

  return context;
}

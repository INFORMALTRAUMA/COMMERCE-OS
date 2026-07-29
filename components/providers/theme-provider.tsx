"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

import { appConfig } from "@/config/app.config";

type ThemeProviderProps = React.ComponentProps<typeof NextThemesProvider>;

/**
 * Light-first theme provider (UI Context).
 * Dark mode is available but never the default for business usability.
 */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={appConfig.theme.defaultMode}
      enableSystem={appConfig.theme.enableSystem}
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}

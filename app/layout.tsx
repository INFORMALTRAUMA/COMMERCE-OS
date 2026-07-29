import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";

import { AppProviders } from "@/components/providers";
import { BrandStyleTag } from "@/features/branding/components";
import {
  getResolvedBrandTheme,
  resolveBrandIdentity,
} from "@/features/branding/services";
import { cn } from "@/lib/utils";

import "./globals.css";

/*
 * One variable face for the whole interface. Monospace is deliberately a system
 * stack — a webfont download for tracking numbers and hex codes is not a trade
 * worth making.
 */
const uiSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const theme = await getResolvedBrandTheme();
  const identity = resolveBrandIdentity(theme);
  return {
    title: {
      default: identity.metaTitle,
      template: `%s · ${identity.displayName}`,
    },
    description: identity.metaDescription,
    icons: identity.faviconUrl
      ? { icon: [{ url: identity.faviconUrl }] }
      : undefined,
  };
}

/**
 * Root layout — providers + brand tokens. Auth is Better Auth (cookie sessions).
 */
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = await getResolvedBrandTheme();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(uiSans.variable)}
      data-button-style={theme.buttonStyle}
    >
      <body className="flex min-h-dvh flex-col">
        <BrandStyleTag theme={theme} />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

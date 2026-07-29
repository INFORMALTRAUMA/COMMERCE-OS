/**
 * Application configuration — configuration before customisation.
 * Business behaviour should be driven from here, not hardcoded in features.
 */
export const appConfig = {
  name: "Commerce OS",
  description:
    "Premium white-label e-commerce platform for small and medium businesses.",
  version: "0.1.0",
  defaultLocale: "en",
  defaultCurrency: "INR",
  defaultTimezone: "Asia/Kolkata",
  theme: {
    defaultMode: "light" as const,
    enableSystem: true,
    enableDarkMode: true,
  },
  storefront: {
    routeGroup: "(storefront)",
  },
  admin: {
    routeGroup: "(admin)",
    basePath: "/admin",
  },
  auth: {
    signInUrl: "/sign-in",
    signUpUrl: "/sign-up",
    afterSignInUrl: "/account",
    afterSignUpUrl: "/account",
    accountUrl: "/account",
    checkoutContinueUrl: "/checkout/continue",
    youUrl: "/you",
  },
} as const;

export type AppConfig = typeof appConfig;

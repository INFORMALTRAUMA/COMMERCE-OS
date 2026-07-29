/**
 * Infer sign-in assistant context from the post-auth callback path.
 * Presentation only — does not affect auth behaviour.
 */

export type SignInContextKind =
  | "checkout"
  | "cart"
  | "wishlist"
  | "product"
  | "orders"
  | "account"
  | "general";

export type SignInContextCopy = {
  kind: SignInContextKind;
  headline: string;
  body: string;
  cardEyebrow: string;
  cardTitle: string;
  cardBody: string;
  ctaLabel: string;
  showCartStats: boolean;
  formTitle: string;
  formDescription: string;
};

function normalizeCallbackPath(callbackUrl: string): string {
  try {
    if (callbackUrl.startsWith("http://") || callbackUrl.startsWith("https://")) {
      return new URL(callbackUrl).pathname;
    }
  } catch {
    /* fall through */
  }
  const path = callbackUrl.split("?")[0]?.split("#")[0] ?? "/";
  return path.startsWith("/") ? path : `/${path}`;
}

export function resolveSignInContext(callbackUrl: string): SignInContextCopy {
  const path = normalizeCallbackPath(callbackUrl).toLowerCase();

  if (path.startsWith("/checkout")) {
    return {
      kind: "checkout",
      headline: "Welcome back.",
      body: "Sign in to continue your purchase.",
      cardEyebrow: "Shopping Assistant",
      cardTitle: "Continue Checkout",
      cardBody: "Your cart has been safely saved.",
      ctaLabel: "Continue to checkout",
      showCartStats: true,
      formTitle: "Welcome back",
      formDescription: "Sign in to continue your purchase.",
    };
  }

  if (path.startsWith("/cart")) {
    return {
      kind: "cart",
      headline: "Welcome back.",
      body: "Continue where you left off.",
      cardEyebrow: "Shopping Assistant",
      cardTitle: "Your cart is waiting",
      cardBody: "Continue where you left off.",
      ctaLabel: "View your cart",
      showCartStats: true,
      formTitle: "Welcome back",
      formDescription: "Continue where you left off.",
    };
  }

  if (path.startsWith("/wishlist")) {
    return {
      kind: "wishlist",
      headline: "Welcome back.",
      body: "Your favourites are waiting.",
      cardEyebrow: "Shopping Assistant",
      cardTitle: "Your favourites are waiting",
      cardBody: "Sign in to continue shopping.",
      ctaLabel: "Open wishlist",
      showCartStats: false,
      formTitle: "Welcome back",
      formDescription: "Your favourites are waiting.",
    };
  }

  if (path.startsWith("/products/") || path.startsWith("/product/")) {
    return {
      kind: "product",
      headline: "Welcome back.",
      body: "Save it and continue shopping later.",
      cardEyebrow: "Shopping Assistant",
      cardTitle: "Don't lose this favourite",
      cardBody: "Save it and continue shopping later.",
      ctaLabel: "Return to product",
      showCartStats: false,
      formTitle: "Welcome back",
      formDescription: "Sign in to save and continue.",
    };
  }

  if (
    path.startsWith("/account/orders") ||
    path.startsWith("/track") ||
    /\/orders(\/|$)/.test(path)
  ) {
    return {
      kind: "orders",
      headline: "Welcome back.",
      body: "Sign in to view your orders.",
      cardEyebrow: "Shopping Assistant",
      cardTitle: "Track your latest order",
      cardBody: "Sign in to view shipment status.",
      ctaLabel: "View orders",
      showCartStats: false,
      formTitle: "Welcome back",
      formDescription: "Sign in to view your orders.",
    };
  }

  if (path.startsWith("/account") || path === "/you") {
    return {
      kind: "account",
      headline: "Welcome back.",
      body: "Continue where you left off.",
      cardEyebrow: "Shopping Assistant",
      cardTitle: "Welcome back",
      cardBody: "Continue your shopping journey.",
      ctaLabel: "Go to account",
      showCartStats: false,
      formTitle: "Welcome back",
      formDescription: "Continue where you left off.",
    };
  }

  return {
    kind: "general",
    headline: "Welcome back.",
    body: "Continue where you left off.",
    cardEyebrow: "Shopping Assistant",
    cardTitle: "Welcome back",
    cardBody: "Continue your shopping journey.",
    ctaLabel: "Continue shopping",
    showCartStats: false,
    formTitle: "Welcome back",
    formDescription: "Continue where you left off.",
  };
}

export function resolveSoftContinueHref(
  kind: SignInContextKind,
  callbackUrl: string,
): string {
  switch (kind) {
    case "checkout":
      return "/checkout/continue";
    case "cart":
      return "/cart";
    case "wishlist":
      return "/wishlist";
    case "product":
      return normalizeCallbackPath(callbackUrl);
    case "orders":
      return "/account/orders";
    case "account":
    case "general":
    default:
      return "/products";
  }
}

export function extractProductSlug(callbackUrl: string): string | null {
  const path = normalizeCallbackPath(callbackUrl);
  const match = path.match(/^\/products?\/([^/]+)/i);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

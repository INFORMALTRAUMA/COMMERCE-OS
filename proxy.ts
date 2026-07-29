import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Next.js 16 proxy — Authentication boundary.
 * Cookie presence is optimistic; pages/APIs validate sessions server-side.
 * Authorization / RBAC is enforced in features/rbac (not duplicated here).
 */
const publicExact = new Set([
  "/",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/cart",
  "/checkout",
  "/search",
  "/track",
  "/wishlist",
  "/you",
]);

function isPublicPath(pathname: string) {
  if (publicExact.has(pathname)) return true;

  const publicPrefixes = [
    "/products",
    "/categories",
    "/api/health",
    "/api/auth",
    "/api/catalog",
    "/api/inventory/availability",
    "/api/search",
    "/search",
    "/api/cart",
    "/cart",
    "/api/checkout",
    "/checkout",
    "/api/payments",
    "/track",
    "/api/orders/track",
    "/api/branding",
    "/api/marketing",
  ];

  return publicPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isProtectedPath(pathname: string) {
  return (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/account" ||
    pathname.startsWith("/account/")
  );
}

function withPathnameHeader(request: NextRequest, response: NextResponse) {
  response.headers.set("x-pathname", request.nextUrl.pathname);
  return response;
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname) && !isProtectedPath(pathname)) {
    return withPathnameHeader(request, NextResponse.next());
  }

  if (isProtectedPath(pathname)) {
    const sessionCookie = getSessionCookie(request);
    if (!sessionCookie) {
      const signIn = new URL("/sign-in", request.url);
      signIn.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(signIn);
    }
  }

  return withPathnameHeader(request, NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};

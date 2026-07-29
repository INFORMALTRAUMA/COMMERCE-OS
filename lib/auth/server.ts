import "server-only";

import { headers } from "next/headers";

import { auth } from "@/lib/auth/auth";
import { UnauthorizedError } from "@/lib/errors";

/**
 * Server-side session helpers — HTTP-only cookie sessions via Better Auth.
 */
export async function getSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireSession() {
  const session = await getSession();

  if (!session?.user) {
    throw new UnauthorizedError("Sign in required");
  }

  return session;
}

/** Compatibility alias used by a few call sites. */
export async function getAuthSession() {
  const session = await getSession();
  return {
    userId: session?.user?.id ?? null,
    session,
  };
}

export async function getCurrentAuthUser() {
  const session = await getSession();
  return session?.user ?? null;
}

export async function requireAuthSession() {
  return requireSession();
}

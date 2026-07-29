import { UnauthorizedError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";
import { getSession } from "@/lib/auth/server";

import type { AuthenticatedIdentity } from "@/features/identity/types";
import { ensureStoreMembership } from "@/features/identity/services/membership.service";
import { findUserById } from "@/features/identity/services/user.service";

const log = createLogger("identity");

function toIdentityUser(user: {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  image: string | null;
  name: string;
}): AuthenticatedIdentity["user"] {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    imageUrl: user.image,
    name: user.name,
  };
}

/**
 * Resolves the current Better Auth session into a full AuthenticatedIdentity.
 * Ensures store membership exists (hook fallback for legacy rows).
 */
export async function getAuthenticatedIdentity(): Promise<AuthenticatedIdentity | null> {
  const session = await getSession();

  if (!session?.user?.id) {
    return null;
  }

  const existing = await findUserById(session.user.id);

  if (!existing) {
    log.warn(
      { userId: session.user.id },
      "Session user missing from local users table",
    );
    return null;
  }

  const membership =
    existing.membership ?? (await ensureStoreMembership(existing.id));

  return {
    user: toIdentityUser(existing),
    membership: {
      id: membership.id,
      role: membership.role,
      store: {
        id: membership.store.id,
        slug: membership.store.slug,
        name: membership.store.name,
      },
    },
  };
}

export async function requireAuthenticatedIdentity(): Promise<AuthenticatedIdentity> {
  const identity = await getAuthenticatedIdentity();

  if (!identity) {
    throw new UnauthorizedError("Sign in required");
  }

  return identity;
}

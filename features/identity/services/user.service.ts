import { getPrisma } from "@/lib/db";
import { createLogger } from "@/lib/logging";

const log = createLogger("identity.user");

/**
 * Load a local user with store membership for session resolution.
 */
export async function findUserById(userId: string) {
  return getPrisma().user.findUnique({
    where: { id: userId },
    include: {
      membership: {
        include: { store: true },
      },
    },
  });
}

/**
 * Update profile fields owned by Commerce OS (phone + name parts).
 * Syncs Better Auth `name` from first/last for display consistency.
 */
export async function updateUserProfile(
  userId: string,
  data: {
    firstName: string;
    lastName: string;
    phone: string | null;
  },
) {
  const name = [data.firstName, data.lastName].filter(Boolean).join(" ").trim();

  const user = await getPrisma().user.update({
    where: { id: userId },
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      name: name || undefined,
    },
  });

  log.info({ userId }, "User profile updated");
  return user;
}

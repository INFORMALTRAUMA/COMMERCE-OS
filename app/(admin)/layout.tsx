import { redirect } from "next/navigation";

import { AdminShell } from "@/components/layout/admin-shell";
import { canAccessAdmin } from "@/features/rbac/services";
import { getUnreadCount } from "@/features/notifications/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { createLogger } from "@/lib/logging";

const log = createLogger("admin.layout");

/**
 * Admin layout — staff gate + shell.
 * Per-route capability checks live in `template.tsx` (re-runs on navigation).
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const identity = await requireAuthenticatedIdentity();
  const role = identity.membership.role;

  if (!canAccessAdmin(role)) {
    log.info(
      { userId: identity.user.id, role },
      "Non-staff user blocked from admin",
    );
    redirect("/account");
  }

  const unreadNotifications = await getUnreadCount(identity, "ADMIN");

  return (
    <AdminShell role={role} unreadNotifications={unreadNotifications}>
      {children}
    </AdminShell>
  );
}

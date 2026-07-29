import Link from "next/link";

import { Button } from "@/components/ui/button";
import { BusinessDashboard } from "@/features/analytics/components";
import { getBusinessDashboard } from "@/features/analytics/services";
import type { BusinessDashboardView } from "@/features/analytics/types";
import { filterAdminNavItems, getRoleDefinition } from "@/features/rbac/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { adminNavItems } from "@/config/navigation";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("admin.page");

async function loadDashboard(
  identity: AuthenticatedIdentity,
): Promise<BusinessDashboardView | { forbidden: true }> {
  try {
    return await getBusinessDashboard(identity);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 403) {
      return { forbidden: true };
    }
    throw error;
  }
}

/**
 * Admin home — analytics dashboard when permitted; otherwise capability shortcuts.
 */
export default async function AdminHomePage() {
  const identity = await requireAuthenticatedIdentity();
  const role = identity.membership.role;
  const roleDef = getRoleDefinition(role);

  log.info(
    { userId: identity.user.id, storeId: identity.membership.store.id, role },
    "Admin home opened",
  );

  const result = await loadDashboard(identity);

  if ("forbidden" in result) {
    const links = filterAdminNavItems(adminNavItems, role).filter(
      (item) => item.id !== "store" && item.available,
    );

    return (
      <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
        <div className="space-y-2">
          <h1 className="text-page-title font-semibold text-text-primary">
            Welcome to {identity.membership.store.name}
          </h1>
          <p className="max-w-2xl text-body text-text-secondary">
            Signed in as {roleDef?.label ?? role}. Open a task you have access
            to — capabilities control what you can change.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {links.map((item) => (
            <li
              key={item.id}
              className="border-t border-rule py-4 first:border-t-0"
            >
              <p className="font-medium text-text-primary">{item.label}</p>
              <Button asChild variant="outline" className="mt-3 min-h-11">
                <Link href={item.href}>Open</Link>
              </Button>
            </li>
          ))}
        </ul>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <p className="text-caption font-medium tracking-wide text-text-secondary uppercase">
          Dashboard
        </p>
        <h1 className="text-page-title font-semibold text-text-primary">
          What does {result.storeName} need today?
        </h1>
        <p className="max-w-2xl text-body text-text-secondary">
          Sales, stock, and orders that need your attention — updated just now.
        </p>
      </div>

      <BusinessDashboard dashboard={result} />
    </main>
  );
}

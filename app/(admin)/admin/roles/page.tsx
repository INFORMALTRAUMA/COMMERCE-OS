import Link from "next/link";

import { Button } from "@/components/ui/button";
import { RbacBoard } from "@/features/rbac/components";
import { getRbacBoard } from "@/features/rbac/services";
import type { RbacBoardView } from "@/features/rbac/types";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("admin.roles");

async function loadBoard(
  identity: AuthenticatedIdentity,
): Promise<RbacBoardView | { forbidden: true }> {
  try {
    return await getRbacBoard(identity);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 403) {
      return { forbidden: true };
    }
    throw error;
  }
}

/**
 * Roles & team — capability matrix and member assignment.
 */
export default async function AdminRolesPage() {
  const identity = await requireAuthenticatedIdentity();

  log.info(
    {
      userId: identity.user.id,
      storeId: identity.membership.store.id,
      role: identity.membership.role,
    },
    "Roles board opened",
  );

  const result = await loadBoard(identity);

  if ("forbidden" in result) {
    return (
      <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
        <h1 className="text-page-title font-semibold text-text-primary">
          Roles & team
        </h1>
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <p className="text-body text-text-secondary">
            Team and role management is limited to owners and managers. Your
            role is {identity.membership.role}.
          </p>
          <Button asChild variant="outline" className="mt-4 min-h-11">
            <Link href="/admin">Back to store</Link>
          </Button>
        </section>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <p className="text-caption font-medium tracking-wide text-text-secondary uppercase">
          Access
        </p>
        <h1 className="text-page-title font-semibold text-text-primary">
          Roles & team
        </h1>
        <p className="max-w-2xl text-body text-text-secondary">
          Capabilities like Product.Create and Order.View — not page names —
          control what each role can do in {result.storeName}.
        </p>
      </div>

      <RbacBoard board={result} />
    </main>
  );
}

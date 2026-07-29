import Link from "next/link";
import { headers } from "next/headers";

import { assertAdminPathAccess } from "@/features/rbac/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";

/**
 * Admin template — re-mounts on navigation so capability route checks stay fresh.
 */
export default async function AdminTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  const identity = await requireAuthenticatedIdentity();
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") ?? "/admin";

  try {
    assertAdminPathAccess(identity.membership.role, pathname);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 403) {
      return (
        <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
          <h1 className="text-page-title font-semibold text-text-primary">
            Access limited
          </h1>
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <p className="text-body text-text-secondary">
              Your role ({identity.membership.role}) does not include the
              capability required for this area. Ask a store owner if you need
              access.
            </p>
            <p className="mt-4">
              <Link
                href="/admin"
                className="text-body font-medium text-primary underline-offset-4 hover:underline"
              >
                Back to store home
              </Link>
            </p>
          </section>
        </main>
      );
    }
    throw error;
  }

  return children;
}

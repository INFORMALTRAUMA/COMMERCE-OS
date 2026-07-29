import Link from "next/link";

import { Button } from "@/components/ui/button";
import { AnalyticsDashboard } from "@/features/analytics/components/analytics-dashboard";
import { getAnalyticsDashboard } from "@/features/analytics/services";
import type { AnalyticsDashboardView } from "@/features/analytics/types/analytics-explorer";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { AppError } from "@/lib/errors";
import { createLogger } from "@/lib/logging";

const log = createLogger("admin.analytics");

type AdminAnalyticsPageProps = {
  searchParams: Promise<{
    preset?: string;
    from?: string;
    to?: string;
  }>;
};

async function loadAnalytics(
  identity: AuthenticatedIdentity,
  params: { preset?: string; from?: string; to?: string },
): Promise<AnalyticsDashboardView | { forbidden: true }> {
  try {
    return await getAnalyticsDashboard(identity, {
      preset: params.preset ?? "30d",
      from: params.from,
      to: params.to,
    });
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 403) {
      return { forbidden: true };
    }
    throw error;
  }
}

/**
 * Analytics dashboard — date-filtered business insights for owners/managers.
 */
export default async function AdminAnalyticsPage({
  searchParams,
}: AdminAnalyticsPageProps) {
  const identity = await requireAuthenticatedIdentity();
  const params = await searchParams;

  log.info(
    {
      userId: identity.user.id,
      storeId: identity.membership.store.id,
      preset: params.preset ?? "30d",
    },
    "Analytics dashboard opened",
  );

  const result = await loadAnalytics(identity, params);

  if ("forbidden" in result) {
    return (
      <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
        <h1 className="text-page-title font-semibold text-text-primary">
          Analytics
        </h1>
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <p className="text-body text-text-secondary">
            Analytics is available to store owners and managers. Your membership
            role is {identity.membership.role}.
          </p>
          <Button asChild variant="outline" className="mt-4 min-h-11">
            <Link href="/account">Go to account</Link>
          </Button>
        </section>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <p className="text-caption font-medium tracking-wide text-text-secondary uppercase">
          Analytics
        </p>
        <h1 className="text-page-title font-semibold text-text-primary">
          How is {result.storeName} performing?
        </h1>
        <p className="max-w-2xl text-body text-text-secondary">
          Revenue, orders, customers, and conversion for{" "}
          {result.range.label.toLowerCase()} — with actions you can take next.
        </p>
      </div>

      <AnalyticsDashboard dashboard={result} />
    </main>
  );
}

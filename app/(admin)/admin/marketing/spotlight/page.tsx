import Link from "next/link";

import { Button } from "@/components/ui/button";
import { SpotlightManager } from "@/features/marketing/components/spotlight-manager";
import { getSpotlightDraft } from "@/features/marketing/services/spotlight.service";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";

/**
 * Admin — Commerce Spotlight under the navbar.
 */
export default async function AdminSpotlightPage() {
  const identity = await requireAuthenticatedIdentity();

  try {
    const draft = await getSpotlightDraft(identity);
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h1 className="text-page-title font-semibold text-text-primary">
              Commerce Spotlight
            </h1>
            <p className="text-body text-text-secondary">
              The emotional hook beneath the navbar — offers, arrivals, and
              quiet trust signals. Configure, schedule, publish.
            </p>
          </div>
          <Button asChild variant="outline" className="min-h-11">
            <Link href="/admin/marketing">Homepage</Link>
          </Button>
        </div>
        <SpotlightManager initialDraft={draft} />
      </main>
    );
  } catch (error) {
    const message =
      error instanceof AppError ? error.message : "Unable to load spotlight";
    return (
      <main className="flex flex-1 flex-col gap-4 px-4 py-8 md:px-8">
        <h1 className="text-page-title font-semibold text-text-primary">
          Commerce Spotlight
        </h1>
        <p className="text-body text-text-secondary">{message}</p>
      </main>
    );
  }
}

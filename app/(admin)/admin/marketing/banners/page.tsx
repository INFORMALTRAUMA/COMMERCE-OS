import Link from "next/link";

import { Button } from "@/components/ui/button";
import { BannerManager } from "@/features/marketing/components/banner-manager";
import { getBannerBoardDraft } from "@/features/marketing/services";
import type { BannerBoardDraftView } from "@/features/marketing/types";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { AppError } from "@/lib/errors";

async function loadDraft(
  identity: AuthenticatedIdentity,
): Promise<BannerBoardDraftView | { error: string }> {
  try {
    return await getBannerBoardDraft(identity);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 403) {
      return { error: error.message };
    }
    throw error;
  }
}

/**
 * Admin banner management — create, schedule, order, preview, publish.
 */
export default async function AdminBannersPage() {
  const identity = await requireAuthenticatedIdentity();
  const result = await loadDraft(identity);

  if ("error" in result) {
    return (
      <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
        <h1 className="text-page-title font-semibold text-text-primary">
          Banners
        </h1>
        <p className="text-body text-text-secondary">{result.error}</p>
        <Button asChild variant="outline" className="min-h-11 w-fit">
          <Link href="/admin">Back to dashboard</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-page-title font-semibold text-text-primary">
            Banner management
          </h1>
          <p className="text-body text-text-secondary">
            Create scheduled banners with CTAs, reorder, preview, then publish.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" className="min-h-11">
            <Link href="/admin/marketing">Homepage builder</Link>
          </Button>
          <Button asChild variant="outline" className="min-h-11">
            <Link href="/" target="_blank">
              View live site
            </Link>
          </Button>
        </div>
      </div>

      <BannerManager initialDraft={result} />
    </main>
  );
}

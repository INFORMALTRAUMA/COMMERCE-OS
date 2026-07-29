import Link from "next/link";

import { Button } from "@/components/ui/button";
import { HomepageBuilder } from "@/features/marketing/components";
import { getHomepageDraft } from "@/features/marketing/services";
import type { HomepageDraftView } from "@/features/marketing/types";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { AppError } from "@/lib/errors";

async function loadDraft(
  identity: AuthenticatedIdentity,
): Promise<HomepageDraftView | { error: string }> {
  try {
    return await getHomepageDraft(identity);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 403) {
      return { error: error.message };
    }
    throw error;
  }
}

/**
 * Admin homepage builder — business owners manage storefront without developers.
 */
export default async function AdminMarketingPage() {
  const identity = await requireAuthenticatedIdentity();
  const result = await loadDraft(identity);

  if ("error" in result) {
    return (
      <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
        <h1 className="text-page-title font-semibold text-text-primary">
          Homepage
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
            Homepage builder
          </h1>
          <p className="text-body text-text-secondary">
            Drag sections, edit content, preview, then publish to the live
            storefront.
          </p>
        </div>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/admin/marketing/banners">Banners</Link>
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/admin/marketing/spotlight">Spotlight</Link>
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/" target="_blank">
            View live site
          </Link>
        </Button>
      </div>

      <HomepageBuilder initialDraft={result} />
    </main>
  );
}

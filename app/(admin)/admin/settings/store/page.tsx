import Link from "next/link";

import { Button } from "@/components/ui/button";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { StoreSettingsEditor } from "@/features/settings/components";
import { getStoreSettings } from "@/features/settings/services";
import type { StoreSettingsView } from "@/features/settings/types";
import { AppError } from "@/lib/errors";

async function loadSettings(
  identity: AuthenticatedIdentity,
): Promise<StoreSettingsView | { error: string }> {
  try {
    return await getStoreSettings(identity);
  } catch (error) {
    if (
      error instanceof AppError &&
      (error.statusCode === 403 || error.statusCode === 503)
    ) {
      return { error: error.message };
    }
    throw error;
  }
}

export default async function StoreSettingsPage() {
  const identity = await requireAuthenticatedIdentity();
  const result = await loadSettings(identity);

  if ("error" in result) {
    return (
      <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
        <h1 className="text-page-title font-semibold text-text-primary">
          Store settings
        </h1>
        <p className="text-body text-text-secondary">{result.error}</p>
        <Button asChild variant="outline" className="min-h-11 w-fit">
          <Link href="/admin/settings">Back</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <h1 className="text-page-title font-semibold text-text-primary">
          Store settings
        </h1>
        <p className="text-body text-text-secondary">
          Business details, hours, tax, shipping, and email — organised for
          everyday store management.
        </p>
      </div>
      <StoreSettingsEditor initial={result} />
    </main>
  );
}

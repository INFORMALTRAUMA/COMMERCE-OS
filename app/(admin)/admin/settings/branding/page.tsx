import Link from "next/link";

import { Button } from "@/components/ui/button";
import { BrandingEditor } from "@/features/branding/components";
import { getBrandTheme } from "@/features/branding/services";
import type { BrandThemeView } from "@/features/branding/types";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { AppError } from "@/lib/errors";

async function loadTheme(
  identity: AuthenticatedIdentity,
): Promise<BrandThemeView | { error: string }> {
  try {
    return await getBrandTheme(identity);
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

export default async function BrandingSettingsPage() {
  const identity = await requireAuthenticatedIdentity();
  const result = await loadTheme(identity);

  if ("error" in result) {
    return (
      <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
        <h1 className="text-page-title font-semibold text-text-primary">
          Theme & branding
        </h1>
        <p className="text-body text-text-secondary">{result.error}</p>
        <Button asChild variant="outline" className="min-h-11 w-fit">
          <Link href="/admin">Back to dashboard</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="space-y-2">
        <h1 className="text-page-title font-semibold text-text-primary">
          Theme & branding
        </h1>
        <p className="text-body text-text-secondary">
          Logo, colours, typography, and button chrome — all driven by design
          tokens, not hardcoded values.
        </p>
      </div>
      <BrandingEditor initial={result} />
    </main>
  );
}

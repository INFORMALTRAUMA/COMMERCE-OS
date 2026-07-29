import Link from "next/link";

import { Button } from "@/components/ui/button";
import { BrandStyleTag } from "@/features/branding/components";
import {
  getBrandTheme,
  resolveBrandIdentity,
} from "@/features/branding/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";

/**
 * Full-page theme preview using the saved (persisted) brand tokens.
 */
export default async function BrandingPreviewPage() {
  const identity = await requireAuthenticatedIdentity();

  let theme;
  try {
    theme = await getBrandTheme(identity);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 403) {
      return (
        <main className="flex flex-1 flex-col gap-4 px-4 py-8">
          <p className="text-body text-text-secondary">{error.message}</p>
          <Button asChild variant="outline" className="min-h-11 w-fit">
            <Link href="/admin/settings/branding">Back</Link>
          </Button>
        </main>
      );
    }
    throw error;
  }

  const identityBrand = resolveBrandIdentity(theme);

  return (
    <main className="flex flex-1 flex-col">
      <BrandStyleTag theme={theme} />
      <div className="border-b border-border bg-warning/10 px-4 py-3 text-center text-caption text-text-primary">
        Theme preview — persisted tokens.{" "}
        <Link
          href="/admin/settings/branding"
          className="underline underline-offset-2"
        >
          Back to editor
        </Link>
      </div>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-12">
        <div className="space-y-2">
          <p className="text-page-title font-semibold text-text-primary">
            {identityBrand.displayName}
          </p>
          {identityBrand.tagline ? (
            <p className="text-body text-text-secondary">
              {identityBrand.tagline}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button className="min-h-11">Primary button</Button>
          <Button variant="outline" className="min-h-11">
            Outline
          </Button>
          <Button variant="ghost" className="min-h-11">
            Ghost
          </Button>
        </div>
        <div className="rounded-[var(--radius)] border border-border bg-surface p-6 shadow-sm">
          <p className="text-card-title font-semibold text-text-primary">
            Surface card
          </p>
          <p className="mt-2 text-body text-text-secondary">
            Colours, radius, and type come from CSS variables injected by your
            saved brand theme.
          </p>
        </div>
      </div>
    </main>
  );
}

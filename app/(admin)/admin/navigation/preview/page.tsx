import Link from "next/link";

import { Button } from "@/components/ui/button";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { NavigationPreviewChrome } from "@/features/navigation/components/storefront";
import {
  getNavigationPreview,
  placementLabel,
} from "@/features/navigation/services";
import type { NavigationPlacement } from "@/features/navigation/types";
import { AppError } from "@/lib/errors";

type PageProps = {
  searchParams: Promise<{ placement?: string }>;
};

export default async function NavigationPreviewPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const placement = (params.placement ?? "HEADER") as NavigationPlacement;
  const identity = await requireAuthenticatedIdentity();

  let preview;
  try {
    preview = await getNavigationPreview(identity, placement);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 403) {
      return (
        <main className="flex flex-1 flex-col gap-4 px-4 py-8">
          <p className="text-body text-text-secondary">{error.message}</p>
          <Button asChild variant="outline" className="min-h-11 w-fit">
            <Link href="/admin/navigation">Back</Link>
          </Button>
        </main>
      );
    }
    throw error;
  }

  return (
    <main className="flex flex-1 flex-col">
      <div className="border-b border-border bg-warning/10 px-4 py-3 text-center text-caption text-text-primary">
        Draft preview — {placementLabel(preview.placement)} — not live until
        publish.{" "}
        <Link
          href="/admin/navigation"
          className="underline underline-offset-2"
        >
          Back to editor
        </Link>
      </div>
      <NavigationPreviewChrome
        items={preview.items}
        placement={placementLabel(preview.placement)}
      />
    </main>
  );
}

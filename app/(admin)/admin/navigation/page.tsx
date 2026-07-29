import Link from "next/link";

import { Button } from "@/components/ui/button";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { NavigationManager } from "@/features/navigation/components";
import { getAllNavigationDrafts } from "@/features/navigation/services";
import type { NavigationMenuDraftView } from "@/features/navigation/types";
import { AppError } from "@/lib/errors";

async function loadDrafts(
  identity: AuthenticatedIdentity,
): Promise<NavigationMenuDraftView[] | { error: string }> {
  try {
    return await getAllNavigationDrafts(identity);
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

export default async function AdminNavigationPage() {
  const identity = await requireAuthenticatedIdentity();
  const result = await loadDrafts(identity);

  if ("error" in result) {
    return (
      <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
        <h1 className="text-page-title font-semibold text-text-primary">
          Navigation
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
      <div className="space-y-2">
        <h1 className="text-page-title font-semibold text-text-primary">
          Navigation management
        </h1>
        <p className="text-body text-text-secondary">
          Manage header, footer, and mobile menus with nested links, visibility,
          and drag-and-drop ordering.
        </p>
      </div>
      <NavigationManager initialDrafts={result} />
    </main>
  );
}

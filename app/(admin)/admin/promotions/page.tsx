import Link from "next/link";

import { Button } from "@/components/ui/button";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import type { AuthenticatedIdentity } from "@/features/identity/types";
import { PromotionsAdmin } from "@/features/promotions/components";
import { listPromotions } from "@/features/promotions/services";
import type { PromotionListResult } from "@/features/promotions/types";
import { AppError } from "@/lib/errors";

async function loadList(
  identity: AuthenticatedIdentity,
): Promise<PromotionListResult | { error: string }> {
  try {
    return await listPromotions(identity);
  } catch (error) {
    if (error instanceof AppError && (error.statusCode === 403 || error.statusCode === 503)) {
      return { error: error.message };
    }
    throw error;
  }
}

export default async function AdminPromotionsPage() {
  const identity = await requireAuthenticatedIdentity();
  const result = await loadList(identity);

  if ("error" in result) {
    return (
      <main className="flex flex-1 flex-col gap-6 px-4 py-8 md:px-8">
        <h1 className="text-page-title font-semibold text-text-primary">
          Promotions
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
          Promotions
        </h1>
        <p className="text-body text-text-secondary">
          Create coupons with percentage or fixed discounts, expiry, and usage
          limits.
        </p>
      </div>
      <PromotionsAdmin initial={result} />
    </main>
  );
}

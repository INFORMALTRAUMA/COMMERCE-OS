import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { PromotionForm } from "@/features/promotions/components";
import { getPromotion } from "@/features/promotions/services";
import { AppError } from "@/lib/errors";

type PageProps = {
  params: Promise<{ promotionId: string }>;
};

export default async function EditPromotionPage({ params }: PageProps) {
  const { promotionId } = await params;
  const identity = await requireAuthenticatedIdentity();

  let promotion;
  try {
    promotion = await getPromotion(identity, promotionId);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-page-title font-semibold text-text-primary">
          Edit promotion
        </h1>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/admin/promotions">Back</Link>
        </Button>
      </div>
      <PromotionForm initial={promotion} />
    </main>
  );
}

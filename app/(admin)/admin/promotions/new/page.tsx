import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PromotionForm } from "@/features/promotions/components";

export default function NewPromotionPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8 md:px-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-page-title font-semibold text-text-primary">
          Create promotion
        </h1>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/admin/promotions">Back</Link>
        </Button>
      </div>
      <PromotionForm />
    </main>
  );
}

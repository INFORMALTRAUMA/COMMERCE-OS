import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { appConfig } from "@/config/app.config";

export const metadata: Metadata = {
  title: "Wishlist",
  description: `Saved pieces at ${appConfig.name}.`,
};

/**
 * Wishlist — signature empty state until saved-items land.
 * The chrome icon needs a real destination; this keeps it honest.
 */
export default function WishlistPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-4 py-16 md:px-6">
      <p className="text-eyebrow text-text-secondary uppercase">Saved</p>
      <h1 className="font-display text-page-title font-semibold text-text-primary">
        Nothing saved yet
      </h1>
      <p className="max-w-md text-body text-text-secondary">
        Heart pieces while you browse and they will gather here — a quieter
        shortlist than the bag.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button asChild className="min-h-12">
          <Link href="/products">Browse the shop</Link>
        </Button>
        <Button asChild variant="outline" className="min-h-12">
          <Link href="/categories">Departments</Link>
        </Button>
      </div>
    </div>
  );
}

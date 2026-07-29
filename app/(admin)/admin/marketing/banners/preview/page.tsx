import Link from "next/link";

import { Button } from "@/components/ui/button";
import { BannerCarousel } from "@/features/marketing/components/banner-carousel";
import { getBannerPreview } from "@/features/marketing/services";
import { requireAuthenticatedIdentity } from "@/features/identity/services";
import { AppError } from "@/lib/errors";

/**
 * Draft banner preview — schedule-aware, not live until publish.
 */
export default async function AdminBannerPreviewPage() {
  const identity = await requireAuthenticatedIdentity();

  let banners;
  try {
    banners = await getBannerPreview(identity);
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 403) {
      return (
        <main className="flex flex-1 flex-col gap-4 px-4 py-8">
          <p className="text-body text-text-secondary">{error.message}</p>
          <Button asChild variant="outline" className="min-h-11 w-fit">
            <Link href="/admin/marketing/banners">Back</Link>
          </Button>
        </main>
      );
    }
    throw error;
  }

  return (
    <main className="flex flex-1 flex-col">
      <div className="border-b border-border bg-warning/10 px-4 py-3 text-center text-caption text-text-primary">
        Draft preview — not live until you publish.{" "}
        <Link
          href="/admin/marketing/banners"
          className="underline underline-offset-2"
        >
          Back to editor
        </Link>
      </div>
      {banners.banners.length === 0 ? (
        <p className="px-4 py-12 text-center text-body text-text-secondary">
          No enabled banners in schedule window.
        </p>
      ) : (
        <BannerCarousel banners={banners.banners} preview />
      )}
    </main>
  );
}

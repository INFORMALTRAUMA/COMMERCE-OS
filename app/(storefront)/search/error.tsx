"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function SearchError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 py-8">
      <h2 className="text-card-title font-semibold text-text-primary">
        Search unavailable
      </h2>
      <p className="max-w-md text-body text-text-secondary">
        {error.message || "We couldn’t run that search right now."}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={reset} className="min-h-11">
          Retry
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/products">Browse products</Link>
        </Button>
      </div>
    </div>
  );
}

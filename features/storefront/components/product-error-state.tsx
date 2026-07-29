"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";

type ProductErrorStateProps = {
  message?: string;
  resetHref?: string;
};

export function ProductErrorState({
  message = "We couldn’t load products right now.",
  resetHref = "/products",
}: ProductErrorStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-surface px-6 py-12">
      <h2 className="text-card-title font-semibold text-text-primary">
        Something went wrong
      </h2>
      <p className="max-w-md text-body text-text-secondary">{message}</p>
      <Button asChild variant="outline">
        <Link href={resetHref}>Try again</Link>
      </Button>
    </div>
  );
}

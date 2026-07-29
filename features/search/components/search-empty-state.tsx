import Link from "next/link";
import { SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

type SearchEmptyStateProps = {
  query?: string;
  onClearHistory?: () => void;
  showClearHistory?: boolean;
};

/**
 * Empty search results — actionable, mobile-friendly.
 */
export function SearchEmptyState({
  query,
  onClearHistory,
  showClearHistory = false,
}: SearchEmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-border bg-surface px-6 py-12">
      <SearchX className="size-8 text-text-secondary" aria-hidden />
      <div className="space-y-2">
        <h2 className="text-card-title font-semibold text-text-primary">
          No results{query ? ` for “${query}”` : ""}
        </h2>
        <p className="max-w-md text-body text-text-secondary">
          Check the spelling, try fewer words, or browse the catalogue.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/products">Browse products</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/categories">Browse categories</Link>
        </Button>
        {showClearHistory && onClearHistory ? (
          <Button type="button" variant="ghost" onClick={onClearHistory}>
            Clear search history
          </Button>
        ) : null}
      </div>
    </div>
  );
}

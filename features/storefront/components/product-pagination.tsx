import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

type ProductPaginationProps = {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
};

/**
 * Quiet editorial pagination — text + hairline active state, not chunky buttons.
 */
export function ProductPagination({
  page,
  totalPages,
  buildHref,
}: ProductPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).slice(
    Math.max(0, page - 3),
    Math.min(totalPages, page + 2),
  );

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between gap-3 border-t border-rule pt-3"
    >
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-disabled={page <= 1}
        tabIndex={page <= 1 ? -1 : undefined}
        className={cn(
          "inline-flex items-center gap-1 text-[0.6875rem] tracking-[0.08em] uppercase transition-colors duration-(--dur-tap) ease-brand",
          page <= 1
            ? "pointer-events-none text-text-secondary/40"
            : "text-text-secondary hover:text-text-primary",
        )}
      >
        <ChevronLeft className="size-3.5" strokeWidth={1.5} aria-hidden />
        Prev
      </Link>

      <ul className="flex items-center gap-0.5" role="list">
        {pages.map((pageNumber) => {
          const active = pageNumber === page;
          return (
            <li key={pageNumber}>
              <Link
                href={buildHref(pageNumber)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-w-7 items-center justify-center px-1.5 py-1 text-[0.75rem] tabular-nums transition-colors duration-(--dur-tap) ease-brand",
                  active
                    ? "font-medium text-text-primary underline decoration-text-primary underline-offset-4"
                    : "text-text-secondary hover:text-text-primary",
                )}
              >
                {pageNumber}
              </Link>
            </li>
          );
        })}
      </ul>

      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        aria-disabled={page >= totalPages}
        tabIndex={page >= totalPages ? -1 : undefined}
        className={cn(
          "inline-flex items-center gap-1 text-[0.6875rem] tracking-[0.08em] uppercase transition-colors duration-(--dur-tap) ease-brand",
          page >= totalPages
            ? "pointer-events-none text-text-secondary/40"
            : "text-text-secondary hover:text-text-primary",
        )}
      >
        Next
        <ChevronRight className="size-3.5" strokeWidth={1.5} aria-hidden />
      </Link>
    </nav>
  );
}

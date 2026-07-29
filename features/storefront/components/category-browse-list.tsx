import Image from "next/image";
import Link from "next/link";

import type { CategoryListItem } from "@/features/catalog/types";

type CategoryBrowseListProps = {
  categories: CategoryListItem[];
};

export function CategoryBrowseList({ categories }: CategoryBrowseListProps) {
  if (categories.length === 0) {
    return (
      <p className="text-body text-text-secondary">
        No categories are available yet.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <li key={category.id}>
          <Link
            href={`/categories/${category.slug}`}
            className="flex gap-4 rounded-2xl border border-border bg-surface p-3 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-surface-muted">
              {category.imageUrl ? (
                <Image
                  src={category.imageUrl}
                  alt={category.name}
                  fill
                  className="object-cover"
                  sizes="80px"
                  unoptimized={category.imageUrl.startsWith("/uploads/")}
                />
              ) : null}
            </div>
            <div className="min-w-0 self-center space-y-1">
              <p className="truncate font-medium text-text-primary">
                {category.name}
              </p>
              <p className="text-caption text-text-secondary">
                {category.productCount} products
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

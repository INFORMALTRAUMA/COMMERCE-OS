import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { CategoryListItem } from "@/features/catalog/types";

type CartEmptyStateProps = {
  categories?: CategoryListItem[];
};

/**
 * Empty cart — centered prompt only.
 */
export function CartEmptyState({ categories = [] }: CartEmptyStateProps) {
  const quickLinks = [
    { href: "/products", label: "Shop all" },
    ...categories.slice(0, 5).map((category) => ({
      href: `/categories/${category.slug}`,
      label: category.name,
    })),
  ];

  return (
    <section className="flex flex-col items-center border-t border-rule px-4 py-12 text-center md:py-16">
      <span className="mb-4 flex size-12 items-center justify-center rounded-full border border-rule bg-surface">
        <ShoppingBag
          className="size-5 text-text-primary"
          strokeWidth={1.5}
          aria-hidden
        />
      </span>
      <h2 className="text-xl font-semibold tracking-tight text-text-primary md:text-2xl">
        Your cart is empty
      </h2>
      <p className="mt-2 max-w-md text-sm text-text-secondary">
        Looks like you haven&apos;t added anything yet. Let&apos;s find
        something you&apos;ll love.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <Button asChild className="h-9 rounded-md px-5 text-sm">
          <Link href="/products">Browse collection</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-9 rounded-md border-text-primary px-5 text-sm"
        >
          <Link href="/categories">Explore categories</Link>
        </Button>
      </div>
      {quickLinks.length > 1 ? (
        <nav
          aria-label="Continue shopping"
          className="mt-6 flex max-w-xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5"
        >
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[0.6875rem] text-text-secondary underline-offset-4 transition-colors hover:text-text-primary hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </section>
  );
}

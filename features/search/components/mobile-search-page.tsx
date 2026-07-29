"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { SearchPanel } from "@/features/search/components/search-panel";

type MobileSearchPageClientProps = {
  initialQuery?: string;
};

/**
 * Full-page mobile-friendly search surface (also used as fallback).
 */
export function MobileSearchPageClient({
  initialQuery = "",
}: MobileSearchPageClientProps) {
  const router = useRouter();

  return (
    <SearchPanel
      initialQuery={initialQuery}
      autoFocus
      className="min-h-[50vh]"
      onSearchCommitted={(query) => {
        router.push(`/search?q=${encodeURIComponent(query)}`);
      }}
    />
  );
}

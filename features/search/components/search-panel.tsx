"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock, Search, X } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { searchConfig } from "@/config/search.config";
import {
  clearSearchHistory,
  pushSearchHistory,
  readSearchHistory,
  removeSearchHistoryItem,
} from "@/features/search/lib/search-history";
import type { SearchSuggestion } from "@/features/search/types";
import { ProductPrice } from "@/features/storefront/components/product-price";
import { cn } from "@/lib/utils";

type SuggestEnvelope = {
  success: boolean;
  data?: { suggestions: SearchSuggestion[] };
  error?: { message?: string };
};

type SearchPanelProps = {
  initialQuery?: string;
  autoFocus?: boolean;
  className?: string;
  /** Spotlight = Apple-style empty state with Shop by Need. */
  variant?: "default" | "spotlight";
  onClose?: () => void;
  /** Called after navigating / submitting a search */
  onSearchCommitted?: (query: string) => void;
};

function getClientHistory(): string[] {
  if (typeof window === "undefined") {
    return [];
  }
  return readSearchHistory();
}

/**
 * Instant search panel — suggestions, history, empty states.
 * Used by desktop popover and mobile sheet.
 */
export function SearchPanel({
  initialQuery = "",
  autoFocus = true,
  className,
  variant = "default",
  onClose,
  onSearchCommitted,
}: SearchPanelProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState(initialQuery);
  const [history, setHistory] = React.useState<string[]>(getClientHistory);
  const [suggestions, setSuggestions] = React.useState<SearchSuggestion[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [activeIndex, setActiveIndex] = React.useState(-1);

  const trimmed = query.trim();
  const canSuggest = trimmed.length >= searchConfig.minQueryLength;

  React.useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  React.useEffect(() => {
    if (!canSuggest) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      void (async () => {
        try {
          const response = await fetch(
            `/api/search/suggest?q=${encodeURIComponent(trimmed)}&limit=${searchConfig.suggestLimit}`,
            { signal: controller.signal },
          );
          const payload = (await response.json()) as SuggestEnvelope;
          if (!payload.success) {
            setError(payload.error?.message ?? "Search failed");
            setSuggestions([]);
            return;
          }
          setSuggestions(payload.data?.suggestions ?? []);
          setActiveIndex(-1);
        } catch (err) {
          if ((err as Error).name === "AbortError") {
            return;
          }
          setError("Search failed");
          setSuggestions([]);
        } finally {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        }
      })();
    }, searchConfig.debounceMs);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [canSuggest, trimmed]);

  const visibleSuggestions = canSuggest ? suggestions : [];
  const showHistory = !canSuggest && history.length > 0;
  const showEmptySuggestions =
    canSuggest && !loading && !error && visibleSuggestions.length === 0;

  function commitSearch(value: string) {
    const next = value.trim();
    if (!next) {
      return;
    }
    setHistory(pushSearchHistory(next));
    if (onSearchCommitted) {
      onSearchCommitted(next);
      onClose?.();
      return;
    }
    onClose?.();
    window.location.assign(`/search?q=${encodeURIComponent(next)}`);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    const options = showHistory
      ? history
      : visibleSuggestions.map((item) => item.label);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(options.length - 1, index + 1));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(-1, index - 1));
      return;
    }
    if (event.key === "Escape") {
      onClose?.();
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && options[activeIndex]) {
        if (showHistory) {
          commitSearch(options[activeIndex]!);
          return;
        }
        const suggestion = visibleSuggestions[activeIndex];
        if (suggestion?.type === "product" && suggestion.slug) {
          setHistory(pushSearchHistory(suggestion.label));
          onClose?.();
          window.location.assign(`/products/${suggestion.slug}`);
          return;
        }
        commitSearch(suggestion?.label ?? query);
        return;
      }
      commitSearch(query);
    }
  }

  const showNeeds = variant === "spotlight" && !canSuggest;

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        variant === "spotlight" && "p-3 md:p-4",
        className,
      )}
    >
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-text-secondary"
          aria-hidden
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={
            variant === "spotlight"
              ? "Shop by need, product, or room…"
              : "Search products"
          }
          aria-label="Search the store"
          aria-autocomplete="list"
          aria-controls="search-suggestions"
          aria-activedescendant={
            activeIndex >= 0 ? `search-option-${activeIndex}` : undefined
          }
          className={cn(
            "h-12 w-full border-0 bg-transparent pr-20 pl-10 text-body text-text-primary outline-none placeholder:text-text-secondary",
            variant === "spotlight"
              ? "rounded-none focus-visible:ring-0"
              : "rounded-xl border border-border bg-surface focus-visible:ring-2 focus-visible:ring-ring",
          )}
          autoComplete="off"
          enterKeyHint="search"
        />
        <div className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1.5">
          {query ? (
            <button
              type="button"
              className="pointer-events-auto inline-flex size-8 items-center justify-center rounded-md text-text-secondary hover:bg-surface-muted"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
            >
              <X className="size-4" aria-hidden />
            </button>
          ) : (
            <kbd className="hidden rounded-md border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[0.6875rem] text-text-secondary sm:inline">
              esc
            </kbd>
          )}
        </div>
      </div>

      {variant === "spotlight" ? (
        <div className="border-t border-rule" aria-hidden />
      ) : null}

      <div
        id="search-suggestions"
        role="listbox"
        aria-label="Search suggestions"
        className="min-h-0 flex-1 overflow-y-auto"
      >
        {showHistory ? (
          <div className="space-y-1">
            <div className="flex items-center justify-between px-1">
              <p className="text-caption font-medium text-text-secondary">
                Recent searches
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-caption"
                onClick={() => {
                  clearSearchHistory();
                  setHistory([]);
                }}
              >
                Clear
              </Button>
            </div>
            <ul className="space-y-0.5">
              {history.map((item, index) => (
                <li key={item}>
                  <div
                    id={`search-option-${index}`}
                    role="option"
                    aria-selected={activeIndex === index}
                    className={cn(
                      "flex items-center gap-2 rounded-xl px-2 py-2",
                      activeIndex === index && "bg-surface-muted",
                    )}
                  >
                    <button
                      type="button"
                      className="flex min-h-11 flex-1 items-center gap-3 text-left text-body text-text-primary"
                      onClick={() => commitSearch(item)}
                      onMouseEnter={() => setActiveIndex(index)}
                    >
                      <Clock
                        className="size-4 shrink-0 text-text-secondary"
                        aria-hidden
                      />
                      <span className="line-clamp-1">{item}</span>
                    </button>
                    <button
                      type="button"
                      className="inline-flex size-9 items-center justify-center rounded-lg text-text-secondary hover:bg-surface"
                      aria-label={`Remove ${item} from history`}
                      onClick={() => setHistory(removeSearchHistoryItem(item))}
                    >
                      <X className="size-3.5" aria-hidden />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {showNeeds ? (
          <div className={cn("space-y-2 px-1 pb-1", showHistory && "mt-3")}>
            <p className="px-1 text-caption font-medium tracking-tight text-text-secondary">
              Shop by need
            </p>
            <ul className="grid gap-1 sm:grid-cols-2">
              {searchConfig.shopByNeed.map((need) => (
                <li key={need.label}>
                  <Link
                    href={need.href}
                    className="flex min-h-11 flex-col justify-center rounded-lg px-3 py-2 text-left transition-colors duration-(--dur-tap) ease-brand hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    onClick={() => onClose?.()}
                  >
                    <span className="text-body font-medium text-text-primary">
                      {need.label}
                    </span>
                    <span className="text-caption text-text-secondary">
                      {need.hint}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {canSuggest && loading ? (
          <div className="flex items-center gap-2 px-1 py-3 text-caption text-text-secondary">
            <Spinner className="size-4" label="Searching" />
            Searching…
          </div>
        ) : null}

        {error ? (
          <p className="px-1 py-3 text-caption text-error" role="alert">
            {error}
          </p>
        ) : null}

        {!loading && visibleSuggestions.length > 0 ? (
          <ul className="space-y-0.5">
            {visibleSuggestions.map((suggestion, index) => (
              <li
                key={`${suggestion.type}-${suggestion.productId ?? suggestion.label}`}
              >
                <Link
                  id={`search-option-${index}`}
                  role="option"
                  aria-selected={activeIndex === index}
                  href={
                    suggestion.slug
                      ? `/products/${suggestion.slug}`
                      : `/search?q=${encodeURIComponent(suggestion.label)}`
                  }
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-xl px-2 py-2 text-body text-text-primary hover:bg-surface-muted",
                    activeIndex === index && "bg-surface-muted",
                  )}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => {
                    setHistory(pushSearchHistory(suggestion.label));
                    onClose?.();
                  }}
                >
                  <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                    {suggestion.imageUrl ? (
                      <Image
                        src={suggestion.imageUrl}
                        alt=""
                        fill
                        sizes="44px"
                        className="object-cover"
                        unoptimized={suggestion.imageUrl.startsWith("/uploads/")}
                      />
                    ) : (
                      <Search
                        className="absolute inset-0 m-auto size-4 text-text-secondary"
                        aria-hidden
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 font-medium">{suggestion.label}</p>
                    {suggestion.priceAmount != null ? (
                      <ProductPrice
                        priceAmount={suggestion.priceAmount}
                        compareAtAmount={suggestion.compareAtAmount}
                        size="xs"
                      />
                    ) : null}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        {showEmptySuggestions ? (
          <div className="space-y-3 px-1 py-4">
            <p className="text-body text-text-secondary">
              No matches for “{trimmed}”.
            </p>
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={() => commitSearch(query)}
            >
              Search anyway
            </Button>
          </div>
        ) : null}

        {canSuggest && visibleSuggestions.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            className="mt-2 min-h-11 w-full justify-start"
            onClick={() => commitSearch(query)}
          >
            See all results for “{trimmed}”
          </Button>
        ) : null}
      </div>
    </div>
  );
}

import { searchConfig } from "@/config/search.config";

const STORAGE_KEY = searchConfig.historyStorageKey;

/**
 * Client-only search history (localStorage). Not server-persisted.
 */
export function readSearchHistory(): string[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, searchConfig.historyLimit);
  } catch {
    return [];
  }
}

export function pushSearchHistory(query: string): string[] {
  const normalized = query.trim();
  if (!normalized) {
    return readSearchHistory();
  }
  const next = [
    normalized,
    ...readSearchHistory().filter(
      (item) => item.toLowerCase() !== normalized.toLowerCase(),
    ),
  ].slice(0, searchConfig.historyLimit);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota / private mode failures.
  }
  return next;
}

export function clearSearchHistory(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function removeSearchHistoryItem(query: string): string[] {
  const next = readSearchHistory().filter(
    (item) => item.toLowerCase() !== query.trim().toLowerCase(),
  );
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

/**
 * Text normalisation + typo-tolerant scoring for the Postgres provider.
 * Meilisearch will own ranking when swapped in — keep this module provider-local.
 */

export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(value: string): string[] {
  const normalized = normalizeSearchText(value);
  if (!normalized) {
    return [];
  }
  return normalized.split(" ").filter(Boolean);
}

/** Classic Levenshtein distance — small strings only (product names / tokens). */
export function levenshtein(a: string, b: string): number {
  if (a === b) {
    return 0;
  }
  if (a.length === 0) {
    return b.length;
  }
  if (b.length === 0) {
    return a.length;
  }

  const rows = a.length + 1;
  const cols = b.length + 1;
  const matrix: number[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 0),
  );

  for (let i = 0; i < rows; i += 1) {
    matrix[i]![0] = i;
  }
  for (let j = 0; j < cols; j += 1) {
    matrix[0]![j] = j;
  }

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i]![j] = Math.min(
        matrix[i - 1]![j]! + 1,
        matrix[i]![j - 1]! + 1,
        matrix[i - 1]![j - 1]! + cost,
      );
    }
  }

  return matrix[a.length]![b.length]!;
}

export function allowedTypoDistance(
  tokenLength: number,
  maxDistance: number,
): number {
  if (tokenLength <= 2) {
    return 0;
  }
  if (tokenLength <= 4) {
    return Math.min(1, maxDistance);
  }
  return maxDistance;
}

export type ScoreResult = {
  score: number;
  matchedOn: "name" | "sku" | "slug" | "description" | "fuzzy";
};

type ScoreableDocument = {
  name: string;
  slug: string;
  description: string | null;
  skuTokens: string[];
};

/**
 * Rank a document against a query. Higher is better. 0 = no match.
 */
export function scoreDocument(
  document: ScoreableDocument,
  query: string,
  typoMaxDistance: number,
): ScoreResult | null {
  const q = normalizeSearchText(query);
  if (!q) {
    return null;
  }

  const name = normalizeSearchText(document.name);
  const slug = normalizeSearchText(document.slug.replace(/-/g, " "));
  const description = normalizeSearchText(document.description ?? "");
  const skus = document.skuTokens.map(normalizeSearchText).filter(Boolean);
  const queryTokens = tokenize(q);
  const nameTokens = tokenize(name);

  if (name === q) {
    return { score: 100, matchedOn: "name" };
  }
  if (skus.some((sku) => sku === q)) {
    return { score: 96, matchedOn: "sku" };
  }
  if (name.startsWith(q)) {
    return { score: 92, matchedOn: "name" };
  }
  if (name.includes(q)) {
    return { score: 84, matchedOn: "name" };
  }
  if (skus.some((sku) => sku.includes(q))) {
    return { score: 80, matchedOn: "sku" };
  }
  if (slug.includes(q)) {
    return { score: 72, matchedOn: "slug" };
  }

  let tokenHits = 0;
  for (const qt of queryTokens) {
    if (nameTokens.some((nt) => nt === qt || nt.startsWith(qt))) {
      tokenHits += 1;
    }
  }
  if (tokenHits > 0 && tokenHits === queryTokens.length) {
    return { score: 68 + Math.min(8, tokenHits), matchedOn: "name" };
  }
  if (tokenHits > 0) {
    return { score: 55 + tokenHits * 3, matchedOn: "name" };
  }

  let fuzzyHits = 0;
  for (const qt of queryTokens) {
    const allowed = allowedTypoDistance(qt.length, typoMaxDistance);
    if (allowed === 0) {
      continue;
    }
    const matched = nameTokens.some(
      (nt) => Math.abs(nt.length - qt.length) <= allowed && levenshtein(nt, qt) <= allowed,
    );
    if (matched) {
      fuzzyHits += 1;
    }
  }
  if (fuzzyHits > 0) {
    return {
      score: 40 + fuzzyHits * 8,
      matchedOn: "fuzzy",
    };
  }

  if (description.includes(q)) {
    return { score: 28, matchedOn: "description" };
  }

  return null;
}

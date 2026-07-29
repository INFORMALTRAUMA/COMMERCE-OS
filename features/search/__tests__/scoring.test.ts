import { describe, expect, it } from "vitest";

import {
  allowedTypoDistance,
  levenshtein,
  normalizeSearchText,
  scoreDocument,
} from "@/features/search/lib/scoring";

describe("normalizeSearchText", () => {
  it("lowercases and strips punctuation", () => {
    expect(normalizeSearchText("  Café-Mug!! ")).toBe("cafe-mug");
  });
});

describe("levenshtein", () => {
  it("measures edits", () => {
    expect(levenshtein("kitten", "sitting")).toBe(3);
    expect(levenshtein("shirt", "shrit")).toBe(2);
    expect(levenshtein("tee", "tee")).toBe(0);
  });
});

describe("allowedTypoDistance", () => {
  it("tightens distance for short tokens", () => {
    expect(allowedTypoDistance(2, 2)).toBe(0);
    expect(allowedTypoDistance(4, 2)).toBe(1);
    expect(allowedTypoDistance(6, 2)).toBe(2);
  });
});

describe("scoreDocument", () => {
  const doc = {
    name: "Classic Cotton Shirt",
    slug: "classic-cotton-shirt",
    description: "Soft everyday tee alternative",
    skuTokens: ["CCS-001"],
  };

  it("scores exact name highest", () => {
    const result = scoreDocument(doc, "Classic Cotton Shirt", 2);
    expect(result?.matchedOn).toBe("name");
    expect(result?.score).toBe(100);
  });

  it("matches SKU", () => {
    const result = scoreDocument(doc, "CCS-001", 2);
    expect(result?.matchedOn).toBe("sku");
  });

  it("tolerates typos in name tokens", () => {
    const result = scoreDocument(doc, "shrit", 2);
    expect(result?.matchedOn).toBe("fuzzy");
    expect(result?.score).toBeGreaterThan(0);
  });

  it("returns null when unrelated", () => {
    expect(scoreDocument(doc, "zzzzzzz", 2)).toBeNull();
  });
});

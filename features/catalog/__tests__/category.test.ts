import { describe, expect, it } from "vitest";

import { PERMISSIONS } from "@/config/constants";
import {
  buildCategoryTree,
  slugifyCategoryName,
  softDeletedSlug,
  wouldCreateCategoryCycle,
} from "@/features/catalog/lib/category-helpers";
import { assertCategoryPermission } from "@/features/catalog/services/category-permissions";
import {
  parseCreateCategory,
  parseListCategories,
  parseReorderCategories,
} from "@/features/catalog/validation/category";
import { ForbiddenError } from "@/lib/errors";

describe("slugifyCategoryName", () => {
  it("creates URL-safe slugs", () => {
    expect(slugifyCategoryName("Home & Living!")).toBe("home-living");
  });

  it("trims and collapses separators", () => {
    expect(slugifyCategoryName("  Soft   Goods  ")).toBe("soft-goods");
  });
});

describe("softDeletedSlug", () => {
  it("frees the original slug while keeping uniqueness", () => {
    expect(softDeletedSlug("apparel", "clxyz123")).toBe(
      "apparel__del__clxyz123",
    );
  });
});

describe("wouldCreateCategoryCycle", () => {
  it("blocks self-parenting", () => {
    expect(wouldCreateCategoryCycle("a", "a", new Set())).toBe(true);
  });

  it("blocks parenting under a descendant", () => {
    expect(wouldCreateCategoryCycle("a", "c", new Set(["b", "c"]))).toBe(true);
  });

  it("allows a valid parent", () => {
    expect(wouldCreateCategoryCycle("a", "root", new Set(["b"]))).toBe(false);
  });
});

describe("buildCategoryTree", () => {
  it("nests children under parents", () => {
    const tree = buildCategoryTree([
      { id: "1", parentId: null, name: "Root" },
      { id: "2", parentId: "1", name: "Child" },
      { id: "3", parentId: null, name: "Other" },
    ]);

    expect(tree).toHaveLength(2);
    expect(tree[0]?.children).toHaveLength(1);
    expect(tree[0]?.children[0]?.id).toBe("2");
  });
});

describe("parseCreateCategory", () => {
  it("accepts a valid category payload", () => {
    const category = parseCreateCategory({
      name: "Apparel",
      isActive: true,
    });

    expect(category.name).toBe("Apparel");
    expect(category.isActive).toBe(true);
  });

  it("rejects empty names", () => {
    expect(() => parseCreateCategory({ name: "   " })).toThrow();
  });

  it("rejects invalid slugs", () => {
    expect(() =>
      parseCreateCategory({ name: "Ok", slug: "Bad Slug" }),
    ).toThrow();
  });
});

describe("parseListCategories", () => {
  it("applies search and pagination defaults", () => {
    const filters = parseListCategories({ query: "home" });
    expect(filters.query).toBe("home");
    expect(filters.page).toBe(1);
    expect(filters.includeDeleted).toBe(false);
  });
});

describe("parseReorderCategories", () => {
  it("requires ordered sibling ids", () => {
    expect(() =>
      parseReorderCategories({
        parentId: null,
        orderedIds: [],
      }),
    ).toThrow();
  });
});

describe("assertCategoryPermission", () => {
  it("allows owners to create categories", () => {
    expect(() =>
      assertCategoryPermission("OWNER", PERMISSIONS.CATEGORY_CREATE),
    ).not.toThrow();
  });

  it("blocks customers from mutating categories", () => {
    expect(() =>
      assertCategoryPermission("CUSTOMER", PERMISSIONS.CATEGORY_CREATE),
    ).toThrow(ForbiddenError);
  });
});

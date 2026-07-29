import { describe, expect, it } from "vitest";

import {
  formatMoneyMinor,
  slugifyProductName,
} from "@/features/catalog/lib/product-helpers";
import { assertProductPermission } from "@/features/catalog/services/product-permissions";
import {
  parseCreateProduct,
  parseListProducts,
} from "@/features/catalog/validation";
import { ForbiddenError } from "@/lib/errors";
import { PERMISSIONS } from "@/config/constants";

describe("slugifyProductName", () => {
  it("creates URL-safe slugs", () => {
    expect(slugifyProductName("Blue Cotton Shirt!")).toBe("blue-cotton-shirt");
  });

  it("trims and collapses separators", () => {
    expect(slugifyProductName("  Soft   Towel  ")).toBe("soft-towel");
  });
});

describe("formatMoneyMinor", () => {
  it("formats paise as INR", () => {
    expect(formatMoneyMinor(49900, "INR", "en-IN")).toContain("499");
  });
});

describe("parseCreateProduct", () => {
  it("accepts a valid product payload", () => {
    const product = parseCreateProduct({
      name: "Ceramic Mug",
      priceAmount: 35000,
      status: "ACTIVE",
    });

    expect(product.name).toBe("Ceramic Mug");
    expect(product.priceAmount).toBe(35000);
    expect(product.status).toBe("ACTIVE");
  });

  it("rejects negative prices", () => {
    expect(() =>
      parseCreateProduct({
        name: "Broken",
        priceAmount: -1,
      }),
    ).toThrow();
  });

  it("rejects empty names", () => {
    expect(() =>
      parseCreateProduct({
        name: "   ",
        priceAmount: 100,
      }),
    ).toThrow();
  });
});

describe("parseListProducts", () => {
  it("applies search and pagination defaults", () => {
    const filters = parseListProducts({ query: "mug" });
    expect(filters.query).toBe("mug");
    expect(filters.page).toBe(1);
    expect(filters.pageSize).toBe(20);
  });
});

describe("assertProductPermission", () => {
  it("allows owners to create products", () => {
    expect(() =>
      assertProductPermission("OWNER", PERMISSIONS.PRODUCT_CREATE),
    ).not.toThrow();
  });

  it("blocks customers from mutating products", () => {
    expect(() =>
      assertProductPermission("CUSTOMER", PERMISSIONS.PRODUCT_CREATE),
    ).toThrow(ForbiddenError);
  });
});

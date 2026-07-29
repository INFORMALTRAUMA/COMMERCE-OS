import { describe, expect, it } from "vitest";

import { PERMISSIONS } from "@/config/constants";
import {
  applyOnHandDelta,
  applyRelease,
  applyReserve,
  applySaleFromReserved,
  availableStock,
  isLowStock,
} from "@/features/inventory/lib/stock-math";
import { assertInventoryPermission } from "@/features/inventory/services/inventory-permissions";
import {
  parseAdjustStock,
  parseListInventory,
} from "@/features/inventory/validation";
import { ForbiddenError } from "@/lib/errors";

describe("availableStock", () => {
  it("subtracts reserved from on-hand", () => {
    expect(availableStock(10, 3)).toBe(7);
  });
});

describe("applyOnHandDelta", () => {
  it("increases on-hand", () => {
    expect(applyOnHandDelta(5, 1, 4)).toEqual({
      onHand: 9,
      reserved: 1,
      available: 8,
    });
  });

  it("rejects negative on-hand", () => {
    expect(() => applyOnHandDelta(2, 0, -3)).toThrow();
  });

  it("rejects reserved exceeding on-hand after decrease", () => {
    expect(() => applyOnHandDelta(5, 4, -2)).toThrow();
  });
});

describe("applyReserve / applyRelease", () => {
  it("reserves from available", () => {
    expect(applyReserve(10, 2, 3)).toEqual({
      onHand: 10,
      reserved: 5,
      available: 5,
    });
  });

  it("blocks over-reserve", () => {
    expect(() => applyReserve(5, 2, 4)).toThrow();
  });

  it("releases reserved stock", () => {
    expect(applyRelease(10, 4, 2)).toEqual({
      onHand: 10,
      reserved: 2,
      available: 8,
    });
  });
});

describe("applySaleFromReserved", () => {
  it("commits reserved units", () => {
    expect(applySaleFromReserved(10, 4, 3)).toEqual({
      onHand: 7,
      reserved: 1,
      available: 6,
    });
  });
});

describe("isLowStock", () => {
  it("uses available against threshold", () => {
    expect(isLowStock(5, 2, 4)).toBe(true);
    expect(isLowStock(10, 1, 4)).toBe(false);
    expect(isLowStock(1, 0, null)).toBe(false);
  });
});

describe("parseAdjustStock", () => {
  it("accepts a valid adjustment", () => {
    const parsed = parseAdjustStock({
      quantityChange: 5,
      reason: "Restock",
    });
    expect(parsed.quantityChange).toBe(5);
    expect(parsed.type).toBe("ADJUSTMENT");
  });

  it("rejects zero change", () => {
    expect(() =>
      parseAdjustStock({ quantityChange: 0, reason: "noop" }),
    ).toThrow();
  });
});

describe("parseListInventory", () => {
  it("defaults pagination", () => {
    const filters = parseListInventory({ query: "SKU-1" });
    expect(filters.query).toBe("SKU-1");
    expect(filters.page).toBe(1);
  });
});

describe("assertInventoryPermission", () => {
  it("allows inventory role to adjust", () => {
    expect(() =>
      assertInventoryPermission("INVENTORY", PERMISSIONS.INVENTORY_ADJUST),
    ).not.toThrow();
  });

  it("blocks customers", () => {
    expect(() =>
      assertInventoryPermission("CUSTOMER", PERMISSIONS.INVENTORY_VIEW),
    ).toThrow(ForbiddenError);
  });
});

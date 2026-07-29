import { products } from "./products";
import type { InventoryItemSeed } from "./types";

export const warehouse = {
  code: "DEFAULT",
  name: "Lower Parel Fulfilment",
  isDefault: true,
  isActive: true,
} as const;

/**
 * Explicit inventory overrides — everything else uses product.defaultOnHand.
 * Includes low-stock, OOS, reserved (pending payment), and overstock edge cases.
 */
export const inventoryOverrides: InventoryItemSeed[] = [
  {
    productSlug: "low-stock-bud-vase",
    variantSku: "KC-VASE-BUD-SPK",
    onHand: 2,
    reserved: 0,
    lowStockThreshold: 5,
  },
  {
    productSlug: "out-of-stock-tray",
    variantSku: "KC-TRAY-MAR-L",
    onHand: 0,
    reserved: 0,
    lowStockThreshold: 3,
  },
  {
    productSlug: "archive-indigo-napkins",
    variantSku: "KC-NAP-IND-4",
    onHand: 3,
    reserved: 1,
    lowStockThreshold: 5,
  },
  {
    productSlug: "brass-arc-table-lamp",
    variantSku: "KC-LAMP-ARC-BRASS",
    onHand: 12,
    reserved: 2,
    lowStockThreshold: 4,
  },
  {
    productSlug: "oak-nesting-side-tables",
    variantSku: "KC-TABLE-NEST-OAK",
    onHand: 8,
    reserved: 1,
    lowStockThreshold: 2,
  },
  {
    productSlug: "coastal-linen-duvet",
    variantSku: "KC-DUV-COA-Q-SAGE",
    onHand: 5,
    reserved: 0,
    lowStockThreshold: 4,
  },
  {
    productSlug: "premium-cashmere-throw",
    variantSku: "KC-THR-CASH-IVORY",
    onHand: 4,
    reserved: 0,
    lowStockThreshold: 2,
  },
  {
    productSlug: "everyday-cotton-napkins",
    variantSku: "KC-NAP-COT-6",
    onHand: 80,
    reserved: 0,
    lowStockThreshold: 15,
  },
];

/** Flatten defaults + overrides for seeders */
export function buildInventorySeeds(): InventoryItemSeed[] {
  const overrideKeys = new Set(
    inventoryOverrides.map((i) => `${i.productSlug}::${i.variantSku}`),
  );
  const fromProducts: InventoryItemSeed[] = [];

  for (const product of products) {
    if (product.status === "DRAFT" || product.status === "ARCHIVED") {
      for (const variant of product.variants) {
        fromProducts.push({
          productSlug: product.slug,
          variantSku: variant.sku,
          onHand: 0,
          reserved: 0,
          lowStockThreshold: null,
          trackInventory: true,
        });
      }
      continue;
    }
    for (const variant of product.variants) {
      const key = `${product.slug}::${variant.sku}`;
      if (overrideKeys.has(key)) continue;
      fromProducts.push({
        productSlug: product.slug,
        variantSku: variant.sku,
        onHand: product.defaultOnHand ?? 20,
        reserved: 0,
        lowStockThreshold: 5,
        trackInventory: true,
      });
    }
  }

  return [...fromProducts, ...inventoryOverrides];
}

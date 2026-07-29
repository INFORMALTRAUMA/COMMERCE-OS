import { unsplash } from "../constants";
import type { ProductSeed } from "../types";

const PALETTES = [
  "Sand",
  "Sage",
  "Ink",
  "Clay",
  "Ivory",
  "Slate",
  "Moss",
  "Rust",
] as const;

const FORMS = [
  { noun: "Bowl", base: 899_00, categorySlugs: ["tableware", "ceramics"] },
  { noun: "Plate", base: 1_099_00, categorySlugs: ["tableware", "ceramics"] },
  { noun: "Mug", base: 699_00, categorySlugs: ["ceramics"] },
  { noun: "Throw", base: 3_499_00, categorySlugs: ["linen-bedding"] },
  { noun: "Cushion", base: 1_799_00, categorySlugs: ["linen-bedding"] },
  { noun: "Candle", base: 799_00, categorySlugs: ["scent-candles"] },
  { noun: "Lamp", base: 4_299_00, categorySlugs: ["lighting"] },
  { noun: "Tray", base: 2_299_00, categorySlugs: ["furniture-accents"] },
] as const;

const IMAGE_POOL = [
  unsplash("photo-1578749556568-bc2c40e68b61", 800),
  unsplash("photo-1522771739844-6a9f6d5f14af", 800),
  unsplash("photo-1540932239986-30128078f3c5", 800),
  unsplash("photo-1608571423902-eed4a5ad8108", 800),
  unsplash("photo-1555041469-a586c61ea9bc", 800),
  unsplash("photo-1610701596007-11502861dcfa", 800),
];

/**
 * Procedural high-volume catalog for pagination / search / filter stress tests.
 * Deterministic naming — safe to regenerate.
 */
export function buildHighVolumeProducts(count = 80): ProductSeed[] {
  const items: ProductSeed[] = [];
  for (let i = 1; i <= count; i += 1) {
    const form = FORMS[(i - 1) % FORMS.length]!;
    const palette = PALETTES[(i - 1) % PALETTES.length]!;
    const skuNum = String(i).padStart(3, "0");
    const priceJitter = ((i * 37) % 9) * 10_000;
    items.push({
      slug: `studio-${form.noun.toLowerCase()}-${palette.toLowerCase()}-${skuNum}`,
      name: `Studio ${form.noun} — ${palette}`,
      description: `Kiln & Cotton studio ${form.noun.toLowerCase()} in ${palette.toLowerCase()}. Small-batch finish; colour may vary slightly between firings.`,
      status: i % 17 === 0 ? "DRAFT" : "ACTIVE",
      categorySlugs: [...form.categorySlugs],
      defaultOnHand: 10 + (i % 40),
      variants: [
        {
          sku: `KC-HV-${form.noun.slice(0, 3).toUpperCase()}-${skuNum}`,
          name: palette,
          priceAmount: form.base + priceJitter,
          compareAtAmount: i % 5 === 0 ? form.base + priceJitter + 50_000 : null,
          isDefault: true,
        },
      ],
      images: [
        {
          url: IMAGE_POOL[(i - 1) % IMAGE_POOL.length]!,
          alt: `Studio ${form.noun} in ${palette}`,
          isPrimary: true,
        },
      ],
    });
  }
  return items;
}

export const highVolumeProducts = buildHighVolumeProducts(80);

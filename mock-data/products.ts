import { unsplash } from "./constants";
import type { ProductSeed } from "./types";

/**
 * Core catalog — realistic INR pricing in minor units (paise).
 * Mix of ACTIVE / DRAFT / ARCHIVED, single + multi-variant, sale prices.
 */
export const products: ProductSeed[] = [
  {
    slug: "river-stone-dinner-plate",
    name: "River Stone Dinner Plate",
    description:
      "A wide, slightly irregular rim with a speckled grey glaze. Microwave and dishwasher safe. Sold individually — collect a set over time.",
    status: "ACTIVE",
    categorySlugs: ["tableware", "ceramics"],
    defaultOnHand: 48,
    variants: [
      {
        sku: "KC-PLATE-RS-26",
        name: "26 cm",
        priceAmount: 129_900,
        compareAtAmount: 149_900,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1578749556568-bc2c40e68b61", 1000),
        alt: "River Stone dinner plate on linen",
        isPrimary: true,
      },
      {
        url: unsplash("photo-1610701596007-11502861dcfa", 1000),
        alt: "Stoneware place setting with nesting bowls",
      },
    ],
  },
  {
    slug: "monsoon-bowl-set",
    name: "Monsoon Bowl Set",
    description:
      "Four nesting bowls in a rain-washed celadon. Ideal for dals, salads, and leftover nights. Gift-boxed with kraft tissue.",
    status: "ACTIVE",
    categorySlugs: ["tableware", "gifting"],
    defaultOnHand: 22,
    variants: [
      {
        sku: "KC-BOWL-MON-4",
        name: "Set of 4",
        priceAmount: 349_900,
        compareAtAmount: null,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1610701596007-11502861dcfa", 1000),
        alt: "Celadon ceramic bowls stacked",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "amber-serve-platter",
    name: "Amber Serve Platter",
    description:
      "Oval stoneware platter with a honey glaze that pools at the rim. Serves 6–8 as a centrepiece for thalis or cheese.",
    status: "ACTIVE",
    categorySlugs: ["tableware", "ceramics"],
    defaultOnHand: 14,
    variants: [
      {
        sku: "KC-PLAT-AMB-L",
        name: "Large",
        priceAmount: 279_900,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1578749556568-bc2c40e68b61", 1000),
        alt: "Honey-glazed stoneware serving piece",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "coastal-linen-duvet",
    name: "Coastal Linen Duvet Cover",
    description:
      "European flax, stonewashed for immediate softness. Gets better with every wash. Envelope closure, no ironing required.",
    status: "ACTIVE",
    categorySlugs: ["linen-bedding"],
    defaultOnHand: 18,
    variants: [
      {
        sku: "KC-DUV-COA-Q-SAND",
        name: "Queen / Sand",
        priceAmount: 899_900,
        compareAtAmount: 999_900,
        isDefault: true,
      },
      {
        sku: "KC-DUV-COA-Q-SAGE",
        name: "Queen / Sage",
        priceAmount: 899_900,
        compareAtAmount: 999_900,
        isDefault: false,
      },
      {
        sku: "KC-DUV-COA-K-SAND",
        name: "King / Sand",
        priceAmount: 1_049_900,
        isDefault: false,
      },
      {
        sku: "KC-DUV-COA-K-SAGE",
        name: "King / Sage",
        priceAmount: 1_049_900,
        isDefault: false,
      },
    ],
    images: [
      {
        url: unsplash("photo-1522771739844-6a9f6d5f14af", 1000),
        alt: "Coastal linen duvet in sand",
        isPrimary: true,
      },
      {
        url: unsplash("photo-1631049307264-da0ec9d70304", 1000),
        alt: "Linen bedding close-up texture",
      },
    ],
  },
  {
    slug: "midnight-pillowcase-pair",
    name: "Midnight Pillowcase Pair",
    description:
      "Charcoal linen pillowcases with a deep indigo undertone. Sold as a pair. Matches Coastal and Studio collections.",
    status: "ACTIVE",
    categorySlugs: ["linen-bedding"],
    defaultOnHand: 36,
    variants: [
      {
        sku: "KC-PIL-MID-STD",
        name: "Standard",
        priceAmount: 249_900,
        isDefault: true,
      },
      {
        sku: "KC-PIL-MID-KNG",
        name: "King",
        priceAmount: 279_900,
        isDefault: false,
      },
    ],
    images: [
      {
        url: unsplash("photo-1584100936595-c0654b55a2e2", 1000),
        alt: "Dark linen pillowcases on a bed",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "studio-throw-blanket",
    name: "Studio Throw Blanket",
    description:
      "Lightweight cotton-linen blend throw with fringed edges. Drapes cleanly over sofas and reading chairs.",
    status: "ACTIVE",
    categorySlugs: ["linen-bedding", "gifting"],
    defaultOnHand: 28,
    variants: [
      {
        sku: "KC-THR-STU-IVORY",
        name: "Ivory",
        priceAmount: 399_900,
        isDefault: true,
      },
      {
        sku: "KC-THR-STU-TERRACOTTA",
        name: "Terracotta",
        priceAmount: 399_900,
        isDefault: false,
      },
      {
        sku: "KC-THR-STU-INK",
        name: "Ink",
        priceAmount: 399_900,
        isDefault: false,
      },
    ],
    images: [
      {
        url: unsplash("photo-1580301762395-21ce84d00bc6", 1000),
        alt: "Folded throw blanket on a sofa",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "brass-arc-table-lamp",
    name: "Brass Arc Table Lamp",
    description:
      "Hand-finished brass with a linen shade. Soft, directional light for desks and nightstands. E27 bulb not included.",
    status: "ACTIVE",
    categorySlugs: ["lighting"],
    defaultOnHand: 12,
    variants: [
      {
        sku: "KC-LAMP-ARC-BRASS",
        name: "Brass / Natural linen",
        priceAmount: 6_499_00,
        compareAtAmount: 7_299_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1524758631624-e2822e304c36", 1000),
        alt: "Arc lamp reaching over a seating area",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "paper-lantern-pendant",
    name: "Paper Lantern Pendant",
    description:
      "Washi-inspired rice paper globe on a black cord. Diffuses LED light without glare. Ceiling canopy included.",
    status: "ACTIVE",
    categorySlugs: ["lighting"],
    defaultOnHand: 20,
    variants: [
      {
        sku: "KC-PEND-LAN-45",
        name: "45 cm",
        priceAmount: 2_899_00,
        isDefault: true,
      },
      {
        sku: "KC-PEND-LAN-60",
        name: "60 cm",
        priceAmount: 3_499_00,
        isDefault: false,
      },
    ],
    images: [
      {
        url: unsplash("photo-1513506003901-1e6a229e2d15", 1000),
        alt: "Paper pendant light in a dining nook",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "vetiver-soy-candle",
    name: "Vetiver & Rain Soy Candle",
    description:
      "200 g soy wax with notes of vetiver, wet earth, and bergamot. Approx. 40-hour burn. Reusable frosted jar.",
    status: "ACTIVE",
    categorySlugs: ["scent-candles", "gifting"],
    defaultOnHand: 64,
    variants: [
      {
        sku: "KC-CAND-VET-200",
        name: "200 g",
        priceAmount: 899_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1608571423902-eed4a5ad8108", 1000),
        alt: "Soy candle vessel in afternoon light",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "sandalwood-room-spray",
    name: "Mysore Sandalwood Room Spray",
    description:
      "Alcohol-free mist with sustainably sourced sandalwood absolute. 100 ml amber bottle with fine mister.",
    status: "ACTIVE",
    categorySlugs: ["scent-candles"],
    defaultOnHand: 40,
    variants: [
      {
        sku: "KC-SPRAY-SAN-100",
        name: "100 ml",
        priceAmount: 1_299_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1594035910387-fea47794261f", 1000),
        alt: "Amber room spray bottle",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "oak-nesting-side-tables",
    name: "Oak Nesting Side Tables",
    description:
      "Solid oak pair that tucks together when space is tight. Natural oil finish. Felt pads included.",
    status: "ACTIVE",
    categorySlugs: ["furniture-accents"],
    defaultOnHand: 8,
    variants: [
      {
        sku: "KC-TABLE-NEST-OAK",
        name: "Pair / Natural oak",
        priceAmount: 12_999_00,
        compareAtAmount: 14_999_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1555041469-a586c61ea9bc", 1000),
        alt: "Oak nesting side tables",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "cane-storage-stool",
    name: "Cane Storage Stool",
    description:
      "Removable cane lid over a woven body — hide chargers, throws, or kids’ toys. Holds up to 100 kg as seating.",
    status: "ACTIVE",
    categorySlugs: ["furniture-accents"],
    defaultOnHand: 15,
    variants: [
      {
        sku: "KC-STOOL-CANE-NAT",
        name: "Natural",
        priceAmount: 4_499_00,
        isDefault: true,
      },
      {
        sku: "KC-STOOL-CANE-BLK",
        name: "Blackened cane",
        priceAmount: 4_799_00,
        isDefault: false,
      },
    ],
    images: [
      {
        url: unsplash("photo-1592078615290-033ee584e267", 1000),
        alt: "Cane storage stool in a hallway",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "housewarming-edit-box",
    name: "Housewarming Edit Box",
    description:
      "Candle, room spray, and two linen napkins in a reusable pine crate. A ready gift for new homes.",
    status: "ACTIVE",
    categorySlugs: ["gifting", "scent-candles"],
    defaultOnHand: 25,
    variants: [
      {
        sku: "KC-GIFT-HW-01",
        name: "Standard edit",
        priceAmount: 2_799_00,
        compareAtAmount: 3_199_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1549465220-1a8b9238cd48", 1000),
        alt: "Gift box with homeware",
        isPrimary: true,
      },
      {
        url: unsplash("photo-1608571423902-eed4a5ad8108", 1000),
        alt: "Candle included in the housewarming edit",
      },
      {
        url: unsplash("photo-1594035910387-fea47794261f", 1000),
        alt: "Room spray included in the housewarming edit",
      },
      {
        url: unsplash("photo-1601925260368-ae2f83cf8b7f", 1000),
        alt: "Linen napkins included in the housewarming edit",
      },
    ],
  },
  {
    slug: "archive-indigo-napkins",
    name: "Archive Indigo Napkins",
    description:
      "Last run of block-printed indigo napkins. Set of 4. No restock planned.",
    status: "ACTIVE",
    categorySlugs: ["archive-sale", "tableware"],
    defaultOnHand: 3,
    variants: [
      {
        sku: "KC-NAP-IND-4",
        name: "Set of 4",
        priceAmount: 999_00,
        compareAtAmount: 1_799_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1601925260368-ae2f83cf8b7f", 1000),
        alt: "Indigo printed napkins folded",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "low-stock-bud-vase",
    name: "Speckled Bud Vase",
    description:
      "Petite vase for a single stem. Edge-case SKU for low-stock UI (threshold 5).",
    status: "ACTIVE",
    categorySlugs: ["ceramics"],
    defaultOnHand: 2,
    variants: [
      {
        sku: "KC-VASE-BUD-SPK",
        name: "Default",
        priceAmount: 699_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1581783342308-f792dbdd27c5", 1000),
        alt: "Small speckled ceramic bud vase",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "out-of-stock-tray",
    name: "Marble Serving Tray",
    description:
      "Makrana marble tray — temporarily sold out. Kept ACTIVE for out-of-stock UX.",
    status: "ACTIVE",
    categorySlugs: ["tableware", "furniture-accents"],
    defaultOnHand: 0,
    variants: [
      {
        sku: "KC-TRAY-MAR-L",
        name: "Large",
        priceAmount: 5_999_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1595428774223-ef52624120d2", 1000),
        alt: "Marble tray with brass handles",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "draft-monsoon-mug",
    name: "Monsoon Mug (Draft)",
    description:
      "Unpublished sample — used for admin draft empty/filter states.",
    status: "DRAFT",
    categorySlugs: ["ceramics"],
    defaultOnHand: 0,
    variants: [
      {
        sku: "KC-MUG-MON-DRAFT",
        name: "350 ml",
        priceAmount: 799_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1610701596007-11502861dcfa", 1000),
        alt: "Celadon stoneware sample",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "archived-festival-runner",
    name: "Festival Table Runner",
    description: "Archived seasonal SKU retained for order history.",
    status: "ARCHIVED",
    categorySlugs: ["archive-sale"],
    defaultOnHand: 0,
    variants: [
      {
        sku: "KC-RUN-FEST-22",
        name: "180 cm",
        priceAmount: 1_999_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1615874959474-d609969a20ed", 1000),
        alt: "Embroidered table runner",
        isPrimary: true,
      },
    ],
  },
  {
    slug: "premium-cashmere-throw",
    name: "Kashmir Cashmere Throw",
    description:
      "High-AOV edge case — ultra-soft cashmere for winter campaigns and analytics outliers.",
    status: "ACTIVE",
    categorySlugs: ["linen-bedding", "gifting"],
    defaultOnHand: 4,
    variants: [
      {
        sku: "KC-THR-CASH-IVORY",
        name: "Ivory",
        priceAmount: 24_999_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1576566588028-4147f3842f27", 1000),
        alt: "Cashmere throw folded on bed",
        isPrimary: true,
      },
      {
        url: unsplash("photo-1580301762395-21ce84d00bc6", 1000),
        alt: "Throw draped over seating",
      },
      {
        url: unsplash("photo-1522771739844-6a9f6d5f14af", 1000),
        alt: "Soft textile detail",
      },
    ],
  },
  {
    slug: "everyday-cotton-napkins",
    name: "Everyday Cotton Napkins",
    description:
      "Entry-price set for AOV mix. Six soft cotton napkins in oat.",
    status: "ACTIVE",
    categorySlugs: ["tableware", "gifting"],
    defaultOnHand: 80,
    variants: [
      {
        sku: "KC-NAP-COT-6",
        name: "Set of 6 / Oat",
        priceAmount: 599_00,
        compareAtAmount: 799_00,
        isDefault: true,
      },
    ],
    images: [
      {
        url: unsplash("photo-1601925260368-ae2f83cf8b7f", 1000),
        alt: "Cotton napkins in a stack",
        isPrimary: true,
      },
      {
        url: unsplash("photo-1615874959474-d609969a20ed", 1000),
        alt: "Napkins on a set table",
      },
      {
        url: unsplash("photo-1549465220-1a8b9238cd48", 1000),
        alt: "Napkins styled as a house gift",
      },
    ],
  },
];

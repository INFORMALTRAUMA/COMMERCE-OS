import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import eslintConfigPrettier from "eslint-config-prettier";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  eslintConfigPrettier,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },
  /*
   * "No boxes in the shopper path" (docs/design-direction.md §3.1).
   *
   * A rounded box with a border or shadow is how a storefront starts looking
   * like a dashboard, and it is how 139 hand-rolled card wrappers accumulated
   * before. Separation in the shopper path is space and rule; a border means
   * "this is an input you can type in". Admin and UI primitives are exempt,
   * because the admin is a tool and tools may have surfaces.
   */
  {
    /*
     * Scoped to the surfaces already migrated to the band system. Extend this
     * list as each phase lands — the remaining shopper screens (product detail,
     * listing, search, account) are still on the old boxes and are turned on in
     * their own phase rather than being silenced with a warning here.
     */
    files: [
      "app/(storefront)/page.tsx",
      "app/(storefront)/cart/**/*.tsx",
      "app/(storefront)/checkout/**/*.tsx",
      "app/(storefront)/account/**/*.tsx",
      "components/editorial/**/*.tsx",
      "components/layout/storefront-*.tsx",
      "features/marketing/components/homepage-renderer.tsx",
      "features/marketing/components/sections/**/*.tsx",
      "features/navigation/components/plan.tsx",
      "features/storefront/components/product-card.tsx",
      "features/storefront/components/product-grid.tsx",
      "features/storefront/components/product-empty-state.tsx",
      "features/customers/components/**/*.tsx",
      "features/cart/components/**/*.tsx",
      "features/checkout/components/**/*.tsx",
      "features/storefront/components/product-detail.tsx",
      "features/storefront/components/product-gallery.tsx",
      "features/storefront/components/product-facts.tsx",
      "features/storefront/components/buy-bar.tsx",
      "features/storefront/components/product-specifications.tsx",
      "features/storefront/components/product-variant-picker.tsx",
      "features/storefront/components/related-products.tsx",
      "features/storefront/components/product-listing.tsx",
      "features/storefront/components/product-listing-filters.tsx",
      "app/(storefront)/products/**/*.tsx",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "Literal[value=/rounded-(?:xl|2xl|3xl|4xl)[^\"']*\\b(?:border|shadow-(?:sm|md|lg|xl))\\b/]",
          message:
            "No bordered or shadowed boxes in the shopper path. Use Band + Rule for separation, or MediaFrame/Tile for content. See docs/design-direction.md §3.1.",
        },
        {
          selector:
            "Literal[value=/\\b(?:border|shadow-(?:sm|md|lg|xl))\\b[^\"']*rounded-(?:xl|2xl|3xl|4xl)/]",
          message:
            "No bordered or shadowed boxes in the shopper path. Use Band + Rule for separation, or MediaFrame/Tile for content. See docs/design-direction.md §3.1.",
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "generated/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;

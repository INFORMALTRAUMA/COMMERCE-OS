# Storefront Product Listing

Customer-facing catalogue browsing owned by `features/storefront`, powered exclusively by Catalog public Product APIs.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Homepage product grid | Featured ACTIVE products on `/` |
| Category browsing | `/categories` + `/categories/[slug]` |
| Product cards | Reusable `ProductCard` / `ProductGrid` |
| Pagination | SEO URL pagination (`?page=`) on desktop |
| Load more | Mobile progressive load via Catalog API (not infinite-scroll-only) |
| Responsive / mobile-first | 2→3→4 column grid, 44px controls |
| Skeleton loading | Route `loading.tsx` + `ProductGridSkeleton` |
| Empty / error states | Dedicated components + route `error.tsx` |
| Sorting | newest, price asc/desc, name |
| Filtering | query, category, min/max price |
| SEO metadata | `metadata` / `generateMetadata` on listing + detail |
| Product module APIs only | `listPublicProducts`, `getPublicProductBySlug`, category public reads |

## Architecture

- **Catalog** owns public read services + `/api/catalog/*`
- **Storefront** owns presentation components and pages
- Storefront never queries Prisma for products

## Routes

| Path | Purpose |
|------|---------|
| `/` | Brand + featured products + category teaser |
| `/products` | Full listing + filters |
| `/products/[slug]` | Full PDP (gallery, variants, stock, related, cart) |
| `/categories` | Category index |
| `/categories/[slug]` | Category-filtered listing |

## Public Catalog APIs

| Method | Path |
|--------|------|
| `GET` | `/api/catalog/products` |
| `GET` | `/api/catalog/products/:slug` (detail payload) |
| `GET` | `/api/catalog/categories` |
| `GET` | `/api/inventory/availability/:variantId` |

Query params for products: `query`, `categorySlug`, `sort`, `minPrice`, `maxPrice`, `page`, `pageSize`.

Only **ACTIVE** products and **active** categories are returned.

## Performance notes

- Server Components for initial HTML / SEO
- Suspense boundaries with skeletons
- Priority images for first fold cards
- Pagination preferred over infinite scroll for crawlability; mobile “Load more” appends pages from the Catalog API

## Out of scope

- Checkout (cart add is on PDP; see `docs/storefront-product-details.md`)
- Faceted filters beyond category + price + search

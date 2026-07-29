# Storefront Product Details (PDP)

Customer-facing product detail page owned by `features/storefront`, powered by Catalog public detail + Inventory public availability. Add-to-cart uses `features/cart` (client localStorage; checkout deferred).

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Product gallery | `ProductGallery` — primary + thumbnails |
| Zoom | Dialog lightbox with prev/next |
| Product information | Name, description, compare-at pricing |
| Variants | `ProductVariantPicker` (radiogroup) |
| Pricing | Variant price via `formatMoneyMinor` |
| Availability / stock | Inventory `getPublicVariantAvailability` |
| Specifications | Derived SKU / options / categories |
| Category breadcrumbs | Home › Products › Category › Product |
| Related products | Shared-category ACTIVE products |
| Add to cart | `CartProvider` + toast confirmation |
| Mobile-first | Stacked gallery → info; 44px controls |
| Loading | Route `loading.tsx` skeleton |
| Error handling | Route `error.tsx` + stock fetch errors |
| Performance | RSC detail + prefetch default variant stock |
| Accessible | Landmarks, live stock, zoom dialog titles |
| Responsive | 1 → 2 column from `md` |

## Architecture

- **Catalog** — `getPublicProductDetail(slug)` (product, breadcrumbs, related, specs)
- **Inventory** — `getPublicVariantAvailability(variantId)` (only module that owns stock math)
- **Cart** — client cart lines in localStorage (`commerce-os-cart-v1`)
- **Storefront** — presentation only; no Prisma product/stock queries

## Routes

| Path | Purpose |
|------|---------|
| `/products/[slug]` | Full PDP |
| `GET /api/catalog/products/:slug` | Public detail payload |
| `GET /api/inventory/availability/:variantId` | Public stock (proxy-public) |

## Performance notes

- Server Components for SEO metadata, breadcrumbs, related grid
- Prefetch availability for up to 4 variants on the server
- Client island fetches stock only for uncached variant switches
- Priority image on gallery primary; related cards prioritize first two

## Out of scope

- Checkout / payment capture (see Shopping Cart docs for cart ownership)
- Reviews / ratings
- Size charts / configurable attribute matrices beyond named variants

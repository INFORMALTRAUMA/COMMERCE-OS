# Catalog — Products

End-to-end Product module owned by `features/catalog`.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| CRUD | Create / read / update / delete via services, API, admin UI |
| Images upload | Media module (`features/media`) — optimised variants in object storage |
| Mobile responsive | Card list on mobile, table on desktop; 44px controls |
| Validation | Zod schemas in `features/catalog/validation` |
| Search | Name, description, slug, SKU (`listProducts`) |
| Logging | Structured Pino logs on list/create/update/delete/image |
| Tests | Vitest unit tests for helpers, validation, permissions |
| Documentation | This file |

## Domain model

- `Product` — store-scoped catalogue item
- `ProductVariant` — default sellable unit (price in minor units)
- `ProductImage` — storage key + public URL (files not in Postgres)
- `ProductCategory` — many-to-many with categories (see `docs/catalog-categories.md`)

## Boundaries

- Catalog owns product rules and validation
- Pages / route handlers stay thin
- Inventory stock is owned by Inventory domain (`features/inventory`)
- Public storefront reads use `listPublicProducts` / `getPublicProductBySlug`
- Full RBAC matrix deferred; Owner/Manager may mutate, broader staff may view

## Admin routes

| Path | Purpose |
|------|---------|
| `/admin/products` | List + search |
| `/admin/products/new` | Create |
| `/admin/products/[productId]` | Edit + images |

## API

| Method | Path |
|--------|------|
| `GET` | `/api/products` |
| `POST` | `/api/products` |
| `GET` | `/api/products/:productId` |
| `PATCH` | `/api/products/:productId` |
| `DELETE` | `/api/products/:productId` |
| `POST` | `/api/products/:productId/images` |
| `GET` | `/api/catalog/products` (public storefront) |
| `GET` | `/api/catalog/products/:slug` (public storefront) |

## Configuration

- `STORAGE_PROVIDER=local` (default for uploads)
- `DATABASE_URL` required
- Prices stored as integer minor units (e.g. paise)

## Apply schema

```bash
npm run db:migrate
# or
npm run db:push
```

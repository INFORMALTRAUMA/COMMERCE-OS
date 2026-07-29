# Catalog — Categories

End-to-end Category module owned by `features/catalog`.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| CRUD | Create / read / update / soft-delete via repository, services, API, admin UI |
| Nesting | Self-referential `parentId` with cycle prevention |
| Ordering | Sibling `sortOrder` + reorder API / admin controls |
| Slugs | Unique per store; auto-generated; freed on soft delete |
| Active / inactive | `isActive` flag |
| Soft delete | `deletedAt` + cascade to descendants |
| Images | Media module — WebP variants in object storage |
| Products ↔ categories | Many-to-many via `ProductCategory` |
| Mobile responsive | Card list on mobile, table on desktop; 44px controls |
| Validation | Zod schemas in `features/catalog/validation/category.ts` |
| Loading / errors | Route `loading.tsx` + `error.tsx` |
| Logging | Structured Pino logs on list/create/update/delete/reorder/image |
| Tests | Vitest unit tests for helpers, validation, permissions |
| Documentation | This file |

## Domain model

- `Category` — store-scoped, nestable, soft-deletable
- `ProductCategory` — products may belong to many categories

## Boundaries

- Catalog owns category rules, repository, and validation
- Pages / route handlers stay thin
- Storefront browsing uses Catalog public category APIs (see `docs/storefront-product-listing.md`)
- Full RBAC matrix deferred; Owner/Manager may mutate, broader staff may view

## Admin routes

| Path | Purpose |
|------|---------|
| `/admin/categories` | Nested tree + reorder |
| `/admin/categories/new` | Create |
| `/admin/categories/[categoryId]` | Edit + image + soft delete |

## API

| Method | Path |
|--------|------|
| `GET` | `/api/categories` |
| `GET` | `/api/categories?tree=1` |
| `POST` | `/api/categories` |
| `GET` | `/api/categories/:categoryId` |
| `PATCH` | `/api/categories/:categoryId` |
| `DELETE` | `/api/categories/:categoryId` (soft) |
| `POST` | `/api/categories/reorder` |
| `POST` | `/api/categories/:categoryId/image` |

## Layering

- `repositories/category.repository.ts` — Prisma access
- `services/category.service.ts` — permissions, slugs, cycles, soft delete
- Admin UI + product form category picker

## Configuration

- `STORAGE_PROVIDER=local` (default for uploads)
- `DATABASE_URL` required

## Apply schema

```bash
npm run db:migrate
# or
npm run db:push
```

## Out of scope

- Storefront filtering / navigation by category
- Category restore UI
- Drag-and-drop reorder (up/down controls ship instead)

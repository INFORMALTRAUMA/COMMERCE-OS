# Inventory Management

End-to-end inventory module owned by `features/inventory`.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Inventory model | `Warehouse`, `InventoryItem`, `InventoryMovement` |
| Stock management | On-hand adjustments + absolute set |
| SKU support | Display/search via Catalog `ProductVariant.sku` (not duplicated) |
| History | Immutable `InventoryMovement` rows |
| Adjustments | Relative + absolute with required reason |
| Reserved / available | `reserved` stored; `available = onHand - reserved` via stock-math |
| Services | `InventoryService` is sole owner of quantity rules |
| Admin UI | `/admin/inventory` list + detail (mobile cards / desktop table) |
| Validation | Zod schemas |
| APIs | `/api/inventory` (+ adjust / reserve / release) |
| Tests | Vitest for stock-math, validation, permissions |
| Docs | This file + progress tracker |

## Ownership rules

- **Inventory owns** quantities, warehouses, movements.
- **Catalog owns** SKU / product / variant identity.
- Stock arithmetic lives only in `features/inventory/lib/stock-math.ts`.
- No other module may reimplement stock math.

## Warehouse-ready design

Every `InventoryItem` is scoped to a `Warehouse`. Stores get a `DEFAULT` warehouse automatically. Multi-warehouse / transfers can extend without changing the catalog.

## Admin routes

| Path | Purpose |
|------|---------|
| `/admin/inventory` | Searchable stock list |
| `/admin/inventory/[inventoryItemId]` | Adjust + history |

## API

| Method | Path |
|--------|------|
| `GET` | `/api/inventory` |
| `GET` | `/api/inventory/:id` |
| `GET` | `/api/inventory/:id?history=1` |
| `PATCH` | `/api/inventory/:id` |
| `POST` | `/api/inventory/:id/adjust` |
| `POST` | `/api/inventory/:id/reserve` |
| `POST` | `/api/inventory/:id/release` |

## Public service surface (for Orders / Checkout later)

- `ensureInventoryForVariant`
- `reserveStock` / `releaseStock` / `commitReservedSale`
- `getAvailableForVariant`

## Apply schema

```bash
npm run db:migrate
# or
npm run db:push
```

## Out of scope

- Multi-warehouse UI / transfers
- Purchase orders
- Automatic reorder points beyond low-stock badge

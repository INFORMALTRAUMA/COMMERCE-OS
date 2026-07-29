# Role-Based Access Control (RBAC)

Capability-based authorization owned by `features/rbac`. Answers: **“What can this person do?”** — not which pages they may open by name.

Authentication remains in `features/identity` and `proxy.ts`. Authorization lives here.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Roles | System `StoreRole` definitions with labels (`config/rbac.config.ts`) |
| Permissions | Capability strings (`Product.Create`, `Order.View`, …) in `PERMISSIONS` |
| Permission groups | Catalog, Media, Inventory, Orders, Marketing, Analytics, Settings, Customers, Team |
| User assignment | Owners assign roles on `/admin/roles` (Team tab) |
| Middleware | `proxy.ts` authenticates + forwards `x-pathname` |
| Route protection | Admin layout asserts capability for the current path |
| Feature-level permissions | `assertPermission` / thin feature wrappers |
| Admin UI | Roles matrix, groups, team assignment |
| Validation | Zod `assignRoleSchema` + last-owner safeguards |

## Capability model

Permissions are **capabilities**, not pages:

- `Product.Create`, `Product.View`, `Product.Edit`, `Product.Delete`
- `Order.View`, `Order.Update`
- `Team.View`, `Team.Manage`
- …

Admin routes map to a required capability via `ADMIN_ROUTE_CAPABILITIES` (longest prefix). Nav items map via `ADMIN_NAV_CAPABILITIES`.

## Role matrix (summary)

| Role | Admin | Highlights |
|------|-------|------------|
| Owner | Yes | All capabilities including `Team.Manage` |
| Manager | Yes | All except `Team.Manage` |
| Marketing | Yes | Catalog view, media, marketing, coupons, settings view |
| Inventory | Yes | Catalog view, inventory mutate, order view |
| Customer support | Yes | Orders mutate, customer view, inventory view |
| Staff | Yes | Read-focused ops |
| Customer | No | Storefront only |

Exact grants: `ROLE_PERMISSIONS` in `config/rbac.config.ts` — **single source of truth**. Feature modules must not hardcode role allowlists.

## Architecture

```
proxy.ts (auth + x-pathname)
  → app/(admin)/layout.tsx
      → canAccessAdmin / assertAdminPathAccess
      → filterAdminNavItems
  → Feature services
      → assertXPermission → assertPermission(role, capability)
  → /admin/roles
      → getRbacBoard / assignMemberRole
```

| Module | Role |
|--------|------|
| **rbac** | Matrix, asserts, route/nav gates, team assignment |
| **identity** | Who is signed in + membership role |
| **config** | `PERMISSIONS`, `rbac.config` |

## API

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/admin/roles` | Board payload |
| `PATCH` | `/api/admin/roles` | Assign member role |

Server action: `assignRoleAction`.

## Config

- `featureFlags.rbac = true`
- Nav: **Roles & team**

## Rules enforced on assignment

- `Team.Manage` required (Owner only in the default matrix)
- Cannot leave the store without an Owner
- Only an Owner can promote to Owner

## Out of scope

- Custom per-store roles / editable matrix in DB
- Per-user permission overrides
- Multi-store membership
- Local StoreRole as the permission source

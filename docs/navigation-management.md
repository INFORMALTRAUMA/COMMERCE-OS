# Navigation Management

Storefront navigation CMS owned by `features/navigation`. Business owners manage header, footer, and mobile menus without developers.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Header navigation | `HEADER` menu + `HeaderNavLinks` |
| Footer navigation | `FOOTER` menu + `StorefrontFooterNav` |
| Nested menus | `parentId` tree (one nesting level) |
| Drag-and-drop ordering | `@dnd-kit` siblings reorder |
| Mobile navigation | `MOBILE` menu → bottom nav |
| Visibility controls | `visible` flag (draft + publish filter) |
| Preview | `/admin/navigation/preview` |

## Architecture

```
Admin /admin/navigation
  → draft NavigationItem rows per NavigationMenu (HEADER|FOOTER|MOBILE)
  → Publish → publishedPayload JSON tree

Storefront shell
  → getPublishedStorefrontNavigation()
  → Header / Footer / BottomNav
  → fallback defaults if never published
```

Admin shell IA stays in `config/navigation.ts` (developer config). Customer-facing links are CMS-owned.

## Draft vs publish

- Edits update draft items
- **Publish** copies visible tree into `publishedPayload`
- Live site reads published snapshot only
- Unpublished stores use built-in defaults (Shop/Categories, footer links, mobile tabs)

## Permissions

- `Marketing.View` / `Marketing.Edit` — OWNER, MANAGER, MARKETING

## Routes

| Path | Purpose |
|------|---------|
| `/admin/navigation` | Manager (tabs per placement) |
| `/admin/navigation/preview?placement=` | Draft preview |
| Storefront layout | Published menus |

## Config

`featureFlags.navigation = true`

## Out of scope

- Deep trees beyond one nest level
- Mega-menus / images in nav
- Admin sidebar CMS
- Per-locale menus

# Application Shell

Chrome for Admin and Storefront. No business features.

## Patterns (UI Context)

### Admin

| Viewport | Structure |
|----------|-----------|
| Desktop | Left sidebar · Top bar · Content |
| Mobile | Collapsible drawer · Top bar · Content |

Navigation labels (business language): Store, Products, Orders, Marketing, Customers, Analytics, Settings.

Unavailable modules appear in the nav but are not clickable until their feature ships.

### Storefront

| Viewport | Structure |
|----------|-----------|
| Mobile | Sticky header · Content · Footer · Bottom nav |
| Desktop | Sticky header · Content · Footer (bottom nav hidden) |

Customer-facing links come from published navigation CMS (`features/navigation`). Admin IA remains in `config/navigation.ts`.

## Files

| Path | Role |
|------|------|
| `config/navigation.ts` | Admin shell IA + defaults |
| `features/navigation` | Header / footer / mobile CMS |
| `components/layout/admin-shell.tsx` | Admin chrome |
| `components/layout/storefront-shell.tsx` | Storefront chrome |
| `components/layout/shell-provider.tsx` | Mobile drawer state |
| `app/(admin)/layout.tsx` | Wires AdminShell |
| `app/(storefront)/layout.tsx` | Wires StorefrontShell |
| `app/(auth)/layout.tsx` | Centered auth chrome |
| `docs/navigation-management.md` | Nav CMS docs |

## Providers

Root: Auth · Theme · Query · Tooltip · Toaster (`AppProviders`).

Admin drawer state: `ShellProvider` inside `AdminShell`.

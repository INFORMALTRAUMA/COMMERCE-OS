# Design System

Commerce OS reusable UI primitives.

Source of truth: [UI Context](./ui-context.md)

## Rules

- Live in `components/ui/**`
- No business logic, no feature imports, no database access
- Use CSS design tokens — never hardcode colours
- Prefer extending these primitives over inventing new ones
- Mobile-first; interactive controls meet 44px touch targets

## Primitives

| Component | Notes |
|-----------|--------|
| `Button` | Primary / outline (secondary) / ghost / destructive |
| `Input`, `Textarea`, `Select`, `Checkbox`, `Switch` | Form controls |
| `Field` | Label above + description + error text |
| `Label` | Accessible form labels |
| `Card` | Primary content container (`shadow-sm`, `rounded-xl`) |
| `Dialog` | Modal (`rounded-2xl`, `shadow-xl`) |
| `Sheet` | Drawer (`rounded-2xl` on top/bottom) |
| `DropdownMenu` | Menus (`rounded-xl`) |
| `Table` | Sticky header support |
| `Tabs`, `Badge`, `Alert`, `Avatar` | Status & structure |
| `Skeleton`, `Spinner`, `Toaster` | Loading & feedback |
| `Typography` | Hero → Small type scale |
| `Icon` | Lucide outline · sm/md/lg |
| `Container`, `Stack` | Layout helpers (8px spacing) |
| `Tooltip`, `Popover`, `ScrollArea` | Overlays & overflow |
| `Breadcrumb`, `Pagination`, `Separator` | Navigation chrome |

## Import

```ts
import { Button, Card, Field, Input, Typography } from "@/components/ui";
```

## Out of scope

- Business components (products, orders, marketing)
- Feature modules under `features/`
- Pages or route demos

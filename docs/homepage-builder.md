# Homepage Builder

Business-owner homepage CMS owned by `features/marketing`. Storefront renders published sections without developer involvement.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Drag-and-drop sections | `@dnd-kit` sortable list in builder |
| Hero banners | `HERO` section + image URL |
| Featured products | `FEATURED_PRODUCTS` (IDs or newest fallback) |
| Categories | `CATEGORIES` (IDs or first active) |
| Promotional blocks | `PROMO` |
| Testimonials | `TESTIMONIALS` |
| Reordering | Drag + `reorderHomepageSections` |
| Preview | `/admin/marketing/preview` (draft) |
| Publish | Snapshot to `Homepage.publishedPayload` |

## Architecture

```
Admin /admin/marketing
  → draft HomepageSection rows
  → Publish → publishedPayload JSON

Storefront /
  → getPublishedHomepage()
  → HomepageRenderer (section components)
  → Catalog public product/category resolvers
```

| Module | Role |
|--------|------|
| **marketing** | Draft/publish, builder UI, section renderers |
| **catalog** | `getPublicProductsByIds` / categories |
| **storefront** | Shared product/category presentation components |

## Draft vs publish

- Edits always update draft `HomepageSection` rows
- **Publish** copies enabled sections into `publishedPayload`
- Live `/` reads published snapshot only
- If never published, storefront uses a smart default (hero + products + categories)

## Permissions

- `Marketing.View` / `Marketing.Edit` — OWNER, MANAGER, MARKETING

## Routes

| Path | Purpose |
|------|---------|
| `/admin/marketing` | Builder |
| `/admin/marketing/preview` | Draft preview |
| `/` | Published homepage |

## Config

`featureFlags.marketing = true`

## Out of scope

- Full campaign/coupon engine (`marketingEngine`)
- Visual WYSIWYG / theme editor
- A/B testing
- Media library picker for hero (URL works today; STORE media can plug in later)

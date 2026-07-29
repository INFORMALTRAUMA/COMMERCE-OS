# Store Settings

Operational store configuration owned by `features/settings`. Organised for non-technical business owners — plain-language tabs, not developer forms.

## Acceptance

| Area | Implementation |
|------|----------------|
| Business details | Legal/trade name, GSTIN, address |
| Contact information | Support email/phone, WhatsApp |
| Store hours | Weekly schedule with closed days |
| Social links | Website + major networks |
| Tax settings | Rate %, label, inclusive flag |
| Shipping settings | Free threshold, defaults, method toggles/prices |
| Currency / timezone / locale | Regional tab |
| Email settings | Order notify + from name/address |
| Validation | Zod per field with owner-friendly messages |

## Architecture

```
Admin /admin/settings/store (tabbed editor)
  → StoreSettings (1:1 Store)

Checkout / cart
  → resolveCommerceSettings()
  → overrides tax, currency, shipping methods, free shipping
```

Brand visuals stay in `features/branding`. Shipping method *catalog* stays in `checkout.config.ts`; stores enable/override prices.

## Permissions

- `Settings.View` — OWNER, MANAGER, MARKETING
- `Settings.Edit` — OWNER, MANAGER

## Routes

| Path | Purpose |
|------|---------|
| `/admin/settings` | Hub |
| `/admin/settings/store` | Tabbed store settings |
| `/admin/settings/branding` | Theme (sibling) |
| `GET/PATCH /api/settings` | JSON API |

## Config

`featureFlags.storeSettings = true`

## Out of scope

- Custom shipping method creation (catalog remains config)
- Multi-warehouse settings
- SMTP provider credentials (env/secrets)

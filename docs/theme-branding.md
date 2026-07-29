# Theme & Branding

White-label store identity owned by `features/branding`. Persisted tokens override platform CSS variables — components never hardcode brand colours.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Logo upload | STORE media → `logoUrl` |
| Colour palette | Hex fields → CSS vars |
| Typography | Font presets → `--font-brand` |
| Button styles | solid / soft / outline → `--btn-*` |
| Border radius | `--radius` / `--radius-button` |
| Favicon | `faviconUrl` → metadata icons |
| Store identity | display name, tagline, meta |
| Theme preview | Live editor panel + `/admin/settings/branding/preview` |
| Theme persistence | `StoreBrandTheme` row per store |
| No hardcoded design values | Components use tokens; defaults in `config/branding.defaults.ts` + `globals.css` |

## Architecture

```
Admin /admin/settings/branding
  → updateBrandTheme / uploadBrandAsset
  → StoreBrandTheme (persisted)

Root layout
  → getResolvedBrandTheme()
  → BrandStyleTag (:root CSS variables)
  → generateMetadata (title, favicon)

Storefront shell
  → resolveBrandIdentity() → logo + display name
```

| Layer | Role |
|-------|------|
| `config/branding.defaults.ts` | Fallback token values & presets |
| `app/globals.css` | Platform baseline tokens |
| `StoreBrandTheme` | Per-store overrides |
| UI components | Consume `var(--*)` only |

## Permissions

- `Settings.View` — OWNER, MANAGER, MARKETING
- `Settings.Edit` — OWNER, MANAGER

## Routes

| Path | Purpose |
|------|---------|
| `/admin/settings` | Settings hub |
| `/admin/settings/branding` | Editor |
| `/admin/settings/branding/preview` | Full preview |
| `GET/PATCH /api/branding` | Read / update JSON API |

## Config

`featureFlags.branding = true`

## Out of scope

- Per-page theme variants
- Custom CSS paste
- Multi-brand per store
- Dark-mode brand overrides (light tokens drive brand; `.dark` keeps semantic night palette)

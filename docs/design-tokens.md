# Design Tokens

Source of truth for runtime tokens:

1. **Platform baseline** — `app/globals.css` (`:root` / `.dark`)
2. **Configurable defaults** — `config/branding.defaults.ts`
3. **Store overrides** — `StoreBrandTheme` injected as CSS variables (`features/branding`)

Components must use semantic tokens (`bg-primary`, `text-text-secondary`, `rounded-[var(--radius)]`) — never raw hex or one-off sizes for brand chrome.

See also: `docs/ui-context.md`, `docs/theme-branding.md`.

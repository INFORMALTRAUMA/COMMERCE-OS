# Customer Accounts

Customer-facing account management owned by `features/customers`. Authentication remains Better Auth + `features/identity`. Order history remains `features/orders` under `/account/orders`.

## Acceptance

| Criterion | Implementation |
|-----------|----------------|
| Profile | Name/phone update; email read-only via Better Auth |
| Addresses / saved addresses | `CustomerAddress` CRUD + defaults |
| Password management | Better Auth `changePassword` (never stored locally) |
| Account preferences | `CustomerPreference` notifications + locale/currency |
| Order history integration | Account nav + hub counts → `/account/orders` |
| Mobile UI | Horizontal account nav, card layouts, 44px targets |
| Validation | Zod profile / address / preferences schemas |
| APIs | `/api/account/*` |
| Existing auth | `requireAuthenticatedIdentity` + Better Auth session |

## Architecture

```
/account pages (thin)
  → features/customers (profile, addresses, preferences)
  → features/orders (order history)
  → features/identity + Better Auth (session, password, name sync)
```

| Module | Owns |
|--------|------|
| **customers** | Profile fields, address book, preferences |
| **identity** | Auth session, User sync, membership |
| **orders** | Order history / invoices |

## Routes

| Path | Purpose |
|------|---------|
| `/account` | Hub overview |
| `/account/profile` | Edit profile |
| `/account/addresses` | Saved addresses |
| `/account/addresses/new` | Add address |
| `/account/addresses/:id` | Edit address |
| `/account/preferences` | Notification + locale prefs |
| `/account/security` | Password (Better Auth) |
| `/account/orders` | Order history (Orders domain) |

## APIs

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/account` | Account summary |
| `GET`/`PATCH` | `/api/account/profile` | Profile |
| `GET`/`POST` | `/api/account/addresses` | List / create |
| `GET`/`PATCH`/`DELETE` | `/api/account/addresses/:id` | Address item |
| `GET`/`PATCH` | `/api/account/preferences` | Preferences |
| `GET`… | `/api/account/orders/*` | Orders (existing) |

## Security notes

- Passwords never touch Commerce OS databases or logs
- Profile name updates the Better Auth user record; phone stored on the same user
- Addresses and preferences are scoped to the authenticated user + store

## Out of scope

- Admin customer CRM (`/admin/customers`)
- Checkout auto-fill from saved addresses (ready to wire later)
- Email change / MFA (provider-hosted)

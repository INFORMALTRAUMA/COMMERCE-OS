# Identity — Authentication

## Ownership

`features/identity` owns Authentication for Commerce OS.

## In scope

- Better Auth sign-in / sign-up / sign-out (email/password + Google OAuth)
- Email verification, forgot password, password reset
- Session protection for `/account` and `/admin`
- Local `User` records (Better Auth identity + commerce profile fields)
- Deployment `Store` + `StoreMembership` (“every authenticated user belongs to one store”)
- Structured auth logging

## Out of scope

- RBAC permission checks — see [`rbac.md`](./rbac.md)
- Customer profile / addresses / preferences (`features/customers`)
- Products, orders, checkout, marketing
- Multi-store management

## Configuration

| Variable | Purpose |
|----------|---------|
| `BETTER_AUTH_SECRET` | Session signing secret (≥32 chars) |
| `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL` | App origin for callbacks |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | Show Google button when `"true"` |
| `SMTP_*` / `EMAIL_FROM` | Auth email delivery (Nodemailer + Gmail) |
| `STORE_SLUG` / `STORE_NAME` | Deployment store identity |
| `DATABASE_URL` | PostgreSQL |

## Auth API

Better Auth is mounted at `GET|POST /api/auth/[...all]`.

Auth UI routes:

- `/sign-in`
- `/sign-up`
- `/forgot-password`
- `/reset-password`

## Seed accounts

Demo customers are seeded with password `Password123!` (email verified).

# Architecture Decision Log — Project Foundation

## Why modular monolith folders?

Architecture Context requires a modular monolith with clear ownership:
`app/` (routing only), `features/` (business capabilities), `components/` (UI),
`lib/` (shared utilities), `config/`, `types/`, `prisma/`, `docs/`.

This lets future extraction into services happen without rewrites, while keeping
MVP delivery simple.

## Why route groups `(storefront)`, `(admin)`, `(auth)`?

UI Context defines distinct layout patterns for storefront vs admin.
Route groups isolate layouts without polluting URL paths.

## Why Better Auth via `proxy.ts` (not business auth)?

Architecture mandates Better Auth for authentication. Next.js 16 renamed middleware
to proxy. RBAC remains in `features/identity` — authentication is independent
from authorization.

## Why Zod env validation in `config/`?

Configuration-first principle. Secrets never hardcode. Invalid env fails
loudly before business code runs.

## Why Pino?

Architecture stack specifies Pino for structured logging of important actions.
Client components must not import Pino (Node-only).

## Why Prisma + PostgreSQL adapter?

Architecture requires Prisma + PostgreSQL. Prisma 7 requires a driver adapter
(`@prisma/adapter-pg`). Generated client lives in `/generated` (protected).

## Why design tokens in CSS variables?

UI Context forbids hardcoded colours. Tokens map Commerce OS semantics onto
shadcn/ui variables so the design system stays consistent.

## Why feature module placeholders without business code?

AI Workflow: finish foundation before features. Each domain owns
components/services/validation/api/types so later vertical slices drop in cleanly.

## Why docs migrated to `/docs`?

Architecture: documentation is part of the product and lives in `/docs`.

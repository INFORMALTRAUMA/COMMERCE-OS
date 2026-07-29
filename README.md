# Commerce OS

Premium white-label e-commerce platform for small and medium businesses.

> Business owners should manage their business—not depend on their developer.

## Documentation

All project documentation lives in [`/docs`](./docs). Start with:

- [Project Overview](./docs/project-overview.md)
- [Architecture](./docs/architecture.md)
- [Code Standards](./docs/code-standards.md)
- [UI Context](./docs/ui-context.md)
- [Progress Tracker](./docs/progress-tracker.md)
- [Foundation Decisions](./docs/foundation-decisions.md)

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui · Better Auth · Prisma · PostgreSQL · Pino · TanStack Query · Zod

## Getting started

```bash
cp .env.example .env.local
# Fill DATABASE_URL and BETTER_AUTH_SECRET
npm install
npm run db:generate
npm run dev
```

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm run typecheck` | TypeScript |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run migrations |

## Architecture boundaries

- `app/` — routing, layouts, pages, route handlers only
- `features/` — business capabilities
- `components/` — reusable UI (no database access)
- `lib/` — shared utilities (no business rules)
- `config/` — env, flags, constants
- `docs/` — source of truth

# Code Standards

Commerce OS
Version 1.0

---

# Philosophy

Code should be written for maintainability first, performance second, and cleverness last.

Future-you should understand every feature without needing to remember how it works.

Every line of code should have a clear purpose.

---

# General

- Follow the architecture before writing code.
- Keep modules small and focused on a single responsibility.
- Prefer composition over inheritance.
- Fix root causes instead of adding workarounds.
- Avoid duplicate business logic.
- Never mix unrelated business concerns in the same module.
- Keep business logic independent from UI.
- Keep functions short and readable.
- Prefer explicit code over "magic."
- Optimise only after measuring.
- Every feature should be independently testable.
- Every feature should be removable with minimal impact.
- Leave the codebase cleaner than you found it.

---

# Business Rules

- Business rules belong inside their owning feature.
- Every business rule has one authoritative implementation.
- Never duplicate validation.
- Never duplicate pricing logic.
- Never duplicate permission logic.
- Never duplicate inventory logic.
- Never duplicate order state transitions.
- Configuration is preferred over hardcoded behaviour.
- Business language should be reflected in code.

---

# TypeScript

- Strict Mode is mandatory.
- Never disable TypeScript rules globally.
- Avoid `any`.
- Prefer `unknown` over `any`.
- Validate all external input.
- Create explicit interfaces for domain models.
- Use enums only when they represent true business concepts.
- Prefer union types where appropriate.
- Avoid unnecessary type assertions.
- Keep shared types inside `/types`.
- Never expose database models directly to the UI.

---

# React / Next.js

- Default to Server Components.
- Use Client Components only when browser interactivity is required.
- Keep pages thin.
- Keep layouts responsible only for layout.
- Keep route handlers focused on one responsibility.
- Avoid unnecessary client-side state.
- Use Server Actions where appropriate.
- Keep rendering logic separate from business logic.
- Avoid deeply nested component trees.
- Components should generally do one thing well.

---

# State Management

- Server state belongs to TanStack Query.
- Form state belongs to React Hook Form.
- Local UI state belongs inside components.
- Avoid global state unless absolutely necessary.
- Cache server data where appropriate.
- Invalidate cache predictably after mutations.

---

# Validation

- Validate every request.
- Validate every form.
- Never trust client input.
- Validate before business logic executes.
- Use Zod for schema validation.
- Keep validation close to the feature that owns it.

---

# Styling

- Tailwind CSS is the default styling solution.
- Use the design system before creating custom components.
- No hardcoded colours.
- No hardcoded spacing values outside the design scale.
- Prefer reusable utility classes.
- Avoid inline styles.
- Maintain visual consistency across all screens.
- Mobile-first layouts are mandatory.

---

# API Standards

- Every endpoint performs authentication first.
- Every mutation validates permissions.
- Validate request payloads before processing.
- Return consistent response structures.
- Never expose internal errors.
- Use meaningful HTTP status codes.
- Keep endpoints focused on a single business capability.
- Avoid business logic inside route handlers.

---

# Database

- PostgreSQL is the source of truth.
- Use Prisma exclusively for database access.
- No raw SQL unless necessary.
- Every table requires primary keys.
- Every relation must be explicit.
- Avoid duplicated data.
- Use transactions for multi-step operations.
- Never expose internal IDs unnecessarily.
- Use indexes for frequently queried fields.
- Keep migrations small and reversible.

---

# Storage

Database stores:

- Business data
- Relationships
- Metadata
- Configuration

Object Storage stores:

- Images
- Documents
- Downloads
- Media
- Assets

Never store large binary files inside PostgreSQL.

---

# Logging

Every important business action should generate structured logs.

Examples:

- Authentication
- Orders
- Payments
- Inventory updates
- Permission changes
- Marketing campaigns

Logs should help diagnose production issues quickly.

Never log:

- Passwords
- Tokens
- Secrets
- Payment details
- Personally sensitive information

---

# Error Handling

- Fail gracefully.
- Show user-friendly messages.
- Log technical details internally.
- Never swallow exceptions silently.
- Never expose stack traces to users.
- Handle expected and unexpected failures separately.

---

# Performance

- Mobile performance is a product feature.
- Optimise images.
- Lazy load where appropriate.
- Avoid unnecessary client JavaScript.
- Minimise database queries.
- Avoid N+1 query patterns.
- Cache expensive operations.
- Measure before optimising.

---

# Security

- Principle of least privilege.
- Every request must be authenticated where required.
- Every mutation must be authorised.
- Sanitize external input.
- Protect against common web vulnerabilities.
- Secrets belong only in environment variables.
- Never commit secrets to Git.
- Use HTTPS everywhere.
- Validate uploaded files.

---

# Testing

Every feature should include:

- Unit tests for business logic.
- Integration tests for APIs.
- End-to-end tests for critical user journeys.
- Regression tests for fixed defects.

Critical workflows must always remain covered.

---

# File Organisation

## /app

Routing, layouts and route handlers only.

---

## /features

Business capabilities.

Each feature owns:

- Components
- Services
- Validation
- API
- Business rules

---

## /components

Reusable UI components.

No business logic.

---

## /lib

Shared utilities.

No feature-specific logic.

---

## /types

Shared interfaces and types.

---

## /config

Application configuration.

---

## /hooks

Reusable React hooks.

---

## /prisma

Database schema and migrations.

---

## /docs

Project documentation.

---

# Naming Conventions

- Use clear business terminology.
- Prefer descriptive names.
- Avoid abbreviations.
- Avoid ambiguous names.
- Components use PascalCase.
- Hooks start with `use`.
- Functions use camelCase.
- Constants use UPPER_SNAKE_CASE.
- Types and interfaces use PascalCase.
- Files use kebab-case unless framework conventions require otherwise.

---

# Pull Request Checklist

Before considering a feature complete:

- Architecture respected.
- Business rules documented.
- No duplicated logic.
- Mobile tested.
- Types are correct.
- Validation implemented.
- Errors handled.
- Logging added.
- Tests passing.
- Build passing.
- Documentation updated.

---

# Golden Rules

1. Business first.
2. Mobile first.
3. Simplicity over cleverness.
4. Readability over brevity.
5. Composition over duplication.
6. Configuration over hardcoding.
7. Maintainability over shortcuts.
8. Security by default.
9. Documentation is part of the product.
10. Every decision should make Commerce OS easier to extend tomorrow than it is today.
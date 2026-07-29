# Progress Tracker

Commerce OS
Version 1.0

Last Updated: 2026-07-25

---

# Project Status

## Overall Status

🟢 Notifications Complete

Project Progress:

█████████████████████ 100%

Current Phase:

Phase 28 — Notifications

---

# Current Objective

Notifications are complete (email, in-app, preferences, order/marketing/admin, centres; SMS/WhatsApp stubs). Next: Refunds/returns, or payment/courier adapters.

---

# Completed

## Vision

✅ Product Vision

✅ Mission Statement

✅ Core Principles

✅ Product Philosophy

✅ Competitive Positioning

---

## Business

✅ Business Requirements

✅ Target Customers

✅ Ownership Model

✅ Product Strategy

---

## Documentation

✅ AI Workflow Rules

✅ Architecture Context

✅ Code Standards

✅ UI Context

✅ Progress Tracker

✅ Documentation relocated to `/docs` (architecture ownership)

---

## Project Foundation (2026-07-25)

✅ Folder structure per Architecture Context

✅ TypeScript strict mode + absolute imports / aliases

✅ ESLint + Prettier

✅ Tailwind CSS v4 + design tokens (UI Context)

✅ shadcn/ui (Radix Nova) + Button primitive

✅ Font system (Geist Sans / Geist Mono)

✅ Theme provider (light-first, optional dark)

✅ Environment validation (`config/env.ts`)

✅ Application config + feature flags + constants

✅ Structured logging (Pino)

✅ Shared helpers + AppError types

✅ Prisma 7 + PostgreSQL adapter (no business models yet)

✅ Feature module placeholders (all domains)

✅ Route groups: `(storefront)`, `(admin)`, `(auth)`

✅ Layouts, providers, error boundary, loading, not-found

✅ Better Auth integration wiring (no RBAC business logic)

✅ Health API

✅ Progress Tracker updated

---

## Authentication / Identity (2026-07-25)

✅ Better Auth sign-in / sign-up / sign-out (custom UI)

✅ `proxy.ts` protects `/account` and `/admin`

✅ Local User sync (webhook + first-request fallback)

✅ Deployment Store + StoreMembership (“one store per authenticated user”)

✅ `/account` identity page

✅ Auth controls in storefront chrome

✅ Structured auth logging

✅ Identity docs (`docs/identity-authentication.md`)

✅ Prisma Identity migration (`Store`, `User`, `StoreMembership`)

Out of scope (intentionally deferred):

- RBAC permission checks
- Staff invite flows
- Products / orders / checkout / marketing

---

## Design System (2026-07-25)

✅ shadcn/ui primitives (forms, card, dialog, sheet, table, tabs, toast, …)

✅ Aligned to UI Context tokens, radii, shadows, 44px touch targets

✅ Typography, Icon, Field, Container, Stack, Spinner helpers

✅ TooltipProvider + Toaster wired in AppProviders

✅ `docs/design-system.md` inventory

Out of scope:

- Business components
- Showcase / demo pages
- Product logic

---

## Application Shell (2026-07-25)

✅ Admin shell: sidebar + top bar + mobile drawer

✅ Storefront shell: header + mobile bottom nav

✅ Navigation config (business-language labels)

✅ Layouts wired for `(admin)`, `(storefront)`, `(auth)`

✅ ShellProvider + ThemeToggle

✅ Responsive behaviour per UI Context

Out of scope:

- Product / order / marketing pages
- Enabling unavailable nav destinations

---

## Catalog / Products (2026-07-25)

✅ Prisma `Product`, `ProductVariant`, `ProductImage`

✅ Zod validation + ProductService (CRUD, search, images)

✅ REST API `/api/products`

✅ Admin UI list / create / edit + image upload

✅ Local image storage (`public/uploads`)

✅ Vitest unit tests

✅ `docs/catalog-products.md`

✅ Products nav enabled

Out of scope:

- Brands / collections UI
- Inventory stock levels
- Storefront product browsing

---

## Catalog / Categories (2026-07-25)

✅ Prisma `Category`, `ProductCategory` (M2M)

✅ Repository layer + CategoryService (CRUD, nesting, order, soft delete, images)

✅ Zod validation + unique slug generation

✅ REST API `/api/categories` (+ reorder, image)

✅ Admin UI tree / create / edit + product category picker

✅ Loading + error states

✅ Vitest unit tests

✅ `docs/catalog-categories.md`

✅ Categories nav enabled

Out of scope:

- Storefront category filtering
- Category restore UI

---

## Media Management (2026-07-25)

✅ Prisma `MediaAsset` + `MediaVariant` (+ product image link)

✅ Object storage providers (local + S3-compatible)

✅ Sharp optimisation + responsive WebP variants

✅ MediaService (upload, replace, delete, reorder)

✅ Drag/drop `MediaUploader` wired to products + categories

✅ REST API `/api/media`

✅ Vitest unit tests

✅ `docs/media-management.md`

Out of scope:

- Media library browser / CMS gallery
- Video assets

---

## Inventory Management (2026-07-25)

✅ Prisma `Warehouse`, `InventoryItem`, `InventoryMovement`

✅ Stock math module (available / reserve / release / sale) — single source of truth

✅ InventoryService + repository (adjust, set, reserve, history)

✅ REST API `/api/inventory`

✅ Admin UI list + detail (mobile + desktop)

✅ SKU search via Catalog variant (no SKU duplication)

✅ Default warehouse for future multi-warehouse

✅ Vitest unit tests

✅ `docs/inventory-management.md`

✅ Inventory nav enabled

Out of scope:

- Multi-warehouse UI / transfers
- Purchase orders

---

## Storefront Product Listing (2026-07-25)

✅ Catalog public product/category read APIs (`listPublicProducts`, …)

✅ Homepage featured grid + category teaser

✅ `/products` listing with sort, filter, pagination

✅ Mobile load-more via Catalog API

✅ Category browse + category-filtered listings

✅ Product cards, skeletons, empty/error states

✅ SEO metadata on listing + detail

✅ `docs/storefront-product-listing.md`

Out of scope:

- Faceted filters beyond category + price + search

---

## Storefront Product Details (2026-07-25)

✅ `getPublicProductDetail` (breadcrumbs, related, specifications)

✅ Gallery + dialog zoom

✅ Variant picker, pricing, compare-at

✅ Public Inventory availability API + stock badges

✅ Description + specifications

✅ Category breadcrumbs + related products

✅ Add to cart (`features/cart` — server cart + optimistic UI)

✅ Mobile-first PDP layout, loading skeleton, route error boundary

✅ SEO metadata + stock prefetch for default variants

✅ `docs/storefront-product-details.md`

Out of scope:

- Reviews / ratings

---

## Product Search (2026-07-25)

✅ `features/search` with replaceable `ProductSearchProvider`

✅ Postgres provider — ranking + typo tolerance (Levenshtein)

✅ Meilisearch provider stub + flag/env wiring

✅ Search service + `GET /api/search` + `GET /api/search/suggest`

✅ Instant search (header ⌘K / mobile sheet)

✅ Suggestions, local search history, empty states

✅ `/search` results page + loading skeleton

✅ Document cache + debounce optimisation

✅ Vitest scoring unit tests

✅ `docs/product-search.md`

Out of scope:

- Meilisearch client + index sync
- Search analytics

---

## Shopping Cart (2026-07-25)

✅ Prisma `Cart` + `CartItem` (guest token + user)

✅ Cart service — add / update / remove / clear / merge / migrate

✅ Validation + Inventory stock checks + totals

✅ Public APIs `/api/cart/*`

✅ Guest cookie persistence + logged-in cart

✅ Guest → user merge on sign-in

✅ Optimistic TanStack Query mutations + error rollback

✅ `/cart` page, header badge, mobile bottom nav

✅ PDP wired to server cart

✅ Vitest calculation tests

✅ `docs/shopping-cart.md`

Out of scope:

- Stock reservation on add (done at checkout)

---

## Checkout (2026-07-25)

✅ Shipping + billing forms with address validation

✅ Shipping methods + tax calculation (config-driven)

✅ Order summary preview API

✅ Place order → Orders snapshots + Inventory reserve + clear cart

✅ Confirmation page with payment slot

✅ Mobile-first checkout UI, loading + error states

✅ Prisma `Order` / `OrderItem`

✅ `docs/checkout.md`

Out of scope:

- Admin order management

---

## Payments (2026-07-25)

✅ `PaymentProvider` interface (replaceable)

✅ Stripe provider (PaymentIntents + Elements)

✅ Razorpay provider placeholder (same interface)

✅ Payment service — intent, confirm success, fail, retry

✅ Server-side intent verification before PAID

✅ Stock commit on payment success

✅ Secure secret handling + structured logging

✅ APIs `/api/payments/*` + confirmation UI wiring

✅ `docs/payments.md`

Out of scope:

- Stripe webhooks
- Full Razorpay Orders API
- Refunds UI

---

## Orders (2026-07-25)

✅ Order creation with snapshots (`createOrder`)

✅ Lifecycle transition graph (single authority)

✅ Status management (admin fulfill / ship / complete / cancel)

✅ Admin order list + detail (mobile card + desktop table)

✅ Customer order history (`/account/orders`)

✅ Invoice model (`Invoice` / `InvoiceLine`) issued on PAID

✅ Validation (Zod) + permissions (`Order.View` / `Order.Update`)

✅ APIs `/api/orders/*` + `/api/account/orders/*`

✅ Stock release on unpaid cancel

✅ `docs/orders.md`

Out of scope:

- Refunds / returns
- PDF export
- Split shipments

---

## Customer Accounts (2026-07-25)

✅ Profile (name/phone) on Better Auth user record

✅ Saved addresses CRUD + default shipping/billing

✅ Password management via Better Auth (`changePassword`)

✅ Account preferences (email/SMS + locale/currency)

✅ Order history integrated in account shell

✅ Mobile account nav + forms (44px targets)

✅ Zod validation + `/api/account/*` APIs

✅ Prisma `CustomerAddress` / `CustomerPreference` + User.phone

✅ `docs/customer-accounts.md`

Out of scope:

- Admin customer CRM
- Checkout saved-address picker
- Email change / MFA UI

---

## Order Tracking (2026-07-25)

✅ Timeline via `OrderTrackingEvent`

✅ Order + shipment status on tracking panel

✅ Delivery estimates from shipping method snapshot

✅ Customer tracking page `/account/orders/:id/tracking`

✅ Public `/track` (order number + email)

✅ Mobile UI + loading skeletons

✅ `CourierProvider` (manual + Delhivery placeholder)

✅ Admin ship form + APIs

✅ `docs/order-tracking.md`

Out of scope:

- Live courier API sync
- Split shipments
- SMS notifications (channel stubs live under Notifications — see `docs/notifications.md`)

---

## Business Dashboard (2026-07-25)

✅ Sales summary + revenue cards (today / 7d / 30d / awaiting payment)

✅ Responsive 14-day revenue chart (Recharts)

✅ Recent orders + inventory alerts + popular products

✅ Quick actions + business insights (“needs attention today”)

✅ Mobile-first layout + loading skeletons + empty states

✅ OWNER/MANAGER permission gate (`Analytics.View`)

✅ `GET /api/admin/dashboard`

✅ `docs/business-dashboard.md`

Out of scope:

- Deep analytics explorer (delivered as Analytics Dashboard)
- CSV export (delivered as Analytics Dashboard)
- Real-time push updates

---

## Homepage Builder (2026-07-25)

✅ Drag-and-drop section reordering (`@dnd-kit`)

✅ Section types: Hero, Featured products, Categories, Promo, Testimonials

✅ Draft editing + Preview + Publish snapshot

✅ Storefront `/` renders published homepage (fallback defaults)

✅ Admin `/admin/marketing` for business owners

✅ Marketing permissions + `featureFlags.marketing`

✅ `docs/homepage-builder.md`

Out of scope:

- Campaign engine
- WYSIWYG theme editor
- A/B tests

---

## Banner Management (2026-07-25)

✅ Create / edit / delete banners

✅ Schedule windows (`startsAt` / `endsAt`)

✅ CTA buttons + mobile/desktop image URLs

✅ Drag-and-drop ordering

✅ Draft preview + publish snapshot

✅ Storefront placements (top / mid / global)

✅ Analytics hooks (impression/click API + window sink)

✅ Admin `/admin/marketing/banners`

✅ `docs/banner-management.md`

Out of scope:

- Media library picker
- Admin impression dashboards
- A/B variants

---

## Promotions (2026-07-25)

✅ Coupons with unique store codes

✅ Percentage (bps) + fixed discount rules

✅ Expiry windows + global/per-customer usage limits

✅ Product- and category-specific targets

✅ Checkout apply + Order/Invoice discount persistence

✅ Admin `/admin/promotions` + REST APIs

✅ Zod validation + pluggable Promotion umbrella

✅ `docs/promotions.md`

✅ `featureFlags.promotions` / `marketingEngine`

Out of scope:

- Coupon stacking
- Automatic campaigns / BOGO
- Promo analytics dashboards

---

## Navigation Management (2026-07-25)

✅ Header / Footer / Mobile menus

✅ Nested links (one level) + visibility controls

✅ Drag-and-drop sibling ordering

✅ Draft preview + publish snapshot

✅ Storefront shell wired to published nav (with fallbacks)

✅ Admin `/admin/navigation`

✅ `docs/navigation-management.md`

✅ `featureFlags.navigation`

Out of scope:

- Mega-menus
- Admin sidebar CMS
- Multi-locale menus

---

## Theme & Branding (2026-07-25)

✅ Logo + favicon upload (STORE media)

✅ Colour palette → CSS variables

✅ Typography presets + border radius

✅ Button styles (solid / soft / outline)

✅ Store identity (name, tagline, meta)

✅ Live preview + persisted `StoreBrandTheme`

✅ Root layout injection + metadata favicon

✅ Admin `/admin/settings/branding`

✅ `docs/theme-branding.md`

✅ `featureFlags.branding`

Out of scope:

- Custom CSS paste
- Dark-mode brand override sets
- Multi-brand per store

---

## Store Settings (2026-07-25)

✅ Business details + contact + hours + social links

✅ Tax / shipping / currency / timezone / email settings

✅ Zod validation with owner-friendly messages

✅ Tabbed admin UI at `/admin/settings/store`

✅ Checkout + cart resolve store commerce overrides

✅ `docs/store-settings.md`

✅ `featureFlags.storeSettings`

Out of scope:

- Custom shipping method creation (catalog remains config)
- Multi-warehouse settings
- SMTP provider credentials (env/secrets)

---

## Analytics Dashboard (2026-07-25)

✅ Revenue / orders / customers overviews with prior-period deltas

✅ Conversion proxies (payment, fulfillment, repeat, AOV)

✅ Top products + responsive sales trends chart

✅ Date filters (7 / 14 / 30 / 90 / custom)

✅ CSV export (`GET /api/admin/analytics/export`)

✅ Actionable “what to do next” insights

✅ Admin `/admin/analytics` + nav enabled

✅ `GET /api/admin/analytics`

✅ `docs/analytics-dashboard.md`

Out of scope:

- Session/visit conversion (no traffic analytics yet)
- Real-time push updates
- Cohort funnels beyond order proxies

---

## Role-Based Access Control (2026-07-25)

✅ System roles + capability permission strings

✅ Permission groups (catalog, media, inventory, orders, marketing, …)

✅ Central `ROLE_PERMISSIONS` matrix (`config/rbac.config.ts`)

✅ Feature asserts delegate to `assertPermission` (no duplicated allowlists)

✅ Admin route protection via pathname → capability

✅ Capability-filtered admin navigation

✅ Team member role assignment + last-owner safeguards

✅ Admin UI `/admin/roles` + `GET/PATCH /api/admin/roles`

✅ Zod validation for assignments

✅ `docs/rbac.md`

✅ `featureFlags.rbac`

Out of scope:

- Custom DB-editable roles / per-user overrides
- Multi-store membership
- Local StoreRole as permission source

---

## Notifications (2026-07-25)

✅ Email channel (Resend + console fallback)

✅ In-app notifications + delivery ledger

✅ Customer preferences (email, in-app, SMS/WhatsApp flags)

✅ Order events (placed, paid, shipped, completed, cancelled)

✅ Admin alerts (owners/managers + orderNotifyEmail)

✅ Marketing blast to opted-in customers

✅ Notification centres (`/account/notifications`, `/admin/notifications`)

✅ Channel provider stubs for SMS + WhatsApp

✅ `GET/PATCH /api/notifications`

✅ `docs/notifications.md`

✅ `featureFlags.notifications`

Out of scope:

- Live Twilio / Meta adapters
- Inngest workers
- Browser push

---

# In Progress

## Refunds / Returns

Status: Not started

Remaining:

- Refund workflow
- Return reasons / restock rules
- Payment provider refund adapters

---

# Next Milestones

### Immediate

- Refunds / returns
- Razorpay / Delhivery adapters (optional)

---

### Short Term

- Stripe webhooks for async payment confirmation
- PDF invoice export
- Homepage media picker (STORE assets)
- Banner media picker (STORE assets)

---

### Medium Term

- Marketing / Promotions
- Homepage CMS
- Basic analytics

---

### Long Term

- Marketing Engine
- Analytics
- AI Assistant
- POS
- CRM
- Multi-store
- Warehouse

---

# MVP Scope

The MVP must demonstrate the platform's core value rather than feature completeness.

Must include:

- Mobile-first Storefront
- Authentication
- Product Catalogue
- Product Details
- Shopping Cart
- Checkout
- Admin Dashboard
- Product Management
- Promotions
- Homepage Management
- Basic Analytics
- Client Ownership Philosophy

Excluded from MVP:

- Loyalty
- Referrals
- AI
- Multi-store
- Marketplace
- Warehouse
- Advanced Analytics
- CRM

---

# Open Questions

## Product

- Marketing capabilities for MVP detail level
- Theme customisation model for white-label clients — resolved via `StoreBrandTheme` (`docs/theme-branding.md`)

---

## Technical

- Event-driven vs direct service communication
- Queue implementation timing (Inngest)
- Caching strategy
- Prisma schema ownership boundaries per feature

---

# Architectural Decisions

## Decision 001

Architecture Style

Decision:

Modular Monolith

Reason:

Faster development while maintaining clear module boundaries.

---

## Decision 002

Deployment

Decision:

Independent deployment for every client.

Reason:

No shared infrastructure.
Client ownership is a core product principle.

---

## Decision 003

Business Model

Decision:

One-time deployment with optional paid enhancements.

Reason:

Avoid recurring platform dependency.

---

## Decision 004

Mobile First

Decision:

Design every customer experience for mobile first.

Reason:

The majority of customers shop on mobile devices.

---

## Decision 005

Configuration First

Decision:

Business behaviour should be configurable wherever practical.

Reason:

Reduce custom development while preserving flexibility.

---

## Decision 006

Core Platform

Decision:

Client customisations must never modify the Commerce OS Core.

Reason:

Maintain long-term maintainability and enable reuse across all client projects.

---

## Decision 007

Project Foundation Layout

Decision:

App Router route groups for storefront/admin/auth; features own business domains; Prisma client generated to `/generated`.

Reason:

Matches Architecture Context boundaries and protects generated code per AI Workflow Rules.

---

## Decision 008

Prisma 7 Driver Adapter

Decision:

Use `@prisma/adapter-pg` with lazy `getPrisma()`.

Reason:

Prisma 7 requires a driver adapter; lazy init avoids build-time database coupling.

---

## Decision 009

Authentication ownership

Decision:

Better Auth for sessions; `features/identity` owns User + single-store membership. RBAC deferred.

Reason:

Architecture separates authentication from authorization. Completing Auth end-to-end without inventing permission behaviour.

---

## Decision 010

Category soft delete

Decision:

Soft-delete categories (`deletedAt`) and cascade to descendants; rename slug to free uniqueness.

Reason:

Preserve referential history while allowing slug reuse; hard delete would break product links unexpectedly.

---

# Risks

Current risks:

- Overengineering before validating the MVP.
- Scope expansion during MVP development.
- Building reusable infrastructure too early.
- Delaying user validation.

Mitigation:

Prioritise demonstrable business value over feature quantity. Foundation is complete — next work must be vertical MVP slices.

---

# Technical Debt

- `BETTER_AUTH_SECRET` must be set for Authentication to run.
- PostgreSQL must be migrated (`npm run db:migrate`) before identity / catalog / cart / checkout works.
- Admin routes are auth-gated only — any signed-in user can open `/admin` until Roles/RBAC lands.
- `context/` copies superseded by `/docs` — remove after team confirms.

---

# Ideas Backlog

Future ideas that are intentionally out of scope for the MVP.

- AI Assistant
- POS
- Warehouse
- CRM
- Marketing Automation
- Subscription Commerce
- Marketplace
- Multi-language
- Multi-currency
- Native Mobile Apps
- Headless API

---

# Session Notes

Foundation initialised on 2026-07-25.

Core differentiators reinforced:

- Complete client ownership
- No vendor lock-in
- Business-owner-friendly administration
- Mobile-first customer experience
- Modular architecture
- Configuration before customisation
- Long-term maintainability

Current priority:

Roles / RBAC hardening, Refunds, or Razorpay provider.

---

# Definition of Ready

A feature may begin implementation only when:

- Business requirements are documented.
- Architecture impact is understood.
- UX flow is defined.
- Dependencies are identified.
- Acceptance criteria are written.

---

# Definition of Done

A feature is complete when:

- Business requirement satisfied.
- End-to-end functionality works.
- Mobile tested.
- Validation implemented.
- Error handling complete.
- Logging implemented.
- Documentation updated.
- Build passes.
- Tests pass.
- No unresolved blockers remain.

---

# Next Session

Immediate priority:

Roles / RBAC hardening, Refunds / returns, or payment/courier adapters.

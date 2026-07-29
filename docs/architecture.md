# Architecture Context

# Commerce OS
Version 1.0

---

# Technology Stack

| Layer | Technology | Role |
|---------|------------|------|
| Framework | Next.js (App Router) + TypeScript | Full-stack web application framework |
| Runtime | Node.js | Application runtime |
| UI | Tailwind CSS + shadcn/ui | Design system and reusable UI components |
| State Management | TanStack Query | Server state, caching, mutations, optimistic updates |
| Forms | React Hook Form + Zod | Forms, validation and type safety |
| Authentication | Better Auth | Authentication, user management and session handling |
| ORM | Prisma | Database access and schema management |
| Database | PostgreSQL | Primary relational database |
| Storage | Supabase Storage / S3 Compatible Storage | Product images, media and uploaded files |
| Search | Meilisearch (Future) / Postgres provider (now) | Product search via replaceable `ProductSearchProvider` |
| Queue | Inngest (Future) | Background jobs and scheduled workflows |
| Email | Resend | Transactional emails |
| Payments | Stripe / Razorpay (Configurable) | Payment processing |
| Analytics | PostHog (Optional) | Product analytics and behaviour tracking |
| Deployment | Vercel | Application hosting |
| Monitoring | Sentry | Error monitoring and diagnostics |
| Logging | Pino | Structured application logging |

---

# High-Level Architecture

Commerce OS follows a modular monolith architecture.

Business capabilities are isolated into independent domains while sharing a single deployable application.

Future extraction into services should be possible without major rewrites.

Architecture priorities:

- Simplicity
- Maintainability
- Clear ownership
- Modularity
- Mobile-first
- Configuration-first

---

# System Boundaries

## app/

Owns:

- Routing
- Layouts
- Pages
- Server Components
- Route Handlers

Must NOT contain business logic.

---

## components/

Owns:

- Reusable UI
- Design System
- Business Components

No database access.

---

## features/

Owns individual business capabilities.

Examples:

- Catalog
- Orders
- Customers
- Marketing
- Checkout
- Inventory

Every feature owns:

- UI
- Business logic
- Validation
- API contracts
- Services

---

## lib/

Owns shared utilities.

Examples:

- Database
- Authentication
- Logging
- Helpers
- Constants

No business rules.

---

## prisma/

Owns:

- Database schema
- Migrations
- Seed data

---

## public/

Owns:

- Static assets
- Icons
- Fonts
- Images

---

## docs/

Owns all project documentation.

Documentation is considered part of the product.

---

## config/

Owns:

- Environment configuration
- Feature flags
- Global constants

---

## types/

Owns:

- Shared types
- Interfaces
- DTOs

---

# Core Business Domains

Commerce OS consists of the following business domains.

- Identity
- Storefront
- Catalog
- Search
- Cart
- Checkout
- Payments
- Orders
- Inventory
- Customers
- Marketing
- CMS
- Analytics
- Notifications
- Integrations
- Settings

Each domain owns its own business rules.

Domains communicate through well-defined services.

---

# Storage Model

## PostgreSQL

Stores:

- Users
- Stores
- Products
- Categories
- Orders
- Customers
- Inventory
- Coupons
- Settings
- Roles
- Permissions
- Business configuration

---

## Object Storage

Stores:

- Product images
- Brand assets
- Marketing banners
- Uploaded media
- Downloadable files

Database stores only references.

---

## Environment Variables

Stores:

- API Keys
- Secrets
- Third-party credentials

Never expose secrets to the client.

---

# Authentication Model

Authentication is handled through Better Auth.

Every authenticated user belongs to one store.

Each store owns:

- Products
- Orders
- Customers
- Marketing assets
- Business settings

Authentication is independent from authorization.

---

# Authorization Model

Role-Based Access Control (RBAC)

Initial roles:

- Owner
- Manager
- Marketing
- Inventory
- Customer Support
- Staff

Permissions are assigned by capability rather than page.

Example:

Product.Create

Order.View

Coupon.Edit

Inventory.Update

See [`rbac.md`](./rbac.md) for the capability matrix, route gates, and team assignment UI.

---

# Module Ownership

Every module owns one business capability.

Example:

Catalog owns:

- Products
- Categories
- Brands
- Collections

Orders own:

- Orders
- Invoices
- Order tracking / shipments
- Refunds
- Returns

Customers own:

- Customer profile
- Saved addresses
- Account preferences

Marketing owns:

- Coupons
- Promotions
- Campaigns
- Homepage builder
- Banner management

> Commercial discount execution lives in `features/promotions` (Promotion umbrella). Marketing CMS remains homepage/banners; campaigns can attach later. Storefront navigation CMS lives in `features/navigation`.

Analytics owns:

- Business dashboard
- Store performance insights

Inventory owns:

- Stock
- Warehouses (Future)
- Stock Movements

No module may modify another module's internal data directly.

Communication must occur through public services.

---

# Architectural Invariants

## 1.

Business logic never lives inside pages or UI components.

---

## 2.

Every business rule has one authoritative implementation.

---

## 3.

Database access occurs only through repository/service layers.

---

## 4.

UI components never query the database directly.

---

## 5.

Every feature is independently testable.

---

## 6.

Configuration is preferred over hardcoded behaviour.

---

## 7.

Every important action produces structured logs.

---

## 8.

Every module owns its own validation.

---

## 9.

No duplicate business logic.

---

## 10.

Client-specific customisation must never pollute the Commerce OS Core.

---

## 11.

Core platform code remains reusable across all client deployments.

---

## 12.

Every feature must be mobile-first.

---

## 13.

Performance is a product feature, not an optimisation.

---

## 14.

Every business capability has one clear owner.

---

## 15.

Documentation is part of the architecture and must evolve alongside the code.

---

# Design Philosophy

Commerce OS is built around three users:

1. Business Owner
2. Store Customer
3. Platform Developer (Future You)

Every architectural decision should improve the experience for at least one of these users without significantly harming the others.

---

# Long-Term Evolution

The architecture should support future expansion without requiring major redesign.

Planned future capabilities include:

- Native Mobile Apps
- POS
- Warehouse Management
- CRM
- AI Assistants
- Marketing Automation
- Multi-language
- Multi-currency
- Multi-store
- B2B Commerce

These should be additive modules rather than architectural rewrites.
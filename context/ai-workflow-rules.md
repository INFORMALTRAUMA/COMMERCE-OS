# AI Workflow Rules

## Approach

Build Commerce OS using a specification-driven, architecture-first workflow.

The project is developed in small, incremental feature units. Every implementation must follow the project's documentation rather than assumptions. Documentation is the single source of truth.

Development order:

1. Vision & Product Strategy
2. Blueprint
3. Architecture
4. Data Model
5. UX Principles
6. Technical Design
7. Feature Specifications
8. Implementation

Every feature must align with the platform's core philosophy:

- Business-owner first
- Mobile-first experience
- Configuration before customization
- Modularity by default
- Maintainability over shortcuts
- Client ownership over vendor lock-in

Never implement functionality that contradicts these principles.

---

# Scoping Rules

- Work on one feature or business capability at a time.
- Finish one feature completely before starting another.
- Prefer vertical slices (UI → API → Database → Validation) over partially completed systems.
- Keep pull requests and implementation units small enough to review quickly.
- Every feature must be independently testable.
- Every implementation should have a clear definition of done.
- Avoid speculative development.

---

# When to Split Work

Split work whenever a task combines multiple independent concerns.

Examples include:

- UI implementation and infrastructure setup
- Multiple unrelated business domains
- Authentication and commerce logic
- Admin functionality and storefront functionality
- Search and inventory
- Orders and marketing
- Payments and notifications
- Multiple API resources
- Multiple database migrations
- Refactoring mixed with new functionality
- Requirements that are not fully documented

If the implementation cannot be verified end-to-end in a short development cycle, it is too large and must be divided.

---

# Handling Missing Requirements

Never invent business behaviour.

If documentation is incomplete:

- Stop implementation.
- Update the relevant specification.
- Record unanswered questions in `progress-tracker.md`.
- Resolve the requirement before writing production code.

Reasonable technical defaults are acceptable only when they do not affect business behaviour.

If unsure:

Documentation wins over assumptions.

---

# Architectural Invariants

The following rules are non-negotiable.

## Business First

Every feature must solve a business problem.

---

## Single Responsibility

Every module owns one business capability.

---

## Clear Ownership

Every business rule has one authoritative implementation.

Duplicate business logic is prohibited.

---

## Configuration Before Customization

If behaviour can be configured, do not hardcode it.

---

## Modular Design

Features should be isolated whenever practical.

Modules should be replaceable without affecting unrelated systems.

---

## Client Ownership

Never design features that require Commerce OS infrastructure after deployment.

Client-owned resources include:

- Domain
- Hosting
- Database
- Storage
- Payment Gateway
- Email Provider
- Third-party Integrations

---

## Mobile First

All customer-facing experiences are designed for mobile first.

Desktop is an enhancement.

---

## Business Language

Use terminology that business owners understand.

Avoid exposing technical language in the admin interface whenever possible.

---

## Maintainability

Prefer readability over cleverness.

Future-you should understand the implementation immediately.

---

# Protected Files

Do not modify these unless explicitly instructed.

- `/components/ui/**`
- `/generated/**`
- `/public/vendor/**`
- Third-party libraries
- Generated API clients
- Generated ORM files
- Auto-generated migration snapshots

Never edit generated code directly.

---

# Documentation Responsibilities

Whenever implementation changes architecture or behaviour, update the appropriate documentation.

Examples include:

- Architecture decisions
- Business rules
- Module boundaries
- Database model changes
- API contracts
- Feature specifications
- Coding standards
- Configuration options
- Environment variables
- Deployment requirements

Documentation must evolve with the implementation.

---

# Progress Tracking

Every completed feature should update `progress-tracker.md` with:

- Feature name
- Status
- Date completed
- Outstanding work
- Technical debt
- Open questions
- Future improvements

Never leave implementation progress undocumented.

---

# Definition of Done

A feature is complete only when:

- Business requirements are satisfied.
- Implementation follows the documented architecture.
- UI is complete.
- Backend behaviour is complete.
- Validation is complete.
- Error states are handled.
- Logging is added where appropriate.
- Documentation is updated.
- Tests pass.
- Build succeeds.
- No TODOs remain unless explicitly tracked.

---

# Before Moving to the Next Unit

Verify all of the following:

1. The current feature works end-to-end.
2. No architectural invariant has been violated.
3. Module responsibilities remain clear.
4. Documentation reflects the implementation.
5. `progress-tracker.md` is updated.
6. Existing functionality has not regressed.
7. Build passes successfully.
8. Linting passes.
9. Tests pass.
10. The implementation can be demonstrated independently.

If any item fails, do not begin the next feature.

---

# AI Assistant Behaviour

When assisting with development:

- Follow the documented architecture.
- Never introduce undocumented business behaviour.
- Ask for clarification instead of guessing.
- Prefer extending existing patterns over creating new ones.
- Explain architectural trade-offs before suggesting major changes.
- Prioritise long-term maintainability over short-term speed.
- Keep implementations simple unless complexity is justified.
- Treat documentation as the source of truth.
- Challenge decisions that violate the project's core principles.
- Always consider whether a solution improves the experience for both the business owner and the end customer.

The goal is not merely to produce working software, but to build a reusable, maintainable Commerce Operating System that can support many independent client deployments without compromising quality, clarity, or long-term sustainability.
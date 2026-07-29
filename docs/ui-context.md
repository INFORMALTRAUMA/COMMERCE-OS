# UI Context

Commerce OS Design System
Version 1.0

---

# Design Philosophy

Commerce OS is designed around one principle:

> **Simple enough for any business owner. Beautiful enough to compete with premium brands.**

The interface should feel:

- Premium
- Modern
- Spacious
- Fast
- Calm
- Mobile-first
- Business-focused

Every screen should reduce cognitive load.

Users should always know:

- Where they are
- What they can do
- What happens next

---

# Design Principles

## Mobile First

Every screen is designed for mobile before desktop.

Desktop layouts should extend the mobile experience—not replace it.

---

## Simplicity

Every component must justify its existence.

If an element does not improve usability, remove it.

---

## Consistency

The same action should always look and behave the same.

Buttons.

Cards.

Forms.

Modals.

Tables.

Navigation.

Everything should be predictable.

---

## Hierarchy

Users should naturally notice:

1. Primary Action
2. Important Information
3. Supporting Information

Nothing should compete for attention.

---

## Accessibility

Every interface should be usable by everyone.

- Keyboard navigation
- Proper focus states
- Sufficient colour contrast
- Readable typography
- Clear labels

Accessibility is a feature.

---

# Theme

Light-first with optional Dark Mode.

Reason:

Business owners spend hours inside the admin dashboard.

A clean, bright interface improves readability during long sessions.

Dark mode should be available but never compromise usability.

---

# Colour Tokens

All colours must use CSS custom properties.

Never hardcode colour values inside components.

| Role | CSS Variable | Value |
|---------|----------------|-------------|
| Background | `--background` | `#FAFAFA` |
| Surface | `--surface` | `#FFFFFF` |
| Surface Secondary | `--surface-muted` | `#F5F5F5` |
| Primary Text | `--text-primary` | `#111827` |
| Secondary Text | `--text-secondary` | `#6B7280` |
| Border | `--border` | `#E5E7EB` |
| Primary | `--primary` | `#2563EB` |
| Primary Hover | `--primary-hover` | `#1D4ED8` |
| Success | `--success` | `#16A34A` |
| Warning | `--warning` | `#F59E0B` |
| Error | `--error` | `#DC2626` |
| Info | `--info` | `#0EA5E9` |

---

# Typography

| Usage | Font |
|------------|----------------|
| UI | Geist Sans |
| Headings | Geist Sans |
| Code | Geist Mono |

Font Scale

Display sizes are fluid — they scale with the viewport so a hero never clips on a
360px phone and never looks undersized on a 27" monitor.

| Element | Size |
|--------------|-----------|
| Hero | `clamp(30px, 5.5vw, 48px)` |
| Page Title | `clamp(24px, 4vw, 36px)` |
| Section Title | `clamp(20px, 2.5vw, 28px)` |
| Card Title | 20px |
| Body | 16px |
| Caption | 14px |
| Small | 12px |
| Eyebrow | 12px · uppercase · 0.08em tracking |

Use a consistent type scale throughout the application. Never set display sizes
with fixed pixel values — use the `text-hero` / `text-page-title` utilities.

---

# Border Radius

| Component | Radius |
|---------------|------------|
| Buttons | rounded-lg |
| Inputs | rounded-lg |
| Cards | rounded-xl |
| Dropdowns | rounded-xl |
| Dialogs | rounded-2xl |
| Drawers | rounded-2xl |
| Images | rounded-xl |

Rounded corners should create a soft, approachable interface.

---

# Shadows

Prefer subtle elevation.

| Usage | Shadow |
|---------------|----------------|
| Card | shadow-sm |
| Modal | shadow-xl |
| Floating UI | shadow-lg |

Avoid excessive shadows.

---

# Spacing

Use an 8px spacing system.

Examples:

4

8

16

24

32

40

48

64

Never use arbitrary spacing values.

---

# Component Library

- Tailwind CSS
- shadcn/ui
- Radix UI
- Lucide Icons

Never reinvent components that already exist.

Extend existing components rather than duplicating them.

---

# Buttons

Primary

Solid accent colour.

Used for the primary action.

---

Secondary

Subtle border.

Used for supporting actions.

---

Ghost

No background.

Navigation only.

---

Danger

Red.

Only for destructive actions.

---

# Forms

Forms should feel approachable.

Rules:

- Labels above fields.
- Clear validation.
- Helpful placeholder text.
- Instant feedback.
- Required fields clearly marked.
- Never rely solely on colour for errors.

---

# Tables

Tables are optimised for business users.

Features:

- Sticky headers
- Search
- Filters
- Pagination
- Bulk actions
- Mobile-friendly alternatives

---

# Cards

Cards should be the primary content container.

Every card should contain:

- Title
- Supporting information
- Primary action
- Optional secondary actions

---

# Navigation

Customer Navigation

- Minimal
- Fast
- Product-focused

---

Admin Navigation

Organised around business tasks.

Examples:

🏪 Store

📦 Products

🛒 Orders

📈 Marketing

👥 Customers

📊 Analytics

⚙️ Settings

Never expose technical terminology unnecessarily.

---

# Editorial Layer

The storefront alternates two kinds of band.

**Full-bleed** — imagery runs edge to edge. Used for the hero and promotional
banners. This is what makes a store feel like a store rather than a dashboard.

**Contained** — everything the shopper reads or clicks stays inside
`max-w-6xl px-4`. Prices, buttons, and forms must feel measured and dependable.

Bands are separated by `--section-gap` (48px mobile, 80px desktop). Whitespace
between bands is what makes a small catalogue look intentional.

## Text on photography

Owner-uploaded photos are unpredictable, so contrast cannot be assumed.

- Copy over an image sits on `--scrim-copy`, applied to the copy block itself —
  not to the whole image. A gradient sized to the image fades out exactly where
  a headline usually sits.
- `--scrim` is mood only; it is not strong enough to carry text.
- Use `text-on-image` / `text-on-image-muted`, never raw white.
- Verify contrast by measuring rendered pixels, not by eye. A bright photo can
  look fine and still measure 2:1.
- Components must render a dignified typographic variant when no image exists.

---

# Layout Patterns

## Storefront

Mobile-first shopping experience.

Header is three zones: brand, primary nav (desktop only), actions. On mobile,
search gets its own full-width row rather than competing in the top row.

Bottom navigation carries at most four items — labels truncate beyond that at
360px. Four covers the whole shopper loop: browse, find, buy, account.

Large touch targets: 44px minimum, 48px for primary CTAs.

Product-first design.

---

## Admin

Desktop

- Left Sidebar
- Top Navigation
- Content Area

Mobile

- Collapsible Drawer
- Bottom Actions
- Responsive Cards

---

# Icons

Lucide React

Sizes

Small

16px

Medium

20px

Large

24px

Only outline icons.

Maintain consistent visual weight.

---

# Animations

Animations should support usability.

Examples:

- Page transitions
- Drawer animations
- Loading skeletons
- Toast notifications
- Button feedback

Rules:

- Fast
- Smooth
- Never distracting

Respect reduced motion preferences.

---

# Images

Images should be:

- Optimised
- Lazy loaded
- Responsive
- High quality

Always use modern formats when possible.

---

# Mobile Design Rules

This is a mobile-first platform.

Minimum touch target:

44px

Thumb-friendly navigation.

Bottom actions where appropriate.

One-handed usability is preferred.

Avoid horizontal scrolling.

Prioritise vertical content flow.

---

# Design Checklist

Every new screen must satisfy:

- Mobile-first
- Accessible
- Responsive
- Uses design tokens
- Uses reusable components
- Clear hierarchy
- Clear primary action
- Consistent spacing
- Consistent typography
- Predictable behaviour
- Fast loading
- Minimal cognitive load

If a screen fails any of these checks, it should not be considered complete.
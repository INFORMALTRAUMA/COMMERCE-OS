# Commerce OS — Design Direction

Status: **proposed, awaiting approval.** No implementation until the direction is signed off.

This document replaces the visual language, not the architecture. It supersedes the
visual portions of `docs/ui-context.md` and `docs/storefront-experience-design.md`
if approved.

---

## 0. The premise I have to challenge first

The brief asks for a UI so distinctive that **"if the logo were removed, people
should still know it is Commerce OS."**

Taken literally, that instruction would destroy the product.

Commerce OS is white-label. The person looking at a storefront is not our
customer — they are *our customer's* customer. If a shopper can tell that a
jeweller's store was built on Commerce OS, then the jeweller's brand has been
overwritten by ours. No luxury brand will accept that, and "premium enough for
luxury brands" is an explicit goal in the same brief. The two requirements are in
direct conflict.

The conflict resolves once you notice there are **two products with two
audiences**:

| | Audience | Who they buy from | Should recognise |
|---|---|---|---|
| **Admin** | The shop owner | Commerce OS | **Commerce OS, loudly** |
| **Storefront** | The shopper | The merchant | **The merchant** |

So the answer is not "less identity" — it is **identity at the right layer**:

- **The storefront is recognisable in its *grammar*: proportion, rhythm,
  structure, and motion.** Not in its colour or typeface. You recognise a
  well-built store by its plan and its light, not by a sticker on the door. A
  designer auditing ten storefronts should be able to pick ours out. A shopper
  should never think about it.
- **The admin is recognisable in its *voice*: colour, typography, tone, personality.**
  This is where Commerce OS should be unmistakable, because here we *are* the
  product being sold.

That single distinction is the most consequential decision in this document,
because it explains the deepest flaw in what exists today: **the storefront and
the admin currently share one visual language, and it is the admin's.** That is
why the shop looks like a dashboard. Everything below follows from separating
them.

One more correction to the brief, offered honestly rather than diplomatically:
the instruction "treat every existing screen as disposable" is right about the
*visual language* and wrong about *correctness*. The heading-order fix, the
publish-payload fix, the measured scrims, and the fluid type scale are not
style — they are defects that were repaired. Re-litigating them would spend your
money to arrive back where we are. Everything else in the visual layer is fair
game, and this document treats it as such.

---

## 1. Audit — every screen, unsoftened

Findings are drawn from the code, not from impressions. Counts and values are
real.

### 1.1 The system-level indictment

**The palette is Tailwind's defaults, unedited.**

| Token | Value | What it actually is |
|---|---|---|
| `--primary` | `#2563eb` | Tailwind `blue-600` |
| `--text-primary` | `#111827` | Tailwind `gray-900` |
| `--text-secondary` | `#6b7280` | Tailwind `gray-500` |
| `--border` | `#e5e7eb` | Tailwind `gray-200` |
| `--surface-muted` | `#f5f5f5` | Tailwind `neutral-100` |
| `--radius` | `0.5rem` | shadcn default |

There is not one colour decision in the entire product. This is the default
palette of every scaffolded project since 2023. Combined with **Geist** (the
Vercel default typeface) and **shadcn's untouched `Card`**
(`rounded-xl shadow-sm ring-1 ring-border`), the UI does not merely look
generic — it is forensically identifiable as `create-next-app` plus `shadcn add`.
The logo is currently the *only* thing distinguishing it.

**The design system is decorative.** `globals.css` defines `--space-1` … `--space-8`
and a matching Tailwind spacing scale. `docs/design-tokens.md` states that
components "must use semantic tokens." The code does not. It uses raw
`gap-8`, `p-5`, `min-h-11`, `size-20`, `max-w-6xl`, `rounded-2xl` inline —
**139 hand-rolled bordered-box wrappers, 110 of them (79%) inside `features/`.**
The `Card` primitive exists and is used on **zero** storefront screens; every
surface re-implements `rounded-2xl border border-border bg-surface p-4 shadow-sm`
by hand. A system that is documented but not obeyed is not a system.

**Two tokens are missing entirely: elevation and motion.** No shadow tokens, no
duration tokens, no easing tokens. `shadow-sm` is sprayed onto nearly every
surface and each component invents its own transition. There is no shared sense
of weight or timing, which is precisely what makes an interface feel
manufactured rather than designed.

**A measurable accessibility failure ships today.** `--text-secondary` (`#6b7280`)
on `--surface-muted` (`#f5f5f5`) measures **4.43:1**. AA requires 4.5:1 for text
under 18.66px, and this pairing is used at 14px (`text-caption`) — including in
the account navigation pills, where inactive items are literally
`bg-surface-muted text-text-secondary`. It passes on white (4.83:1) and fails on
every muted surface. Dark mode passes (5.78:1). This is a real defect, not a
theoretical one.

**Two webfonts load for one purpose.** Geist Sans and Geist Mono are both
fetched. Mono is used for tracking numbers and hex codes — a full font download
for incidental text.

### 1.2 Product listing (`/products`, `/categories/[slug]`)

- **Generic:** `max-w-6xl mx-auto px-4 py-8` with `gap-8` — the identical wrapper
  used by every other page. The listing has no character of its own.
- **Hurts conversion, badly:** the first thing in the DOM after the title is a
  bordered filter panel containing **six controls plus two buttons**
  (`rounded-2xl border border-border bg-surface p-4`). On a 390px screen it
  consumes most of the first viewport. **A shopper arriving at a category page
  sees a form before they see a product.** Filtering is also non-live: nothing
  happens until "Apply filters" is pressed, so the panel is a cost paid upfront
  for a benefit most visitors never use.
- **Hurts usability:** three different pagination models exist across the app —
  `ProductLoadMore` (mobile), `ProductPagination` (desktop, `hidden md:block`),
  and a third bespoke page-number list on `/search` with no prev/next.
- **Inconsistent without intent:** `ProductGrid` uses `gap-x-3 gap-y-8`;
  `SearchResultsGrid` uses `gap-4` for the same cards. Two grids, one job.
- **Hurts performance:** eight hydrated form controls on every listing render,
  above the product imagery.

### 1.3 Product detail (`/products/[slug]`)

- **Hurts accessibility:** the page renders `<main>` **inside** `StorefrontShell`'s
  `<main>`. Nested landmarks.
- **Hurts conversion — the ordering is backwards:** DOM order is
  `h1 → price → availability → variants → **quantity** → Add to cart`. A quantity
  stepper (two 44px buttons flanking a raw `w-16` input) sits between the shopper
  and the buy button. Nobody chooses "how many" before deciding "whether." It is
  a control that costs every buyer and serves almost none.
- **Hurts conversion — nothing supports the decision:** there is no delivery
  estimate, no returns window, no stock reassurance anywhere near the CTA. The
  most expensive moment in the funnel is unsupported.
- **Template-like:** gallery left, info right, thumbnail strip of `size-16`
  squares below. This is the 2015 e-commerce PDP, unchanged.
- **Outdated:** specifications render as an always-expanded bordered `<dl>`
  (`divide-y rounded-2xl border`) — a spec sheet given the same visual weight as
  the buy decision.
- **Generic recommendations:** one module, "You may also like", a 4-up card grid
  at the very bottom. Single-purpose, single-layout, positioned where it cannot
  influence basket size.

### 1.4 Category discovery (`/categories`)

- **The worst screen in the product.** Departments are rendered as
  `size-20` — **80×80 pixel** thumbnails inside bordered rows, beside a name and
  a product count.
- **Hurts conversion:** an 80px square cannot communicate a department. And the
  product count *advertises thin inventory* — "Lighting · 2 products" is an
  argument against browsing.
- **Hurts accessibility:** department names are `<p className="truncate">`, not
  headings. There is no landmark structure to navigate, and long names truncate.
- **Missed opportunity:** this is a *navigation* surface being rendered as a
  *list view*. It is the single biggest gap between what the platform promises
  ("walking through departments in a physical store") and what it delivers.

### 1.5 Search

- **Hurts usability:** the results page has **no sort and no filters at all.** The
  highest-intent path in the store is the least controllable one.
- **Hurts accessibility:** the breadcrumb is a `<p>` containing links, not a
  `<nav>`. Pagination is page numbers only — no previous/next, which is the
  primary affordance for keyboard and screen-reader users.
- **Corporate copy:** "Find products by name, SKU, or description." *SKU* is
  warehouse vocabulary shown to shoppers.

### 1.6 Cart

- **Hurts conversion:** the summary contains three stacked full-width buttons —
  Checkout, Continue shopping, and **Clear cart**. A destructive action is given
  equal visual prominence to the primary action, permanently.
- **Hurts mobile:** on a single-column layout the summary sits below every line
  item, so the total is unreachable without scrolling past the whole cart.
- **No trust signals:** one caption about shipping and tax. No returns policy, no
  payment marks, nothing that answers "is this safe."

### 1.7 Checkout — the most expensive screen, and the weakest

- **Field load:** **11 text inputs** in the default path, **18** if billing
  differs, plus a checkbox and three radios. Required: 8.
- **Fields that should not exist:** `Country` is asked despite a single-country
  store config. `State` is asked despite being derivable from the PIN code.
  `Billing same as shipping` is a checkbox that is pre-checked and stays checked
  for the overwhelming majority — a decision presented as a task.
- **Hurts mobile, severely:** the order summary is **last in document flow**,
  after Contact → Shipping → Billing → Method → Note. The shopper cannot see what
  they are paying while entering their details, and must scroll past every field
  to reach both the total *and* the Place Order button.
- **Hurts conversion:** the coupon field lives inside the right-hand summary
  `<aside>` — on mobile, roughly eighteen fields away from where anyone looks for
  it. Worse, it is *permanently visible*, which reliably sends shoppers off-site
  to hunt for a code they did not have.
- **Actively erodes trust:** the only reassurance on the page reads *"Payment can
  be completed in the next step when a gateway is connected."* That sentence tells
  a paying customer the store is unfinished. There are **no payment marks, no
  security copy, and no return policy** anywhere in checkout.

### 1.8 Account

- **Outdated pattern:** a horizontally-scrolling row of **seven pill links**
  (Overview, Profile, Addresses, Orders, Notifications, Preferences, Password).
  Horizontal scroll nav hides its own contents; this is a 2019 mobile-web
  compromise.
- **Dashboard theatre:** `/account` shows two numbers in two bordered cards —
  order count and address count — then repeats profile fields that already have
  their own page. **Neither number is information anyone wants.** The shopper came
  to answer one question: *where is my order?* That question is two taps away.
- **Fails accessibility:** inactive pills are the 4.43:1 pairing identified above.
- **Six routes for what is one job plus rare settings.**

### 1.9 Admin

- **Outdated shell:** 16rem left sidebar plus 56px topbar — the 2016 admin
  template. **Fourteen flat nav items**, ungrouped: Store, Products, Categories,
  Inventory, Orders, Homepage, Banners, Promotions, Navigation, Customers
  (disabled, "Coming soon"), Analytics, Notifications, Roles & team, Settings.
  Fourteen undifferentiated choices is not navigation; it is a menu of
  everything, and *Homepage* and *Banners* and *Navigation* are three separate
  destinations for one mental task ("change how my shop looks").
- **A disabled nav item ships to customers.** "Customers — Coming soon" tells a
  paying owner the product is incomplete, every single session.
- **Jargon aimed at non-technical owners** — the most serious admin problem,
  because the brief's stated user is "business owners with little technical
  knowledge":

| Term shown to owners | Where |
|---|---|
| **Slug** | Product form field; `/{slug}` shown as page subtitle; product table |
| **SKU** | Product form; order line items |
| "Major currency units (e.g. 499.00)" | Price field help text |
| **"₹ in paise / minor units"** | Store settings, free-shipping threshold |
| **"Price override (minor units, optional)"** | Shipping options |
| **"Product IDs (comma-separated)"** | Homepage section editor |
| **"Category IDs (comma-separated)"** | Homepage section editor |
| **CTA label / CTA link** | Every marketing form |
| **"Tone (primary \| muted \| accent)"** | Promo section |
| **"design tokens"**, badge reading **"Tokens"** | Branding page |
| **"On primary"**, "Surface muted" | Colour labels |
| **`ACTIVE` / `DRAFT`** raw enums | Product status badges |
| **"capabilities"** | Dashboard permission fallback |
| "Hero image **URL**" | Hero editor — expects a pasted URL, not an upload |

  An owner is being asked to understand minor units, comma-separated database
  IDs, and design tokens in order to put a photograph on their homepage.
- **Hurts owner confidence:** the branding page exposes **nine raw hex colour
  inputs** (`font-mono`) including "On primary". This is a developer's theme
  editor shipped to a shopkeeper. The near-certain outcome is a store with
  unreadable contrast, because nothing prevents it.
- **Density and rhythm:** the dashboard is four stat cards, a chart, and five
  panels — bordered boxes inside bordered boxes, two levels deep.

### 1.10 Summary of what is wrong, in one line each

| Axis | Verdict |
|---|---|
| Generic | Tailwind default palette, Geist, untouched shadcn Card |
| Template-like | 139 bordered boxes; every page the same `max-w-6xl py-8` wrapper |
| Corporate | Blue-600 primary; sidebar-and-topbar admin; stat cards |
| Outdated | Pill nav, thumbnail strips, always-open spec tables, 80px category tiles |
| Copied | The system is shadcn's defaults with a docs file describing them |
| Usability | Filters before products; three paging models; no search filters |
| Conversion | Quantity before CTA; summary after form; coupon in aside; no trust copy |
| Mobile | Filter panel eats viewport 1; checkout total unreachable; pill nav truncates |
| Accessibility | 4.43:1 shipping; nested `<main>`; categories not headings; no prev/next |
| Performance | 139 painted boxes; 2 webfonts; 8 hydrated controls above listing imagery |

---

## 2. Three directions

Each is a different answer to "what kind of place is this?", not three skins.

### Direction A — **The Gallery**

*The product is an exhibit.*

Extreme whitespace; asymmetric, off-grid placement; large serif display type
against a small neutral sans; imagery presented as plates with wide margins;
no borders anywhere; slow, deliberate reveals. Nearest references: a museum
catalogue, *Kinfolk*, Aesop.

**Strengths.** Instantly premium. Makes a 19-product catalogue look deliberately
curated rather than empty — the single hardest problem for our customer size.
Whitespace is the cheapest luxury signal there is, and it costs nothing to
render.

**Fatal weaknesses.** It is hostile to most of the target verticals: groceries and
electronics need density, comparison, and specifications, and The Gallery treats
specification as vulgar. It is slow to scan when a shopper knows what they want.
It requires excellent photography — a merchant with three mediocre phone photos
gets a layout that magnifies the mediocrity. And a serif display face is a strong
brand *voice*, which is exactly what a white-label storefront must not impose.

### Direction B — **The Counter**

*The store is a place with departments and wayfinding.*

Structure first. Persistent orientation — you always know which department you
are in. Strong horizontal organisation, signage-clear typography, generous but
efficient spacing, imagery in service of navigation. Nearest references: Muji,
John Lewis, a well-run department store.

**Strengths.** It is the only direction that survives the actual customer set:
it works at 19 SKUs and at 19,000, for a jeweller and for a grocer. It directly
delivers the brief's own metaphor ("walking through departments inside a physical
store"). It is *owner-proof* — the structure carries the page when the photography
is poor, which is the normal case. It solves "customers should never feel lost"
as a first-class concern rather than an afterthought.

**Weaknesses.** Risks reading utilitarian — supermarket rather than boutique.
Weakest of the three on emotion. Signage-weight typography everywhere becomes
shouty.

### Direction C — **The Atelier**

*Paper, ink, and weight.*

Warm off-white ground, a single ink colour, letterpress-influenced typography,
hairline rules instead of boxes, and motion with physical mass — panels slide
like well-made drawers. Nearest references: a letterpress catalogue, a leather
goods maker's swing tag.

**Strengths.** Emotionally the strongest, and warmth converts trust for small
businesses better than polish does — it reads *made by a person*. Timeless. As far
from a blue SaaS storefront as it is possible to be. The motion model is
distinctive at almost zero performance cost.

**Weaknesses.** A warm paper palette is itself a brand voice, and it fights
merchants who need cool and clinical — cosmetics, electronics. Risks twee.
Literal paper texture is a payload cost for decoration.

### 2.1 Comparison and rejection

| | A: Gallery | B: Counter | C: Atelier |
|---|---|---|---|
| Premium | ★★★ | ★★ | ★★★ |
| Works for all verticals | ★ | ★★★ | ★★ |
| Survives bad owner content | ★ | ★★★ | ★★ |
| Emotional | ★★ | ★ | ★★★ |
| Scales 19 → 19,000 SKUs | ★ | ★★★ | ★★ |
| White-label neutral | ★ | ★★★ | ★ |
| Mobile-native | ★★ | ★★ | ★★★ |
| Cheap to render | ★★★ | ★★★ | ★★ |

No direction wins alone. A and C are both beautiful and both **impose a voice**,
which the storefront may not do. B is neutral and scalable and **has no feeling**.

**What I reject outright:**

- From A: serif display as a system default (demote to a merchant-selectable
  option); extreme asymmetry on listing and search, where scanning beats drama.
- From C: the warm paper palette as a system default (it becomes a merchant
  preset); literal paper texture; any decorative illustration.
- From B: signage-weight type as a general rule; any persistent sidebar in the
  shopper path.

---

## 3. The final direction — **Plan, Light, Weight**

One skeleton, one surface treatment, one behaviour model. The merge keeps B's
skeleton, A's surface discipline, and C's behaviour — and each contributes exactly
one of the three axes.

> **Plan** is structure: departments, wayfinding, and the rhythm of bands. *(from B)*
> **Light** is surface: full-bleed imagery, space instead of boxes, quiet type. *(from A)*
> **Weight** is behaviour: motion with mass, panels that arrive from where they belong. *(from C)*

### 3.1 The five signatures

These are the answers to "how would you know it is Commerce OS without the
logo?" Every one is structural or behavioural — none is a colour or a typeface,
so none of them overwrites the merchant.

**1. The Rule and the Label.** Every band on every page is introduced by a single
hairline rule spanning the container, with a small uppercase label sitting on it —
like a department sign, or a museum wall label. **No section ever has a border or
a shadow.** This one move replaces 139 boxes and is the most recognisable thing in
the system.

**2. Images break the container; type never does.** Photography always runs
edge-to-edge. Text, prices, and controls are locked to a hard measure and never
cross it. The resulting silhouette — imagery bleeding past a strict type
column — is identifiable at a glance and at any zoom level.

**3. No boxes in the shopper path.** Separation is space and rule, nothing else.
A border means exactly one thing: *this is an input you can type in.* This is
enforced by lint, not taste (see §8.2).

**4. The Plan.** Departments open as a full-screen map of the store, not a menu.
Same component on phone and desktop. This is the signature *feature*, described
in §5.

**5. Weighted drawers with directional meaning.** Every overlay enters from the
edge it conceptually belongs to, with one shared easing: bag from the right,
filters and quantity from the bottom, search from the top, the Plan from beneath
the header. Direction encodes meaning, so the interface becomes predictable
without labels.

### 3.2 Colour — the decisive move

**The default primary is ink, not a colour.**

| Token | Value | Note |
|---|---|---|
| `--paper` | `#FBFAF8` | Page ground. Warm-neutral, not `#fafafa` grey |
| `--paper-raised` | `#FFFFFF` | Only where something genuinely lifts |
| `--paper-sunk` | `#F2F0ED` | Recessed fields, muted rows |
| `--ink` | `#1C1917` | Primary text **and** primary button. 16.8:1 on paper |
| `--ink-soft` | `#57534E` | Secondary text. **6.71:1 on `--paper-sunk`** |
| `--rule` | `#E7E3DE` | Hairlines. Never used as a box border |
| `--accent` | merchant token | Default: `var(--ink)`. Optional colour |

Near-black buttons read premium in every vertical, never clash with a merchant's
photography, and cannot be got wrong. Colour is spent only on **state**
(success/warning/error) and on the merchant's accent if they choose one. The
warm-neutral ground is the one deliberate borrowing from Direction C that
survives, because a 2° temperature shift is felt without being seen — and it is
the difference between "off-white" and "grey".

The `--ink-soft` value is chosen specifically to fix the audited 4.43:1 failure:
`#57534E` on `#F2F0ED` measures **6.71:1**, so secondary text passes on muted
surfaces, which is where it actually appears.

### 3.3 Typography

**Drop Geist.** It is the single clearest fingerprint of a scaffolded project.

Two roles, and the distinction is what makes white-label work:

- **UI face — a system constant.** A neutral variable-weight grotesque, self-hosted,
  used for all controls, prices, labels, and body copy. Merchants cannot change
  it. This is what keeps craft consistent across ten thousand stores.
- **Display face — a merchant token.** Used only for headlines and department
  names. Defaults to the UI face. A merchant who wants a serif gets a serif *here
  and nowhere else*, which is the maximum expressive freedom that cannot break
  the interface.

**Delete the Geist Mono load.** Use `ui-monospace` for tracking numbers.

Scale (fluid at display sizes; the existing clamps are sound and are kept):

| Role | Size | Notes |
|---|---|---|
| Display | `clamp(2rem, 6vw, 3.5rem)` | Headlines, department names |
| Page title | `clamp(1.5rem, 4vw, 2.25rem)` | |
| Band title | `clamp(1.25rem, 2.5vw, 1.75rem)` | |
| Body | `1rem / 1.6` | Never below 16px |
| Label | `0.75rem`, uppercase, `0.1em` | The Rule's label. Never for body |
| Price | `1rem`, **tabular numerals**, `-0.01em` | Never bold |

Two craft details that cost nothing and read as expensive: **tabular numerals on
every price, total, and quantity** so figures never shift as they change, and
**price is never bold** — weight is for hierarchy, and the price is not the
loudest thing on a premium page, the product is.

### 3.4 Space, elevation, borders

**Space** is the only separator. 4px base. Band gap is the premium dial:
`--band-gap: 3rem` mobile, `5rem` desktop. Inside a band, one step: `1.5rem`.

**Elevation — exactly three levels, and two of them are for overlays.**

| Level | Use | Treatment |
|---|---|---|
| 0 | All content, everywhere | No shadow, no border |
| 1 | Sticky bars (buy bar, summary bar) | Hairline rule on the leading edge only |
| 2 | Drawers, dialogs, the Plan | One soft shadow + scrim behind |

**Borders.** A hairline `--rule` for dividing rules, and a border on inputs. That
is the complete list. `shadow-sm` is removed from the shopper path entirely.

### 3.5 Motion — tokens that do not currently exist

| Token | Value | Use |
|---|---|---|
| `--ease` | `cubic-bezier(0.2, 0, 0, 1)` | Everything. Fast out, long settle |
| `--dur-tap` | `120ms` | Press, hover, focus |
| `--dur-move` | `220ms` | Entrance, exit, reveal |
| `--dur-drawer` | `320ms` | Weighted surfaces |

`transform` and `opacity` only. No scroll-triggered animation above the fold.
Stagger caps at three items × 40ms. `prefers-reduced-motion` collapses all of it
to instant state changes while preserving focus and scroll.

### 3.6 Photography and icons

Two crops, no exceptions: **4:5** for product and department, **3:2** for
editorial bands. Every media component must define an image-absent variant that
is still dignified — a typographic tile on `--paper-sunk`. Owners will ship
without images; that is a certainty, not a risk.

Icons: one 1.5px stroke set at **20px and 24px only** (today the codebase uses
`size-3` through `size-11`). Illustration is permitted only in empty and error
states, monochrome line, never in the selling path.

---

## 4. Navigation — is a top navbar even right?

Seven systems considered.

| System | Verdict |
|---|---|
| **1. Top navbar + hamburger** (current) | **Reject.** Desktop-first pattern retrofitted to phones. Truncates past ~4 departments. Hover mega-menus are unusable on touch. |
| **2. Bottom tab bar only** | **Partial.** Correct instinct for thumb reach, but tabs are *functions*, not *places* — it provides no department wayfinding, and has no desktop equivalent. |
| **3. Persistent department rail** | **Reject.** On mobile it can only show 3–4 truncated labels. On desktop it permanently spends ~15% of width on a decision made once per session, and reads as an admin sidebar. |
| **4. Search-first / command palette** | **Reject as primary.** Browse-intent shoppers do not know what to type. SMB catalogues are small, so search yield is low. It demands typing — the most expensive mobile interaction. |
| **5. Full-screen department Plan** | **Select as the browse layer.** One trigger opens the whole store as an image-led map. Identical component on phone and desktop. Scales to any number of departments. |
| **6. Contextual/adaptive nav** | **Reject.** Directly violates "customers should never feel lost." |
| **7. No global nav; wayfinding at page ends** | **Reject.** Beautiful in editorial, but forces scrolling in order to navigate. |

### 4.1 The chosen system: 5 + 2

**Mobile — one header row, four bottom items.**

```
┌─────────────────────────────┐
│  KILN & COTTON          ⌐2 │  ← one row. Wordmark = Home.
├─────────────────────────────┤
│                             │
│         page content        │
│                             │
├─────────────────────────────┤
│  ▦ Shop   ⌕ Find   ⌐ Bag   ◔ You  │  ← 56px, safe-area
└─────────────────────────────┘
        │
        └── "Shop" opens The Plan, full-screen
```

**Desktop — the same Plan, revealed as a full-width panel.**

```
┌────────────────────────────────────────────────────────┐
│  KILN & COTTON      Shop ▾    ⌕ Search        Bag(2) ◔ │
└────────────────────────────────────────────────────────┘
                        │
                        └── pushes a full-width Plan panel down
```

**Why this beats the three obvious alternatives:**

*Versus the current navbar plus hamburger* — search moves from the header into the
thumb zone, where it is reachable one-handed; the header drops from two rows to
one, reclaiming 44px on every mobile screen; and departments stop competing for
horizontal space, so a store with twelve departments works exactly as well as one
with four.

*Versus a bottom bar alone* — four tabs cover the entire shopper loop (browse,
find, buy, account) while the Plan supplies the department wayfinding that tabs
structurally cannot.

*Versus a persistent rail* — the Plan costs one tap and shows *every* department
with real imagery; a rail shows four truncated words. On desktop, the Plan
returns the full page width to the merchandise.

**This supersedes the two-row mobile header built in Phase 1.** That was the right
fix for the problem as framed then (search was an unlabelled icon in an
overflowing row). Once search moves to the thumb zone, the second row is no
longer paying for itself.

**Honest cost:** browsing requires one tap that a rail would not. Mitigated
because the homepage already surfaces two or three featured departments, so the
common path never opens the Plan at all.

---

## 5. Category discovery — the signature feature

Six approaches, then a correction to how I framed the problem.

| Approach | Verdict |
|---|---|
| **The literal floor plan** — schematic overhead map | **Reject.** Memorable and unlearnable. Needs bespoke artwork per store, breaks past ~8 departments, and is very hard to make accessible. |
| **Department spreads** — one full-bleed editorial band per department | **Keep, partially.** Immersive and sells. But six departments is six viewport-heights on mobile, and demands six excellent photographs. |
| **Typographic index** — huge department names, image on hover | **Reject.** Hover does not exist on the primary platform, so touch users get a plain list. |
| **Living shelves** — each department shown as a row of three real products | **Reject.** Returns to card-card-card, and a two-product department looks broken. |
| **The mosaic** — one dominant tile plus N secondary | **Keep.** Encodes hierarchy, scales, degrades well. |
| **Aisles** — tapping a department expands *in place* to reveal subcategories and a peek of products | **Keep.** The truest analogue of walking into an aisle: context is never lost and no page loads. |

### 5.1 The reframe

My previous answer treated category discovery as a *homepage layout* problem. It
is not. **It is a navigation problem**, and solving navigation first (§4) changes
what the homepage section is for.

Once departments live in an always-available Plan, the homepage no longer has to
be complete. It can *invite* rather than *enumerate*. That splits the problem
across two surfaces, and each gets the treatment it deserves:

**Surface 1 — The Plan (complete).** Mosaic + Aisles. Full-screen. One dominant
department tile at roughly 2.5× the area of the others, drawn from the merchant's
existing department order, so the owner makes no new decisions. Tapping a
department expands it in place to reveal subcategories and three real products —
you step into the aisle without leaving the map.

**Surface 2 — The homepage (invitational).** Two or three **department spreads**,
owner-chosen, as full-bleed editorial bands with real copy. No grid, no cards, no
counts.

**Product counts are deleted from both surfaces.** A count is a metric, not a
merchandising signal. It helps only when inventory is large, and harms precisely
the merchants this platform exists for.

*Why this beats the three common alternatives:* a uniform grid with counts
flattens hierarchy and advertises thin stock; a text nav list wastes the
merchant's photography and demands reading instead of recognition; a horizontal
rail hides roughly half the departments behind a gesture that many shoppers never
make.

---

## 6. Screens, redesigned

### 6.1 Homepage

```
┌─ full bleed ────────────────────────┐
│  photograph, 78vh mobile / 62vh desk│
│  DEPARTMENT LABEL                   │
│  Display headline, two lines        │
│  ──────────────  one solid CTA      │
├─ ─ ─ ─ band gap ─ ─ ─ ─ ─ ─ ─ ─ ─ ─┤
│ ── NEW THIS WEEK ─────────────────  │  ← the Rule + Label
│  rail, 4:5 tiles, no borders        │
├─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤
│ [ DEPARTMENT SPREAD — full bleed ]  │
│   image + display copy + one link   │
├─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤
│ [ DEPARTMENT SPREAD — full bleed ]  │
├─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤
│ ── WHY SHOP HERE ─────────────────  │
│  delivery · returns · payment       │  ← facts, on a rule. No icons in boxes
├─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┤
│ ── FROM OUR CUSTOMERS ────────────  │
│  three quotes, type only            │
└─ footer ────────────────────────────┘
```

No cards. Bands alternate full-bleed and contained; every contained band opens
with a Rule and a Label.

### 6.2 Product detail — rebuilt

**Mobile.**

```
┌─────────────────────────────┐
│                             │
│   full-bleed image, swipe   │  runs under the header
│   ▁▁▁▁▁▁▔▔▔▔▔▁▁▁▁▁▁         │  thin progress rule, not dots
├─────────────────────────────┤
│  DEPARTMENT                 │
│  Product name (display)     │
│  ₹1,299   tabular           │
│  ── colour ───────────────  │
│  [Sand] [Sage] [Stone]      │
│  ┌─────────────────────────┐│
│  │      Add to bag         ││  48px
│  └─────────────────────────┘│
│  Arrives Thu 30 Jul         │  ← three facts, at the point of doubt
│  Free returns for 14 days   │
│  In stock — ships from Mumbai│
│  ── details ─────────────  ▾│  ← accordion, closed
│  ── materials & care ─────  ▾│
├─────────────────────────────┤
│ ── COMPLETES THE SET ─────── │  ← placed high, where it can lift basket
│  editorial pair, 2 products  │
├─────────────────────────────┤
│ ── MORE IN TABLEWARE ─────── │  ← rail, bottom
└─────────────────────────────┘
│ ₹1,299 · Sand   [Add to bag]│  ← buy bar, appears when price scrolls away
└─────────────────────────────┘
```

Decisions and why:

- **Quantity is removed from the buy path.** Default 1; adjust in the bag. It is
  the single highest-leverage removal in the funnel. *Configurable per vertical* —
  grocery and consumables turn it back on.
- **Thumbnail strip deleted.** Swipe on mobile; on desktop a vertically scrolling
  image column against a sticky buy panel. Fewer taps, less DOM, all images seen.
- **Three facts sit under the CTA**, because that is where hesitation happens.
  Delivery estimate, returns window, stock and origin.
- **Specifications become accordions.** A spec sheet must not outweigh the buy
  decision.
- **Two recommendation modules with different jobs**: "Completes the set" as an
  editorial pair placed high, and "More in [department]" as a rail at the bottom.

*Why this beats three alternatives:* a gallery-left/info-right split (the current
build) halves image impact the moment it collapses on a phone; a sticky
add-to-cart alone without the facts still leaves the doubt unresolved; and a
tabbed description/specs/reviews strip hides content behind a control that most
mobile users never touch.

### 6.3 Listing and search

- **Filters leave the page.** The bordered eight-control panel is replaced by a
  single `Filter` trigger beside `Sort`, opening a bottom sheet. **Products are
  the first thing in the viewport.**
- **Applied filters appear as removable chips** below the Rule, so state is
  visible without the panel.
- **Filters and sort come to search results**, which currently have neither.
- **One pagination model everywhere.** Load-more on both platforms, with a real
  `<nav>` fallback for keyboard and crawlers.
- **One grid component.** `ProductGrid` and `SearchResultsGrid` merge.
- Product tiles: 4:5 image, name, price. No border, no shadow, no badge unless
  genuinely out of stock.

### 6.4 Account — no cards, no tabs

The shopper has one question: *where is my order?*

- **`/account` becomes the orders list.** The overview page is deleted.
- The most recent order is a **status band**, not a card: full-width, a
  typographic statement — "Arriving Thursday" — over a progress rule. No box.
- Older orders are **rows separated by rules**.
- **Profile, addresses, password, and preferences collapse into one
  `/account/settings` page with labelled sections.** Rare tasks do not deserve
  navigation. Six routes become two.
- The seven-pill nav is deleted, which also removes the audited contrast failure.

*Why this beats three alternatives:* a dashboard of stat cards reports numbers
nobody asked for; a tab strip spends permanent navigation on tasks used once a
year; a sidebar is a desktop pattern on a mobile-majority surface.

### 6.5 Checkout — every field interrogated

| Field | Decision |
|---|---|
| Email | **Keep.** Required. |
| Phone | **Keep, make required.** Couriers need it; optional-and-unused is worse. |
| Full name | **Keep.** |
| Address line 1 | **Keep.** |
| Address line 2 | **Keep, optional.** |
| **PIN / postal code** | **Keep — and make it do work.** Derives city and state. |
| City | **Remove from the visible path.** Derived from PIN; revealed only if lookup fails. |
| State | **Remove from the visible path.** Same. |
| Country | **Remove.** Comes from store config; shown only for international stores. |
| Billing same as shipping | **Remove the checkbox.** Billing = shipping by default; a link offers a different billing address. |
| Billing address (7 fields) | **Remove from the default path.** |
| Shipping method | **Keep.** Three radios, cheapest preselected. |
| Order note | **Collapse** behind "Add a note". |
| Coupon | **Move** out of the aside into the summary, behind "Have a code?" — a permanently visible empty coupon field sends shoppers off-site. |

**Result: five required fields, from eight. Eleven inputs become six.**

**Mobile structure inverts.**

```
┌─────────────────────────────┐
│ ⌐ 2 items · ₹10,298     ▾  │  ← summary pinned TOP, expandable
├─────────────────────────────┤
│ ── 1 · CONTACT ───────────  │
│ ── 2 · DELIVER TO ────────  │
│      PIN → city, state auto │
│ ── 3 · DELIVERY ──────────  │
│  Free returns for 14 days   │  ← trust beside the address, not in a footer
├─────────────────────────────┤
│  [   Pay ₹10,298   ]        │  ← pinned BOTTOM, always reachable
│  ▪▪▪▪  secured payment      │  ← payment marks beside the button
└─────────────────────────────┘
```

The total is visible from the first moment and the pay button is always in the
thumb zone — the exact inverse of today, where both sit below eighteen fields.
The numbered Rules give a single legible spine without the abandonment cost of a
multi-step wizard.

*Why this beats three alternatives:* a multi-step wizard hides the total and adds
navigation between the shopper and payment; an accordion checkout hides errors
inside collapsed sections; and a one-page form with the summary in a right-hand
aside — today's build — degrades on mobile into exactly the failure audited above.

### 6.6 Admin — where Commerce OS is loud

The admin is the one place the brief's "instantly recognisable" instruction should
be obeyed without reservation.

- **Fourteen flat nav items become five owner tasks**, in the language of running
  a shop:
  **Today** (dashboard, orders needing action) · **Products** (products,
  categories, inventory) · **Orders** · **Storefront** (homepage, banners,
  navigation, branding — one task, not four) · **Settings** (promotions, roles,
  store, notifications).
- **Delete the disabled "Customers — Coming soon" item.** Never advertise absence
  to a paying customer.
- **Every jargon term is renamed** — the full mapping is in §8.3. "Slug" becomes
  "Web address". "Minor units" disappears entirely behind currency-formatted
  inputs. "Product IDs (comma-separated)" becomes a product picker.
- **The nine raw hex inputs are replaced by curated palettes** with contrast
  guaranteed by construction. An owner picks a palette; they cannot build an
  unreadable store. Advanced hex entry moves behind a disclosure.
- **"Hero image URL" becomes an upload** with an enforced crop.

---

## 7. Self-critique

Weaknesses in my own proposal, and what I would do about each.

**1. "No boxes" is unenforceable by taste.** With 110 ad-hoc wrappers in
`features/`, the rule will erode within weeks. *Mitigation:* an ESLint rule
banning `rounded-*` together with `border`/`shadow` in the shopper path, with
`components/ui` and `app/(admin)` exempt. The rule is the deliverable, not the
intention.

**2. Ink-only primary will disappoint merchants who want colour.** *Mitigation:*
accent remains a merchant token; an "expressive" preset promotes accent to
primary. Default stays ink because the default must be the choice that cannot be
got wrong.

**3. PIN → city/state autofill needs a data source.** An Indian PIN dataset is
non-trivial, and a failed lookup that blocks checkout would be far worse than the
extra fields. *Mitigation:* ship strictly as progressive enhancement — on any
failure or timeout, reveal city and state immediately. Never block on it.

**4. Removing quantity breaks grocery.** *Mitigation:* vertical-level config,
default off, on for grocery and consumables.

**5. The Plan adds a tap.** *Mitigation:* featured department spreads on the
homepage mean the common browse path never opens it.

**6. "Assume 90% mobile" is an assumption worth challenging.** For furniture and
electronics, desktop share is frequently 35–50%, because these are considered,
comparison-heavy purchases — often researched on a laptop. So "desktop adapts to
mobile" must mean *derived from mobile*, not *neglected*. The band system gives
desktop genuine layout variation (spread shapes change, the Plan becomes a
panel), rather than a stretched phone. I would not ship a desktop experience that
is only a wider column.

**7. This is a large rewrite for a pre-launch product, and the real risk is
spending months on chrome while the funnel stays broken.** *Mitigation:* the phase
order below front-loads the two things that move numbers — the checkout field
reduction and the PDP buy path — ahead of the more expensive editorial work. If
you stop after Phase 3, you still get most of the commercial benefit.

**8. Merchant photography remains the binding constraint.** A full-bleed,
image-led system amplifies bad photos. The image-absent typographic variant helps,
but the real fix is owner-side: enforced crops, and eventually guidance at upload
time. Without that, some stores will look worse in this system than in a grid of
safe little boxes. This is the strongest argument against the direction and it
should be accepted with eyes open.

---

## 8. Phased implementation plan

Proposed, contingent on approval.

### 8.1 Order and rationale

| Phase | Scope | Why here |
|---|---|---|
| **1** | Tokens and primitives | Nothing else can be built correctly first |
| **2** | Checkout field reduction and mobile inversion | Largest revenue effect, smallest surface |
| **3** | PDP buy path | Second-largest revenue effect |
| **4** | Navigation and The Plan | The signature; unlocks the homepage |
| **5** | Homepage bands and department spreads | Perception; depends on 1 and 4 |
| **6** | Listing, search, filter sheet | Consistency and the unified grid |
| **7** | Account collapse | Removes six routes |
| **8** | Admin voice, IA, and de-jargoning | Owner confidence; independent of 1–7 |

### 8.2 Components removed

| Component | Reason |
|---|---|
| `features/storefront/components/product-listing-filters.tsx` | Replaced by filter sheet |
| `features/storefront/components/category-browse-list.tsx` | 80px thumbnails |
| `features/storefront/components/search-results-grid.tsx` | Merges into one grid |
| `features/storefront/components/related-products.tsx` | Split into two modules |
| `features/storefront/components/product-specifications.tsx` | Becomes accordion |
| `features/storefront/components/product-load-more.tsx` + `product-pagination.tsx` | One model |
| `features/customers/components/account-nav.tsx` | Pill nav deleted |
| `features/customers/components/account-shell.tsx` | Replaced by rules-and-bands |
| `app/(storefront)/account/page.tsx` (overview) | Becomes the orders list |
| `app/(storefront)/account/profile`, `security`, `preferences` routes | Collapse into `/account/settings` |
| Quantity stepper in `product-detail.tsx` | Moves to the bag |
| Billing address block in `checkout-form.tsx` | Off the default path |
| `Clear cart` button in `cart-summary.tsx` | Destructive action demoted |
| Geist Mono font load | Payload for incidental text |
| `shadow-sm` throughout the shopper path | Elevation 0 |
| **Lint rule added** banning `rounded-*` + `border`/`shadow` in shopper features | Prevents regression |

### 8.3 Components rewritten

| Component | Change |
|---|---|
| `app/globals.css` | New palette, ink primary, motion tokens, elevation tokens, band gap |
| `app/layout.tsx` | Font swap; drop mono |
| `components/layout/storefront-header.tsx` | Two rows → one; Plan trigger |
| `components/layout/storefront-bottom-nav.tsx` | Shop / Find / Bag / You; Shop opens the Plan |
| `components/ui/button.tsx` | Ink default, three variants, 48px primary |
| `components/ui/card.tsx` | **Admin only.** Removed from shopper imports |
| `features/marketing/components/sections/*` | Recomposed onto Band + Rule |
| `features/storefront/components/product-detail.tsx` | Rebuilt per §6.2 |
| `features/storefront/components/product-gallery.tsx` | Swipe + progress rule; no thumbnails |
| `features/storefront/components/product-card.tsx` | Tile: image, name, tabular price |
| `features/checkout/components/checkout-form.tsx` | Five fields, summary top, pay bottom |
| `features/cart/components/cart-summary.tsx` | One primary action |
| `config/navigation.ts` | Fourteen admin items → five task groups |
| `features/branding/**` | Curated palettes replace nine hex inputs |
| `features/marketing/components/section-editor.tsx` | Pickers and uploads replace IDs and URLs |

### 8.4 Components introduced

**Editorial primitives** — `Band` (full-bleed | contained, owns band gap) ·
`Rule` (hairline + uppercase label) · `MediaFrame` (fixed ratio, scrim,
image-absent variant) · `Tile` · `Row` · `Rail` (CSS scroll-snap) · `Mosaic`

**Navigation** — `Plan` (full-screen department map; panel on desktop) ·
`Aisle` (in-place department expansion) · `Drawer` (directional, weighted)

**Commerce** — `BuyBar` (sticky mobile add-to-bag) · `SummaryBar` (sticky
checkout total) · `StatusBand` (order status as typography) · `FilterSheet` ·
`FilterChips` · `PinLookup` · `FactList` (delivery, returns, stock) ·
`DepartmentSpread` · `CompletesTheSet`

### 8.5 What survives untouched

Stated explicitly so no effort is wasted re-deciding it: the fluid type clamps,
the scrim tokens and their measured contrast, the heading-order logic in the
homepage renderer, the seed publish-payload fix, the section-based owner-editable
homepage architecture, and every service, route handler, and Prisma model. **This
is a visual-language replacement, not an architectural one.**

---

## 9. Approval needed

No code will be written until the direction is approved. The decisions that most
need your sign-off:

1. **The two-layer identity model** — storefront recognisable in grammar, admin
   recognisable in voice. This is the premise everything else rests on.
2. **Ink as the default primary** instead of a brand colour.
3. **Replacing Geist**, and the constant-UI-face / merchant-display-face split.
4. **The Plan** as the navigation signature, replacing the top navbar.
5. **Phase order** — checkout and PDP before the editorial homepage work.

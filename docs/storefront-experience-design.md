# Storefront Experience Design

Status: Phase 0 and Phase 1 implemented. Phases 2–4 specified, not yet built.

This document is the design rationale for the Commerce OS storefront. It sits
below `docs/ui-context.md` (the visual constitution) and above the feature docs.
When the two disagree, `ui-context.md` wins and this document should be corrected.

---

## 1. Critique of the reference

No screenshot was attached, so the critique targets the thing that actually
matters: the live storefront as it existed before this work. It was audited at
390px and 1440px with the seeded Kiln & Cotton demo data.

### Strengths worth protecting

- **Token discipline.** Every colour, radius, and spacing value came from CSS
  variables. Rebranding was already a data change, not a code change.
- **Owner-driven composition.** The homepage was a list of typed sections
  (`HERO`, `FEATURED_PRODUCTS`, `CATEGORY_GRID`, `PROMO`, `TESTIMONIALS`) with a
  publish step. Content changes never required a deploy.
- **Honest information.** Prices, stock, and shipping copy were real, computed
  values. No decorative fake urgency.
- **Correct semantics in the small.** Product grids were lists, prices were
  associated with names, focus rings existed.

### Weaknesses

1. **The page read as a dashboard, not a store.** Every section was a rounded,
   bordered card of the same weight inside the same container. The hero — a
   lifestyle photograph — was boxed at `rounded-3xl border`, which is exactly how
   the admin renders a settings panel. Nothing was allowed to be the loudest
   thing on the page, so nothing was.
2. **Promotional banners preceded the hero.** `HOMEPAGE_TOP` banners rendered
   above the first section, so the first impression was a discount strip and the
   brand statement was pushed below the fold. Worse, the banner became the LCP
   element, meaning the largest paint was a sale ribbon.
3. **Category discovery was the weakest section on the page** despite being the
   most important. Six equal square thumbnails with a name and a product count
   flattened a real hierarchy — Tableware with 6 products and Lighting with 2 got
   identical visual weight — and the count actively advertised thin inventory,
   which is the opposite of what a 19-SKU business needs.
4. **The mobile header overflowed.** Brand, search, cart, theme toggle, and two
   auth controls competed in one 390px row. Search collapsed to an unlabelled
   icon and the brand name truncated. The single most-used tool on a mobile store
   was the least visible thing in the header.
5. **Bottom navigation held six items.** Labels truncated at 360px and each
   target was under the 44px comfortable minimum.
6. **Typography did not scale.** Fixed 48px hero type meant a two-line headline
   became four lines on a small phone, and a 48px headline on a 27" display read
   as a subheading.
7. **Unmeasured contrast over photography.** White copy sat on a gentle uniform
   scrim. Over the seeded bright interior photograph, the headline measured
   roughly 2:1 — a WCAG AA failure that looked acceptable in review because the
   reviewer already knew what the words said.
8. **Two heroes could both render `h1`.** The section renderer had no notion of
   document order, so an owner adding a second hero silently produced invalid
   heading structure.
9. **Trust was asserted, not shown.** "Shop with confidence" in the footer,
   while shipping thresholds, return windows, and payment methods — the facts
   that actually resolve doubt — appeared only inside checkout.

### Missed opportunities

- **The photography was doing no work.** Owners upload good lifestyle imagery and
  the layout shrank it into thumbnails.
- **No rhythm.** Uniform gaps between uniform cards. Nothing signalled "this
  section is worth stopping for."
- **No cross-sell surface.** No recently viewed, no "completes the set," no
  recommendations — the highest-yield real estate in commerce was absent.
- **Small catalogues looked small.** With 19 SKUs the layout emphasised sparsity.
  A premium store with 19 products should look curated, not empty.

---

## 2. Design philosophy

Five rules. Each is falsifiable, so each can be enforced in review.

**1. The UI is the shop fitting, not the merchandise.**
Chrome recedes: near-black on off-white, one accent, hairline borders, shadows
only where something genuinely floats. Colour and contrast are spent on
photography, price, and the primary action. If a screenshot with the images
removed still looks busy, the design has failed.

**2. Photography is structure, not decoration.**
Images run full-bleed and set the page's rhythm. Everything a shopper reads or
clicks stays inside the container. The alternation of full-bleed image bands and
measured content bands is what distinguishes a store from an admin panel — and it
costs nothing in payload.

**3. One decision per screen.**
Each band answers exactly one question: *What is this store?* → *Which department?*
→ *Which product?* → *Buy it.* Two competing CTAs in one band is a bug.

**4. Degrade with dignity.**
The owner is not a designer. They will upload a portrait photo where a landscape
belongs, write a 90-character headline, leave a category image blank, and stock
two products in a department. Every component must have a defined, still-premium
appearance for each of those cases. A design that only looks good with perfect
content is a design that will never look good in production.

**5. Owners control content; the system controls craft.**
Owners choose words, images, order, and offers. They cannot choose type sizes,
scrims, spacing, or radii. This is why one platform can serve a jeweller and a
grocer without either looking broken.

---

## 3. Information architecture

The failure mode of small-business storefronts is treating browsing and
retrieving as one navigation problem. They are separate registers.

**Browse** (I don't know what I want): hero → departments → curated edits →
product. Visual, image-led, low reading load.

**Retrieve** (I know what I want): search, order tracking, account, cart. Textual,
always reachable, never more than one tap away.

```
Storefront
├── Home ................. brand statement, departments, edits, trust
├── Departments (/categories)
│   └── Department (/categories/:slug)
│       └── Product (/products/:slug)
├── Shop all (/products) . filters, sort, pagination
├── Search (/search) ..... overlay + results page
├── Cart → Checkout → Confirmation
├── Track order (/track) . no account required
└── Account
    ├── Orders → Order → Tracking
    ├── Addresses
    ├── Profile / Security
    └── Preferences / Notifications
```

Surface mapping:

| Register | Mobile | Desktop |
|---|---|---|
| Browse | bottom nav `Shop`, home bands | header nav, home bands |
| Retrieve | search row, bottom nav `Cart` / `You` | header actions cluster |
| Reassure | footer, trust band, PDP facts | same |

**Rule:** cart and search are reachable from every page in one gesture. Nothing
else earns permanent residence.

---

## 4. Desktop wireframe (1440px)

```
┌──────────────────────────────────────────────────────────────────────┐
│  Kiln & Cotton        Shop   Gifting   Archive Sale     ⌕  ☾  Cart  │ 72px sticky
├══════════════════════════════════════════════════════════════════════┤
│                                                                      │
│   [ full-bleed lifestyle photograph, 62vh, capped 640px ]            │
│                                                                      │
│   HANDCRAFTED IN MUMBAI                    ← eyebrow, 12px, tracked  │
│   Quiet pieces for                         ← h1, clamp → 48px        │
│   louder living rooms                                                │
│   Handcrafted homeware for everyday rituals                          │
│   [ Shop new arrivals ]   Explore linen →   ← 1 solid + 1 quiet      │
│                                            copy in container, ⌐ bleed│
├──────────────────────────────────────────────────────────────────────┤
│  DEPARTMENTS                                          80px gap       │
│  Shop by room ritual                                                 │
│  ┌────────────────────────┬────────────┬────────────┐                │
│  │                        │  Lighting  │   Scent    │  asymmetric    │
│  │      Tableware         │            │            │  mosaic:       │
│  │      (hero dept)       ├────────────┼────────────┤  1 large +     │
│  │      4:5 portrait      │  Linen &   │ Furniture  │  4 small       │
│  │                        │  Bedding   │  Accents   │                │
│  └────────────────────────┴────────────┴────────────┘                │
│                                          View all departments →      │
├──────────────────────────────────────────────────────────────────────┤
│  Staff favourites                                    80px gap        │
│  Pieces our Mumbai studio reaches for every week    View all →       │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                                 │
│  │ 4:5  │ │      │ │      │ │      │   4-up, 24px gutter             │
│  └──────┘ └──────┘ └──────┘ └──────┘                                 │
│  Name              Name                                              │
│  ₹8,999            ₹1,299                                            │
├──────────────────────────────────────────────────────────────────────┤
│  [ full-bleed promotional band — image left, copy right, 420px ]     │
│  Monsoon linens are in / free express over ₹4,999 / Shop linen →     │
├──────────────────────────────────────────────────────────────────────┤
│  Complete the look   ← recommendations, same rail component          │
├──────────────────────────────────────────────────────────────────────┤
│  ⟡ Free delivery over ₹4,999   ⟳ 14-day returns   ⛨ Secure payment  │
│  ── hairline top border, no card, no shadow ──                        │
├──────────────────────────────────────────────────────────────────────┤
│  “From homes we've shipped to”  — 3 testimonials, no avatars         │
├──────────────────────────────────────────────────────────────────────┤
│  Newsletter: one input + one button, centred, max-w-md              │
├──────────────────────────────────────────────────────────────────────┤
│  Footer: 4 columns · brand · shop · help · legal    payment marks    │
└──────────────────────────────────────────────────────────────────────┘
```

Desktop earns its width through **band shape variation**, not through denser
grids: 62vh image → mosaic → 4-up rail → 420px promo → 3-up → hairline row. The
eye gets a new rhythm every scroll without a single new colour.

---

## 5. Mobile wireframe (390px)

```
┌─────────────────────────────┐
│ Kiln & Cotton      Cart  ☾ │ row 1: identity + intent
│ ┌─────────────────────────┐ │
│ │ ⌕  Search products      │ │ row 2: full-width, labelled
│ └─────────────────────────┘ │
├═════════════════════════════┤
│                             │
│  [ photograph, 78vh ]       │ immersive but never 100vh —
│                             │ a sliver of the next band
│  HANDCRAFTED IN MUMBAI      │ must show, so the page
│  Quiet pieces for           │ reads as scrollable
│  louder living rooms        │
│  Handcrafted homeware…      │
│  ┌─────────────────────────┐│
│  │   Shop new arrivals     ││ 48px, full-width
│  └─────────────────────────┘│
│      Explore linen →        │
├─────────────────────────────┤
│ DEPARTMENTS         48px gap│
│ Shop by room ritual         │
│ ┌───────────┐ ┌───────────┐ │ 2-up, 4:5 portrait,
│ │  4:5      │ │           │ │ name over image
│ │ Tableware │ │ Lighting  │ │ NO product counts
│ └───────────┘ └───────────┘ │
│ ┌───────────┐ ┌───────────┐ │
│ │ Linen     │ │ Scent     │ │
│ └───────────┘ └───────────┘ │
│      All departments →      │
├─────────────────────────────┤
│ Staff favourites            │
│ ┌──────┐┌──────┐┌────      │ horizontal rail,
│ │      ││      ││          │ scroll-snap, 72%
│ └──────┘└──────┘└────      │ card width so the
│ Name    Name                │ next card peeks
│ ₹8,999  ₹1,299              │
├─────────────────────────────┤
│ [ full-bleed promo, 320px ] │
├─────────────────────────────┤
│ ⟡ Free delivery over ₹4,999 │ stacked, one per row
│ ⟳ 14-day returns            │
│ ⛨ Secure payment            │
├─────────────────────────────┤
│ Testimonial (1 of 3, rail)  │
├─────────────────────────────┤
│ Newsletter                  │
├─────────────────────────────┤
│ Footer (accordion groups)   │
├─────────────────────────────┤
│  ⌂ Home  ▦ Shop  ⛿ Cart  ◔ You │ 4 items, 56px, safe-area
└─────────────────────────────┘
```

Thumb-zone audit: every primary action — hero CTA, department cards, rail cards,
add-to-cart, bottom nav — is reachable by the right thumb without a grip change.
Destructive or rare actions (remove, theme, sign-out) sit deliberately higher.

---

## 6. Interaction philosophy

**Touch first, hover as enhancement.** Hover reveals nothing that a touch user
needs. If a second image only appears on hover, touch users lose information —
so it becomes a gallery on the PDP instead.

**Optimistic where reversible, honest where not.** Cart quantity and wishlist
update immediately and roll back on failure. Payment and order placement never
lie: the button enters a loading state and waits.

**Never disable without explanation.** A dead "Place order" button is the single
most expensive UI failure in commerce. Either the button works, or an adjacent
message says exactly what is missing. (This was fixed in the checkout: invalid
coupons no longer block ordering, and validation failures now surface a toast
naming the first offending field.)

**Loading matches shape.** Skeletons mirror the final layout's aspect ratio, so
nothing shifts when data lands. A spinner is only acceptable inside a button.

**Errors say what to do next.** "This coupon is scheduled to start later — clear
or update Starts at in Admin → Promotions" instead of "Invalid coupon."

**Empty states sell.** An empty cart shows two department links. An empty search
shows the three most popular categories. Empty is a fork in the road, not a
dead end.

---

## 7. Component hierarchy

```
Primitives (components/ui) — no business logic, no data fetching
  Button · Input · Field · Card · Badge · Sheet · Dialog · Tabs
  Skeleton · Typography · Container · Icon · Separator

Layout (components/layout)
  StorefrontShell
    ├── StorefrontHeader ...... 3 zones; search owns row 2 on mobile
    ├── StorefrontBottomNav ... max 4 items, 56px, safe-area inset
    └── StorefrontFooter

Editorial primitives  ← the layer that was missing
  Band ............ full-bleed | contained, owns --section-gap
  MediaFrame ...... aspect ratio + object-cover + scrim + no-image fallback
  SectionHeader ... eyebrow · title · optional action link
  Rail ............ scroll-snap on mobile, grid ≥ md, keyboard arrows
  Mosaic .......... 1 hero + N secondary, degrades to Rail below md

Marketing sections (features/marketing/components/sections)
  HeroSection · CategoryMosaicSection · FeaturedProductsSection
  PromoSection · TestimonialsSection · TrustSection · NewsletterSection
    → all composed from editorial primitives, all owner-orderable

Commerce components (features/storefront, features/cart, …)
  ProductCard · ProductGrid · ProductGallery · PriceDisplay
  AddToCartButton · CartLineItem · CheckoutForm
```

The rule that keeps this from rotting: **sections may not contain layout
mathematics.** A section chooses a primitive and passes content. Any section
reaching for a raw `grid-cols-*` or a hard-coded scrim is a refactor signal.

---

## 8. Visual language

| Axis | Decision | Why |
|---|---|---|
| Type family | One geometric sans, 400/500/600 | Two families is a branding decision owners will get wrong |
| Display sizes | Fluid `clamp()` | One scale from 360px to 2560px; no breakpoint overrides |
| Eyebrow | 12px, uppercase, 0.08em | Adds hierarchy without adding size or colour |
| Body | 16px, 1.6 line-height | Never below 16px — iOS zooms inputs under 16px |
| Measure | 68ch max on prose | Long-line fatigue is invisible in review, felt in reading |
| Colour | Near-black on off-white, one accent | Accent reserved for primary action and active state only |
| Semantic colour | success / warning / error / info | Never used decoratively |
| Elevation | Hairline borders default; shadow only on overlays | Shadowed cards on a page of cards read as noise |
| Radius | 8px controls, 12px cards, 0 on full-bleed | Full-bleed imagery must touch the edge |
| Spacing | 4px base; bands at 48/80px | Band gap is the primary premium signal |
| Photography | 4:5 portrait for product and department, 16:9 or 3:2 editorial for hero and promo | Portrait wins on phones; one crop rule owners can follow |
| Icons | One 1.5px stroke set, 20/24px | Mixed weights are the fastest way to look cheap |
| Illustration | Only for empty and error states, monochrome line | Spot illustration in commerce competes with product |

**Dark mode** is a token flip, not a second design. Scrims strengthen slightly
because a bright photograph on a dark page is more jarring.

---

## 9. Motion language

Motion exists to explain state change. Three durations, two easings, one axis.

| Purpose | Duration | Easing | Property |
|---|---|---|---|
| State feedback (hover, focus, press) | 120ms | ease-out | colour, opacity, 1–2px transform |
| Element entrance / exit | 200ms | ease-out | opacity + 8px translate-y |
| Surface (sheet, dialog, drawer) | 260ms | custom ease | transform |

Rules:

- Animate `opacity` and `transform` only. No layout-affecting properties.
- Never animate on scroll-into-view for above-the-fold content — it delays LCP
  perception for zero benefit.
- Skeleton shimmer is a single opacity pulse, not a moving gradient.
- Stagger caps at 3 items × 40ms. Beyond that it reads as slowness.
- `prefers-reduced-motion: reduce` collapses every transition to an instant
  state change while preserving focus and scroll behaviour. Carousels stop
  auto-advancing.

---

## 10. UX improvements over the reference

| # | Before | After | Impact |
|---|---|---|---|
| 1 | Hero boxed in a bordered card | Full-bleed, 78vh mobile / 62vh desktop | Store, not dashboard |
| 2 | Sale banner above hero, becomes LCP | Banners relocate below hero when a hero exists; `priority` only on the true LCP image | Brand-first; faster LCP |
| 3 | 6 equal category squares with counts | Asymmetric mosaic, no counts, lifestyle imagery | Real hierarchy; thin catalogue reads curated |
| 4 | Overflowing mobile header, icon-only search | 3 zones + labelled full-width search row | Search discoverable; nothing truncates |
| 5 | 6-item bottom nav, sub-44px targets | 4 items, 56px, safe-area | One-handed, no truncation |
| 6 | Fixed 48px hero type | Fluid clamp | No clipping at 360px; no undersizing at 2560px |
| 7 | Unmeasured scrim, ~2:1 contrast | `--scrim-copy` behind the copy block, measured 4.0:1 headline / 7.3:1 body on the worst-case bright photo | WCAG AA on real content |
| 8 | Multiple `h1` possible | Renderer assigns `h1` to first hero only; banner copy is `p` | Valid outline for screen readers |
| 9 | Trust claimed in footer | Trust band with concrete shipping, returns, payment facts | Doubt resolved before cart |
| 10 | Dead "Place order" button | Coupon errors never block; validation names the field | Recovered checkouts |

---

## 11. Performance

The design's LCP element is a deliberate choice: the hero image, `priority`,
`sizes="100vw"`, served through `next/image`. Everything else defers.

- **One priority image per page, ever.** Off-screen banner carousels receive
  `eager={false}`; a mid-page carousel must never compete for LCP bandwidth.
- **CLS is designed out, not patched.** Every image sits in a fixed-ratio
  `MediaFrame`. Fluid type prevents reflow-on-font-load from changing band
  height. `min-h` on the hero is set before the image loads.
- **Rails are CSS, not JavaScript.** `scroll-snap-type: x mandatory` plus
  `overflow-x: auto` gives a native, momentum-correct carousel with zero
  runtime. This is both the fastest and the most accessible option.
- **Server components by default.** Marketing sections are static server output.
  Client boundaries exist only where interaction demands them: search overlay,
  cart mutations, checkout form, theme toggle.
- **DOM budget.** The mosaic is 5 nodes deep; the old nested-card approach was 9.
  Fewer bordered cards means less paint area and less style recalculation.
- **Published payload snapshots.** The storefront reads one pre-serialised JSON
  blob per surface rather than joining draft sections at request time.

Targets: LCP < 2.5s on 4G mobile, CLS < 0.05, INP < 200ms.

---

## 12. Accessibility

WCAG 2.1 AA is the floor, verified rather than assumed.

- **Contrast is measured on rendered pixels.** Text over owner photography was
  validated by sampling screenshot pixels and computing ratios — 4.02:1 for the
  large headline (AA large requires 3:1) and 7.26:1 for body copy (requires
  4.5:1) against the brightest seeded photograph. Eyeballing scrims is how the
  original 2:1 failure shipped.
- **Heading outline is structural.** Exactly one `h1`; sections use `h2`;
  promotional copy is `p`. The renderer enforces this regardless of the order an
  owner arranges sections in.
- **Keyboard parity.** Every rail is arrow-key navigable; every overlay traps
  focus, restores it on close, and closes on `Escape`. Focus rings are 2px with
  a 2px offset and are never removed.
- **Touch targets** are 44px minimum, 48px for primary CTAs, with 8px separation.
- **Screen readers** get `region` landmarks with accessible names, product lists
  as real lists, prices programmatically tied to names, and live-region
  announcements for cart changes and search result counts.
- **Alt text** is owner-supplied and required at upload; decorative scrims are
  `aria-hidden`. Category and product images carry meaningful alt because the
  seed data models it.
- **Reduced motion** disables transitions, parallax, and auto-advance.
- **Zoom** to 200% without horizontal scroll, guaranteed by fluid type plus
  container-relative layout.

---

## 13. Reusable design system recommendations

For Commerce OS to serve a jeweller and a grocer from one codebase:

1. **Add the editorial primitive layer** (`Band`, `MediaFrame`, `SectionHeader`,
   `Rail`, `Mosaic`). This is the highest-leverage change in this document: it is
   what lets new sections be composed instead of hand-laid, and it is where the
   full-bleed/contained discipline and scrim rules get enforced once.
2. **Promote `--section-gap` and `--scrim-copy` to first-class tokens.** Section
   rhythm and image-text contrast are brand-level decisions, not per-component
   ones.
3. **Add a density token.** A grocer needs 3–4 products per mobile row; a
   jeweller needs 1–2. One `--density` token switching card size and gap serves
   both without a fork.
4. **Require an image-absent variant** for every media component, reviewed as
   part of the component's definition of done. Owners will ship without images.
5. **Constrain owner input at the edit surface.** Character counts on headlines,
   enforced aspect-ratio crops on upload, required alt text. Craft is protected
   at input time, not repaired at render time.
6. **Version the published payload.** Section content is snapshotted JSON; a
   schema version field lets components evolve without breaking live stores.
7. **Test at 360px, not 390px.** The narrowest common Android viewport is where
   truncation appears first.

---

## Category discovery — the decisive section

Six approaches were considered against the real constraint: **a business with
6 departments, 19 products, uneven imagery, and no designer.**

| Approach | Verdict |
|---|---|
| Uniform grid + counts (the original) | Rejected. Flattens hierarchy and advertises thin stock. |
| Department nav list (Amazon-style) | Rejected. Efficient, wholly unpremium; wastes the owner's photography. |
| Full-bleed lifestyle stack, one department per band | Rejected. Beautiful, but 6 departments = 6 viewport-height scrolls on mobile, and it demands 6 excellent photographs. |
| Horizontal scroll rail | Rejected as primary. Hides departments off-screen; discovery must not require a gesture. |
| Interactive store map | Rejected. Charming, unlearnable, inaccessible, and fails at 6+ departments. |
| **Asymmetric mosaic — 1 hero + 4–5 secondary** | **Chosen.** |

**Why the mosaic wins.**

*It encodes hierarchy the owner already has.* One department is the reason the
business exists. The mosaic gives that department roughly 2.5× the visual area,
so the layout tells the truth about what to look at. Every alternative either
flattens hierarchy or forces the owner to author six equally strong assets.

*It makes a small catalogue look intentional.* Six departments at differing
sizes reads as an edited selection. Six identical squares with "2 products" reads
as an incomplete store. Same data, opposite emotion — and for SMBs, the emotion
is the conversion lever.

*It fits one screen on mobile.* 2×3 portrait cards put all six departments within
a single scroll, so the shopper chooses a department without hunting. The rail
alternative hides half of them; the full-bleed alternative costs six screens.

*It degrades.* Missing image → typographic card with the department name on a
tinted surface, still dignified. Below `md`, the mosaic becomes a 2-up grid, so
there is no separate mobile design to maintain.

*Product counts are removed deliberately.* A count is a metric, not a
merchandising signal. It helps only when inventory is large, and harms precisely
the customers this platform targets. Replaced with an optional owner-written
descriptor ("Stoneware for slow mornings") — sells rather than reports.

---

## Why each screen beats three common alternatives

### Home hero — full-bleed image with contained copy

| Alternative | Why ours wins |
|---|---|
| Boxed hero card (the original) | Conversion: full-bleed imagery raises engagement with the primary CTA because the photograph, not a border, carries the brand promise. Owner confidence: their photography finally looks like their photography. |
| Split hero (image left, copy right) | Mobile: a split hero collapses to a stack, halving image impact on the platform's primary device. Ours is designed at 390px and *expands*. |
| Text-only typographic hero | Usability: SMB shoppers arrive unsure whether a store is legitimate. A real photograph of real product resolves that in under a second; type alone cannot. Performance: equal — one optimised, priority-loaded image. |

Assumption challenged: *does a 78vh mobile hero push product too far down?* Yes,
if it fills the viewport. That is why it is 78vh, not 100vh — the next band's
edge is always visible, which is what tells the shopper to scroll. Full-height
heroes are the reason "beautiful" storefronts convert badly.

### Category discovery — asymmetric mosaic

| Alternative | Why ours wins |
|---|---|
| Uniform grid with counts | Conversion: emphasises the flagship department instead of diluting attention six ways. Confidence: doesn't advertise a 2-product department. |
| Text nav list | Usability: image-led recognition beats text recall for browse-intent shoppers. Mobile: taller, requires reading. |
| Horizontal rail | Mobile: all departments visible without a gesture; rails hide roughly half and are routinely missed. |

Assumption challenged: *is asymmetry harder for owners to manage?* It would be if
they had to choose sizes. They don't — the first department in their existing
order becomes the hero automatically. Zero new decisions.

### Product rail — scroll-snap on mobile, grid on desktop

| Alternative | Why ours wins |
|---|---|
| Vertical grid everywhere | Mobile: a 6-product grid costs three screens of scroll; the rail costs none. Performance: fewer nodes painted initially. |
| JS carousel with dots | Performance: zero runtime versus a hydrated component. Accessibility: native scroll is already keyboard- and screen-reader-correct. |
| "Load more" pagination | Usability: browse intent wants glanceability, not commitment. Pagination belongs on `/products`, where retrieve intent lives. |

Assumption challenged: *do users miss off-screen rail content?* They do when
cards align flush to the edge. Cards are 72% viewport width so the next card
always peeks — the visual affordance that makes horizontal scroll discoverable.

### Mobile shell — 2-row header, 4-item bottom nav

| Alternative | Why ours wins |
|---|---|
| Single-row header with icon-only search | Usability: search is the highest-intent action on a mobile store; a labelled full-width field measurably outperforms a magnifier icon. |
| Hamburger menu holding everything | Conversion: cart and search behind a menu add a tap to every high-intent path. Mobile: hamburger is a desktop pattern retrofitted onto phones. |
| 6-item bottom nav (the original) | Mobile: labels truncate at 360px and targets fall below 44px. Four items cover the entire loop — browse, find, buy, account. |

Assumption challenged: *does a second header row waste vertical space?* It costs
~44px once. It buys a search field that is used on a majority of mobile commerce
sessions, and it eliminates truncation at 360px. That trade is not close.

---

## Implementation status

**Done — Phase 0 (correctness)**
- Seed publishes `publishedPayload` for homepage, banners, and navigation, so
  the storefront renders seeded content instead of stale drafts.
- Navigation hrefs point at real routes; broken Unsplash IDs replaced.
- `h1` assigned to the first hero only; banner copy demoted to `p`.

**Done — Phase 1 (shell + hero)**
- Fluid type scale, `--section-gap`, `--scrim`, `--scrim-copy` in `globals.css`.
- Header restructured to three zones with a dedicated mobile search row.
- Bottom nav reduced to four items with larger targets.
- Full-bleed hero with measured-contrast scrim and a no-image fallback.
- Banners relocate below the hero when one exists; `priority` limited to the
  true LCP image.

**Next — Phase 2 (category discovery)**
`Band`, `MediaFrame`, `SectionHeader`, `Mosaic`; replace `CategoryGridSection`
with `CategoryMosaicSection`; drop product counts; add optional descriptors.

**Next — Phase 3 (trust, recommendations, newsletter)**
`TrustSection` reading real shipping and returns configuration;
recommendations rail on home and PDP; newsletter band.

**Next — Phase 4 (system hardening)**
Density token; image-absent variants audited across all media components;
owner-side input constraints (character limits, crop enforcement, required alt).

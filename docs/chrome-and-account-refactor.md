# Chrome & Account Refactor — Reference Analysis and Plan

Companion to `design-direction.md`, which defines the **Plan / Light / Weight**
language already implemented for tokens, navigation, and the homepage. This
document analyses three supplied references, extracts their system, audits our
navbar / footer / account surfaces against it, and proposes the refactor.

Nothing here is a clone of the references. Where a reference conflicts with the
stated product philosophy, the reference loses and the reason is recorded.

---

## 0. What the references actually are

Before extracting anything, it is worth naming what we were given, because two
of the three are not storefronts:

| Reference | What it is | Transferable? |
| --- | --- | --- |
| Graphy footer | SaaS marketing footer | **Almost entirely.** A footer is a footer. |
| Koala navbar | SaaS marketing navbar | **Interaction feel only.** Its structure is wrong for a catalogue. |
| Timeless account | Fintech settings page | **Skeleton only.** Its dashboard-ness is what we were told to avoid. |

This matters because the brief says *editorial rather than dashboard-like*, and
two references are dashboards or lead-gen pages. Copying their structure would
walk us backwards. What they genuinely share — and what is worth taking — is a
**discipline about weight, rhythm and restraint**, not their layouts.

---

## 1. Reference analysis

### 1.1 Graphy footer — the strongest of the three

**Visual hierarchy.** Two tiers only. Column headings are semibold ink; links
are regular weight in secondary grey. That is the entire hierarchy — no third
size, no third weight, no colour accents. The eye reads headings first because
of *weight and colour*, never because of size.

**Grid system.** This is the key finding and the thing most people misread. It
is **not** a four-column equal grid. Measured from the reference: content spans
roughly 872px, the brand block occupies the leftmost ~36%, the three link
columns occupy the rightmost ~39%, and **~25% in the middle is deliberately
empty**. The void is not leftover space; it is the composition. An equal
four-column grid would fill that void and instantly look like a template.

**Layout rhythm.** Inside a link column, items sit ~24px apart. Between the
link block and the legal row, ~64px plus a hairline. Tight within a group,
generous between groups — a roughly 1:2.5 ratio. This single relationship does
more premium work than any other decision in the image.

**Whitespace.** ~42px inner padding, and critically ~56px of dead space below
the legal row before the container ends. Cheap footers end 16px after the last
line. Expensive ones let the page exhale first.

**Typography scale.** Extremely narrow: wordmark ~17px, everything else ~13px.
A footer does not need a type scale. It needs two weights and two colours.

**Font weight hierarchy.** Semibold (headings, wordmark) and regular
(everything else). Two weights, full stop.

**Colour palette.** Near-black ink, mid grey, white container, faint grey page.
Zero accent colour. The only "colour" is the black logo tile.

**Contrast.** Headings high-contrast, links deliberately lower. The legal row is
underlined rather than coloured — using decoration, not hue, to signal
interactivity where contrast is lowest.

**Card design.** A single white container with a large top radius on a grey
page, no border, negligible shadow. One container for the whole footer — not one
per column.

**Footer structure.** Brand block = mark + wordmark + a one-sentence positioning
statement + social row. Then link columns. Then a hairline. Then a legal row
split left/right. Four zones, unambiguous.

**Component / section spacing.** Social icons ~28px apart at ~16px each,
monochrome, no container. Icons are pure affordance.

**Interaction opportunities.** Links have no resting decoration, so hover has
somewhere to go (ink darkening, or an underline appearing). The legal row is
pre-underlined because it is low contrast and must read as clickable at rest.

**Mobile responsiveness.** The three columns must become a stack or a 2-up. The
25% void cannot survive mobile — on a narrow screen the brand block goes full
width and the void becomes vertical space instead.

**Emotional feeling.** Calm, finished, unhurried. It reads like the last page of
a printed report.

**Premium vs generic.** Exactly **two** distinct visual treatments in the entire
component. A generic footer has six (tinted heading, coloured link, badge,
button, boxed newsletter, social chips). Restraint in the *count of treatments*
is the mechanism.

---

### 1.2 Koala navbar — good feel, wrong structure

**Visual hierarchy.** Logo, then six peer links, then two ranked buttons. The
ranking between the buttons is the only hierarchy in the bar and it is done with
fill: solid orange primary, outlined secondary.

**Grid / layout rhythm.** A floating pill inset from the viewport edge, roughly
78px tall with ~33px inner padding. Links sit ~25–30px apart. Logo hard left,
CTAs hard right, links clustered left-of-centre rather than centred — a subtle
asymmetry that avoids the dead symmetry of a centred menu.

**Typography.** ~15px, medium weight, **full-ink** links. This is the notable
choice: nav links are high contrast, not grey. It reads as confident. Compare
our current header, where "Shop" is `text-text-secondary` and therefore reads
as disabled.

**Colour palette.** Neutral bar, one saturated orange used exactly once. The
accent appears a single time on the whole surface.

**Card design / elevation.** Rounded pill, white, soft shadow, floating clear of
the page. The bar is an *object*, not a band.

**Hover.** A filled rounded rectangle appears behind the hovered item. Not an
underline, not a colour change — a soft pill. It feels physical and is cheap to
implement.

**Navigation philosophy — and why we reject it.** Six flat peer links plus a
dropdown is a *site* menu for a product with six pages. Commerce OS has eight
departments and dozens of aisles; a flat bar cannot express a catalogue, and
`Company ⌄` mega-menus are the pattern we already rejected in
`design-direction.md`. Its primary CTA is "Get full access" — signup. A
storefront's primary action is the **Bag**. Adopting this structure would undo
the Plan and re-introduce a full-width top navbar.

**Mobile.** Nothing here survives 390px. Six links plus two buttons collapses to
a hamburger, which is precisely the pattern we removed.

**What we take.** The hover pill, the ink-weight links, the CTA fill ranking, the
tight horizontal rhythm, and the idea that the bar can be an object with margin
rather than an edge-to-edge band. **What we leave:** its entire information
architecture.

---

### 1.3 Timeless account — useful skeleton, flawed execution

**Visual hierarchy.** Breadcrumb → page title → identity block → form. The
identity block (60px avatar, name at ~20px semibold, "Edit display image" as a
small underlined link) is the strongest idea in the image: **identity is a
header, not a form field.** Your name is not an input you scroll past; it is who
you are, stated once at the top.

**Grid system.** ~25/75 split. Sidebar ~198px, main content two ~278px columns
with a ~55px gutter. Asymmetric, consistent left spine.

**Layout rhythm.** ~60px per field row: label, ~30px input, gap. Metronomic and
predictable, which is what a long form needs.

**Whitespace.** Thin. This is the page's main weakness — inputs are ~30px tall
with tight padding, which reads efficient rather than premium and would fail a
44px touch target on mobile.

**Typography.** Labels ~12px medium ink; values ~13px regular. Again two weights.

**Colour palette.** Neutral with a single blue accent on the active nav item and
the Save button. One amber warning tint. Accent used sparingly and consistently.

**Card design.** Sidebar is a bordered rounded panel; withdrawal methods are
bordered rows with an edit pencil. The good idea: **saved data is presented as
rows with affordances, not as editable inputs.** You see "Bank transfer — INR,
••••7589" and a pencil. You do not see six raw fields.

**Navigation philosophy — and its failure.** There are **four** navigation
affordances for the same seven destinations: breadcrumb, page title, sidebar,
and an avatar dropdown that duplicates the sidebar item-for-item. That is not
richness, it is indecision.

**Where it is actively wrong** — we should not inherit these:

1. The password is rendered in **plaintext** (`9#0.8@5.3.@yJ6`) with a reveal
   toggle. Never do this.
2. "Password" and "Re-enter Password" sit in a *profile* form. Credential
   changes belong on their own surface with current-password confirmation.
3. The KYC alert — the single most consequential action on the page — is parked
   at the **bottom of the sidebar** and is dismissible. Highest urgency, lowest
   position.
4. Every field is open for editing at all times, so "Save Changes" is always
   live and the page never has a settled state.

**Emotional feeling.** Competent, institutional, slightly cramped. It feels like
software you administer, not a place you belong. Our brief explicitly asks for
the opposite.

**What we take.** The 25/75 spine, the identity-as-header block, saved data as
rows-with-affordances, and the persistent action row. **What we leave:** four
redundant navigations, cramped density, credentials mixed into profile, and the
buried alert.

---

## 2. The extracted system

Seven principles recur across all three. These, not the layouts, are the
deliverable.

**P1 — Asymmetric fields on a held spine.** Nothing is centred and nothing is
equal-width. Every reference commits to one left edge and then divides the
remaining width unequally (36/25/39, logo-left/CTA-right, 25/75). Equal columns
are the signature of a template.

**P2 — Two weights, two colours, one accent.** Semibold ink for labels, regular
grey for content, and a single accent that appears once per surface. Hierarchy
comes from weight and colour; size is nearly constant within a component.

**P3 — Rhythm ratio of roughly 1:2.5.** Tight inside a group (~24px), generous
between groups (~60px+). This ratio is the strongest premium signal available
and costs nothing.

**P4 — Rules separate function; boxes do not group.** A hairline appears only
where the *kind* of content changes (links → legal). Nothing is boxed merely to
be associated.

**P5 — Quiet at rest, responsive on approach.** No resting decoration on
interactive elements, which leaves hover somewhere to go — a soft pill, an
appearing underline, a revealed pencil.

**P6 — Icons are monochrome, ~16–20px, and never decorative.** They are either
paired with a label or are themselves the entire affordance.

**P7 — Trailing space before the edge.** Every reference leaves substantial room
after its last element. Content that stops at the container edge reads cheap.

### The one principle the references do *not* supply

All three are desktop-first. Our philosophy is 90% mobile. So we add:

**P8 — The mobile form is the real design; desktop is the mobile design given
room.** The 25% void in the footer and the 25/75 account split are *desktop
consequences* of a mobile stack, not the other way round.

---

## 3. Audit of our current surfaces

Honest, evidence-based. Footer and navbar observed live at 390px; account
assessed from source (`features/customers/**`) since it sits behind Better Auth.

### 3.1 Footer — the weakest surface in the application

`features/navigation/components/storefront-nav-parts.tsx` → `StorefrontFooterNav`.

Measured live: **342px tall on mobile to deliver five links.**

What is wrong, in order of severity:

1. **A real bug: the last row is permanently hidden.** The footer has no bottom
   padding to clear the 64px fixed bottom nav plus safe-area inset. "Your
   account" and "Instagram" are cut off behind it. Two links are unreachable on
   the platform that is 90% of traffic.
2. **Every link renders as a heading.** The component prints `item.label` in
   `font-semibold text-text-primary` and only renders children in secondary
   grey. Our CMS footer items have **no children**, so all five links come out
   at heading weight with empty group bodies. There is *zero* hierarchy — five
   equally loud semibold labels floating in voids. This violates P2 as
   completely as it is possible to violate it.
3. **The grid is fighting the content.** `sm:grid-cols-2 lg:grid-cols-4` with
   `gap-8` allocates a full grid cell to each single link, manufacturing ~100px
   of emptiness per link. This is the inverse of P3: generous *within* groups,
   no distinction *between* them.
4. **"Shop with confidence." is filler.** It occupies the exact slot where the
   reference puts a real positioning sentence, and says nothing.
5. **No legal row, no copyright, no policy links.** The zone P4 says must be
   ruled off does not exist.
6. `border-t border-border` + `bg-surface` renders the footer as a slab abutting
   the content with no breathing room.

Verdict: **remove completely and rewrite.** There is nothing here to preserve.

### 3.2 Navbar — structurally right, expressively weak

`components/layout/storefront-header.tsx`. The post-refactor IA is sound and I
stand behind it: one row, brand left, Plan trigger, bag right, no hamburger.
The problems are expressive and small.

- **"Shop" reads as disabled.** It is `text-text-secondary` — grey text on a
  grey-white bar with no affordance. The reference's ink-weight links (P2) show
  how much confidence is being left on the table. It is also the single entry
  point to the Plan, our signature feature, and it is the quietest thing in the
  bar.
- **No hover state worth the name.** `hover:text-text-primary` only. P5 offers a
  hover pill for free.
- **The mobile row is half empty.** Brand plus bag across 390px, with no search
  affordance, while "Find" lives only in the bottom nav.
- **The theme toggle is developer vanity.** It occupies permanent header space in
  a *shop*. No shopper has ever needed a dark-mode switch to buy a candle. Move
  it into account preferences.
- **`storefrontNavItems` in `config/navigation.ts` is dead code** — exported,
  six items, consumed by nothing since the refactor.

Verdict: **keep the architecture, retune the expression, delete the dead config.**

### 3.3 Account — the most template-like area we have

`features/customers/components/**` plus eleven route files.

1. **A navigational dead end.** `app/(account)/` holds exactly one page —
   `account/notifications/page.tsx` — and **no layout**. It therefore renders
   under the root layout with no header, no bottom nav, no footer. The account
   nav links to it. A customer taps "Notifications" and lands on a page with no
   chrome and no way back. Confirmed: `app/(account)/**/*.tsx` returns one file.
2. **Seven pills in a horizontal scroller.** `account-nav.tsx` renders Overview,
   Profile, Addresses, Orders, Notifications, Preferences, Password as pills in
   `overflow-x-auto`. On mobile, items past the third are off-screen with no
   scroll affordance. Seven peer destinations is also simply too many — the
   reference groups five plus two, and we could group harder.
3. **Hand-rolled dashboard cards on every page** —
   `rounded-2xl border border-border bg-surface p-5 shadow-sm`, repeated in
   `account/page.tsx`, `profile/page.tsx`, `address-list.tsx`, `order-list.tsx`.
   This is exactly the "dashboard cards / generic tabs" the brief forbids, and it
   violates P4: the boxes group nothing that space could not group better.
4. **The landing page is a 2-up shortcut grid** — Orders and Addresses as
   equal-weight tinted boxes. Equal-width peers, the template signature P1 warns
   about. It also answers no question a returning customer actually has, which is
   *"where is my order?"*
5. **`max-w-3xl` single column with no identity block.** The strongest idea in
   the account reference — identity as a header — is absent. There is no avatar,
   no name, no sense of whose account this is.
6. **Empty states are dashed boxes.** `border-dashed` reads as a file-upload
   dropzone, not an editorial absence.

Verdict: **rewrite the shell, the nav, and every container. Keep the forms'
field logic and validation; keep `order-list`'s data shape.**

---

## 4. New visual language for chrome

Additions to the existing token layer. Nothing here replaces `Plan / Light /
Weight`; it extends it to surfaces the first pass did not reach.

### 4.1 Two grammars, stated explicitly

The unresolved tension in our ESLint "no boxes" rule is that forms genuinely
need edges. Resolve it by naming two grammars and where each applies:

**Browse grammar** — home, departments, listing, product. Image-led. No
containers at all. Separation by space and hairline rule. This is where the
"no boxes" rule applies and stays enforced.

**Manage grammar** — cart, checkout, account, admin. Fields, rows and totals
need legible edges. Containers are permitted, with three constraints: a single
hairline (`--rule`), no shadow, and never nested. A row may have a border; a
section containing rows may not also have one.

This is a principled boundary rather than an exception, and it is what lets the
account area feel editorial while remaining usable.

### 4.2 Tokens to add

```
--nav-hover:        colour-mix of ink at 6% over paper   /* the hover pill (P5) */
--group-gap:        1.5rem   /* 24px — inside a group (P3) */
--zone-gap:         3.75rem  /* 60px — between zones (P3) */
--footer-tail:      3.5rem   /* 56px — trailing space (P7) */
--field-row:        3.75rem  /* 60px — one label+input rhythm unit */
```

`--group-gap` and `--zone-gap` encode the 1:2.5 ratio as tokens so it cannot
drift. They are the most valuable additions in this list.

### 4.3 Typography rules for chrome

- Chrome uses the **UI face only**. The display face is for editorial headlines
  and department names; a footer link in a display face is costume.
- **Two weights per component.** Semibold for labels/headings, regular for
  content. Any third weight is a bug.
- Nav links are **ink, not grey** (P2). Grey is for footer link *children* and
  metadata only.
- Legal-row links carry a **resting underline** because their contrast is
  lowest (P2).

### 4.4 Interaction

- **Hover pill** on nav and account nav items: `--nav-hover` background,
  6px radius, `--dur-tap`. Replaces colour-only hover.
- **Revealed affordance** on manage-grammar rows: the edit control is
  low-contrast at rest and reaches full contrast on hover/focus, and is always
  present for keyboard and touch (never `opacity-0`).
- No transforms on chrome. Movement is for photography.

---

## 5. Wireframe strategy

Mobile is drawn first because it is the real design (P8).

### 5.1 Footer — mobile 390px

```
────────────────────────────────  ← hairline, full bleed
                                     (zone-gap above)
Kiln & Cotton                        wordmark, display, 20px semibold
Handcrafted homeware, made in
small batches in Mumbai.             real positioning sentence, 2 lines, grey
                                     (zone-gap)
SHOP                                 eyebrow, 11px, tracked, grey
Departments                          ink, regular, 24px rhythm  ┐
All products                                                    │ group-gap
Track an order                                                  ┘
                                     (zone-gap)
HELP
Delivery & returns
Contact
                                     (zone-gap)
[X] [IG]                             two icons, 20px, monochrome
────────────────────────────────  ← hairline
© 2026 Kiln & Cotton                 12px grey
Privacy · Terms                      underlined at rest
                                     (footer-tail: 56px)
                                     (+ bottom-nav clearance: 64px + safe-area)
```

Note the last line — the bug from §3.1 is designed out at the wireframe stage,
not patched later.

### 5.2 Footer — desktop ≥768px

The mobile stack given room. Brand block claims the left ~36%; the two link
groups sit right at ~39%; the middle ~25% stays empty on purpose (P1).

```
┌──────────────────────────────────────────────────────────────┐
│ Kiln & Cotton              (void)        SHOP        HELP    │
│ Handcrafted homeware,                    Departments Delivery│
│ made in small batches.                   All products Contact│
│ [X] [IG]                                 Track order         │
│ ──────────────────────────────────────────────────────────── │
│ © 2026 Kiln & Cotton                    Privacy · Terms      │
└──────────────────────────────────────────────────────────────┘
        36%              25%                     39%
```

### 5.3 Navbar — mobile

```
┌────────────────────────────────────────┐
│ Kiln & Cotton              [search] [bag]│  56px, one row
└────────────────────────────────────────┘
```

Search is promoted into the header as an icon, because the mobile row is
currently half empty and "Find" should be reachable without the bottom nav.
Theme toggle removed. Bottom nav unchanged: Shop · Find · Bag · You.

### 5.4 Navbar — desktop

```
┌──────────────────────────────────────────────────────────────┐
│ Kiln & Cotton   ( Shop ⌄ )        [search]  [bag]  [account] │
└──────────────────────────────────────────────────────────────┘
                   ↑ ink weight, hover pill, opens The Plan
```

"Shop" becomes ink-weight with a chevron so it reads as a disclosure, and gains
the hover pill. It is the door to the Plan and should look like a door.

### 5.5 Account — mobile

```
Kiln & Cotton                    [bag]
────────────────────────────────────────
  ⬤   Ananya Mehta                        ← identity as header, not a field
      ananya@example.com

────────────────────────────────────────
ORDER IN PROGRESS                          ← answers the actual question first
Oak Nesting Side Tables +2
Arriving Thursday · Track  →

────────────────────────────────────────
YOUR ORDERS                          →
Past orders and invoices
────────────────────────────────────────
ADDRESSES                            →
2 saved
────────────────────────────────────────
PREFERENCES                          →
Email, notifications, appearance
────────────────────────────────────────
SIGN-IN & SECURITY                   →
Password
────────────────────────────────────────
                    Sign out
```

Rule-separated rows, not cards. Four destinations instead of seven, because
Overview is the page itself, Notifications folds into Preferences, and Profile
folds into the identity block. The live order is surfaced above everything
because it is why customers open this page.

### 5.6 Account — desktop

The 25/75 spine from the reference, with our grammar: the sidebar is a plain
rule-separated list with hover pills, **not** a bordered panel.

```
┌────────────────┬────────────────────────────────────────────┐
│ ⬤ Ananya Mehta │  Your orders                               │
│   ananya@…     │  ─────────────────────────────────────────  │
│                │  #1043  ₹12,999  Arriving Thu   Track →    │
│ Orders         │  ─────────────────────────────────────────  │
│ Addresses      │  #1021  ₹1,299   Delivered     Invoice →   │
│ Preferences    │                                             │
│ Security       │                                             │
│                │                                             │
│ Sign out       │                                             │
└────────────────┴────────────────────────────────────────────┘
      25%                          75%
```

---

## 6. Component architecture

### Remove

| Component | Why |
| --- | --- |
| `StorefrontFooterNav` | Rewritten wholesale (§3.1) |
| `account-nav.tsx` (pill scroller) | Replaced by rule-list + spine |
| `storefrontNavItems` in `config/navigation.ts` | Dead code since the nav refactor |
| `ThemeToggle` from header | Moves to account preferences |
| All `rounded-2xl border … shadow-sm` blocks in account routes | Replaced by `Rows` |

### Rewrite

| Component | Change |
| --- | --- |
| `storefront-header.tsx` | Ink-weight Shop + chevron, hover pill, mobile search, no theme toggle |
| `account-shell.tsx` | Identity header + 25/75 spine; drop `max-w-3xl` single column |
| `account/page.tsx` | Live-order block + rule rows; delete the 2-up shortcut grid |
| `address-list.tsx`, `order-list.tsx` | Manage-grammar rows; single hairline, no shadow |
| `profile-form.tsx` | Identity moves to header; keep field logic and validation |
| `password-form.tsx` | Own surface, current-password confirmation, never plaintext |

### Introduce

| Component | Purpose |
| --- | --- |
| `components/editorial/rows.tsx` | `Rows` / `Rows.Item` — rule-separated list with title, meta, trailing affordance. The manage-grammar workhorse; replaces every account card. |
| `components/editorial/zone.tsx` | Applies `--group-gap` / `--zone-gap` so the 1:2.5 ratio is structural, not remembered |
| `components/layout/storefront-footer.tsx` | New footer: brand, groups, social, ruled legal row, bottom-nav clearance |
| `features/customers/components/identity-header.tsx` | Avatar + name + email; identity as header (the one idea worth taking wholesale) |
| `features/customers/components/account-spine.tsx` | Desktop 25/75 nav list with hover pills |
| `app/(account)/layout.tsx` **or** route move | Fixes the chrome-less dead end |
| `NavPill` (in `button.tsx` as a variant) | The `--nav-hover` hover pill, shared by header and account spine |

### Config changes

- `config/navigation.ts`: delete `storefrontNavItems`; add `footerGroups` with
  real group→children structure so the footer stops rendering every link as a
  heading. This is the root cause of §3.1(2) and must be fixed in data, not CSS.
- `config/identity.config.ts`: add a `positioningLine` for the footer's brand
  sentence, replacing "Shop with confidence."

---

## 7. Implementation roadmap

Ordered by (severity of defect) × (traffic), so real bugs go first.

**Phase A — Defects.** Bottom-nav clearance so the footer's last links are
reachable; `app/(account)` layout so Notifications is not a dead end; delete
dead `storefrontNavItems`. Small, unblocks correctness.

**Phase B — Tokens & primitives.** `--nav-hover`, `--group-gap`, `--zone-gap`,
`--footer-tail`, `--field-row`; build `Rows` and `Zone`; add the `NavPill`
variant. Nothing visible ships, everything after depends on it.

**Phase C — Footer.** New component plus `footerGroups` config and the
positioning line. Highest visible gain per unit of work, and it appears on every
page.

**Phase D — Navbar.** Ink-weight Shop with chevron and hover pill, mobile
search, theme toggle relocated.

**Phase E — Account.** Identity header, spine, live-order block, all cards to
`Rows`, credentials onto their own surface. The largest phase.

**Phase F — Extend the grammar.** Apply `Rows` to cart lines, checkout summary
and admin tables, since they share the manage grammar.

### Verification per phase

Typecheck, lint (the "no boxes" glob extends to each migrated file), measured
contrast on any new text-on-tint, and mobile-first screenshots at 390px before
desktop.

---

## 8. The ten surfaces

Only the first three are in scope for this document's phases; the rest record
the intended direction so the grammar stays consistent.

**1. Navbar.** *Weak:* the Plan's only entry point is grey and reads disabled;
theme toggle wastes permanent space; mobile row half empty. *Change:* ink
weight, chevron, hover pill, mobile search, toggle relocated. *Superior:* the
signature feature finally looks reachable, and the mobile row earns its height.

**2. Footer.** *Weak:* 342px for five links, all at heading weight, two hidden
behind the bottom nav, no legal zone, filler tagline. *Change:* real group→child
data, brand block with a genuine sentence, ruled legal row, bottom-nav
clearance. *Superior:* hierarchy exists at all, and it stops being the cheapest
thing on the page.

**3. Account.** *Weak:* dashboard cards, seven pills in a scroller, no identity,
a chrome-less dead end. *Change:* identity header, four destinations, rule rows,
live order first. *Superior:* answers "where is my order?" immediately instead
of offering a filing cabinet.

**4. Homepage.** Already rebuilt on bands. *Keep.* Extend only by matching the
new footer's zone rhythm so the page ends deliberately.

**5. Category discovery.** The Plan ships and is the signature. *Keep.* The
navbar change makes its door legible, which is the one thing it lacked.

**6. Product listing.** *Weak:* every product is in the DOM **twice** — measured
24 links and 24 images for 12 products — plus "Load more" competing with a
pagination nav. *Change:* one responsive render, one pagination model. *Superior:*
halves DOM and image cost on the most-scrolled page.

**7. Product page.** *Weak:* duplicate `<main>`, three `set-state-in-effect`
errors, `aria-props` warnings. *Change:* full rewrite per `design-direction.md`
with a sticky buy bar. *Superior:* correctness plus a persistent CTA.

**8. Cart.** *Weak:* boxed line items. *Change:* `Rows` with tabular totals.
*Superior:* shares one grammar with account and checkout.

**9. Checkout.** *Weak:* field count, coupon prominence, billing address always
open. *Change:* as specified in `design-direction.md` — PIN-derived city/state,
deferred billing, summary-first on mobile, pinned Pay. *Superior:* fewer
decisions at the point of highest abandonment.

**10. Admin shell.** *Affected only by the grammar.* Fourteen nav items collapse
to five task groups; tables adopt `Rows`. Admin keeps its louder voice — it is
the one place brand colour is allowed to be assertive.

---

## 9. Self-critique

**The 25% footer void is a desktop luxury.** At 768–1024px it may read as a
mistake rather than a composition. Mitigation: hold the void only above
1024px; between 768 and 1024, brand and links sit at 40/60.

**Four account destinations may be too few.** Folding Notifications into
Preferences is a judgement call; if notification volume is high it deserves its
own surface. Revisit once there is usage data.

**`Rows` risks becoming a god component.** If it accumulates variants for cart,
orders, addresses and admin tables it will end up as a table library. Constraint:
title, meta, one trailing affordance. Anything more needs a different component.

**The two-grammar split is a rule people will break.** A developer will reach for
a bordered card in the shopper path. The ESLint rule covers this only for
migrated files; the glob must extend with each phase or the boundary erodes.

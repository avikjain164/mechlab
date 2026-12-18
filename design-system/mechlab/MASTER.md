# MechLab Design System: Master

> **Source of truth for every MechLab screen.**
> When building a page, read this file, then check `design-system/mechlab/pages/<page>.md`.
> A page file **overrides** this Master only where it says so.
> Tokens are implemented in `src/styles/theme.css`; contrast is verified by `npm run check:contrast`.

---

## 0. Provenance and decisions

This system was produced with **UI UX Pro Max v2.15.0** (vendored at
`.claude/skills/ui-ux-pro-max`) and validated with the **dataviz** skill's palette validator.
The raw generator output is preserved unedited in `_generated/` for traceability.

### What the tools returned (verified)

| Run | Result | Verdict |
|---|---|---|
| `--design-system` × 5 query framings | **Minimalism & Swiss Style** in all 5 runs | **Adopted.** Grid-based, functional, high contrast, sharp shadows if any. |
| Same runs: landing pattern | FAQ/Docs (×2), Real-time Ops, Minimal Single Column, Hero + Features + CTA | Adopted **Hero + Features + CTA**, combined with `--domain landing` **Product Demo + Features**: a live instrument in the hero, because interactivity *is* the product. |
| Same runs: palette | Varied by wording (green CTA, Matrix green, operation orange, blue CTA) | **Overridden by brand palette** (product owner specification). The skill states that results are recommendations, not overrides. |
| `--domain typography` "technical precise engineering dashboard" | Mono + Sans pairings ("Code for data, Sans for labels") | **Adopted as a pattern:** Inter (owner spec) for UI and JetBrains Mono for numeric readouts. |
| `--domain product` "education learning platform" | Educational App → **Claymorphism + playful colors** | **Rejected.** MechLab is positioned as professional engineering software for students, not a kids' learning app. The professional-tools category (Swiss) matches the owner's brief. |
| `--domain style` "dark mode professional data dense" | Data-Dense Dashboard, Dark Mode (OLED) | Adopted the density guidance for workspace pages only (see `pages/workspace.md`). |
| `--domain icons` | Phosphor primary, Heroicons fallback | **Overridden:** Lucide (owner spec; the skill's core rules list Lucide as compliant). |
| `--domain chart` "line chart continuous trend" | Line chart, SVG < 1000 pts, line styles + direct labels, table fallback | **Adopted.** |
| Generator motion: GSAP Scroll Reveal | Requires the GSAP dependency | **Rejected.** No GSAP: CSS transitions cover every need, and scroll-reveal hides content by default. |
| dataviz validator, series palette on `#172235` and `#0B1120` | All checks pass (worst adjacent CVD ΔE 8.4, normal-vision 19.3) | **Adopted** (§3). |
| dataviz validator, cyan `#22D3EE` as a series | **FAIL** lightness band (L 0.80) | Cyan is **not** a data-series color (§2 rule "Blue acts, cyan measures"). |

---

## 1. Brand identity

**Name:** MechLab. **Tagline:** *Explore. Calculate. Engineer.*

**Positioning:** a professional engineering workspace that a high-school student can use on day one.

**Personality:** precise, calm, trustworthy, rigorous but never intimidating. The reference object is a
well-made lab instrument: dark housing, crisp readouts, indicator lights that only light up when
they mean something.

**Voice:** plain, exact, encouraging. Use second person and short sentences. Name the physics correctly
("restoring force", not "spring push"), then explain it simply. Don't use exclamation marks in UI
copy, hype words, or fake urgency.

**Logo:** the *pitch-circle mark*. Two tangent circles (a gear pair's pitch circles) with drafting
center marks and a dashed center line. It represents ratio, motion and the engineering drawing.
The wordmark is "MechLab" in Inter Semibold. Minimum mark size is 20 px; clear space is ½ the mark height.
Source: `src/components/brand/Logo.tsx`, `public/favicon.svg`.

### Design principles

1. **Instrument-grade.** Every number is real, labeled and unit-bearing. Never show precision the inputs can't support.
2. **Blue acts, cyan measures.** Blue (`primary`) marks what you can *do*: buttons, focus, selection, links.
   Cyan (`accent`) marks what was *measured or computed live*: readout indicators, the live marker on a plot.
3. **Every element is load-bearing.** No decorative blobs, glows, gradients, floating shapes or fake stats.
4. **Quiet chrome, loud data.** Surfaces and borders recede; results and diagrams carry the contrast.
5. **Honest states.** Every surface designs its loading, empty, error, invalid and offline states.

---

## 2. Color

All colors are **semantic tokens** (Tailwind `@theme`, default palette disabled). Components never use raw
hex or Tailwind palette utilities.

### Surfaces (elevation goes *up* by getting lighter)

| Token | Hex | Use |
|---|---|---|
| `canvas` | `#0B1120` | Page background (deep navy) |
| `surface` | `#111827` | Sidebar, top bar, alternate page bands |
| `panel` | `#172235` | Cards and panels: the primary content container |
| `raised` | `#1E2B42` | Hover rows, selected items inside panels, popover items on hover, secondary buttons |
| `raised-hover` | `#24344F` | Hover state of `raised` elements (secondary buttons) |
| `well` | `#0D1424` | Recessed fields: inputs, readout displays, plot backgrounds |

### Lines

| Token | Hex | Use |
|---|---|---|
| `line` | `#23314A` | Hairline panel borders and dividers (decorative separation) |
| `line-strong` | `#33435F` | Dividers that carry structure, table header rules, popover borders |
| `control` | `#64748B` | **Form-control boundaries.** At least 3:1 vs panel (3.35) and well (3.86), per WCAG 1.4.11 |
| `control-hover` | `#7C8AA0` | Control boundary on hover |

### Text ("ink")

| Token | Hex | Min contrast | Use |
|---|---|---|---|
| `fg` | `#F8FAFC` | 13.6:1 (on raised) | Primary text, values |
| `fg-muted` | `#94A3B8` | 5.5:1 (on raised) | Secondary text, labels, units, captions |
| `fg-subtle` | `#8491A7` | 4.5:1 on canvas/surface/panel/well | Tertiary metadata, placeholders, axis ticks. **Never on `raised`.** |
| `fg-disabled` | `#5B6880` | (exempt) | Disabled control text only |

### Brand and interaction

| Token | Hex | Use |
|---|---|---|
| `primary` | `#3B82F6` | Brand blue: icons, indicators, selection bars, chart series 1. **Not for body text on panels** (4.34:1). |
| `primary-fg` | `#60A5FA` | Blue *text*: links, active nav labels (6.3:1 on panel) |
| `primary-fill` | `#2563EB` | Primary button fill; white text 5.17:1 |
| `primary-fill-hover` | `#2B6CF0` | Hover; white text 4.66:1 |
| `primary-fill-active` | `#1D4ED8` | Pressed; white text 6.70:1 |
| `accent` | `#22D3EE` | Cyan: live/measured indicator, plot live marker, readout tick. Sparingly. |
| `focus` | `#60A5FA` | Focus ring: 2 px outline, 2 px offset (≥ 3:1 on every surface) |

> **Why the button isn't `#3B82F6`:** white on `#3B82F6` is 3.68:1, which fails WCAG AA for button labels.
> The brand blue remains the identity color; the button uses its deeper step.

### Status (UI feedback, distinct from data series; always paired with icon + text)

| Token | Hex | Use |
|---|---|---|
| `success` | `#34D399` | Correct answer, saved, completed |
| `warning` | `#FBBF24` | Physically suspicious input, assumptions at their limit |
| `danger` | `#F87171` | Errors, invalid input, destructive text |
| `danger-fill` | `#DC2626` | Destructive button fill; white text 4.83:1 |
| `info` | `#60A5FA` | Neutral notices (= `primary-fg`) |

Tinted backgrounds use the token at 10–14% opacity (`bg-success/10`) with a 30% border (`border-success/30`).
Text on tints uses `fg` or the status color itself (verified ≥ 4.5:1).

---

## 3. Data visualization and engineering diagrams

**Method:** dataviz skill. Pick the form, then color, then validate, then marks, then hover, then accessibility, then look at the result.

### Categorical series (fixed order, never cycled; validated on `panel` and `canvas`)

| Slot | Hue | Hex |
|---|---|---|
| 1 | blue (brand) | `#3B82F6` |
| 2 | orange | `#D95926` |
| 3 | aqua | `#199E70` |
| 4 | amber | `#C98500` |
| 5 | magenta | `#D55181` |
| 6 | green | `#0CA30C` |
| 7 | violet | `#9085E9` |
| 8 | red | `#E66767` |

Worst adjacent CVD ΔE 8.4, normal-vision ΔE 19.3, all ≥ 3:1 vs surface. **Scatter/all-pairs charts: max 3 series.**

### Physical-quantity colors (diagrams: force arrows, vectors)

> **Revised 2026-12-17 after validator failures.** Orange vs amber (friction vs weight) failed
> (CVD ΔE 4.8, normal-vision ΔE 10.6), and so did violet vs blue (velocity vs force, ΔE 10.0). With all
> pairs in play only slots 1–3 are mutually distinguishable, so **a diagram uses at most three force
> hues**. Every vector also carries a text label (`mg`, `N`, `f`, `F`, `v₀`), and white marks
> resultants and outputs.

| Quantity | Slot | Hex | Appears with |
|---|---|---|---|
| Applied force / effort; weight | 1 blue | `#3B82F6` | normal, friction, velocity |
| Friction; spring (elastic) force | 2 orange | `#D95926` | weight, normal, applied |
| Normal force; velocity / rotation sense | 3 aqua | `#199E70` | weight, friction, applied |
| Resultant / output force | `fg` (white) | `#F8FAFC` | any |

Validated sets (dark, on `panel`): {blue, orange, aqua} all-pairs pass; {blue, aqua} and {blue, orange} pass.

### Chart anatomy

- Lines are 2 px with round joins and caps. Markers are ≥ 8 px with a 2 px ring in the surface color. Area fill is the series hue at 10%.
- Gridlines are 1 px solid `line`; the baseline/axis is `line-strong`. **Never dashed gridlines.**
- Axis titles **always include units** in parentheses: `Horizontal distance (m)`. Ticks use "nice" steps (1/2/5 × 10ⁿ) and `tabular-nums`.
- A single series has no legend (the title names it). Two or more series get a legend plus selective direct labels.
- Text never takes the series color. Values and labels use `fg`/`fg-muted`; identity comes from the swatch beside the text.
- Hover/focus layer: crosshair plus tooltip on line charts, keyboard reachable. A text summary or table alternative is provided.
- **Physical plots that represent space** (trajectories, mechanisms) use **equal x/y scale** so shapes are true;
  the scale snaps to nice ranges rather than auto-stretching.
- One y-axis only. Never dual-axis.

---

## 4. Typography

| Role | Family | Notes |
|---|---|---|
| UI, headings, body, chart text | **Inter Variable** (self-hosted, `@fontsource-variable/inter`) | Owner spec; neutral, excellent at small sizes |
| Numeric readouts, units in results, code, formulas inline | **JetBrains Mono Variable** (self-hosted) | Instrument-display feel; fixed width prevents jitter in live values |

Self-hosted, so there are no third-party font requests (privacy and performance). `font-display: swap`.

### Scale (rem at a 16 px root)

| Token | Size / line height | Weight | Use |
|---|---|---|---|
| Display | `clamp(2.25rem → 3.25rem)` / 1.05 | 600, tracking −0.025em | Landing hero H1 only |
| `text-4xl` | 36 / 40 | 600, −0.02em | Landing section titles (desktop) |
| `text-3xl` | 30 / 36 | 600, −0.02em | Landing section titles |
| `text-2xl` | 24 / 32 | 600, −0.015em | App page title (H1) |
| `text-xl` | 20 / 28 | 600 | Panel group titles |
| `text-lg` | 18 / 28 | 400–500 | Lead paragraphs |
| `text-base` | 16 / 24 | 400 | **Body (minimum on mobile)** |
| `text-sm` | 14 / 20 | 400–500 | Labels, nav, secondary text, table cells |
| `text-xs` | 12 / 16 | 500–600 | Eyebrows (`eyebrow` utility: uppercase, +0.08em), badges, axis ticks. **Never body text.** |

**Weights:** 400 body · 500 labels, nav and buttons · 600 headings. (Buttons are 500: white 600-weight text blooms on dark fills.) Don't use 700+ except the hero figure.
**Measure:** prose at 60–75 characters (`max-w-prose` ≈ 65ch). **Headings:** `text-wrap: balance`.
**Numbers:** readouts in JetBrains Mono; table columns and axis ticks use `tabular-nums`.

---

## 5. Spacing

4 px base (Tailwind spacing scale). Use only these steps:

| Step | px | Typical use |
|---|---|---|
| 1 | 4 | Icon-to-label nudge, badge padding |
| 2 | 8 | Inline gaps, tight stacks |
| 3 | 12 | Control internal padding, list gaps |
| 4 | 16 | Default gap, compact panel padding (mobile) |
| 5 | 20 | Panel padding (desktop) |
| 6 | 24 | Gap between panels, page gutter (≥ sm) |
| 8 | 32 | Page section gap (app) |
| 12 | 48 | Landing sub-section gap |
| 16 / 24 | 64 / 96 | Landing section padding (mobile / desktop) |

Vertical rhythm tiers: **16 within a group · 24 between groups · 32+ between sections.**

---

## 6. Layout, grid and breakpoints

| Breakpoint | Min width | Layout behavior |
|---|---|---|
| base | 0 | Single column; top bar with menu button; nav in a drawer |
| `sm` | 640 | Two-up grids where content allows |
| `md` | 768 | Tablet: 2-column dashboards; landing two-column blocks |
| `lg` | 1024 | **Persistent sidebar** appears; drawer is retired |
| `xl` | 1280 | 3-column dashboards; full landing grid |
| `2xl` | 1536 | Content stays capped; extra width becomes margin |

QA widths: **375 · 768 · 1024 · 1440** (plus landscape phone).

**App shell:** sidebar 248 px (collapsible to a 64 px rail with tooltips, preference remembered); top bar 56 px, sticky.
**Containers:** app content `max-w-7xl` (1280) with 16/24/32 px gutters; landing `max-w-6xl` (1152); prose 65ch.
**Grid:** 12 columns at ≥ lg, 24 px gutter; dashboards use 8/4 or 4/4/4 column splits.
**Z-index:** content 0 · sticky top bar 20 · sidebar 30 · drawer/dialog overlay 40 · popover/menu/tooltip 50 · toast 60.
Use `min-h-dvh`, never `100vh`. No horizontal page scroll at any width.

---

## 7. Radius

Restrained, Swiss: rounded enough to feel modern, never pill-shaped panels.

| Token | px | Use |
|---|---|---|
| `rounded-sm` | 4 | Badges, kbd, chips, small swatches |
| `rounded-md` | 6 | Buttons, inputs, menu items, tooltips |
| `rounded-lg` | 8 | Panels and cards |
| `rounded-xl` | 12 | Dialogs, drawers, large feature frames |
| `rounded-full` | — | Avatars, status dots, slider thumbs only |

---

## 8. Elevation and shadows

In dark UI, depth comes from **lighter surfaces and hairlines first**; shadows are reserved for layers that *float*.

| Level | Recipe | Use |
|---|---|---|
| 0 | `canvas` | Page |
| 1 | `surface` + `line` border | Chrome (sidebar, top bar) |
| 2 | `panel` + `line` border, no shadow | Cards and panels |
| 3 | `panel` + `line-strong` border + `shadow-md` | Menus, popovers, tooltips |
| 4 | `panel` + `line-strong` border + `shadow-lg` + scrim `canvas/70` | Dialogs, drawers |

`shadow-md: 0 8px 24px -6px rgb(0 0 0 / .55), 0 2px 6px rgb(0 0 0 / .35)`
`shadow-lg: 0 24px 56px -12px rgb(0 0 0 / .65), 0 4px 12px rgb(0 0 0 / .4)`
**Depth surfaces (revised 2026-12-17):**
- `surface-panel`: a lit top edge (inset 1 px white at 4.5%) and a faint 120 px vertical falloff, on all panels.
- `surface-raised`: the same plus `shadow-xl`, for featured instruments and calls to action.

**Glow:** at most one soft radial glow per view, placed behind the primary instrument or call to action
(primary at ≤ 20%). Primary buttons may glow on hover. The engineering-paper grid (`bg-blueprint`, masked to
fade out) is allowed behind heroes, schematics and calls to action, never behind body text. There is still no
glassmorphism and no backdrop blur on content; blur is allowed only on the modal scrim.

---

## 9. Iconography

- **Lucide** only (one family, outline). **Stroke 1.75.**
- Sizes: **14** inline/meta · **16** default in controls · **20** navigation and larger buttons · **24** feature markers.
- Decorative icons beside text: `aria-hidden` (Lucide's default). Icon-only controls require an accessible
  name (`IconButton` enforces a `label` prop) and a tooltip.
- **No emoji anywhere in the UI.** Engineering diagrams are bespoke SVG, not icon glyphs.

---

## 10. Motion

> **Revised 2026-12-17 after owner review ("looks very plain").** Motion dial raised from 3 to 5.
> Parameters come from UI UX Pro Max presets (scroll reveal: 300–600 ms, 8–16 px rise; stagger
> sequences 400–700 ms, decelerating). Motion still has to explain something or confirm an action.

| Token | Value | Use |
|---|---|---|
| `--duration-fast` | 120–150 ms | Hover/press color changes, press scale |
| `--duration-base` | 180–200 ms | Popovers, tooltips, tabs, card hover lift |
| `--duration-slow` | 240–320 ms | Drawers, dialogs, page enter |
| `animate-reveal` | 560 ms, 14 px rise | Scroll reveal (`<Reveal>`), staggered 60–70 ms per item |
| `animate-draw` | 1.4 s | A plotted path drawing itself in on first render |
| `--ease-enter` | `cubic-bezier(0.16, 1, 0.3, 1)` | Arriving (decelerate) |
| `--ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Leaving; exits ≈ 70% of enter duration |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | State changes |

**Approved motion patterns**
- **Entrances:** page fade-rise on navigation (`animate-page-in`); sections and cards reveal once on scroll.
- **Feedback:** buttons scale to 0.98 when pressed; primary buttons glow on hover; interactive cards lift 2 px
  with a stronger border and shadow (transform only, so no layout shift).
- **Physics demonstrations:** the hero instrument launches once after load. The trajectory draws itself, the
  travelled path is bright and the path ahead is dimmed. Schematics animate on hover or focus **using the real
  kinematics** (gear periods in the ratio N₂/N₁, simple harmonic oscillation about equilibrium, ease-in sliding
  for constant acceleration).
- **Live indicators:** the `ping` on the live dot runs 3 iterations, then stops.

**Rules:** animate `transform`, `opacity` and `stroke-dashoffset` only. Nothing loops indefinitely unless the
user is hovering or explicitly started it. Every animation is interruptible: a control change cancels a
launch. **`prefers-reduced-motion: reduce`** resolves every animation to its final static state, shows reveal
content immediately and skips the hero auto-launch.

## 11. Components

Implemented in `src/components/ui/`. Each lists its states: **default · hover · focus-visible · active · disabled · loading/invalid** where applicable.

### Buttons (`Button`, `ButtonLink`)
| Variant | Recipe | When |
|---|---|---|
| `primary` | `primary-fill` bg, white text | The single primary action per view |
| `secondary` | `raised` bg, `line-strong` border, `fg` text | Secondary actions |
| `ghost` | transparent, `fg-muted` text; hover `raised` | Tertiary and toolbar actions |
| `danger` | `danger-fill` bg, white text | Destructive, always confirmed |

Sizes: `sm` 32 px · `md` 40 px · `lg` 48 px. On coarse pointers, all sizes expand to a **44 px** hit area.
Hover: fill shifts one step (no translate or scale, so no layout shift). Active: `primary-fill-active`.
Focus: 2 px `focus` outline with 2 px offset. Disabled: 45% opacity, `cursor-not-allowed`, native `disabled`.
Loading: spinner replaces the leading icon, label stays, `aria-busy`, interaction blocked (no width jump).

### Icon button (`IconButton`)
Square `sm`/`md`; `label` is **required** (accessible name and tooltip). Toggle variants expose `aria-pressed`.

### Inputs (`Field`, `Input`, `Select`, `NumberInput` with unit)
- Visible label above (14 px, 500, `fg`), optional hint below (`fg-muted`), error below the hint (`danger`,
  icon + text, `role="alert"` on submit). Linked through `aria-describedby`, with `aria-invalid` when invalid.
- Field: `well` bg, 1 px `control` border, `rounded-md`, height 40 px (44 px on touch), 16 px text (prevents iOS zoom).
- Hover: `control-hover` border. Focus: `primary` border plus focus ring. Invalid: `danger` border.
  Disabled: 45% opacity. Read-only: no border, `surface` bg (distinct from disabled).
- **Units** sit inside the field as a trailing suffix (`m/s`) in `fg-muted`, or as an attached unit `Select`.
- Validation happens on blur and on submit, never on keystroke. An error clears as soon as the value is valid. Input is never wiped on error.
- Numeric inputs use `inputMode="decimal"`, accept `,` and `.`, trim whitespace, and allow negatives only where physically meaningful.

### Slider (`Slider`)
Native `<input type="range">` (keyboard, screen reader and touch for free), styled: 4 px track `line-strong`,
filled portion `primary`, 16 px thumb `fg` with a `primary` ring. It always shows a live mono readout with units
and pairs with a number field when precision matters.

### Panels (`Panel`, `PanelHeader`, `PanelBody`)
`panel` bg, 1 px `line` border, `rounded-lg`, padding 16 (mobile) / 20 (desktop). The header has a 14–16 px 600 title,
optional description and actions on the right. Panels are **not** clickable as a whole unless they are links,
in which case the hover is a border shift to `line-strong`. Don't nest panels deeper than 2 levels.

### Readouts (engineering results)
| Element | Treatment |
|---|---|
| **Input values** | Editable fields (above), `well` background |
| **Calculated value** | JetBrains Mono, `fg`, 600; the primary result is larger (24–30 px). A 2 px `accent` tick on the left marks a computed value |
| **Unit** | Inter, `fg-muted`, separated by a non-breaking space (`58.2 m`). Degrees attach directly (`42°`) |
| **Formula** | Formula block: `well` bg, mono or typeset math, labeled "Formula" |
| **Assumptions** | Bulleted, `fg-muted`, preceded by an info icon and the heading "Assumptions" |
| **Warnings** | Warning callout: `warning` icon + text on `warning/10`. Never color alone |

**Precision policy:** results default to **4 significant figures** (configurable per quantity). Never print
more digits than are justified; very large or small magnitudes use SI prefixes (kW, MW) or `× 10ⁿ`. Trailing
zeros are trimmed unless they are significant to the input precision. Signs and directions are stated in words when they matter.

### Navigation
- **Sidebar (≥ lg):** grouped sections (Workspace, Tools, Learn, You) with 12 px uppercase `fg-subtle` group labels (`eyebrow`).
  Items are 36 px with a 20 px icon and 14 px 500 label. **Active:** `primary/12` bg, `fg` text, `primary` icon,
  and a 2 px `primary` bar on the left edge. The rail-collapsed mode shows tooltips on hover and focus.
- **Top bar:** sticky, 56 px, `surface/90` bg, hairline bottom border. Left: menu button (< lg) and logo (< lg). Center/left: search trigger (⌘K).
  Right: mode status and the account menu.
- **Mobile drawer (< lg):** the same nav content in a left sheet (Radix Dialog): focus trapped, Esc and scrim close it,
  and it closes on navigation.
- **Landing nav:** logo, section anchors, Sign in (ghost) and Get started (primary). It collapses into a menu below md.
- Always: a skip link to `#main`, focus moved to `<main>` on route change, and `aria-current="page"` on the active item.

### Search (`CommandPalette`)
Opened with ⌘K / Ctrl+K or the top-bar trigger. Radix Dialog with a combobox input and listbox results grouped by type, plus
arrow-key navigation and Enter to open. The empty query shows suggested destinations. **No results:** explain and suggest alternatives.

### Tables
`text-sm`, 44 px rows, `line` row dividers, sticky header with `line-strong` bottom rule, numeric columns
right-aligned with `tabular-nums`. Sortable headers expose `aria-sort`. Below md, the table becomes a stacked list or scrolls horizontally *within* its panel.

### Modals (`Dialog`)
Radix Dialog. Scrim `canvas/70` with 2 px blur. Panel `rounded-xl`, `shadow-lg`, max-width 480 / 640. Title required.
A close button sits top-right. Focus moves in on open, is trapped while open and returns to the opener on close; Esc closes.
Enter animation is scale 0.98 to 1 plus fade (240 ms); exit is 160 ms.

### Dropdown menus (`DropdownMenu`)
Radix. `panel` bg, `line-strong` border, `shadow-md`, `rounded-lg`, 4 px inner padding. Items are 36 px, `rounded-md`,
and highlighted with `raised` bg. Destructive items are separated by a divider and use `danger` text.

### Tooltips (`Tooltip`)
Radix. `raised` bg, `line-strong` border, 12–13 px `fg`, `rounded-md`, 300 ms delay, and they also appear on keyboard focus.
They are supplementary only: never the sole place for essential information.

### Notifications (`Toast`)
Radix Toast, bottom-right (bottom-center on mobile). Status icon, title and optional description/action.
Announced politely and never steals focus. Auto-dismisses after 5 s (paused on hover/focus); errors persist until dismissed.
Max 3 visible.

### Badges (`Badge`)
`rounded-sm`, 12 px 500, 20 px tall. Variants: neutral, primary, success, warning, danger. They are always text-bearing.
Difficulty badges: Beginner = success, Intermediate = warning, Advanced = danger, each with a 1/2/3-bar glyph so they aren't color-only.

### Tabs / segmented control (`Tabs`)
Radix Tabs. An underline style for page-level tabs, a segmented `well` track for mode switches in a panel.

---

## 12. States

| State | Pattern |
|---|---|
| **Loading (< 300 ms)** | Nothing. Don't flash indicators |
| **Loading (> 300 ms)** | Skeletons that match the final layout (`raised` blocks, slow 1.6 s pulse, off under reduced motion) |
| **Loading (action)** | Button spinner + `aria-busy` |
| **Empty** | Icon (24 px, `fg-subtle`), title (what is empty), one sentence (why, and what will appear), and one action |
| **Error (data)** | `danger` icon, plain-language cause, **recovery action** (Retry, Go back), technical detail collapsed |
| **Error (app crash)** | Route-level error boundary with the same pattern, plus "Reload" and "Go to dashboard" |
| **Invalid input** | Field-level message that says what's wrong and how to fix it ("Enter a speed between 0 and 300 m/s") |
| **Offline / local mode** | Persistent, quiet status chip in the top bar and an explanatory notice where data would be saved |
| **Hover** | One-step surface/fill shift, 120 ms. Never the *only* affordance |
| **Focus-visible** | 2 px `focus` outline, 2 px offset, on every interactive element. Never removed |
| **Active/pressed** | Deeper fill step. No scale on controls |
| **Disabled** | 45% opacity, `cursor-not-allowed`, native `disabled`/`aria-disabled`, with a reason nearby when non-obvious |
| **Selected/current** | `primary/12` tint + `primary` indicator + `aria-current`/`aria-selected` |

---

## 13. Content conventions (engineering)

- **SI units by default** with explicit conversions; unit symbols follow SI (`N·m`, `m/s²`, `rad/s`, `rpm`, `kW`).
- Variables use subscripts in UI text (`v₀`, `θ`, `h₀`, `F_N` → typeset when math is rendered).
- Value–unit spacing uses a non-breaking space. Angles attach directly (`30°`).
- Every calculator and simulation states its **assumptions** (e.g. "No air resistance; constant g").
- Numbers shown in marketing and dashboards must come from real data. **Never fabricate statistics.**

---

## 14. Anti-patterns (do not ship)

Generic AI SaaS layouts · purple/pink gradients · gradient text · decorative blobs, orbs or glows ·
glassmorphism · huge empty 100vh heroes · repetitive identical card grids · emoji icons · fake stats,
testimonials or logos · lorem ipsum · buttons that do nothing · hover-only affordances · scale-on-hover
layout shifts · removed focus rings · placeholder-only labels · text under 12 px · gray-on-gray text ·
dual-axis charts · dashed gridlines · rainbow scales · color-only meaning · animations without meaning.

---

## 15. Pre-delivery checklist

Run on every page before calling it done (UI UX Pro Max quick-reference §1–§3 plus the MechLab specifics):

- [ ] Contrast: `npm run check:contrast` passes; any new color pair is added to the script
- [ ] Every interactive element has a visible `focus-visible` style and is reachable in visual order
- [ ] Icon-only controls have accessible names; decorative icons are hidden
- [ ] Skip link works; focus moves to `<main>` on navigation; heading levels are sequential
- [ ] Touch targets ≥ 44 px on coarse pointers; ≥ 8 px between targets
- [ ] `prefers-reduced-motion` respected; nothing auto-plays in a loop
- [ ] No horizontal scroll at 375 px; checked at 375 / 768 / 1024 / 1440
- [ ] Loading, empty, error and invalid states designed and reachable
- [ ] No dead links or no-op buttons; every control does something real
- [ ] Numbers are real, unit-bearing and sensibly rounded; charts label axes with units
- [ ] Route-level code splitting keeps the landing bundle lean; fonts self-hosted
- [ ] No emoji icons, gradients, glows or decorative motion

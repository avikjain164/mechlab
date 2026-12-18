# Workspace Overrides (app shell: dashboard, calculators, simulations, library, challenges, profile)

> **PROJECT:** MechLab · **Page type:** Dashboard / tool workspace (authenticated or local mode)
> Scaffolded by UI UX Pro Max `--page workspace` (dials: variance 3, motion 2, density 7), then reconciled.
> Rules here **override** `../MASTER.md` only where stated. The generator's "minimal glow" recommendation is
> **rejected** (Master §8).

## Layout

- App shell: sidebar 248 px (rail 64 px) at ≥ lg; drawer below. Top bar 56 px, sticky.
- Content container `max-w-7xl` (1280 px), gutters 16 / 24 / 32 px, top padding 24–32 px.
- Page header: H1 `text-2xl` 600, one-line description `fg-muted`, actions right-aligned (they wrap below on mobile).
- Dashboard grid: `xl` = 8/4 split; `md` = 2 columns; base = single column with primary content first.

## Spacing (density 7, from the UI UX Pro Max data-dense guidance)

- Panel padding 16 (mobile) / 20 (desktop); gap between panels 16 / 24.
- List rows 40–44 px; compact table rows 40 px (Master default is 44).

## Typography

- No display sizes inside the app. The largest text is the page H1 (`text-2xl`), except primary result readouts (up to `text-3xl` mono).

## Components unique to the workspace

- `Sidebar`, `Topbar`, `MobileNav`, `CommandPalette`, `ModeStatus` (local/connected indicator).
- `StatStrip`: one panel with divided metrics (not four separate cards).
- `EmptyState` inside panels for first-use dashboards.

## Data honesty

- Statistics come only from stored user data. In local mode they show "—" with an explanation, never zeros that imply tracking.

# MechLab: instructions for Claude Code

Commercial-quality engineering education product. Read `README.md` and `docs/ARCHITECTURE.md` first.

## Design system (mandatory for any UI work)

1. Read `design-system/mechlab/MASTER.md`, then the matching override in `design-system/mechlab/pages/`
   (`landing.md` for public pages, `workspace.md` for app pages). Overrides win where they speak.
2. Use the **ui-ux-pro-max** skill (vendored at `.claude/skills/ui-ux-pro-max`) for new pages and
   components: run focused `--domain` searches (ux, chart, icons, react) and the pre-delivery checklist.
   Do **not** re-run `--persist --force` on MASTER.md; it holds reconciled decisions.
3. Use the **dataviz** skill before writing any chart; validate new color sets with its validator against
   our surfaces (`--mode dark --surface "#172235"`).
4. Only semantic tokens (`bg-panel`, `text-fg-muted`, …). The Tailwind default palette is disabled.
   New color pairs must be added to `scripts/check-contrast.mjs`.
5. Reuse `src/components/ui/*`. Don't restyle components per page.

## Engineering rules

- Formulas live in `src/calculations/` as pure, tested functions returning `CalculationResult`.
  Use `sinDeg`/`cosDeg` from `trig.ts`. Every function needs tests with hand-verified reference values.
- Display numbers via `lib/format.ts` (significant figures, units with non-breaking spaces).
- Visualizations must be computed from the same functions as the numbers they show.
- Never fabricate statistics, testimonials or content. Every button and link must do something real.

## Before finishing any change

```bash
npm run verify                      # typecheck, lint (a11y), tests, contrast gate, build
PW_CHANNEL=chrome npm run test:e2e  # production-build E2E (or install Playwright Chromium)
```

Then look at the result in a browser at 375, 768, 1024 and 1440 px.

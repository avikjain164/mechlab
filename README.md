# MechLab

**Explore. Calculate. Engineer.**

MechLab is an interactive mechanical engineering and physics workspace for high school, AP Physics and
introductory college engineering students: unit-aware calculators, live simulations, a learning library
and verified challenges.

> **Status: all eight milestones built.** Calculators, simulations, the learning library, 42 verified
> challenges, accounts (Supabase), saved work, achievements, profiles and an opt-in leaderboard.
> Without Supabase configured the app runs in **local mode** (progress kept in this browser only, labeled
> everywhere). Accounts go live once you connect a Supabase project; see
> [Enabling accounts](#enabling-accounts-supabase). Running locally is not the same as being
> production-ready: see [Before launch](#before-launch).

---

## Quick start

Requirements: **Node.js 22.22 or newer** (developed on Node 24).

```bash
npm install
npm run dev          # http://localhost:5173
```

No accounts or keys are needed. Without Supabase credentials MechLab runs in **local mode**: every tool
works, but nothing is saved, synced or counted. The app says this in the top bar and on the dashboard.

| Route | What it is |
|---|---|
| `/` | Landing page with a live projectile instrument and a sample challenge |
| `/dashboard` | Workspace dashboard (new-user state) |
| `/calculators`, `/simulations`, `/learn`, … | Module pages (in development, showing real catalog content) |
| `/dev/design-system` | Living style guide: every token and component state (**dev server only**) |

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Type-check and build for production (`dist/`) |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript, strict mode |
| `npm run lint` | ESLint incl. accessibility rules (`jsx-a11y-x`) and React Hooks rules |
| `npm test` | Unit and component tests (Vitest + Testing Library) |
| `npm run test:e2e` | End-to-end tests against the production build (Playwright) |
| `npm run check:contrast` | WCAG 2.2 contrast gate for every design-token pair |
| `npm run verify` | **All of the above except E2E.** Run before every commit |

**End-to-end tests** use Playwright's Chromium. Install it once with `npx playwright install chromium`,
or reuse an installed Google Chrome with `PW_CHANNEL=chrome npm run test:e2e`.

## Environment

Copy `.env.example` to `.env.local` (git-ignored). Both variables are optional until accounts ship.

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL (`https://…supabase.co`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase **publishable / anon** key |

**Never** put the `service_role` or `sb_secret_…` key in a `VITE_` variable: those are embedded in the
public JavaScript bundle. MechLab detects and refuses privileged keys at startup
([`src/config/env.ts`](src/config/env.ts)).

## Enabling accounts (Supabase)

1. Create a project at [supabase.com](https://supabase.com) (free tier is fine).
2. Apply the schema: in the dashboard's **SQL Editor**, run
   `supabase/migrations/20261217000000_init.sql`, then `supabase/seed.sql`.
   (Or with the Supabase CLI: `supabase link` then `supabase db push`, and run the seed.)
3. **Authentication → URL Configuration**: set the Site URL to your domain and add
   `https://YOUR_DOMAIN/dashboard` and `https://YOUR_DOMAIN/update-password` (plus
   `http://localhost:5173/...` for development) to the redirect URLs.
4. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_PUBLISHABLE_KEY` (**Project Settings → API**, the publishable/anon key only;
   the app refuses secret or service-role keys).
5. Restart `npm run dev`. The top bar shows **Synced** when you are signed in.

Security model: Row Level Security on every table; points, progress and achievements change only through
database functions that grade answers server-side, award points once and rate-limit attempts; answers
are unreadable by any client role; leaderboard and public profiles expose only username, display name,
points and achievements, and only for people who opted in. These rules are tested against the real
migration in `src/services/supabase/database.test.ts`. After changing content, regenerate the seed with
`UPDATE_SEED=1 npx vitest run src/services/supabase`.

## Before launch

- Connect Supabase and test sign-up, email confirmation and password reset end to end with your email
  provider (Supabase's built-in mailer is rate-limited; configure custom SMTP for real traffic).
- Write and link Terms and Privacy pages (business decision, not generated).
- Deploy: `vercel.json` (Vercel) and `public/_headers` + `public/_redirects` (Netlify/Cloudflare Pages)
  provide SPA rewrites and security headers including a CSP.
- Local-mode builds include challenge answers in a lazy chunk (needed to grade offline). Builds with
  Supabase configured compile that chunk out; `npm run check:bundle` proves it (also run in CI).

## Project structure

```
design-system/mechlab/     Design system (MASTER.md + page overrides). Source of truth for all UI
src/
  app/                     Route table and root layout
  calculations/            Pure, tested engineering functions (no UI)
  simulations/             Simulation models and geometry (no UI)
  content/                 Catalog of modules, calculators, simulations, subjects; search index
  components/
    ui/                    Design-system components (Button, Field, Panel, Dialog, …)
    layout/                App shell, sidebar, top bar, public nav, footer, error boundary
    charts/ diagrams/      Plot and engineering-diagram primitives
    landing/ dashboard/    Page sections
    search/                Command palette
  pages/                   Route components
  hooks/ lib/ config/      Shared hooks, utilities (formatting, scales), environment
  styles/                  Tailwind v4 theme tokens and base styles
e2e/                       Playwright end-to-end tests
scripts/                   Quality gates (contrast checker)
docs/                      Architecture and decisions
```

Architecture and decisions: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
Design system: [design-system/mechlab/MASTER.md](design-system/mechlab/MASTER.md).

## Roadmap

| Milestone | Scope | Status |
|---|---|---|
| 1 | Setup, design system, landing page, navigation, dashboard layout | **Done** |
| 2 | Eight calculators with tested formulas, step-by-step working, visualizations | **Done** |
| 3 | Four interactive simulations | **Done** |
| 4 | Learning library (14 articles), figures, knowledge checks, full search | **Done** |
| 5 | 42 verified challenges, grading, hints, reveal rules, daily challenge | **Done** |
| 6 | Supabase: auth, migrations, RLS, trusted functions, saved work, profiles, settings | **Done** (needs your project) |
| 7 | Achievements, opt-in leaderboard, public profiles, privacy controls | **Done** |
| 8 | QA (axe, responsive E2E), security headers, CI, docs | **Done** |

## Credits

Design-system workflow: [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)
(MIT), vendored in `.claude/skills/ui-ux-pro-max`. Fonts: Inter and JetBrains Mono (SIL OFL, self-hosted).
Icons: Lucide (ISC).

# MechLab Architecture

Decisions and conventions for contributors. Each decision includes its reason so it can be revisited
deliberately rather than eroded accidentally.

## 1. Stack

| Concern | Choice | Why |
|---|---|---|
| UI | React 19 + TypeScript 6 (strict, `noUncheckedIndexedAccess`) | Owner spec; strictness catches unit/shape bugs early |
| Build | Vite 8 | Owner spec; fast dev server, Rolldown production builds |
| Routing | React Router 8, data mode (`createBrowserRouter`, `lazy` routes) | Route-level code splitting, error boundaries per layout |
| Styling | Tailwind CSS 4, tokens in `@theme`, **default palette disabled** | Components can only use semantic tokens, enforced by the build |
| Accessible primitives | `radix-ui` (Dialog, DropdownMenu, Popover, Tooltip, Toast, Tabs) | Focus trapping, ARIA and keyboard behavior are hard to get right; Radix ships unstyled |
| Icons | Lucide (stroke 1.75 globally) | Owner spec; one consistent outline family |
| Fonts | Inter + JetBrains Mono, self-hosted via Fontsource | No third-party font requests (privacy and performance) |
| Charts | Custom SVG for physics plots (M1); Recharts for data charts (M2+) | Physical plots need equal-aspect axes and exact geometry |
| Tests | Vitest + Testing Library (unit/component), Playwright (E2E vs production build) | |
| Lint | ESLint 10, typescript-eslint, react-hooks, `eslint-plugin-jsx-a11y-x` | The original jsx-a11y plugin does not support ESLint 10; `-x` is the maintained eslint-community fork |

**Pinned below latest on purpose:** TypeScript is held at 6.0.x because typescript-eslint supports `<6.1`.

## 2. Layers

```
pages/ ──► components/ ──► components/ui/ (design system)
   │             │
   └────► content/ (catalog, search) ──► calculations/, simulations/ (pure logic)
```

- **`calculations/`**: pure functions only. No React, no DOM, no formatting. Every function returns
  `CalculationResult<T>` (`{ ok: true, value } | { ok: false, issues }`) and never throws for bad user
  input; issues are field-level with user-facing messages. Degree trigonometry goes through
  `trig.ts`, which is exact at multiples of 30°, so torque at 180° is exactly 0, not 1.2 × 10⁻¹⁶.
- **`content/`**: the single catalog of modules, calculators, simulations and subjects. Navigation,
  landing previews, search and module pages all read from it, so they cannot disagree.
- **`content/library/`**: articles are plain typed data (`Article`: sections of blocks, key equations,
  a figure key, applications, related links, knowledge check). `registry.ts` holds the lightweight index
  used by listings and search; each article body is its own code-split chunk loaded by the
  `/learn/:slug` route loader. `articles.test.ts` checks structure, that every related link exists and
  that all TeX (display and inline `$…$`) parses with KaTeX. Figures (`components/learning/
  ArticleDiagram.tsx`) are computed from real values (e.g. the water heating curve from specific and
  latent heats; the two-link arm from forward kinematics) and use the validated force colours.
- **`lib/format.ts`**: the precision policy (4 significant figures by default, SI-style spacing, true minus
  sign, scientific notation outside 10⁻³…10⁶).
- **`components/ui/`**: the only place visual styling decisions live. Pages compose; they don't restyle.

## 3. Routing and loading

- The landing page is bundled **eagerly** (first-visit LCP). The app shell and every workspace page are
  **lazy** routes. Tooltip/Toast providers live inside the app shell so the landing bundle does not
  carry them.
- Errors render **inside the current layout** (`RouteError`), so navigation survives a page crash. A
  failed lazy chunk (new deploy while a tab is open) is detected and offers a reload instead of an
  error report.
- Focus moves to `<main>` after client-side navigation; a skip link is the first focusable element.

Current production bundle (gzip): landing ≈ 129 KB JS (React + React Router are most of it), app shell
+37 KB, each page 1–4 KB.

## 4. Data modes and backend (Milestone 6 plan)

`src/config/env.ts` resolves **local** vs **connected** mode from `VITE_SUPABASE_URL` and
`VITE_SUPABASE_PUBLISHABLE_KEY`, rejecting non-https URLs and privileged keys. In Milestone 1 the app is
always in local mode, and the UI says so.

Planned (not yet built):

- **Auth**: Supabase email/password, password reset, profile row created by a database trigger.
- **RLS on every table.** Private tables (`saved_calculations`, `saved_simulations`, `challenge_attempts`)
  are readable and writable only by `auth.uid()`. Public profile data is exposed through a view that
  selects approved columns only (username, display name, points, opt-in flag), never emails.
- **Points are never client-writable.** Challenge answers are checked by a `security definer` RPC that
  validates the answer server-side, records the attempt, and awards points once per challenge
  (a unique constraint on `(user_id, challenge_id)` for completions). Achievements unlock in the same
  trusted path.
- **Leaderboard** reads a view filtered by the user's visibility preference.
- **Rate limiting**: attempt submission throttled in the RPC (per-user window) plus Supabase Auth's
  built-in limits.

## 5. Commercial readiness (designed for, not built)

| Future need | Provision |
|---|---|
| Free / paid tiers | An `entitlements` concept (plan → features) checked in one place, not scattered `if (isPro)` checks. Usage limits enforced server-side |
| Stripe | Webhook → Supabase Edge Function → `subscriptions` table; the client never asserts its own plan |
| Institutions | `organizations` + `memberships` (role: owner/teacher/student); RLS policies extend to org scope |
| Admin and support | Separate admin app or role-gated routes using server-side checks, never client-only flags |
| Legal | Terms and Privacy pages must be written or approved by the business owner; footer links are added only when they exist |
| Analytics | Privacy-respecting, event-based (no PII in events); opt-out honored |

## 6. Quality gates

`npm run verify` = typecheck → lint (incl. accessibility) → unit/component tests → contrast gate → build.
`npm run test:e2e` = production build + Playwright: no horizontal overflow at 375/768/1024/1440 on every
route, no console errors, keyboard skip link, search, CTAs, 404, reduced motion, and an axe WCAG 2.1
A/AA scan of representative pages (`e2e/a11y.spec.ts`).

## 7. Known limitations (as of Milestone 4)

- The landing page is client-rendered. Prerendering it would improve SEO, social previews and first paint;
  this is recommended for Milestone 8.
- No light theme. The product is dark by design (owner spec). A light theme would need its own validated
  token set, not an inversion.
- Fonts are not preloaded; Inter's Latin subset could be preloaded for a faster first paint (Milestone 8).
- Article knowledge checks are graded in the browser on purpose: they are practice and award nothing.
  Scored challenges (Milestone 5) use a separate grader that moves server-side with Supabase.
- The library counts an article as "opened" when its page is visited; it does not claim the reader
  finished it.

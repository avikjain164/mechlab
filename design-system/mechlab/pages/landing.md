# Landing Page Overrides

> **PROJECT:** MechLab · **Page type:** Landing / marketing (public)
> Scaffolded by UI UX Pro Max `--page landing` (dials: variance 4, motion 2, density 4), then reconciled.
> Rules here **override** `../MASTER.md` only where stated. The generator's "minimal glow" recommendation is
> **rejected** (Master §8: no glows).

## Pattern

**Hero + Product Demo + Features + CTA** (UI UX Pro Max landing patterns `hero-features-cta` and
`product-demo-features`). The demo is a live instrument computed by the same tested functions the app uses.

Section order:
1. Hero: headline "Engineering starts here.", support copy, **Get started** (primary) and **Explore tools** (secondary), and a live projectile instrument
2. What MechLab does: four workflows (Calculate, Simulate, Learn, Challenge) as a numbered spec row, not a card grid
3. Calculators: a datasheet-style table of the calculators with their governing equations
4. Simulations: schematic line drawings of each simulation
5. Library: the six subject areas
6. Challenges: a real sample challenge with instant feedback (no points on the landing page)
7. Closing CTA band
8. Footer

## Layout

- Container `max-w-6xl` (1152 px), gutters 16 / 24 / 32 px.
- Section padding: 64 px mobile and 96 px desktop. **Hero is content-height, not 100vh.**
- Headline uses the Display role (Master §4); body copy is limited to 60ch.

## Spacing

- Density 4: prefer the 24 / 48 / 96 tiers over the workspace's 16 / 24 / 32.

## Components unique to this page

- `HeroInstrument`: a live projectile plot (equal-aspect axes with units), three sliders, three readouts and a one-shot
  **Launch** animation (reduced motion: no animation, final state shown).
- `SampleChallenge`: a multiple-choice question with instant feedback and an explanation; keyboard operable; no persistence.
- `PublicNav`: transparent until scrolled, then `surface/90` with a hairline border.

## Motion (revised 2026-12-17, see Master §10)

- Staggered hero entrance (eyebrow → headline → copy → actions → instrument, 70 ms steps).
- The hero instrument auto-launches once about 1.5 s after load (skipped under reduced motion; cancelled by any input).
- Sections, cards and lists reveal on scroll. Simulation schematics animate on hover or focus with correct kinematics.
- No marquees, parallax or indefinitely looping decoration.

## Honesty rules

- No usage counts, testimonials, ratings or logos until they are real.
- Links point only to pages that exist; modules still in development say so plainly.

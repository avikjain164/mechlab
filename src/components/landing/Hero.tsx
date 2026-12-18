import { ArrowRight, Check } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { HeroInstrument } from './HeroInstrument';
import { START_PATH } from '@/config/startPath';

const ASSURANCES = [
  'Formulas implemented in code and unit-tested',
  'Units, assumptions and working shown on every result',
  'Free to explore without an account',
];

/**
 * Landing hero: content-height (not 100vh), copy left, live instrument right.
 * Depth comes from an engineering-paper grid and a single soft glow behind the instrument;
 * motion is a short staggered entrance plus the instrument's own launch demonstration.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-blueprint" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[6%] right-[-12%] -z-10 hidden size-[720px] rounded-full bg-[radial-gradient(closest-side,rgb(59_130_246/0.18),rgb(34_211_238/0.05)_55%,transparent)] lg:block"
      />
      <div className="container-page pt-12 pb-20 sm:pt-16 lg:pt-24 lg:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/70 py-1 pr-3 pl-2 text-xs font-medium text-fg-muted">
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-50 [animation-iteration-count:3] motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-accent" />
                </span>
                Interactive mechanical engineering & physics
              </p>
            </Reveal>
            <Reveal delay={70}>
              <h1 id="hero-heading" className="mt-6 text-display text-fg">
                Engineering <br />
                starts here.
              </h1>
            </Reveal>
            <Reveal delay={140}>
              <p className="mt-6 max-w-[34rem] text-lg leading-8 text-fg-muted">
                MechLab is an interactive workspace for learning mechanical engineering. Calculate
                with unit-aware tools, run live simulations, read clear explanations, and test
                yourself on real problems.
              </p>
            </Reveal>
            <Reveal delay={210}>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <ButtonLink
                  to={START_PATH}
                  size="lg"
                  trailingIcon={<ArrowRight aria-hidden="true" />}
                >
                  Get started
                </ButtonLink>
                <ButtonLink to="/calculators" variant="secondary" size="lg">
                  Explore tools
                </ButtonLink>
              </div>
            </Reveal>
            <Reveal delay={280}>
              <ul className="mt-9 flex flex-col gap-2.5">
                {ASSURANCES.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-fg-muted">
                    <span
                      aria-hidden="true"
                      className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15"
                    >
                      <Check className="size-3 text-primary-fg" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <Reveal delay={160} className="min-w-0 lg:col-span-7">
            <HeroInstrument />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

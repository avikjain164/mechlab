import {
  Activity,
  ArrowRight,
  BookOpen,
  Calculator,
  ChevronRight,
  Target,
  type LucideIcon,
} from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';
import { CalculatorDatasheet } from '@/components/catalog/CalculatorDatasheet';
import { subjectIconFor } from '@/components/content/subjectIconMap';
import { ToneIcon } from '@/components/ui/ToneIcon';
import { subjectTone, toneVar } from '@/content/tones';
import { ButtonLink } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { LIBRARY_SUBJECTS, SIMULATIONS } from '@/content/catalog';
import { cn } from '@/lib/cn';
import { SampleChallenge } from './SampleChallenge';
import {
  GearSchematic,
  InclinedPlaneSchematic,
  ProjectileSchematic,
  SpringSchematic,
} from './Schematics';
import { START_PATH } from '@/config/startPath';

/** Swiss-style section header: eyebrow, H2, one supporting sentence; left-aligned. */
function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  action,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="flex items-center gap-3 eyebrow text-primary-fg">
          <span aria-hidden="true" className="h-px w-6 bg-primary" />
          {eyebrow}
        </p>
        <h2
          id={id}
          className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-fg md:text-[2.5rem] md:leading-[1.1]"
        >
          {title}
        </h2>
        <p className="mt-4 text-base leading-7 text-fg-muted md:text-lg">{description}</p>
      </div>
      {action}
    </Reveal>
  );
}

/** Section with a fading hairline on top; `band` adds a tonal background for rhythm. */
function Section({
  id,
  labelledBy,
  band = false,
  children,
}: {
  id?: string;
  labelledBy: string;
  band?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn('relative scroll-mt-20 py-20 lg:py-28', band && 'bg-surface/45')}
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 divider-fade" />
      <div className="container-page">{children}</div>
    </section>
  );
}

/* ---------- Workflows ---------- */

const WORKFLOWS: {
  n: string;
  title: string;
  text: string;
  href: string;
  link: string;
  icon: LucideIcon;
}[] = [
  {
    n: '01',
    title: 'Calculate',
    text: 'Solve problems with unit-aware calculators that show every step of the working.',
    href: 'calculators',
    link: 'Calculators',
    icon: Calculator,
  },
  {
    n: '02',
    title: 'Simulate',
    text: 'Change a parameter and watch the mechanism, the forces and the graphs respond together.',
    href: 'simulations',
    link: 'Simulations',
    icon: Activity,
  },
  {
    n: '03',
    title: 'Learn',
    text: 'Read concise explanations with the key equations, diagrams and real-world applications.',
    href: 'library',
    link: 'Library',
    icon: BookOpen,
  },
  {
    n: '04',
    title: 'Challenge',
    text: 'Test yourself at three levels and get a worked explanation for every answer.',
    href: 'challenges',
    link: 'Challenges',
    icon: Target,
  },
];

export function WorkflowsSection() {
  return (
    <Section labelledBy="workflows-heading">
      <SectionHeader
        id="workflows-heading"
        eyebrow="How it works"
        title="Four ways into every concept"
        description="Compute it, watch it, read why it works, then prove you understand it."
      />
      <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {WORKFLOWS.map((w, i) => (
          <Reveal as="li" key={w.n} delay={i * 70}>
            <Link
              to={{ hash: w.href }}
              className="group relative flex h-full card-interactive flex-col overflow-hidden rounded-xl border border-line surface-panel p-6"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
              <div className="flex items-start justify-between">
                <span
                  aria-hidden="true"
                  className="flex size-11 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary-fg transition-ui group-hover:border-primary/50 group-hover:bg-primary/15"
                >
                  <w.icon className="size-5" />
                </span>
                <span aria-hidden="true" className="font-mono text-xs text-fg-subtle">
                  {w.n}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-semibold text-fg">{w.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-fg-muted">{w.text}</p>
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-primary-fg">
                {w.link}
                <span className="sr-only"> section</span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                />
              </span>
            </Link>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- Calculators ---------- */

export function CalculatorsSection() {
  return (
    <Section id="calculators" labelledBy="calculators-heading" band>
      <SectionHeader
        id="calculators-heading"
        eyebrow="Calculators"
        title="Calculators that show their working"
        description="Each calculator states its formula and assumptions, converts units and walks through every step, so you see how the answer was reached."
        action={
          <ButtonLink
            to="/calculators"
            variant="secondary"
            trailingIcon={<ArrowRight aria-hidden="true" />}
          >
            All calculators
          </ButtonLink>
        }
      />
      <Reveal
        delay={80}
        className="mt-14 overflow-hidden rounded-xl border border-line surface-panel"
      >
        <div className="hidden grid-cols-[minmax(0,1fr)_auto_1rem] gap-6 border-b border-line px-5 py-3 text-xs font-medium text-fg-subtle md:grid">
          <span>Calculator</span>
          <span>Governing equation</span>
          <span />
        </div>
        <CalculatorDatasheet linked />
      </Reveal>
    </Section>
  );
}

/* ---------- Simulations ---------- */

const SCHEMATICS: Record<string, () => ReactNode> = {
  gears: GearSchematic,
  projectile: ProjectileSchematic,
  spring: SpringSchematic,
  'inclined-plane': InclinedPlaneSchematic,
};

export function SimulationsSection() {
  return (
    <Section id="simulations" labelledBy="simulations-heading">
      <SectionHeader
        id="simulations-heading"
        eyebrow="Simulations"
        title="Simulations that obey the equations"
        description="Every frame is computed from the same models as the calculators, so motion, forces and readouts always agree. Hover a model to see it move."
        action={
          <ButtonLink
            to="/simulations"
            variant="secondary"
            trailingIcon={<ArrowRight aria-hidden="true" />}
          >
            All simulations
          </ButtonLink>
        }
      />
      <ul className="mt-14 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {SIMULATIONS.map((sim, i) => {
          const Schematic = SCHEMATICS[sim.slug];
          return (
            <Reveal as="li" key={sim.slug} delay={i * 70}>
              <Link
                to={`/simulations/${sim.slug}`}
                className="group flex h-full card-interactive flex-col overflow-hidden rounded-xl border border-line surface-panel"
              >
                <div className="relative border-b border-line bg-well/60 px-3 py-4">
                  <div aria-hidden="true" className="absolute inset-0 bg-blueprint opacity-70" />
                  <div className="relative">{Schematic ? <Schematic /> : null}</div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="flex items-center justify-between gap-2 text-[15px] font-semibold text-fg">
                    {sim.name}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 -translate-x-1 text-fg-subtle opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:text-primary-fg group-hover:opacity-100"
                    />
                  </h3>
                  <p className="mt-1.5 flex-1 text-sm leading-6 text-fg-muted">{sim.summary}</p>
                  <p className="mt-4 text-xs text-fg-subtle">Controls: {sim.controls}</p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </Section>
  );
}

/* ---------- Library ---------- */

export function LibrarySection() {
  return (
    <Section id="library" labelledBy="library-heading" band>
      <SectionHeader
        id="library-heading"
        eyebrow="Library"
        title="Explanations you can build on"
        description="Original articles written for students without cutting corners on accuracy. Each links to the calculators and simulations that put it to work."
      />
      <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {LIBRARY_SUBJECTS.map((subject, i) => {
          return (
            <Reveal as="li" key={subject.slug} delay={(i % 3) * 70}>
              <Link
                to={`/learn?category=${subject.slug}`}
                style={{ '--tone': toneVar(subjectTone(subject.slug)) } as CSSProperties}
                className="group card-tone flex h-full flex-col rounded-xl border border-line surface-panel p-6"
              >
                <div className="flex items-center justify-between">
                  <ToneIcon icon={subjectIconFor(subject.slug)} tone={subjectTone(subject.slug)} />
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 text-fg-subtle transition-transform duration-200 group-hover:translate-x-1 group-hover:text-fg"
                  />
                </div>
                <h3 className="mt-5 text-base font-semibold text-fg">{subject.name}</h3>
                <p className="mt-2 text-sm leading-6 text-fg-muted">{subject.summary}</p>
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {subject.topics.map((topic) => (
                    <li
                      key={topic}
                      className="rounded-sm border border-line bg-well/70 px-2 py-0.5 text-xs text-fg-subtle"
                    >
                      {topic}
                    </li>
                  ))}
                </ul>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </Section>
  );
}

/* ---------- Challenges ---------- */

const LEVELS = [
  {
    name: 'Beginner',
    bars: 1,
    points: 10,
    text: 'One concept, one formula. Builds confidence with units and the core relationships.',
  },
  {
    name: 'Intermediate',
    bars: 2,
    points: 20,
    text: 'Combine two ideas: resolve forces, convert units, or chain results between steps.',
  },
  {
    name: 'Advanced',
    bars: 3,
    points: 30,
    text: 'Multi-step problems where choosing the model matters as much as the arithmetic.',
  },
] as const;

export function ChallengesSection() {
  return (
    <Section id="challenges" labelledBy="challenges-heading">
      <div className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeader
            id="challenges-heading"
            eyebrow="Challenges"
            title="Check your understanding"
            description="Multiple-choice and numerical problems with instant feedback and a worked explanation for every answer."
          />
          <ul className="mt-10 flex flex-col gap-3">
            {LEVELS.map((level, i) => (
              <Reveal
                as="li"
                key={level.name}
                delay={i * 70}
                className="flex gap-4 rounded-lg border border-line surface-panel p-4"
              >
                <span aria-hidden="true" className="mt-1 flex h-4 items-end gap-0.5">
                  {[1, 2, 3].map((b) => (
                    <span
                      key={b}
                      className={cn(
                        'w-1 rounded-[1px]',
                        b <= level.bars ? 'bg-primary' : 'bg-line-strong',
                      )}
                      style={{ height: `${5 + b * 3}px` }}
                    />
                  ))}
                </span>
                <div className="flex-1">
                  <h3 className="flex items-center justify-between text-sm font-semibold text-fg">
                    {level.name}
                    <span className="font-mono text-xs font-normal text-fg-subtle">
                      {level.points} pts
                    </span>
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-fg-muted">{level.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
        <Reveal delay={120} className="lg:col-span-7">
          <SampleChallenge />
        </Reveal>
      </div>
    </Section>
  );
}

/* ---------- Closing CTA ---------- */

export function ClosingCta() {
  return (
    <section aria-labelledby="cta-heading" className="relative py-20 lg:py-28">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 divider-fade" />
      <div className="container-page">
        <Reveal className="rounded-2xl relative isolate overflow-hidden border border-line-strong surface-raised px-8 py-14 text-center md:px-16 md:py-20">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-blueprint" />
          <div
            aria-hidden="true"
            className="absolute -top-40 left-1/2 -z-10 size-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(59_130_246/0.2),transparent)]"
          />
          <h2
            id="cta-heading"
            className="mx-auto max-w-2xl text-3xl font-semibold tracking-[-0.025em] text-fg md:text-[2.75rem] md:leading-[1.1]"
          >
            Start with a calculation.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-fg-muted md:text-lg">
            Open the workspace and try the tools. You don’t need an account to explore.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink to={START_PATH} size="lg" trailingIcon={<ArrowRight aria-hidden="true" />}>
              Get started
            </ButtonLink>
            <ButtonLink to="/dashboard" variant="secondary" size="lg">
              Open workspace
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

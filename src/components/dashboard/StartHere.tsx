import {
  Activity,
  BookOpen,
  Calculator,
  Check,
  ChevronRight,
  Target,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router';
import { Panel, PanelHeader } from '@/components/ui/Panel';
import { cn } from '@/lib/cn';
import type { UserStats } from '@/services/data/types';

const STEPS: {
  icon: LucideIcon;
  kind: string;
  title: string;
  description: string;
  to: string;
  done: (s: UserStats) => boolean;
}[] = [
  {
    icon: Calculator,
    kind: 'Calculate',
    title: 'Run a projectile calculation',
    description:
      'Enter a speed and angle; get range, height and flight time with the full working.',
    to: '/calculators/projectile-motion',
    done: (s) => s.calculations > 0,
  },
  {
    icon: Activity,
    kind: 'Simulate',
    title: 'Spin a gear train',
    description: 'Change the tooth counts and watch speed and direction respond.',
    to: '/simulations/gears',
    done: (s) => s.simulationRuns > 0,
  },
  {
    icon: BookOpen,
    kind: 'Learn',
    title: 'Read the mechanics fundamentals',
    description: 'Forces, motion and energy, explained with worked examples.',
    to: '/learn?category=classical-mechanics',
    done: (s) => s.articlesRead > 0,
  },
  {
    icon: Target,
    kind: 'Challenge',
    title: 'Solve a beginner challenge',
    description: 'Check your understanding and see the worked solution.',
    to: '/challenges',
    done: (s) => s.challengesCompleted > 0,
  },
];

/** Onboarding checklist driven by real activity: steps tick off as the user completes them. */
export function StartHere({ stats }: { stats: UserStats | undefined }) {
  const doneCount = stats ? STEPS.filter((s) => s.done(stats)).length : 0;
  return (
    <Panel aria-labelledby="start-here">
      <PanelHeader
        id="start-here"
        title="Start here"
        description="Four ways to use MechLab. Each takes a few minutes."
        actions={
          <span
            className="font-mono text-xs text-fg-subtle"
            aria-label={`${doneCount} of ${STEPS.length} done`}
          >
            {doneCount}/{STEPS.length}
          </span>
        }
      />
      <div
        className="mx-4 mt-3 h-1 overflow-hidden rounded-full bg-well sm:mx-5"
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-700 ease-[var(--ease-enter)]"
          style={{ width: `${(doneCount / STEPS.length) * 100}%` }}
        />
      </div>
      <ol className="mt-4 divide-y divide-line border-t border-line">
        {STEPS.map((step, index) => {
          const done = stats ? step.done(stats) : false;
          return (
            <li key={step.to}>
              <Link
                to={step.to}
                className="group flex items-center gap-4 px-4 py-3.5 transition-ui hover:bg-raised focus-visible:-outline-offset-2 sm:px-5"
              >
                <span
                  aria-hidden="true"
                  className="w-5 font-mono text-xs text-fg-subtle tabular-nums"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-md border transition-ui',
                    done
                      ? 'border-success/40 bg-success/10 text-success'
                      : 'border-line bg-well text-primary',
                  )}
                >
                  {done ? (
                    <Check className="size-4 animate-pop" />
                  ) : (
                    <step.icon className="size-4" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-fg-subtle">
                    {step.kind}
                    {done ? <span className="text-success"> · Done</span> : null}
                  </span>
                  <span
                    className={cn('block text-sm font-medium', done ? 'text-fg-muted' : 'text-fg')}
                  >
                    {step.title}
                  </span>
                  <span className="mt-0.5 block text-sm text-fg-muted">{step.description}</span>
                </span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg"
                />
              </Link>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}

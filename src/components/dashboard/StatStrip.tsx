import { Bookmark, Calculator, Medal, Target, type LucideIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/States';
import { ToneIcon } from '@/components/ui/ToneIcon';
import type { Tone } from '@/content/tones';
import type { DataMode, UserStats } from '@/services/data/types';

const ITEMS: { label: string; icon: LucideIcon; tone: Tone; value: (s: UserStats) => number }[] = [
  { label: 'Calculations', icon: Calculator, tone: 'blue', value: (s) => s.calculations },
  {
    label: 'Challenges completed',
    icon: Target,
    tone: 'orange',
    value: (s) => s.challengesCompleted,
  },
  { label: 'Points earned', icon: Medal, tone: 'amber', value: (s) => s.points },
  {
    label: 'Saved items',
    icon: Bookmark,
    tone: 'pink',
    value: (s) => s.savedCalculations + s.savedSimulations,
  },
];

const CAPTION: Record<DataMode, string> = {
  local: 'Stored in this browser only: not synced to an account.',
  guest: 'Sign in to record your statistics.',
  account: 'Synced to your account.',
};

/**
 * Four headline metrics in ONE divided panel (workspace override). Values are real data from the
 * repository; guests see an em dash ("not tracked"), never zeros that imply tracking.
 */
export function StatStrip({
  stats,
  mode,
  loading,
}: {
  stats: UserStats | undefined;
  mode: DataMode;
  loading: boolean;
}) {
  const tracked = mode !== 'guest';
  return (
    <section aria-labelledby="stats-heading">
      <h2 id="stats-heading" className="sr-only">
        Your statistics
      </h2>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-4">
        {ITEMS.map(({ label, icon, tone, value }) => (
          <div key={label} className="surface-panel px-4 py-4 sm:px-5">
            <dt className="flex items-center gap-2 text-xs font-medium text-fg-muted">
              <ToneIcon icon={icon} tone={tone} size="sm" />
              {label}
            </dt>
            <dd className="mt-3 text-[1.75rem] leading-8 font-semibold tracking-[-0.02em] text-fg">
              {!tracked ? (
                <>
                  <span aria-hidden="true" className="text-fg-subtle">
                    —
                  </span>
                  <span className="sr-only">Not tracked</span>
                </>
              ) : loading || !stats ? (
                <Skeleton className="h-8 w-14" />
              ) : (
                value(stats).toLocaleString()
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-fg-subtle">{CAPTION[mode]}</p>
    </section>
  );
}

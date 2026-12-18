import {
  Activity,
  BookOpen,
  Calculator,
  Compass,
  Gauge,
  Lock,
  Medal,
  Mountain,
  Target,
  Trophy,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { ACHIEVEMENTS, achievementProgress, type AchievementDef } from '@/content/achievements';
import { toneVar, type Tone } from '@/content/tones';
import { cn } from '@/lib/cn';
import type { UserStats } from '@/services/data/types';

const ICONS: Record<AchievementDef['icon'], LucideIcon> = {
  Calculator,
  Activity,
  Target,
  Trophy,
  Gauge,
  Compass,
  Wrench,
  BookOpen,
  Mountain,
  Medal,
};
const TONES: Tone[] = ['blue', 'violet', 'orange', 'amber', 'teal', 'pink'];

/**
 * Achievement badges. Earned ones are in colour with the unlock date; locked ones show real
 * progress when stats are known (own profile) and are omitted on public profiles.
 */
export function AchievementGrid({
  unlocked,
  stats,
  showLocked = true,
}: {
  unlocked: { id: string; unlockedAt: string }[];
  stats?: UserStats;
  showLocked?: boolean;
}) {
  const byId = new Map(unlocked.map((u) => [u.id, u.unlockedAt]));
  const list = ACHIEVEMENTS.filter((a) => showLocked || byId.has(a.id));
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {list.map((a, i) => {
        const at = byId.get(a.id);
        const Icon = at ? ICONS[a.icon] : Lock;
        const progress = !at && stats ? achievementProgress(stats, a) : null;
        return (
          <li
            key={a.id}
            style={{ '--tone': toneVar(TONES[i % TONES.length]!) } as CSSProperties}
            className={cn(
              'flex gap-3 rounded-xl border p-4',
              at ? 'border-(--tone)/30 bg-(--tone)/8' : 'border-line bg-well/40',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-full',
                at ? 'tone-tile' : 'border border-line-strong text-fg-disabled',
              )}
            >
              <Icon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className={cn('text-sm font-semibold', at ? 'text-fg' : 'text-fg-muted')}>
                {a.title}
              </p>
              <p className="text-xs text-fg-muted">{a.description}</p>
              {at ? (
                <p className="mt-1 text-xs text-fg-subtle">
                  Unlocked {new Date(at).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                </p>
              ) : progress !== null ? (
                <span
                  role="meter"
                  aria-label={`${a.title} progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress * 100)}
                  className="mt-2 block h-1 overflow-hidden rounded-full bg-line"
                >
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${progress * 100}%` }}
                  />
                </span>
              ) : (
                <p className="mt-1 text-xs text-fg-subtle">Locked</p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

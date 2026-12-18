/**
 * Achievement definitions. Each unlocks when EVERY listed statistic reaches its threshold.
 *
 * This file is the single source of truth: the local (browser) repository evaluates it directly,
 * and the generated Supabase seed stores `requires` as JSON that one generic SQL function checks.
 * The two implementations therefore cannot drift apart.
 */

export type StatKey =
  | 'calculations'
  | 'distinctCalculators'
  | 'simulationRuns'
  | 'distinctSimulations'
  | 'articlesRead'
  | 'challengesCompleted'
  | 'advancedCompleted'
  | 'points';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  /** Lucide icon name, resolved in the UI. */
  icon:
    | 'Calculator'
    | 'Activity'
    | 'Target'
    | 'Trophy'
    | 'Gauge'
    | 'Compass'
    | 'Wrench'
    | 'BookOpen'
    | 'Mountain'
    | 'Medal';
  requires: Partial<Record<StatKey, number>>;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: 'first-calculation',
    title: 'First Calculation',
    description: 'Ran your first calculation.',
    icon: 'Calculator',
    requires: { calculations: 1 },
  },
  {
    id: 'first-simulation',
    title: 'First Simulation',
    description: 'Ran your first simulation.',
    icon: 'Activity',
    requires: { simulationRuns: 1 },
  },
  {
    id: 'first-challenge',
    title: 'First Challenge',
    description: 'Solved your first challenge.',
    icon: 'Target',
    requires: { challengesCompleted: 1 },
  },
  {
    id: 'engineering-explorer',
    title: 'Engineering Explorer',
    description: 'Used a calculator, a simulation, an article and a challenge.',
    icon: 'Compass',
    requires: {
      distinctCalculators: 1,
      distinctSimulations: 1,
      articlesRead: 1,
      challengesCompleted: 1,
    },
  },
  {
    id: 'ten-challenges',
    title: '10 Challenges Completed',
    description: 'Solved ten different challenges.',
    icon: 'Trophy',
    requires: { challengesCompleted: 10 },
  },
  {
    id: 'fifty-calculations',
    title: '50 Calculations Completed',
    description: 'Ran fifty calculations.',
    icon: 'Gauge',
    requires: { calculations: 50 },
  },
  {
    id: 'full-toolkit',
    title: 'Full Toolkit',
    description: 'Used all eight calculators.',
    icon: 'Wrench',
    requires: { distinctCalculators: 8 },
  },
  {
    id: 'avid-reader',
    title: 'Avid Reader',
    description: 'Read five library articles.',
    icon: 'BookOpen',
    requires: { articlesRead: 5 },
  },
  {
    id: 'advanced-solver',
    title: 'Advanced Solver',
    description: 'Solved an advanced challenge.',
    icon: 'Mountain',
    requires: { advancedCompleted: 1 },
  },
  {
    id: 'century',
    title: 'Century',
    description: 'Earned 100 points.',
    icon: 'Medal',
    requires: { points: 100 },
  },
];

export type StatSnapshot = Record<StatKey, number>;

export function meetsRequirements(
  stats: StatSnapshot,
  requires: AchievementDef['requires'],
): boolean {
  return Object.entries(requires).every(([key, min]) => stats[key as StatKey] >= (min ?? 0));
}

/** Achievements earned by `stats` that are not yet in `unlocked`. */
export function newlyEarned(stats: StatSnapshot, unlocked: ReadonlySet<string>): AchievementDef[] {
  return ACHIEVEMENTS.filter((a) => !unlocked.has(a.id) && meetsRequirements(stats, a.requires));
}

/** Progress toward an achievement, 0–1, using the least-complete requirement. */
export function achievementProgress(stats: StatSnapshot, def: AchievementDef): number {
  const ratios = Object.entries(def.requires).map(([key, min]) =>
    Math.min(1, (stats[key as StatKey] ?? 0) / Math.max(min ?? 1, 1)),
  );
  return ratios.length ? Math.min(...ratios) : 0;
}

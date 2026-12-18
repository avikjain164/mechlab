import type { ModuleId } from './modules';

/** Category hues (theme `--color-hue-*`). Color means subject or product area, consistently. */
export type Tone = 'blue' | 'orange' | 'teal' | 'amber' | 'pink' | 'violet';

export const toneVar = (tone: Tone) => `var(--color-hue-${tone})`;

export const SUBJECT_TONE: Record<string, Tone> = {
  'classical-mechanics': 'blue',
  thermodynamics: 'orange',
  'fluid-mechanics': 'teal',
  'mechanical-systems': 'amber',
  'materials-science': 'pink',
  'robotics-fundamentals': 'violet',
};

export const subjectTone = (slug: string): Tone => SUBJECT_TONE[slug] ?? 'blue';

export const MODULE_TONE: Record<ModuleId, Tone> = {
  dashboard: 'blue',
  calculators: 'blue',
  simulations: 'violet',
  library: 'teal',
  challenges: 'orange',
  leaderboard: 'amber',
  saved: 'pink',
  profile: 'violet',
  settings: 'blue',
};

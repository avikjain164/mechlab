import { Atom, Bot, BookOpen, Cog, Droplets, Flame, Layers, type LucideIcon } from 'lucide-react';

const SUBJECT_ICONS: Record<string, LucideIcon> = {
  'classical-mechanics': Atom,
  thermodynamics: Flame,
  'fluid-mechanics': Droplets,
  'mechanical-systems': Cog,
  'materials-science': Layers,
  'robotics-fundamentals': Bot,
};

/** Icon component for a library subject (pass to <ToneIcon icon>). */
export const subjectIconFor = (slug: string): LucideIcon => SUBJECT_ICONS[slug] ?? BookOpen;

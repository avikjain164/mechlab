import {
  Activity,
  Bookmark,
  BookOpen,
  Calculator,
  LayoutDashboard,
  Medal,
  Settings,
  Target,
  User,
  type LucideIcon,
} from 'lucide-react';

/**
 * Top-level product areas. Drives the sidebar, the mobile drawer, search and the
 * "in development" pages. `status` is the single switch that turns a module on.
 */

export type ModuleId =
  | 'dashboard'
  | 'calculators'
  | 'simulations'
  | 'library'
  | 'challenges'
  | 'leaderboard'
  | 'saved'
  | 'profile'
  | 'settings';

export type NavGroup = 'workspace' | 'tools' | 'learn' | 'you';

export interface ModuleDef {
  id: ModuleId;
  label: string;
  path: string;
  icon: LucideIcon;
  group: NavGroup;
  /** One sentence describing what the user accomplishes here. */
  description: string;
  status: 'available' | 'in-development';
  /** Development milestone in which an in-development module ships. */
  milestone?: number;
  /** What the module will contain (shown on its in-development page). */
  scope?: string[];
}

export const NAV_GROUP_LABELS: Record<NavGroup, string> = {
  workspace: 'Workspace',
  tools: 'Tools',
  learn: 'Learn',
  you: 'You',
};

export const MODULES: readonly ModuleDef[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    group: 'workspace',
    description: 'Your activity, progress and where to go next.',
    status: 'available',
  },
  {
    id: 'calculators',
    label: 'Calculators',
    path: '/calculators',
    icon: Calculator,
    group: 'tools',
    description: 'Solve engineering problems with step-by-step, unit-aware calculators.',
    status: 'available',
    scope: [
      'Eight calculators with unit selection and input validation',
      'Formula, step-by-step working and assumptions for every result',
      'Visualizations that are driven by the same calculation',
    ],
  },
  {
    id: 'simulations',
    label: 'Simulations',
    path: '/simulations',
    icon: Activity,
    group: 'tools',
    description: 'Change parameters and watch mechanisms respond in real time.',
    status: 'available',
    scope: [
      'Four interactive simulations with live controls',
      'Play, pause and reset with physically consistent motion',
      'Live readouts and graphs tied to the underlying model',
    ],
  },
  {
    id: 'library',
    label: 'Library',
    path: '/learn',
    icon: BookOpen,
    group: 'learn',
    description: 'Clear explanations of core engineering topics, with equations and examples.',
    status: 'available',
    scope: [
      'Fourteen original articles across six subject areas',
      'Key equations, diagrams and real-world applications',
      'Knowledge checks and links to related tools',
    ],
  },
  {
    id: 'challenges',
    label: 'Challenges',
    path: '/challenges',
    icon: Target,
    group: 'learn',
    description: 'Test your understanding with problems at three difficulty levels.',
    status: 'available',
    scope: [
      'Thirty or more verified problems: multiple choice and numerical',
      'Instant feedback with worked explanations',
      'Points awarded once per challenge, validated on the server',
    ],
  },
  {
    id: 'leaderboard',
    label: 'Leaderboard',
    path: '/leaderboard',
    icon: Medal,
    group: 'learn',
    description: 'Opt-in rankings by challenge points.',
    status: 'available',
    scope: [
      'Usernames, points and challenges completed only. Never emails',
      'Opt out at any time from Settings',
      'Points can only be earned through verified challenge attempts',
    ],
  },
  {
    id: 'saved',
    label: 'Saved work',
    path: '/saved',
    icon: Bookmark,
    group: 'you',
    description: 'Calculations and simulation setups you have saved.',
    status: 'available',
    scope: [
      'Save any calculator result with its inputs and units',
      'Save simulation parameter sets and reopen them',
      'Private to your account (enforced by Row Level Security)',
    ],
  },
  {
    id: 'profile',
    label: 'Profile',
    path: '/profile',
    icon: User,
    group: 'you',
    description: 'Your public username, statistics and achievements.',
    status: 'available',
    scope: [
      'Display name, username and optional education level',
      'Completed challenges, saved work and learning activity',
      'Achievement badges that unlock automatically',
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: Settings,
    group: 'you',
    description: 'Account, privacy and leaderboard preferences.',
    status: 'available',
    scope: [
      'Account details and password',
      'Leaderboard visibility and other privacy controls',
      'Units and display preferences',
    ],
  },
] as const;

export const getModule = (id: ModuleId): ModuleDef => {
  const found = MODULES.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown module: ${id}`);
  return found;
};

/** Modules shown in the sidebar, grouped in display order. */
export const NAV_GROUPS: { group: NavGroup; items: ModuleDef[] }[] = (
  ['workspace', 'tools', 'learn', 'you'] as const
).map((group) => ({
  group,
  items: MODULES.filter((m) => m.group === group && m.id !== 'profile'),
}));

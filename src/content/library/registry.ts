import type { Article } from './types';

/**
 * Lightweight article index (slug → title/subject/summary). Full article bodies are code-split
 * (one chunk per article) and loaded on demand by `loadArticle`.
 */
export interface ArticleMeta {
  slug: string;
  title: string;
  subject: string;
  summary: string;
  readingMinutes: number;
  /** Section headings, used for search. */
  keywords: string[];
}

export const ARTICLE_INDEX: readonly ArticleMeta[] = [
  {
    slug: 'newtons-laws-of-motion',
    title: "Newton's Laws of Motion",
    subject: 'classical-mechanics',
    readingMinutes: 7,
    summary:
      'The three laws that connect force, mass and motion, and how to use free-body diagrams to apply them.',
    keywords: [
      'inertia',
      'force',
      'acceleration',
      'action reaction',
      'free body diagram',
      'friction',
      'normal force',
    ],
  },
  {
    slug: 'kinematics-and-projectile-motion',
    title: 'Kinematics and Projectile Motion',
    subject: 'classical-mechanics',
    readingMinutes: 7,
    summary:
      'Describing motion with position, velocity and acceleration, and why a thrown ball follows a parabola.',
    keywords: ['velocity', 'acceleration', 'suvat', 'trajectory', 'range', 'parabola'],
  },
  {
    slug: 'work-energy-and-power',
    title: 'Work, Energy and Power',
    subject: 'classical-mechanics',
    readingMinutes: 7,
    summary:
      'How forces transfer energy, why energy is conserved, and how fast machines deliver it.',
    keywords: [
      'work',
      'kinetic energy',
      'potential energy',
      'conservation',
      'power',
      'watt',
      'joule',
    ],
  },
  {
    slug: 'heat-and-temperature',
    title: 'Heat, Temperature and Phase Change',
    subject: 'thermodynamics',
    readingMinutes: 6,
    summary:
      'The difference between heat and temperature, specific heat, and the energy hidden in melting and boiling.',
    keywords: ['specific heat', 'latent heat', 'phase change', 'kelvin', 'heating curve'],
  },
  {
    slug: 'laws-of-thermodynamics',
    title: 'The Laws of Thermodynamics',
    subject: 'thermodynamics',
    readingMinutes: 7,
    summary: 'Energy conservation, entropy, and why no engine can turn all of its heat into work.',
    keywords: ['first law', 'second law', 'entropy', 'heat engine', 'carnot', 'efficiency'],
  },
  {
    slug: 'pressure-and-buoyancy',
    title: 'Pressure and Buoyancy',
    subject: 'fluid-mechanics',
    readingMinutes: 6,
    summary: 'Why pressure grows with depth, and how Archimedes explains why ships float.',
    keywords: ['pressure', 'pascal', 'hydrostatic', 'archimedes', 'buoyant force', 'density'],
  },
  {
    slug: 'fluid-flow-and-bernoulli',
    title: "Fluid Flow and Bernoulli's Principle",
    subject: 'fluid-mechanics',
    readingMinutes: 7,
    summary:
      'Continuity, Bernoulli’s equation, and what they explain about pipes, nozzles and venturi meters.',
    keywords: ['continuity', 'flow rate', 'bernoulli', 'venturi', 'velocity', 'pressure'],
  },
  {
    slug: 'gears-and-gear-trains',
    title: 'Gears and Gear Trains',
    subject: 'mechanical-systems',
    readingMinutes: 6,
    summary:
      'How meshing gears trade speed for torque, change direction, and combine into gear trains.',
    keywords: ['gear ratio', 'spur gear', 'idler', 'compound gear train', 'module', 'torque'],
  },
  {
    slug: 'simple-machines',
    title: 'Simple Machines and Mechanical Advantage',
    subject: 'mechanical-systems',
    readingMinutes: 6,
    summary:
      'Levers, pulleys and ramps: how simple machines multiply force, and what efficiency costs them.',
    keywords: [
      'lever',
      'fulcrum',
      'pulley',
      'inclined plane',
      'mechanical advantage',
      'efficiency',
    ],
  },
  {
    slug: 'torque-and-rotational-motion',
    title: 'Torque and Rotational Motion',
    subject: 'mechanical-systems',
    readingMinutes: 7,
    summary:
      'Torque as the rotational version of force, moment of inertia, and angular kinematics.',
    keywords: [
      'torque',
      'moment arm',
      'angular velocity',
      'angular acceleration',
      'moment of inertia',
      'radian',
    ],
  },
  {
    slug: 'stress-strain-and-hookes-law',
    title: "Stress, Strain and Hooke's Law",
    subject: 'materials-science',
    readingMinutes: 7,
    summary:
      'How materials stretch under load, what the stress–strain curve reveals, and where Hooke’s law ends.',
    keywords: [
      'stress',
      'strain',
      'young modulus',
      'elastic limit',
      'yield strength',
      'ultimate strength',
    ],
  },
  {
    slug: 'material-properties-and-selection',
    title: 'Material Properties and Selection',
    subject: 'materials-science',
    readingMinutes: 6,
    summary:
      'Stiffness, strength, density and toughness, and how engineers choose the right material.',
    keywords: [
      'stiffness',
      'strength',
      'density',
      'toughness',
      'specific stiffness',
      'ductile',
      'brittle',
    ],
  },
  {
    slug: 'degrees-of-freedom-and-robot-arms',
    title: 'Degrees of Freedom and Robot Arms',
    subject: 'robotics-fundamentals',
    readingMinutes: 7,
    summary:
      'Joints, links and degrees of freedom, and how forward kinematics locates a robot’s gripper.',
    keywords: [
      'degrees of freedom',
      'joint',
      'link',
      'forward kinematics',
      'workspace',
      'end effector',
    ],
  },
  {
    slug: 'actuators-sensors-and-control',
    title: 'Actuators, Sensors and Feedback Control',
    subject: 'robotics-fundamentals',
    readingMinutes: 7,
    summary:
      'Motors that move robots, sensors that measure them, and the feedback loops that keep them on target.',
    keywords: ['actuator', 'motor', 'sensor', 'encoder', 'feedback', 'pid', 'control loop'],
  },
];

export const findArticleMeta = (slug: string): ArticleMeta | undefined =>
  ARTICLE_INDEX.find((a) => a.slug === slug);

const loaders = import.meta.glob<{ article: Article }>('./articles/*.ts');

/** Load a full article body (its own code-split chunk). */
export async function loadArticle(slug: string): Promise<Article | null> {
  const loader = loaders[`./articles/${slug}.ts`];
  if (!loader) return null;
  return (await loader()).article;
}

/**
 * Content catalog: calculators, simulations and library subjects.
 * The single source for landing-page previews, search and "in development" pages.
 * Equations use Unicode plus `_{…}` subscripts (rendered by <MathText>); the calculator pages
 * (Milestone 2) typeset them fully.
 */

export interface CalculatorEntry {
  slug: string;
  name: string;
  summary: string;
  /** Governing relation(s). `_{…}` marks a subscript (rendered by <MathText>). */
  equations: string[];
  /** What the calculator returns. */
  outputs: string;
  keywords: string[];
}

export interface SimulationEntry {
  slug: string;
  name: string;
  summary: string;
  controls: string;
  keywords: string[];
}

export interface LibrarySubject {
  slug: string;
  name: string;
  summary: string;
  topics: string[];
}

export const CALCULATORS: readonly CalculatorEntry[] = [
  {
    slug: 'gear-ratio',
    name: 'Gear Ratio',
    summary: 'Speed and direction through a simple external gear pair.',
    equations: ['GR = N_{out} / N_{in}'],
    outputs: 'Ratio, output speed, rotation direction',
    keywords: ['gears', 'teeth', 'rpm', 'speed', 'transmission'],
  },
  {
    slug: 'torque',
    name: 'Torque',
    summary: 'Turning effect of a force about a pivot.',
    equations: ['τ = F · r · sin θ'],
    outputs: 'Torque in N·m',
    keywords: ['moment', 'lever arm', 'force', 'wrench', 'pivot'],
  },
  {
    slug: 'projectile-motion',
    name: 'Projectile Motion',
    summary: 'Range, peak height and flight time for ideal ballistic flight.',
    equations: ['y = h₀ + v₀ sin θ · t − ½ g t²'],
    outputs: 'Velocity components, max height, flight time, range, trajectory',
    keywords: ['trajectory', 'launch', 'ballistics', 'range', 'kinematics'],
  },
  {
    slug: 'spring-force',
    name: 'Spring Force',
    summary: "Hooke's law: restoring force of a linear spring.",
    equations: ['F = k · x'],
    outputs: 'Spring force and its direction',
    keywords: ['hooke', 'spring constant', 'elastic', 'displacement'],
  },
  {
    slug: 'mechanical-advantage',
    name: 'Mechanical Advantage',
    summary: 'Force amplification of levers and simple machines.',
    equations: ['MA = F_{out} / F_{in}'],
    outputs: 'Actual and ideal mechanical advantage',
    keywords: ['lever', 'pulley', 'simple machine', 'efficiency'],
  },
  {
    slug: 'mechanical-power',
    name: 'Mechanical Power',
    summary: 'Rate of doing work, in watts and kilowatts.',
    equations: ['P = F · v · cos θ'],
    outputs: 'Power in W and kW',
    keywords: ['watts', 'kilowatts', 'rate of work', 'energy'],
  },
  {
    slug: 'work-energy',
    name: 'Work and Energy',
    summary: 'Work done, kinetic energy and gravitational potential energy.',
    equations: ['W = F · d · cos θ', 'KE = ½ m v²', 'PE = m g h'],
    outputs: 'Energy in joules',
    keywords: ['kinetic', 'potential', 'joules', 'work done'],
  },
  {
    slug: 'rotational-motion',
    name: 'Rotational Motion',
    summary: 'Constant angular acceleration: final speed and angle turned.',
    equations: ['ω = ω₀ + α t', 'θ = ω₀ t + ½ α t²'],
    outputs: 'Final angular velocity, angular displacement, average ω',
    keywords: ['angular velocity', 'angular acceleration', 'radians', 'rotation'],
  },
] as const;

export const SIMULATIONS: readonly SimulationEntry[] = [
  {
    slug: 'gears',
    name: 'Gear Train',
    summary: 'Two meshing gears rotating at physically consistent relative speeds.',
    controls: 'Teeth on each gear, input speed',
    keywords: ['gears', 'rpm', 'ratio', 'rotation'],
  },
  {
    slug: 'projectile',
    name: 'Projectile Motion',
    summary: 'Launch a projectile and trace its path against a live graph.',
    controls: 'Speed, angle, launch height, gravity',
    keywords: ['trajectory', 'launch', 'gravity', 'kinematics'],
  },
  {
    slug: 'spring',
    name: 'Spring and Mass',
    summary: "See a spring extend or compress under load, governed by Hooke's law.",
    controls: 'Spring constant, applied force',
    keywords: ['hooke', 'spring', 'elastic', 'displacement'],
  },
  {
    slug: 'inclined-plane',
    name: 'Inclined Plane',
    summary: 'Resolve weight, normal force and friction on a block on a slope.',
    controls: 'Angle, mass, friction coefficients',
    keywords: ['friction', 'normal force', 'slope', 'free body diagram'],
  },
] as const;

export const LIBRARY_SUBJECTS: readonly LibrarySubject[] = [
  {
    slug: 'classical-mechanics',
    name: 'Classical Mechanics',
    summary: 'Forces, motion and energy: the foundation of every machine.',
    topics: ["Newton's laws", 'Kinematics', 'Work and energy'],
  },
  {
    slug: 'thermodynamics',
    name: 'Thermodynamics',
    summary: 'How heat and work move energy through engines and systems.',
    topics: ['Temperature and heat', 'Laws of thermodynamics', 'Heat engines'],
  },
  {
    slug: 'fluid-mechanics',
    name: 'Fluid Mechanics',
    summary: 'Pressure, buoyancy and flow in liquids and gases.',
    topics: ['Pressure', 'Buoyancy', "Bernoulli's principle"],
  },
  {
    slug: 'mechanical-systems',
    name: 'Mechanical Systems',
    summary: 'Gears, levers and linkages that transmit motion and force.',
    topics: ['Gear trains', 'Simple machines', 'Power transmission'],
  },
  {
    slug: 'materials-science',
    name: 'Materials Science',
    summary: 'Why materials stretch, bend and break, and how to choose them.',
    topics: ['Stress and strain', 'Elasticity', 'Material selection'],
  },
  {
    slug: 'robotics-fundamentals',
    name: 'Robotics Fundamentals',
    summary: 'Actuators, sensors and the mechanics behind moving robots.',
    topics: ['Degrees of freedom', 'Actuators and torque', 'Sensors and feedback'],
  },
] as const;

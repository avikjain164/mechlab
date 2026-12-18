import type { Article } from '../types';

export const article: Article = {
  slug: 'pressure-and-buoyancy',
  title: 'Pressure and Buoyancy',
  subject: 'fluid-mechanics',
  readingMinutes: 6,
  summary:
    'What pressure is, why it grows with depth, how hydraulics multiply force, and how Archimedes’ principle explains why steel ships float.',
  sections: [
    {
      id: 'what-pressure-is',
      heading: 'What pressure is',
      blocks: [
        {
          type: 'p',
          text: 'Pressure is force spread over an area. The same force presses much harder through a small area, which is why a knife cuts and snowshoes do not sink:',
        },
        { type: 'eq', tex: 'P = \\frac{F}{A}' },
        {
          type: 'p',
          text: 'The SI unit is the pascal ($1\\,\\mathrm{Pa} = 1\\,\\mathrm{N/m^2}$). Air pressure at sea level is about $101.3\\,\\mathrm{kPa}$.',
        },
        {
          type: 'example',
          title: 'Standing on the floor',
          problem:
            'A person weighing 600 N stands in shoes with a total contact area of $0.040\\,\\mathrm{m^2}$. What pressure do they exert?',
          steps: ['$P = F/A = 600 / 0.040$'],
          answer: '$P = 15\\,000\\,\\mathrm{Pa} = 15\\,\\mathrm{kPa}$.',
        },
      ],
    },
    {
      id: 'depth',
      heading: 'Pressure increases with depth',
      blocks: [
        {
          type: 'p',
          text: 'At depth $h$ in a fluid of density $\\rho$, the fluid above presses down with its weight. The pressure is:',
        },
        { type: 'eq', tex: 'P = P_0 + \\rho g h' },
        {
          type: 'p',
          text: 'In fresh water ($\\rho = 1000\\,\\mathrm{kg/m^3}$) pressure rises by about $9.81\\,\\mathrm{kPa}$ per metre, so 10 m down the water adds roughly one more atmosphere. The pressure depends only on depth, not on the shape or width of the container.',
        },
      ],
    },
    {
      id: 'hydraulics',
      heading: 'Pascal’s principle and hydraulics',
      blocks: [
        {
          type: 'p',
          text: 'Pressure applied to a confined fluid is transmitted equally throughout it. In a hydraulic jack, a small force on a small piston creates a pressure that acts on a large piston, producing a large force:',
        },
        { type: 'eq', tex: 'F_2 = F_1 \\, \\frac{A_2}{A_1}' },
        {
          type: 'p',
          text: 'Energy is still conserved: the large piston moves a much shorter distance than the small one.',
        },
      ],
    },
    {
      id: 'archimedes',
      heading: 'Archimedes’ principle',
      blocks: [
        {
          type: 'p',
          text: 'Because pressure is greater at the bottom of a submerged object than at the top, the fluid pushes up more than it pushes down. The net upward push, the buoyant force, equals the weight of the fluid the object displaces:',
        },
        { type: 'eq', tex: 'F_b = \\rho_{\\text{fluid}}\\, g\\, V_{\\text{displaced}}' },
        {
          type: 'example',
          title: 'A submerged block',
          problem:
            'A block with a volume of $0.002\\,\\mathrm{m^3}$ is held fully under water. What is the buoyant force?',
          steps: ['$F_b = (1000)(9.81)(0.002)$'],
          answer: '$F_b \\approx 19.6\\,\\mathrm{N}$, upward, whatever the block is made of.',
        },
        {
          type: 'callout',
          title: 'Why steel ships float',
          text: 'An object floats if its average density is less than the fluid’s. A steel hull encloses a large volume of air, so the ship’s average density is far below that of water. It sinks until it has displaced its own weight of water.',
        },
      ],
    },
  ],
  equations: [
    { name: 'Pressure', tex: 'P = F / A', where: 'F: force (N), A: area (m²), P in pascals (Pa)' },
    {
      name: 'Hydrostatic pressure',
      tex: 'P = P_0 + \\rho g h',
      where: 'ρ: fluid density (kg/m³), h: depth (m)',
    },
    { name: 'Buoyant force', tex: 'F_b = \\rho g V', where: 'V: volume of fluid displaced (m³)' },
  ],
  diagram: {
    key: 'buoyancy',
    caption:
      'Pressure on a submerged block grows with depth, so the upward push on its base exceeds the downward push on its top: the buoyant force.',
  },
  applications: [
    {
      title: 'Dams',
      text: 'Dams are much thicker at the base because water pressure increases with depth.',
    },
    {
      title: 'Hydraulic brakes',
      text: 'A light push on the brake pedal is multiplied by hydraulic pressure into large clamping forces at each wheel.',
    },
    {
      title: 'Submarines',
      text: 'Submarines dive and surface by flooding or emptying ballast tanks, changing their average density.',
    },
  ],
  related: {
    calculators: [],
    simulations: [],
    articles: ['fluid-flow-and-bernoulli', 'newtons-laws-of-motion'],
  },
  quiz: [
    {
      question: 'What is the gauge pressure 5 m below the surface of fresh water (ρ = 1000 kg/m³)?',
      options: ['4.9 kPa', '49 kPa', '490 kPa', '5 kPa'],
      answer: 1,
      explanation: 'ρgh = 1000 × 9.81 × 5 = 49 050 Pa ≈ 49 kPa.',
    },
    {
      question:
        'An object with volume 0.01 m³ is fully submerged in water. What is the buoyant force?',
      options: ['0.98 N', '9.8 N', '98.1 N', '981 N'],
      answer: 2,
      explanation: 'F_b = ρgV = 1000 × 9.81 × 0.01 = 98.1 N.',
    },
    {
      question: 'A steel ship floats because…',
      options: [
        'steel is less dense than water',
        'its average density, including the air inside the hull, is less than water’s',
        'water pushes down on the deck',
        'ships are too long to sink',
      ],
      answer: 1,
      explanation:
        'Steel is about 7.9 times denser than water; the enclosed air brings the ship’s average density below 1000 kg/m³.',
    },
  ],
};

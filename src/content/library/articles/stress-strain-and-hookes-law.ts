import type { Article } from '../types';

export const article: Article = {
  slug: 'stress-strain-and-hookes-law',
  title: "Stress, Strain and Hooke's Law",
  subject: 'materials-science',
  readingMinutes: 7,
  summary:
    'How materials stretch under load, what the stress–strain curve reveals about a material, and where Hooke’s law stops applying.',
  sections: [
    {
      id: 'stress',
      heading: 'Stress: force per area',
      blocks: [
        {
          type: 'p',
          text: 'A thick rod carries more load than a thin one of the same material, so engineers compare loads per unit area. That is stress, measured in pascals (usually megapascals, MPa):',
        },
        { type: 'eq', tex: '\\sigma = \\frac{F}{A}' },
        {
          type: 'example',
          title: 'A loaded steel rod',
          problem:
            'A steel rod 20 mm in diameter carries a tensile load of 10 kN. What is the stress?',
          steps: [
            '$A = \\pi r^2 = \\pi (0.010)^2 = 3.142 \\times 10^{-4}\\,\\mathrm{m^2}$',
            '$\\sigma = F/A = 10\\,000 / 3.142 \\times 10^{-4}$',
          ],
          answer: '$\\sigma \\approx 31.8\\,\\mathrm{MPa}$.',
        },
      ],
    },
    {
      id: 'strain',
      heading: 'Strain: relative stretch',
      blocks: [
        {
          type: 'p',
          text: 'Strain compares a change in length with the original length, so it has no units. A 1 m wire stretched by 1 mm has a strain of 0.001:',
        },
        { type: 'eq', tex: '\\varepsilon = \\frac{\\Delta L}{L_0}' },
      ],
    },
    {
      id: 'hookes-law',
      heading: 'Young’s modulus and Hooke’s law',
      blocks: [
        {
          type: 'p',
          text: 'For small loads, most metals stretch in proportion to the stress. The constant of proportionality is the Young’s modulus $E$, a measure of stiffness:',
        },
        { type: 'eq', tex: '\\sigma = E\\,\\varepsilon' },
        {
          type: 'p',
          text: 'Steel has $E \\approx 200\\,\\mathrm{GPa}$; aluminium about $69\\,\\mathrm{GPa}$, so an identical aluminium part stretches nearly three times as much under the same load. Combining the equations shows that a rod behaves like a spring with stiffness $k = EA/L$.',
        },
        {
          type: 'example',
          title: 'How much does the rod stretch?',
          problem:
            'The 20 mm steel rod above is 2.0 m long. How much does it stretch under 31.8 MPa?',
          steps: [
            '$\\varepsilon = \\sigma / E = 31.8 \\times 10^6 / 200 \\times 10^9 = 1.59 \\times 10^{-4}$',
            '$\\Delta L = \\varepsilon L_0 = 1.59 \\times 10^{-4} \\times 2.0$',
          ],
          answer:
            '$\\Delta L \\approx 0.318\\,\\mathrm{mm}$, too small to see but easily measured.',
        },
      ],
    },
    {
      id: 'curve',
      heading: 'The stress–strain curve',
      blocks: [
        {
          type: 'p',
          text: 'Pulling a test bar until it breaks traces the material’s stress–strain curve. For a ductile metal like mild steel:',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Elastic region: a straight line of slope $E$. Remove the load and the bar returns to its original length.',
            'Yield point: the material starts to deform permanently (plastic deformation).',
            'Strain hardening: stress rises again as the metal resists further stretching.',
            'Ultimate tensile strength (UTS): the highest stress on the curve.',
            'Necking and fracture: the bar narrows locally and breaks.',
          ],
        },
        {
          type: 'callout',
          title: 'The elastic region is tiny',
          text: 'Mild steel yields at a strain of only about 0.0013, while it can stretch 20 % or more before breaking. On the full curve, the whole elastic region is a nearly vertical line at the start.',
        },
      ],
    },
    {
      id: 'safety',
      heading: 'Designing with a safety factor',
      blocks: [
        {
          type: 'p',
          text: 'Engineers keep working stresses well below the yield strength by dividing it by a factor of safety, typically 1.5 to 4 depending on how well the loads are known and how serious a failure would be.',
        },
        { type: 'eq', tex: '\\sigma_{\\text{allow}} = \\frac{\\sigma_y}{\\text{FoS}}' },
      ],
    },
  ],
  equations: [
    { name: 'Stress', tex: '\\sigma = F / A', where: 'F: force (N), A: cross-sectional area (m²)' },
    {
      name: 'Strain',
      tex: '\\varepsilon = \\Delta L / L_0',
      where: 'ΔL: change in length, L₀: original length',
    },
    {
      name: "Hooke's law",
      tex: '\\sigma = E \\varepsilon',
      where: 'E: Young’s modulus (Pa), valid in the elastic region',
    },
    {
      name: 'Axial stiffness',
      tex: 'k = E A / L',
      where: 'a rod behaves like a spring of stiffness k (N/m)',
    },
  ],
  diagram: {
    key: 'stress-strain',
    caption:
      'Illustrative stress–strain curve for mild steel (E ≈ 200 GPa, yield ≈ 250 MPa, ultimate strength ≈ 400 MPa).',
  },
  applications: [
    {
      title: 'Bridge cables',
      text: 'Suspension-bridge cables are sized so that working stress stays a safe margin below the steel’s yield strength.',
    },
    {
      title: 'Bolted joints',
      text: 'Bolts are tightened until they stretch elastically; that stretch is what clamps the joint together.',
    },
    {
      title: 'Testing printed parts',
      text: 'Tensile tests on 3D-printed samples reveal how strongly print orientation affects stiffness and strength.',
    },
  ],
  related: {
    calculators: ['spring-force'],
    simulations: ['spring'],
    articles: ['material-properties-and-selection'],
  },
  quiz: [
    {
      question: 'A 1.0 m wire stretches by 0.5 mm. What is the strain?',
      options: ['0.5', '5 × 10⁻⁴', '5 × 10⁻³', '2000'],
      answer: 1,
      explanation: 'ε = ΔL / L₀ = 0.0005 m / 1.0 m = 5 × 10⁻⁴.',
    },
    {
      question: 'Beyond the yield point, a ductile metal…',
      options: [
        'snaps immediately',
        'deforms permanently',
        'becomes stiffer than before yield',
        'returns fully to its original length when unloaded',
      ],
      answer: 1,
      explanation:
        'Past yield the deformation is plastic: some stretch remains after the load is removed.',
    },
    {
      question: 'Steel (E = 200 GPa) carries a stress of 100 MPa. What is the strain?',
      options: ['5 × 10⁻⁴', '2 × 10⁻³', '0.5', '2'],
      answer: 0,
      explanation: 'ε = σ / E = 100 × 10⁶ / 200 × 10⁹ = 5 × 10⁻⁴.',
    },
  ],
};

import type { Article } from '../types';

export const article: Article = {
  slug: 'fluid-flow-and-bernoulli',
  title: "Fluid Flow and Bernoulli's Principle",
  subject: 'fluid-mechanics',
  readingMinutes: 7,
  summary:
    'Flow rate and continuity, Bernoulli’s equation, and what they explain about pipes, nozzles and venturi meters, plus where the simple model breaks down.',
  sections: [
    {
      id: 'continuity',
      heading: 'Flow rate and continuity',
      blocks: [
        {
          type: 'p',
          text: 'The volume flow rate $Q$ is the volume of fluid passing a point each second. For a pipe of cross-sectional area $A$ with average speed $v$, $Q = A v$.',
        },
        {
          type: 'p',
          text: 'A liquid is almost incompressible, so whatever flows into a pipe must flow out. When the pipe narrows, the fluid must speed up:',
        },
        { type: 'eq', tex: 'A_1 v_1 = A_2 v_2' },
        {
          type: 'example',
          title: 'A narrowing pipe',
          problem:
            'Water flows at 1.0 m/s in a 4.0 cm diameter pipe that narrows to 2.0 cm. How fast does it flow in the narrow section?',
          steps: [
            'Area scales with diameter squared: $A_1/A_2 = (4.0/2.0)^2 = 4$',
            '$v_2 = v_1 \\, A_1/A_2 = 1.0 \\times 4$',
          ],
          answer: '$v_2 = 4.0\\,\\mathrm{m/s}$.',
        },
      ],
    },
    {
      id: 'bernoulli',
      heading: 'Bernoulli’s equation',
      blocks: [
        {
          type: 'p',
          text: 'Along a streamline in steady, incompressible flow with negligible friction, the sum of pressure, kinetic energy per volume and potential energy per volume stays constant:',
        },
        { type: 'eq', tex: 'P + \\tfrac12 \\rho v^2 + \\rho g h = \\text{constant}' },
        {
          type: 'p',
          text: 'It is conservation of energy for a moving fluid. If the fluid speeds up at the same height, its pressure must drop to pay for the extra kinetic energy.',
        },
      ],
    },
    {
      id: 'venturi',
      heading: 'Faster flow, lower pressure',
      blocks: [
        {
          type: 'p',
          text: 'A venturi tube narrows and widens again. In the throat the flow is fastest and the pressure lowest. Measuring the pressure difference tells you the flow speed, which is how venturi flow meters work.',
        },
        {
          type: 'example',
          title: 'Pressure drop in the throat',
          problem:
            'Water speeds up from 1.0 m/s to 4.0 m/s at the same height. How much does its pressure drop?',
          steps: [
            '$\\Delta P = \\tfrac12 \\rho (v_2^2 - v_1^2)$',
            '$\\Delta P = \\tfrac12 (1000)(4.0^2 - 1.0^2) = 500 \\times 15$',
          ],
          answer: '$\\Delta P = 7500\\,\\mathrm{Pa}$, a drop of 7.5 kPa.',
        },
      ],
    },
    {
      id: 'limits',
      heading: 'Where the simple model breaks down',
      blocks: [
        {
          type: 'list',
          items: [
            'Viscosity: real fluids lose energy to friction, so pressure falls along long pipes even when speed is constant.',
            'Turbulence: chaotic flow dissipates energy that the equation assumes is kept.',
            'Compressibility: gases at high speed (above about a third of the speed of sound) change density.',
          ],
        },
        {
          type: 'callout',
          title: 'A myth about wings',
          text: 'Air over a wing does not have to “meet up” with air underneath at the trailing edge. That popular “equal transit time” explanation is wrong. Lift comes from the wing turning air downward, and pressure differences that Bernoulli’s equation helps quantify.',
        },
      ],
    },
  ],
  equations: [
    {
      name: 'Flow rate',
      tex: 'Q = A v',
      where: 'Q: volume flow rate (m³/s), A: area (m²), v: speed (m/s)',
    },
    { name: 'Continuity', tex: 'A_1 v_1 = A_2 v_2', where: 'incompressible flow' },
    {
      name: 'Bernoulli',
      tex: 'P + \\tfrac12\\rho v^2 + \\rho g h = \\text{const}',
      where: 'steady, incompressible, frictionless flow along a streamline',
    },
  ],
  diagram: {
    key: 'venturi',
    caption:
      'A venturi tube: the flow speeds up through the narrow throat, and the pressure there (shown by the shorter column) drops.',
  },
  applications: [
    {
      title: 'Flow meters',
      text: 'Venturi and orifice meters measure the pressure drop across a constriction to find the flow rate in water and gas pipes.',
    },
    {
      title: 'Spray nozzles',
      text: 'Atomisers and old carburettors use the low pressure in a fast air stream to draw liquid up a tube and break it into droplets.',
    },
    {
      title: 'Aircraft airspeed',
      text: 'A pitot tube compares the pressure of air brought to rest with the static pressure; the difference gives airspeed.',
    },
  ],
  related: {
    calculators: [],
    simulations: [],
    articles: ['pressure-and-buoyancy', 'work-energy-and-power'],
  },
  quiz: [
    {
      question:
        'Water flows from a wide pipe into one with half the cross-sectional area. What happens to its speed?',
      options: ['It halves', 'It stays the same', 'It doubles', 'It quadruples'],
      answer: 2,
      explanation: 'A₁v₁ = A₂v₂, so halving the area doubles the speed.',
    },
    {
      question: 'In a horizontal pipe, where the flow is faster the pressure is…',
      options: ['higher', 'lower', 'the same', 'zero'],
      answer: 1,
      explanation:
        'At constant height, P + ½ρv² is constant, so a higher speed means a lower pressure.',
    },
    {
      question: 'Which conditions does the simple Bernoulli equation require?',
      options: [
        'Steady, incompressible, frictionless flow along a streamline',
        'Turbulent flow',
        'Flow through a pump or turbine',
        'Compressible gas at supersonic speed',
      ],
      answer: 0,
      explanation:
        'The equation is energy conservation for an ideal fluid; pumps add energy and turbulence and friction remove it.',
    },
  ],
};

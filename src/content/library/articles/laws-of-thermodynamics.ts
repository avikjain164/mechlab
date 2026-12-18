import type { Article } from '../types';

export const article: Article = {
  slug: 'laws-of-thermodynamics',
  title: 'The Laws of Thermodynamics',
  subject: 'thermodynamics',
  readingMinutes: 7,
  summary:
    'Energy conservation for heat and work, the direction of heat flow, and the fundamental limit on how efficient any engine can be.',
  sections: [
    {
      id: 'zeroth-law',
      heading: 'The zeroth law: thermal equilibrium',
      blocks: [
        {
          type: 'p',
          text: 'If two objects are each in thermal equilibrium with a third, they are in equilibrium with each other. This is what makes a thermometer meaningful: it reaches the temperature of whatever it touches, so two things that give the same reading are at the same temperature.',
        },
      ],
    },
    {
      id: 'first-law',
      heading: 'The first law: energy is conserved',
      blocks: [
        {
          type: 'p',
          text: 'The internal energy $U$ of a system changes when heat $Q$ flows in or when the system does work $W$ on its surroundings:',
        },
        { type: 'eq', tex: '\\Delta U = Q - W' },
        {
          type: 'p',
          text: 'With this sign convention, heat added is positive and work done BY the system is positive. Energy only moves between forms; it is never created.',
        },
        {
          type: 'example',
          title: 'Gas in a cylinder',
          problem:
            'A gas absorbs 500 J of heat and pushes a piston, doing 200 J of work. How does its internal energy change?',
          steps: ['$\\Delta U = Q - W = 500 - 200$'],
          answer: '$\\Delta U = +300\\,\\mathrm{J}$: the gas warms up.',
        },
      ],
    },
    {
      id: 'second-law',
      heading: 'The second law: heat flows downhill',
      blocks: [
        {
          type: 'p',
          text: 'Heat flows spontaneously from hot to cold, never the reverse. A refrigerator can move heat from cold to hot only by using work. More generally, the total entropy (a measure of how spread out energy is) of an isolated system never decreases.',
        },
        {
          type: 'p',
          text: 'A key consequence: no engine running in a cycle can turn heat completely into work. Some heat must always be rejected to a colder reservoir.',
        },
      ],
    },
    {
      id: 'heat-engines',
      heading: 'Heat engines and efficiency',
      blocks: [
        {
          type: 'p',
          text: 'A heat engine takes heat $Q_H$ from a hot source, does work $W$, and rejects heat $Q_C$ to a cold sink, so $W = Q_H - Q_C$. Its efficiency is the useful fraction:',
        },
        { type: 'eq', tex: '\\eta = \\frac{W}{Q_H} = 1 - \\frac{Q_C}{Q_H}' },
        {
          type: 'p',
          text: 'The best possible efficiency, achieved only by an ideal reversible (Carnot) engine, depends only on the reservoir temperatures in kelvin:',
        },
        { type: 'eq', tex: '\\eta_{\\text{Carnot}} = 1 - \\frac{T_C}{T_H}' },
        {
          type: 'example',
          title: 'An efficiency limit',
          problem:
            'An engine runs between 600 K and 300 K. What is its maximum possible efficiency?',
          steps: ['$\\eta_{\\max} = 1 - 300/600$'],
          answer: '$\\eta_{\\max} = 0.50$, or 50 %. Real car engines reach roughly 25–35 %.',
        },
      ],
    },
    {
      id: 'third-law',
      heading: 'The third law: absolute zero',
      blocks: [
        {
          type: 'p',
          text: 'As temperature approaches absolute zero (0 K, −273.15 °C), entropy approaches a minimum, and absolute zero can never be reached in a finite number of steps. Laboratories have cooled atoms to billionths of a kelvin, but never to zero.',
        },
      ],
    },
  ],
  equations: [
    {
      name: 'First law',
      tex: '\\Delta U = Q - W',
      where: 'Q: heat added (J), W: work done by the system (J)',
    },
    {
      name: 'Engine efficiency',
      tex: '\\eta = W / Q_H',
      where: 'W: net work out, Q_H: heat taken in',
    },
    { name: 'Carnot limit', tex: '\\eta_{\\max} = 1 - T_C / T_H', where: 'temperatures in kelvin' },
  ],
  diagram: {
    key: 'heat-engine',
    caption:
      'A heat engine: heat flows from the hot reservoir, part becomes work, and the rest is rejected to the cold reservoir.',
  },
  applications: [
    {
      title: 'Power stations',
      text: 'Steam turbines raise their hot-side temperature as far as materials allow, because that is the main way to raise the Carnot limit.',
    },
    {
      title: 'Heat pumps',
      text: 'A heat pump uses work to move heat from cold outdoor air into a warm house, delivering more heat energy than the electrical energy it uses.',
    },
    {
      title: 'Car engines',
      text: 'Most of a petrol engine’s fuel energy leaves as waste heat through the exhaust and radiator, as the second law requires.',
    },
  ],
  related: {
    calculators: ['work-energy'],
    simulations: [],
    articles: ['heat-and-temperature', 'work-energy-and-power'],
  },
  quiz: [
    {
      question:
        'A gas absorbs 800 J of heat and does 300 J of work on its surroundings. What is its change in internal energy?',
      options: ['+1100 J', '+500 J', '−500 J', '+300 J'],
      answer: 1,
      explanation: 'ΔU = Q − W = 800 J − 300 J = +500 J.',
    },
    {
      question: 'What is the maximum efficiency of an engine running between 500 K and 300 K?',
      options: ['40 %', '60 %', '67 %', '100 %'],
      answer: 0,
      explanation: 'η = 1 − T_C/T_H = 1 − 300/500 = 0.40.',
    },
    {
      question: 'Why must the Carnot efficiency use kelvin rather than Celsius?',
      options: [
        'Kelvin is more precise',
        'The formula needs absolute temperatures; the zero of the Celsius scale is arbitrary',
        'Celsius cannot measure high temperatures',
        'It does not matter which scale is used',
      ],
      answer: 1,
      explanation:
        'The ratio T_C/T_H only has physical meaning when both temperatures are measured from absolute zero. With Celsius, 0 °C would give a nonsensical result.',
    },
  ],
};

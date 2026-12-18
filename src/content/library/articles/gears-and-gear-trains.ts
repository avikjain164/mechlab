import type { Article } from '../types';

export const article: Article = {
  slug: 'gears-and-gear-trains',
  title: 'Gears and Gear Trains',
  subject: 'mechanical-systems',
  readingMinutes: 6,
  summary:
    'How meshing gears trade speed for torque, why they reverse direction, and how gear trains combine stages into large ratios.',
  sections: [
    {
      id: 'how-gears-work',
      heading: 'How gears transmit motion',
      blocks: [
        {
          type: 'p',
          text: 'A gear is a wheel with teeth that mesh with another gear’s teeth, so one gear turning forces the other to turn without slipping. Each gear has an imaginary pitch circle; meshing gears roll on each other’s pitch circles, so their surfaces move at the same speed where they touch.',
        },
      ],
    },
    {
      id: 'gear-ratio',
      heading: 'Gear ratio: speed for torque',
      blocks: [
        {
          type: 'p',
          text: 'Because the teeth pass the contact point at the same rate, a gear with more teeth turns more slowly. The gear ratio compares the tooth counts:',
        },
        {
          type: 'eq',
          tex: '\\text{GR} = \\frac{N_{\\text{out}}}{N_{\\text{in}}} \\qquad n_{\\text{out}} = \\frac{n_{\\text{in}}}{\\text{GR}} \\qquad T_{\\text{out}} = \\text{GR}\\,T_{\\text{in}}',
        },
        {
          type: 'p',
          text: 'Power is torque times angular speed, and an ideal gear pair cannot create power. So whatever factor the speed goes down by, the torque goes up by the same factor (real gears lose a percent or two to friction).',
        },
        {
          type: 'example',
          title: 'A reduction stage',
          problem:
            'A 12-tooth gear on a 900 rpm motor drives a 36-tooth gear. Find the output speed and the torque multiplication.',
          steps: [
            '$\\text{GR} = 36 / 12 = 3$',
            '$n_{\\text{out}} = 900 / 3 = 300\\,\\mathrm{rpm}$',
          ],
          answer:
            'The output turns at 300 rpm with about 3× the input torque, in the opposite direction.',
        },
      ],
    },
    {
      id: 'direction',
      heading: 'Direction and idler gears',
      blocks: [
        {
          type: 'p',
          text: 'Two external gears always turn in opposite directions. Placing an idler gear between them makes the output turn the same way as the input. The idler does not change the overall ratio, because its teeth cancel out: $(N_2/N_1)(N_3/N_2) = N_3/N_1$.',
        },
      ],
    },
    {
      id: 'gear-trains',
      heading: 'Compound gear trains',
      blocks: [
        {
          type: 'p',
          text: 'A single gear pair is impractical for large ratios: a 100 : 1 reduction would need one gear 100 times bigger than the other. Compound trains put two gears on one shaft so ratios multiply:',
        },
        {
          type: 'eq',
          tex: '\\text{GR}_{\\text{total}} = \\text{GR}_1 \\times \\text{GR}_2 \\times \\cdots',
        },
        {
          type: 'example',
          title: 'Two stages',
          problem:
            'Stage 1 is 15 → 45 teeth and stage 2 is 10 → 40 teeth. The input runs at 1200 rpm. Find the output speed.',
          steps: [
            '$\\text{GR}_1 = 45/15 = 3$, $\\text{GR}_2 = 40/10 = 4$',
            '$\\text{GR} = 3 \\times 4 = 12$',
            '$n_{\\text{out}} = 1200 / 12$',
          ],
          answer: '$n_{\\text{out}} = 100\\,\\mathrm{rpm}$.',
        },
      ],
    },
    {
      id: 'module',
      heading: 'Tooth size: the module',
      blocks: [
        {
          type: 'p',
          text: 'Meshing gears must have teeth of the same size. In metric gearing this is set by the module $m$, the pitch diameter per tooth: $d = m N$. Two gears of the same module mesh when their centres are $C = m(N_1 + N_2)/2$ apart.',
        },
        {
          type: 'callout',
          title: 'Too few teeth',
          text: 'Standard 20° spur gears with fewer than about 13 teeth undercut: the cutter removes material at the root, weakening the tooth. Designers either use more teeth or shift the tooth profile.',
        },
      ],
    },
  ],
  equations: [
    {
      name: 'Gear ratio',
      tex: '\\text{GR} = N_{\\text{out}} / N_{\\text{in}}',
      where: 'N: number of teeth',
    },
    {
      name: 'Output speed',
      tex: 'n_{\\text{out}} = n_{\\text{in}} / \\text{GR}',
      where: 'n: rotational speed (rpm)',
    },
    {
      name: 'Compound train',
      tex: '\\text{GR} = \\text{GR}_1 \\times \\text{GR}_2',
      where: 'stage ratios multiply',
    },
    { name: 'Centre distance', tex: 'C = m (N_1 + N_2) / 2', where: 'm: module (mm per tooth)' },
  ],
  diagram: {
    key: 'gear-pair',
    caption:
      'A 16-tooth driver meshing with a 40-tooth driven gear: the driven gear turns 2.5 times slower, in the opposite direction.',
  },
  applications: [
    {
      title: 'Bicycles',
      text: 'A low gear (small chainring, big rear sprocket) multiplies torque at the wheel for climbing; a high gear trades torque for speed.',
    },
    {
      title: 'Clocks',
      text: 'Gear trains divide one escapement’s steady ticks into exactly 60 : 1 and 12 : 1 ratios for the minute and hour hands.',
    },
    {
      title: 'Wind turbines',
      text: 'A gearbox steps the slow rotor (about 15 rpm) up to the generator’s speed of more than 1000 rpm.',
    },
  ],
  related: {
    calculators: ['gear-ratio', 'torque'],
    simulations: ['gears'],
    articles: ['torque-and-rotational-motion', 'simple-machines'],
  },
  quiz: [
    {
      question:
        'A 20-tooth gear turning at 600 rpm drives a 60-tooth gear. What is the output speed?',
      options: ['1800 rpm', '600 rpm', '200 rpm', '300 rpm'],
      answer: 2,
      explanation: 'GR = 60/20 = 3, so n_out = 600 / 3 = 200 rpm.',
    },
    {
      question: 'Adding an idler gear between a driver and a driven gear…',
      options: [
        'doubles the ratio',
        'makes the output turn the same way as the input, with the ratio unchanged',
        'stops the output',
        'halves the output torque',
      ],
      answer: 1,
      explanation:
        'Each external mesh reverses direction; the idler’s tooth count cancels out of the overall ratio.',
    },
    {
      question: 'A gear train has two stages with ratios of 2 and 5. What is the overall ratio?',
      options: ['7', '10', '2.5', '3'],
      answer: 1,
      explanation: 'Ratios of stages in series multiply: 2 × 5 = 10.',
    },
  ],
};

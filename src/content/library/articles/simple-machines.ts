import type { Article } from '../types';

export const article: Article = {
  slug: 'simple-machines',
  title: 'Simple Machines and Mechanical Advantage',
  subject: 'mechanical-systems',
  readingMinutes: 6,
  summary:
    'Levers, pulleys and ramps: how simple machines multiply force by trading it for distance, and what friction costs them.',
  sections: [
    {
      id: 'why',
      heading: 'Why machines help',
      blocks: [
        {
          type: 'p',
          text: 'A simple machine cannot reduce the work needed for a job, but it can change the force and distance involved. Ignoring friction, work in equals work out, so a smaller force must act over a larger distance:',
        },
        {
          type: 'eq',
          tex: 'F_{\\text{in}}\\, d_{\\text{in}} = F_{\\text{out}}\\, d_{\\text{out}}',
        },
        {
          type: 'p',
          text: 'Mechanical advantage (MA) measures the force multiplication. Ideal MA (IMA) comes from geometry; actual MA (AMA) comes from measured forces and is always lower because of friction.',
        },
      ],
    },
    {
      id: 'levers',
      heading: 'Levers and the three classes',
      blocks: [
        {
          type: 'p',
          text: 'A lever is a rigid bar turning about a fulcrum. Balancing torques gives the law of the lever, $F_{\\text{in}} d_{\\text{effort}} = F_{\\text{out}} d_{\\text{load}}$, so $\\text{IMA} = d_{\\text{effort}} / d_{\\text{load}}$. Levers are grouped by what sits in the middle:',
        },
        {
          type: 'list',
          items: [
            'Class 1, fulcrum in the middle: seesaw, crowbar, scissors.',
            'Class 2, load in the middle: wheelbarrow, nutcracker, bottle opener. Always MA > 1.',
            'Class 3, effort in the middle: tweezers, fishing rod, your forearm. Always MA < 1, trading force for speed and reach.',
          ],
        },
      ],
    },
    {
      id: 'pulleys-ramps',
      heading: 'Pulleys, ramps, wedges and screws',
      blocks: [
        {
          type: 'p',
          text: 'In a pulley system the ideal MA equals the number of rope segments supporting the load: pull 4 m of rope to lift the load 1 m with a quarter of the force. A ramp of length $L$ rising a height $h$ has $\\text{IMA} = L/h$. A wedge is a moving ramp, and a screw is a ramp wrapped around a cylinder, which is why screws can exert enormous clamping forces.',
        },
      ],
    },
    {
      id: 'efficiency',
      heading: 'Efficiency',
      blocks: [
        { type: 'eq', tex: '\\eta = \\frac{\\text{AMA}}{\\text{IMA}} \\times 100\\,\\%' },
        {
          type: 'example',
          title: 'A loading ramp',
          problem:
            'A 5.0 m ramp rises 1.0 m. Pushing an 800 N crate up it takes 200 N. Find the IMA, AMA and efficiency.',
          steps: [
            '$\\text{IMA} = L/h = 5.0/1.0 = 5$',
            '$\\text{AMA} = F_{\\text{out}}/F_{\\text{in}} = 800/200 = 4$',
            '$\\eta = 4/5$',
          ],
          answer: '$\\eta = 80\\,\\%$: friction absorbs a fifth of the work.',
        },
        {
          type: 'callout',
          title: 'Over 100 % means a mistake',
          text: 'If your measurements give an efficiency above 100 %, something is wrong. No machine can deliver more work than it receives.',
        },
      ],
    },
  ],
  equations: [
    {
      name: 'Ideal MA (lever)',
      tex: '\\text{IMA} = d_{\\text{effort}} / d_{\\text{load}}',
      where: 'distances from the fulcrum (m)',
    },
    {
      name: 'Actual MA',
      tex: '\\text{AMA} = F_{\\text{out}} / F_{\\text{in}}',
      where: 'measured forces (N)',
    },
    {
      name: 'Efficiency',
      tex: '\\eta = \\text{AMA} / \\text{IMA}',
      where: 'fraction of input work delivered',
    },
  ],
  diagram: {
    key: 'lever-classes',
    caption:
      'The three classes of lever, distinguished by whether the fulcrum, the load or the effort sits in the middle.',
  },
  applications: [
    {
      title: 'Accessible ramps',
      text: 'Wheelchair ramps are commonly limited to a 1 : 12 slope, an IMA of about 12, so a person can push themselves up comfortably.',
    },
    {
      title: 'Cranes',
      text: 'A crane’s block and tackle multiplies the hoist motor’s pull by the number of supporting rope falls.',
    },
    {
      title: 'Hand tools',
      text: 'Pliers and bolt cutters are class 1 levers with long handles and short jaws for a large mechanical advantage.',
    },
  ],
  related: {
    calculators: ['mechanical-advantage', 'torque'],
    simulations: ['inclined-plane'],
    articles: ['torque-and-rotational-motion', 'gears-and-gear-trains'],
  },
  quiz: [
    {
      question:
        'A lever has an effort arm of 2.0 m and a load arm of 0.5 m. What is its ideal mechanical advantage?',
      options: ['0.25', '2.5', '4', '1'],
      answer: 2,
      explanation: 'IMA = d_effort / d_load = 2.0 / 0.5 = 4.',
    },
    {
      question: 'Which of these is a class 3 lever?',
      options: ['Seesaw', 'Wheelbarrow', 'Tweezers', 'Crowbar'],
      answer: 2,
      explanation:
        'In tweezers the effort is applied between the hinge (fulcrum) and the tips (load).',
    },
    {
      question: 'A machine has an IMA of 5 and an AMA of 4. What is its efficiency?',
      options: ['125 %', '80 %', '20 %', '45 %'],
      answer: 1,
      explanation: 'η = AMA / IMA = 4 / 5 = 0.8, or 80 %.',
    },
  ],
};

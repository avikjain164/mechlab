import type { Article } from '../types';

export const article: Article = {
  slug: 'work-energy-and-power',
  title: 'Work, Energy and Power',
  subject: 'classical-mechanics',
  readingMinutes: 7,
  summary:
    'How forces transfer energy, why the total energy of a system is conserved, and how quickly machines can deliver it.',
  sections: [
    {
      id: 'work',
      heading: 'Work: force through a distance',
      blocks: [
        {
          type: 'p',
          text: 'In physics, a force does work when it moves something along the direction it pushes. For a constant force at angle $\\theta$ to the displacement $d$:',
        },
        { type: 'eq', tex: 'W = F\\,d\\,\\cos\\theta' },
        {
          type: 'list',
          items: [
            'Positive work ($\\theta < 90^\\circ$) adds energy, as when you push a cart forward.',
            'Zero work ($\\theta = 90^\\circ$): carrying a bag at constant height does no work on it.',
            'Negative work ($\\theta > 90^\\circ$) removes energy, as friction does on a sliding box.',
          ],
        },
        { type: 'p', text: 'Work is measured in joules: $1\\,\\mathrm{J} = 1\\,\\mathrm{N\\,m}$.' },
      ],
    },
    {
      id: 'kinetic-potential',
      heading: 'Kinetic and potential energy',
      blocks: [
        {
          type: 'p',
          text: 'Kinetic energy is the energy of motion, $KE = \\tfrac12 m v^2$. Because speed is squared, doubling speed quadruples kinetic energy, which is why stopping distances grow so quickly with speed.',
        },
        {
          type: 'p',
          text: 'Gravitational potential energy, $PE = m g h$, is the work done lifting an object against gravity. The height $h$ is measured from a reference level you choose; only changes in PE matter.',
        },
      ],
    },
    {
      id: 'conservation',
      heading: 'Conservation of energy',
      blocks: [
        {
          type: 'p',
          text: 'Energy cannot be created or destroyed, only transformed. If friction and air resistance are negligible, the sum of kinetic and potential energy stays constant:',
        },
        { type: 'eq', tex: '\\tfrac12 m v_1^2 + m g h_1 = \\tfrac12 m v_2^2 + m g h_2' },
        {
          type: 'example',
          title: 'A dropped ball',
          problem:
            'A ball is dropped from 5 m. How fast is it moving just before it hits the ground?',
          steps: [
            'All PE becomes KE: $m g h = \\tfrac12 m v^2$',
            'Mass cancels: $v = \\sqrt{2 g h} = \\sqrt{2(9.81)(5)}$',
          ],
          answer: '$v \\approx 9.90\\,\\mathrm{m/s}$, whatever the ball’s mass.',
        },
        {
          type: 'callout',
          title: 'The work–energy theorem',
          text: 'The net work done on an object equals its change in kinetic energy: $W_{\\text{net}} = \\Delta KE$. Brakes stop a car by doing negative work that turns kinetic energy into heat.',
        },
      ],
    },
    {
      id: 'power',
      heading: 'Power: the rate of doing work',
      blocks: [
        {
          type: 'p',
          text: 'Two people can lift the same box to the same shelf, doing the same work, but the faster one uses more power. Power is work per unit time, measured in watts ($1\\,\\mathrm{W} = 1\\,\\mathrm{J/s}$):',
        },
        { type: 'eq', tex: 'P = \\frac{W}{t} = F\\,v\\cos\\theta' },
        {
          type: 'example',
          title: 'Lifting a load',
          problem: 'A 50 kg load is lifted 2 m in 4 s at steady speed. What power is needed?',
          steps: ['$W = m g h = (50)(9.81)(2) = 981\\,\\mathrm{J}$', '$P = W/t = 981 / 4$'],
          answer: '$P \\approx 245\\,\\mathrm{W}$ (about one-third of a horsepower, 745.7 W).',
        },
      ],
    },
  ],
  equations: [
    {
      name: 'Work',
      tex: 'W = F d \\cos\\theta',
      where: 'F: force (N), d: displacement (m), θ: angle between them',
    },
    { name: 'Kinetic energy', tex: 'KE = \\tfrac12 m v^2', where: 'm: mass (kg), v: speed (m/s)' },
    {
      name: 'Potential energy',
      tex: 'PE = m g h',
      where: 'h: height above the reference level (m)',
    },
    { name: 'Power', tex: 'P = W / t', where: 'P: power (W), t: time (s)' },
  ],
  diagram: {
    key: 'energy-bars',
    caption:
      'A ball dropped from rest: as it falls, potential energy turns into kinetic energy while the total stays constant.',
  },
  applications: [
    {
      title: 'Roller coasters',
      text: 'The first hill stores the potential energy that powers the whole ride; no later hill can be higher (minus friction losses).',
    },
    {
      title: 'Regenerative braking',
      text: 'Electric cars use their motors as generators when slowing, recovering kinetic energy as stored electrical energy instead of heat.',
    },
    {
      title: 'Sizing motors',
      text: 'An elevator motor is sized by power: lifting a 1000 kg car at 2 m/s needs at least 19.6 kW, before losses.',
    },
  ],
  related: {
    calculators: ['work-energy', 'mechanical-power'],
    simulations: ['projectile', 'spring'],
    articles: ['newtons-laws-of-motion', 'laws-of-thermodynamics'],
  },
  quiz: [
    {
      question:
        'You carry a box horizontally at constant height and speed. How much work does the upward force of your arms do on the box?',
      options: [
        'Zero',
        'Its weight times the distance walked',
        'Its mass times the distance walked',
        'It depends on your walking speed',
      ],
      answer: 0,
      explanation:
        'The upward force is perpendicular to the horizontal displacement, so W = Fd cos 90° = 0.',
    },
    {
      question: 'If a car’s speed doubles, its kinetic energy…',
      options: ['doubles', 'quadruples', 'halves', 'stays the same'],
      answer: 1,
      explanation: 'KE = ½mv². Doubling v multiplies v² by four.',
    },
    {
      question: 'A 60 kg climber gains 10 m of height in 20 s. What is the minimum average power?',
      options: ['30 W', '294 W', '600 W', '5886 W'],
      answer: 1,
      explanation: 'W = mgh = 60 × 9.81 × 10 = 5886 J; P = 5886 J / 20 s ≈ 294 W.',
    },
  ],
};

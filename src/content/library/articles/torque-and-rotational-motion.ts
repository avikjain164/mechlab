import type { Article } from '../types';

export const article: Article = {
  slug: 'torque-and-rotational-motion',
  title: 'Torque and Rotational Motion',
  subject: 'mechanical-systems',
  readingMinutes: 7,
  summary:
    'Torque as the rotational version of force, balancing torques, angular kinematics, and how mass distribution (moment of inertia) resists spinning up.',
  sections: [
    {
      id: 'torque',
      heading: 'Torque: the turning effect of a force',
      blocks: [
        {
          type: 'p',
          text: 'A force makes something rotate only if it acts away from the pivot. Torque measures this turning effect. For a force $F$ applied at distance $r$ from the pivot, at angle $\\theta$ to the lever arm:',
        },
        { type: 'eq', tex: '\\tau = r F \\sin\\theta' },
        {
          type: 'p',
          text: 'Equivalently, torque is force times the moment arm, the perpendicular distance from the pivot to the force’s line of action. Torque is measured in newton-metres (N·m).',
        },
      ],
    },
    {
      id: 'equilibrium',
      heading: 'Rotational equilibrium',
      blocks: [
        {
          type: 'p',
          text: 'An object does not start rotating when the clockwise and counter-clockwise torques about any point balance: $\\sum \\tau = 0$.',
        },
        {
          type: 'example',
          title: 'Balancing a seesaw',
          problem:
            'A 30 kg child sits 2.0 m from a seesaw’s pivot. Where must a 40 kg child sit on the other side to balance it?',
          steps: ['Weights cancel $g$: $30 \\times 2.0 = 40 \\times d$', '$d = 60 / 40$'],
          answer: '$d = 1.5\\,\\mathrm{m}$ from the pivot.',
        },
      ],
    },
    {
      id: 'angular',
      heading: 'Angular quantities',
      blocks: [
        {
          type: 'p',
          text: 'Rotation uses angle $\\theta$ (radians), angular velocity $\\omega$ (rad/s) and angular acceleration $\\alpha$ (rad/s²). One revolution is $2\\pi$ rad, so 60 rpm equals $2\\pi$ rad/s. A point at radius $r$ moves at $v = \\omega r$.',
        },
        {
          type: 'p',
          text: 'With constant angular acceleration, the familiar kinematics equations carry over directly:',
        },
        {
          type: 'eq',
          tex: '\\omega = \\omega_0 + \\alpha t \\qquad \\theta = \\omega_0 t + \\tfrac12 \\alpha t^2',
        },
      ],
    },
    {
      id: 'inertia',
      heading: 'Moment of inertia: Newton’s second law for rotation',
      blocks: [
        {
          type: 'p',
          text: 'Torque causes angular acceleration, just as force causes linear acceleration. The rotational equivalent of mass is the moment of inertia $I$, which depends on how far the mass sits from the axis:',
        },
        { type: 'eq', tex: '\\sum \\tau = I \\alpha' },
        {
          type: 'list',
          items: [
            'Solid disc about its centre: $I = \\tfrac12 M R^2$.',
            'Thin ring about its centre: $I = M R^2$, twice as hard to spin up for the same mass and radius.',
          ],
        },
        {
          type: 'example',
          title: 'Spinning up a disc',
          problem:
            'A 2.0 kg solid disc of radius 0.10 m feels a torque of 0.050 N·m. What is its angular acceleration?',
          steps: [
            '$I = \\tfrac12 (2.0)(0.10)^2 = 0.010\\,\\mathrm{kg\\,m^2}$',
            '$\\alpha = \\tau / I = 0.050 / 0.010$',
          ],
          answer: '$\\alpha = 5.0\\,\\mathrm{rad/s^2}$.',
        },
      ],
    },
  ],
  equations: [
    {
      name: 'Torque',
      tex: '\\tau = r F \\sin\\theta',
      where: 'r: distance from pivot (m), F: force (N), θ: angle between them',
    },
    {
      name: 'Rotational second law',
      tex: '\\sum \\tau = I \\alpha',
      where: 'I: moment of inertia (kg·m²), α: angular acceleration (rad/s²)',
    },
    {
      name: 'Angular velocity',
      tex: '\\omega = \\omega_0 + \\alpha t',
      where: 'ω: angular velocity (rad/s)',
    },
    {
      name: 'Tangential speed',
      tex: 'v = \\omega r',
      where: 'v: speed of a point at radius r (m/s)',
    },
  ],
  diagram: {
    key: 'wrench-torque',
    caption:
      'A wrench turning a bolt: only the force component perpendicular to the handle produces torque.',
  },
  applications: [
    {
      title: 'Torque specifications',
      text: 'Engine bolts are tightened to a specified torque with a torque wrench, which sets the clamping force without over-stretching the bolt.',
    },
    {
      title: 'Flywheels',
      text: 'Flywheels put most of their mass at the rim to maximise moment of inertia, smoothing out the speed of engines and presses.',
    },
    {
      title: 'Figure skating',
      text: 'A skater pulling in their arms reduces their moment of inertia; with angular momentum Iω conserved, they spin faster.',
    },
  ],
  related: {
    calculators: ['torque', 'rotational-motion'],
    simulations: ['gears'],
    articles: ['simple-machines', 'gears-and-gear-trains'],
  },
  quiz: [
    {
      question:
        'A 50 N force is applied perpendicular to a wrench, 0.40 m from the bolt. What is the torque?',
      options: ['125 N·m', '20 N·m', '50 N·m', '0.008 N·m'],
      answer: 1,
      explanation: 'τ = rF sin 90° = 0.40 × 50 = 20 N·m.',
    },
    {
      question: 'A wheel turns at 120 rpm. What is its angular velocity?',
      options: ['2π rad/s', '4π rad/s', '120 rad/s', '60π rad/s'],
      answer: 1,
      explanation: '120 rpm = 2 revolutions per second = 2 × 2π = 4π rad/s.',
    },
    {
      question:
        'A solid disc and a thin ring have the same mass and radius. Which is harder to spin up?',
      options: ['The solid disc', 'The ring', 'They are equally hard', 'It depends on the speed'],
      answer: 1,
      explanation:
        'The ring has I = MR², twice the disc’s ½MR², because all of its mass is far from the axis.',
    },
  ],
};

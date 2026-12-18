import type { Article } from '../types';

export const article: Article = {
  slug: 'newtons-laws-of-motion',
  title: "Newton's Laws of Motion",
  subject: 'classical-mechanics',
  readingMinutes: 7,
  summary:
    'The three laws that connect force, mass and motion, and how free-body diagrams turn them into a reliable method for solving problems.',
  sections: [
    {
      id: 'first-law',
      heading: 'The first law: inertia',
      blocks: [
        {
          type: 'p',
          text: 'An object at rest stays at rest, and an object in motion keeps moving in a straight line at constant speed, unless a net external force acts on it. This resistance to changes in motion is called inertia, and mass is its measure.',
        },
        {
          type: 'p',
          text: 'The law surprises people because everyday objects slow down on their own. They do not: friction and air resistance are forces acting on them. A puck on smooth ice glides much farther because those forces are much smaller.',
        },
        {
          type: 'callout',
          title: 'Constant velocity means zero net force',
          text: 'A car cruising at a steady 100 km/h on a straight road has balanced forces: the drive force from the tyres exactly cancels drag and rolling resistance. Zero net force does not mean zero motion.',
        },
      ],
    },
    {
      id: 'second-law',
      heading: 'The second law: force, mass and acceleration',
      blocks: [
        {
          type: 'p',
          text: 'When the forces on an object do not cancel, it accelerates. The acceleration is proportional to the net force and inversely proportional to the mass:',
        },
        { type: 'eq', tex: '\\sum \\vec{F} = m\\,\\vec{a}', caption: 'Newton’s second law' },
        {
          type: 'p',
          text: 'Force and acceleration are vectors, so the law applies separately along each direction. One newton is the force that gives 1 kg an acceleration of $1\\,\\mathrm{m/s^2}$, so $1\\,\\mathrm{N} = 1\\,\\mathrm{kg\\,m/s^2}$.',
        },
        {
          type: 'example',
          title: 'Accelerating a car',
          problem: 'A 1200 kg car speeds up at $2.5\\,\\mathrm{m/s^2}$. What net force acts on it?',
          steps: ['$\\sum F = m a$', '$\\sum F = (1200\\,\\mathrm{kg})(2.5\\,\\mathrm{m/s^2})$'],
          answer: '$\\sum F = 3000\\,\\mathrm{N}$ in the direction of the acceleration.',
        },
      ],
    },
    {
      id: 'third-law',
      heading: 'The third law: action and reaction',
      blocks: [
        {
          type: 'p',
          text: 'Forces always come in pairs. If object A pushes on object B, then B pushes back on A with a force of equal size in the opposite direction. The two forces act on different objects, so they never cancel each other.',
        },
        {
          type: 'list',
          items: [
            'Walking: your foot pushes backward on the ground; the ground pushes you forward.',
            'Rockets: the engine pushes exhaust gas backward; the gas pushes the rocket forward, even in empty space.',
            'Gravity: Earth pulls a falling apple down, and the apple pulls Earth up just as hard. Earth’s huge mass makes its acceleration far too small to notice.',
          ],
        },
      ],
    },
    {
      id: 'free-body-diagrams',
      heading: 'Free-body diagrams',
      blocks: [
        {
          type: 'p',
          text: 'A free-body diagram isolates one object and shows every force acting on it as an arrow. It turns Newton’s laws into a step-by-step method:',
        },
        {
          type: 'list',
          ordered: true,
          items: [
            'Choose the object and draw it on its own.',
            'Draw every force acting ON it: weight, normal force, friction, tension, applied forces.',
            'Choose axes, usually along and perpendicular to the motion.',
            'Apply $\\sum F = m a$ along each axis and solve.',
          ],
        },
        {
          type: 'example',
          title: 'Pushing a box across a floor',
          problem:
            'A 20 kg box is pushed horizontally with 100 N. The coefficient of kinetic friction is 0.30. Find its acceleration.',
          steps: [
            'Vertical: no acceleration, so $N = mg = (20)(9.81) = 196.2\\,\\mathrm{N}$',
            'Friction: $f = \\mu_k N = 0.30 \\times 196.2 = 58.86\\,\\mathrm{N}$',
            'Horizontal: $\\sum F = 100 - 58.86 = 41.14\\,\\mathrm{N}$',
            '$a = \\sum F / m = 41.14 / 20$',
          ],
          answer: '$a \\approx 2.06\\,\\mathrm{m/s^2}$ in the direction of the push.',
        },
        {
          type: 'callout',
          title: 'Mass is not weight',
          text: 'Mass (kg) is the amount of matter and does not change from place to place. Weight is a force, $W = mg$, measured in newtons. An astronaut’s mass is the same on the Moon, but their weight is about one-sixth as large.',
        },
      ],
    },
  ],
  equations: [
    {
      name: 'Second law',
      tex: '\\sum \\vec F = m\\vec a',
      where: 'F: force (N), m: mass (kg), a: acceleration (m/s²)',
    },
    { name: 'Weight', tex: 'W = m g', where: 'g ≈ 9.81 m/s² near Earth’s surface' },
    {
      name: 'Kinetic friction',
      tex: 'f_k = \\mu_k N',
      where: 'μₖ: coefficient of kinetic friction, N: normal force (N)',
    },
  ],
  diagram: {
    key: 'free-body',
    caption:
      'Free-body diagram of the pushed box: applied force, friction, weight and the normal force from the floor.',
  },
  applications: [
    {
      title: 'Vehicle safety',
      text: 'Seatbelts and crumple zones lengthen the time over which a passenger stops, which lowers the force needed to change their momentum.',
    },
    {
      title: 'Rocket propulsion',
      text: 'Rockets work by the third law: pushing mass backward produces an equal forward force, with no air needed to push against.',
    },
    {
      title: 'Elevators',
      text: 'A bathroom scale reads more as an elevator accelerates upward, because the floor must supply extra normal force to accelerate you.',
    },
  ],
  related: {
    calculators: ['work-energy', 'mechanical-power'],
    simulations: ['inclined-plane'],
    articles: ['kinematics-and-projectile-motion', 'work-energy-and-power'],
  },
  quiz: [
    {
      question: 'A 5 kg cart experiences a net force of 20 N. What is its acceleration?',
      options: ['0.25 m/s²', '4 m/s²', '25 m/s²', '100 m/s²'],
      answer: 1,
      explanation: 'a = ΣF / m = 20 N / 5 kg = 4 m/s².',
    },
    {
      question:
        'A book rests on a table. Which force is the third-law partner of the book’s weight?',
      options: [
        'The normal force of the table on the book',
        'The gravitational pull of the book on Earth',
        'Friction between the book and the table',
        'The weight of the table',
      ],
      answer: 1,
      explanation:
        'The book’s weight is Earth pulling on the book, so its partner is the book pulling on Earth. The normal force also acts on the book, so it cannot be its third-law pair.',
    },
    {
      question:
        'A puck slides across frictionless ice at constant velocity. What is the net force on it?',
      options: [
        'Zero',
        'In the direction of motion',
        'Opposite to the motion',
        'Equal to its weight',
      ],
      answer: 0,
      explanation:
        'Constant velocity means zero acceleration, so by the second law the net force is zero.',
    },
  ],
};

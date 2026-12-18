import type { Article } from '../types';

export const article: Article = {
  slug: 'degrees-of-freedom-and-robot-arms',
  title: 'Degrees of Freedom and Robot Arms',
  subject: 'robotics-fundamentals',
  readingMinutes: 7,
  summary:
    'Links, joints and degrees of freedom, why industrial arms have six of them, and how forward kinematics locates a robot’s gripper.',
  sections: [
    {
      id: 'dof',
      heading: 'Links, joints and degrees of freedom',
      blocks: [
        {
          type: 'p',
          text: 'A robot arm is a chain of rigid links connected by joints. Each joint adds one way the arm can move, a degree of freedom (DOF):',
        },
        {
          type: 'list',
          items: [
            'Revolute joints rotate, like an elbow. The joint variable is an angle.',
            'Prismatic joints slide in a straight line, like a telescope. The joint variable is a distance.',
          ],
        },
        {
          type: 'p',
          text: 'A free rigid body in space has six degrees of freedom: three positions ($x, y, z$) and three orientations (roll, pitch, yaw). An object moving in a plane has three: $x$, $y$ and one rotation.',
        },
      ],
    },
    {
      id: 'why-six',
      heading: 'Why industrial arms have six',
      blocks: [
        {
          type: 'p',
          text: 'To place a tool at any position and point it in any direction, an arm needs at least six independent joints. Most industrial arms therefore have six revolute joints. Robots with fewer joints are simpler and cheaper but can only reach certain poses, while robots with seven can reach around obstacles in more than one way.',
        },
      ],
    },
    {
      id: 'forward-kinematics',
      heading: 'Forward kinematics',
      blocks: [
        {
          type: 'p',
          text: 'Forward kinematics answers: given the joint angles, where is the end of the arm? For a two-link arm moving in a plane, with link lengths $L_1$ and $L_2$ and joint angles $\\theta_1$ (from the horizontal) and $\\theta_2$ (relative to the first link):',
        },
        { type: 'eq', tex: 'x = L_1\\cos\\theta_1 + L_2\\cos(\\theta_1 + \\theta_2)' },
        { type: 'eq', tex: 'y = L_1\\sin\\theta_1 + L_2\\sin(\\theta_1 + \\theta_2)' },
        {
          type: 'example',
          title: 'Locating the gripper',
          problem:
            'An arm has $L_1 = 0.40$ m and $L_2 = 0.30$ m, with $\\theta_1 = 30^\\circ$ and $\\theta_2 = 45^\\circ$. Where is its end point?',
          steps: [
            '$x = 0.40\\cos 30^\\circ + 0.30\\cos 75^\\circ = 0.346 + 0.078$',
            '$y = 0.40\\sin 30^\\circ + 0.30\\sin 75^\\circ = 0.200 + 0.290$',
          ],
          answer: 'The end point is at $(0.424, 0.490)$ m.',
        },
      ],
    },
    {
      id: 'workspace',
      heading: 'Workspace and inverse kinematics',
      blocks: [
        {
          type: 'p',
          text: 'The workspace is every point the arm can reach. For a two-link planar arm with full joint rotation it is a ring: no farther than $L_1 + L_2$ from the base and no closer than $|L_1 - L_2|$.',
        },
        {
          type: 'p',
          text: 'The reverse question, “what angles put the gripper here?”, is inverse kinematics. It is harder: a point inside the workspace usually has two solutions (elbow up and elbow down), and points outside it have none.',
        },
      ],
    },
  ],
  equations: [
    {
      name: 'Forward kinematics (x)',
      tex: 'x = L_1\\cos\\theta_1 + L_2\\cos(\\theta_1+\\theta_2)',
      where: 'L: link lengths (m), θ: joint angles',
    },
    {
      name: 'Forward kinematics (y)',
      tex: 'y = L_1\\sin\\theta_1 + L_2\\sin(\\theta_1+\\theta_2)',
      where: 'two-link planar arm',
    },
    {
      name: 'Reach',
      tex: '|L_1 - L_2| \\le r \\le L_1 + L_2',
      where: 'r: distance from the base to the end point',
    },
  ],
  diagram: {
    key: 'two-link-arm',
    caption:
      'A two-link planar arm (L₁ = 0.40 m, L₂ = 0.30 m, θ₁ = 30°, θ₂ = 45°) drawn to scale, with the edges of its workspace.',
  },
  applications: [
    {
      title: 'Manufacturing',
      text: 'Six-axis arms weld, paint and assemble car bodies with repeatability better than a tenth of a millimetre.',
    },
    {
      title: 'Surgery',
      text: 'Surgical robots scale a surgeon’s hand motions down and filter tremor, working through small incisions.',
    },
    {
      title: 'Prosthetics',
      text: 'Powered prosthetic arms use the same joint and link models to coordinate elbow, wrist and hand motion.',
    },
  ],
  related: {
    calculators: ['torque', 'rotational-motion'],
    simulations: [],
    articles: ['actuators-sensors-and-control', 'torque-and-rotational-motion'],
  },
  quiz: [
    {
      question:
        'How many degrees of freedom are needed to position AND orient a tool anywhere in 3D space?',
      options: ['3', '4', '6', '8'],
      answer: 2,
      explanation: 'Three for position (x, y, z) plus three for orientation (roll, pitch, yaw).',
    },
    {
      question: 'A two-link planar arm has L₁ = 0.5 m and L₂ = 0.3 m. What is its maximum reach?',
      options: ['0.2 m', '0.5 m', '0.8 m', '0.15 m'],
      answer: 2,
      explanation: 'Fully stretched out, the reach is L₁ + L₂ = 0.8 m.',
    },
    {
      question: 'A prismatic joint allows…',
      options: [
        'rotation about an axis',
        'sliding along an axis',
        'both rotation and sliding',
        'no motion',
      ],
      answer: 1,
      explanation: 'Prismatic joints translate; revolute joints rotate.',
    },
  ],
};

import type { Article } from '../types';

export const article: Article = {
  slug: 'kinematics-and-projectile-motion',
  title: 'Kinematics and Projectile Motion',
  subject: 'classical-mechanics',
  readingMinutes: 7,
  summary:
    'Describing motion with position, velocity and acceleration, the four constant-acceleration equations, and why anything thrown follows a parabola.',
  sections: [
    {
      id: 'describing-motion',
      heading: 'Position, velocity and acceleration',
      blocks: [
        {
          type: 'p',
          text: 'Kinematics describes motion without asking what causes it. Position tells you where an object is, velocity how fast its position changes (and in which direction), and acceleration how fast its velocity changes.',
        },
        {
          type: 'p',
          text: 'Velocity and acceleration are vectors. A car going around a bend at a steady 50 km/h is accelerating, because its direction is changing even though its speed is not.',
        },
      ],
    },
    {
      id: 'constant-acceleration',
      heading: 'The constant-acceleration equations',
      blocks: [
        {
          type: 'p',
          text: 'When acceleration $a$ is constant, four equations link initial velocity $u$, final velocity $v$, displacement $s$ and time $t$. Each leaves out one variable, so pick the one that omits the quantity you do not know.',
        },
        { type: 'eq', tex: 'v = u + a t \\qquad s = u t + \\tfrac{1}{2} a t^2' },
        { type: 'eq', tex: 'v^2 = u^2 + 2 a s \\qquad s = \\tfrac{1}{2}(u + v)\\,t' },
        {
          type: 'example',
          title: 'A car pulling away',
          problem:
            'A car starts from rest and accelerates at $3\\,\\mathrm{m/s^2}$ for 4 s. How fast is it going, and how far has it travelled?',
          steps: [
            '$v = u + at = 0 + (3)(4) = 12\\,\\mathrm{m/s}$',
            '$s = ut + \\tfrac12 a t^2 = 0 + \\tfrac12(3)(4)^2$',
          ],
          answer: '$v = 12\\,\\mathrm{m/s}$ and $s = 24\\,\\mathrm{m}$.',
        },
      ],
    },
    {
      id: 'projectiles',
      heading: 'Projectiles: two motions at once',
      blocks: [
        {
          type: 'p',
          text: 'Once a ball leaves your hand, gravity is the only force on it (if air resistance is small). Gravity acts straight down, so the horizontal and vertical motions are independent:',
        },
        {
          type: 'list',
          items: [
            'Horizontally there is no force, so the velocity $v_x = v_0\\cos\\theta$ never changes.',
            'Vertically the acceleration is $-g$, so $v_y = v_0\\sin\\theta - g t$ falls steadily, passing through zero at the top.',
          ],
        },
        {
          type: 'p',
          text: 'Constant horizontal speed combined with steady vertical acceleration traces a parabola. Time is the link between the two motions: the ball moves sideways for exactly as long as it takes to rise and fall.',
        },
      ],
    },
    {
      id: 'range-height-time',
      heading: 'Range, height and flight time',
      blocks: [
        { type: 'p', text: 'For a launch from flat ground that lands at the same height:' },
        {
          type: 'eq',
          tex: 'T = \\frac{2 v_0 \\sin\\theta}{g} \\qquad H = \\frac{v_0^2 \\sin^2\\theta}{2 g} \\qquad R = \\frac{v_0^2 \\sin 2\\theta}{g}',
        },
        {
          type: 'p',
          text: 'Because $\\sin 2\\theta$ peaks at $2\\theta = 90^\\circ$, the range is greatest at a launch angle of $45^\\circ$, and complementary angles such as $30^\\circ$ and $60^\\circ$ land in the same place.',
        },
        {
          type: 'example',
          title: 'A kicked ball',
          problem:
            'A ball is kicked at 20 m/s at $30^\\circ$ above level ground. Find its flight time, maximum height and range.',
          steps: [
            '$T = 2(20)\\sin 30^\\circ / 9.81 = 2.04\\,\\mathrm{s}$',
            '$H = (20)^2 \\sin^2 30^\\circ / (2 \\times 9.81) = 5.10\\,\\mathrm{m}$',
            '$R = (20)^2 \\sin 60^\\circ / 9.81$',
          ],
          answer: '$R \\approx 35.3\\,\\mathrm{m}$.',
        },
        {
          type: 'callout',
          title: 'Air resistance',
          text: 'These equations ignore drag. A real baseball hit at 45 m/s travels far less than the ideal 200 m, and its best launch angle is lower than 45°. The ideal model is still the right starting point: it is exact in a vacuum and close for slow, dense objects.',
        },
      ],
    },
  ],
  equations: [
    {
      name: 'Velocity',
      tex: 'v = u + a t',
      where: 'u, v: initial and final velocity (m/s), a: acceleration (m/s²), t: time (s)',
    },
    { name: 'Displacement', tex: 's = u t + \\tfrac12 a t^2', where: 's: displacement (m)' },
    {
      name: 'Range on level ground',
      tex: 'R = \\dfrac{v_0^2 \\sin 2\\theta}{g}',
      where: 'v₀: launch speed, θ: launch angle, g: 9.81 m/s²',
    },
  ],
  diagram: {
    key: 'projectile',
    caption:
      'A projectile launched from a small height: the launch velocity, the parabolic path, the highest point H and the range R.',
  },
  applications: [
    {
      title: 'Sports',
      text: 'Basketball players use higher arcs because a steeper descent gives the ball a larger target through the hoop.',
    },
    {
      title: 'Firefighting',
      text: 'Fire crews angle water jets to reach the most distant point for a given pump pressure, close to the 45° ideal for short ranges.',
    },
    {
      title: 'Space launch',
      text: 'Rocket trajectories begin with the same kinematics; orbital speed is what happens when the ground curves away as fast as the craft falls.',
    },
  ],
  related: {
    calculators: ['projectile-motion'],
    simulations: ['projectile'],
    articles: ['newtons-laws-of-motion'],
  },
  quiz: [
    {
      question:
        'A ball is thrown horizontally from a cliff. Ignoring air resistance, what happens to its horizontal velocity as it falls?',
      options: [
        'It stays constant',
        'It increases',
        'It decreases',
        'It becomes zero at the bottom',
      ],
      answer: 0,
      explanation: 'No horizontal force acts on it, so the horizontal velocity cannot change.',
    },
    {
      question: 'From flat ground, which launch angle gives the greatest range?',
      options: ['30°', '45°', '60°', '90°'],
      answer: 1,
      explanation: 'Range is proportional to sin 2θ, which is largest when 2θ = 90°, so θ = 45°.',
    },
    {
      question: 'A car starts from rest and accelerates at 2 m/s² for 5 s. How far does it travel?',
      options: ['10 m', '25 m', '50 m', '5 m'],
      answer: 1,
      explanation: 's = ½at² = ½ × 2 × 5² = 25 m.',
    },
  ],
};

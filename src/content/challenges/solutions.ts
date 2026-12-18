import type { ChallengeSolution } from './types';

/**
 * Challenge answers and worked solutions. PRIVATE: import only from the local grader (lazy
 * chunk), tests and the database seed generator. Never import from UI modules.
 *
 * Every numeric answer is recomputed independently in `solutions.test.ts`.
 */
export const SOLUTIONS: readonly ChallengeSolution[] = [
  // ---------------- Classical mechanics ----------------
  {
    id: 'car-net-force',
    answer: { value: 3 },
    mistakes: [
      {
        value: 6_750_000,
        feedback: 'You multiplied force by mass. Acceleration is force divided by mass.',
      },
      { value: 1 / 3, feedback: 'That is mass ÷ force. Acceleration is $a = F/m$.' },
    ],
    steps: [
      '$a = \\Sigma F / m$',
      '$a = 4500\\ \\text{N} / 1500\\ \\text{kg} = 3.00\\ \\text{m/s}^2$',
    ],
    answerText: '3.00 m/s²',
  },
  {
    id: 'dropped-ball-time',
    answer: { value: Math.sqrt((2 * 20) / 9.81) },
    mistakes: [
      { value: (2 * 20) / 9.81, feedback: 'That is $t^2$. Take the square root to find $t$.' },
      {
        value: Math.sqrt(20 / 9.81),
        feedback: 'Check the factor of ½: $h = \\tfrac{1}{2}gt^2$, so $t = \\sqrt{2h/g}$.',
      },
    ],
    steps: [
      'From rest: $h = \\tfrac{1}{2} g t^2$, so $t = \\sqrt{2h/g}$',
      '$t = \\sqrt{2(20.0)/9.81} = \\sqrt{4.077} = 2.02\\ \\text{s}$',
    ],
    answerText: '2.02 s',
  },
  {
    id: 'collision-forces',
    answer: { option: 'b' },
    optionFeedback: {
      a: 'The truck does more damage because the car is lighter and accelerates more, but the forces themselves are equal.',
      c: 'Newton’s third law says the pair of forces is always equal in size.',
      d: 'Speeds change how large the force is, but not the fact that the two forces are equal and opposite.',
    },
    steps: [
      'The two forces are an action–reaction pair (Newton’s third law), so they are equal in size and opposite in direction.',
      'The car is damaged more because the same force gives its smaller mass a much larger acceleration: $a = F/m$.',
    ],
    answerText: 'They are equal in size and opposite in direction',
  },
  {
    id: 'launch-angle-range',
    answer: { option: 'b' },
    optionFeedback: {
      a: '30° and 60° give the same range as each other, but less than 45°.',
      c: '60° sends the projectile higher but not as far; it matches 30°.',
      d: 'Launched straight up, the projectile lands where it started.',
    },
    steps: [
      'On level ground, $R = v_0^2 \\sin(2\\theta)/g$.',
      '$\\sin(2\\theta)$ is largest (equal to 1) when $2\\theta = 90^\\circ$, so $\\theta = 45^\\circ$.',
    ],
    answerText: '45°',
  },
  {
    id: 'ramp-speed',
    answer: { value: Math.sqrt(2 * 9.81 * 5) },
    mistakes: [{ value: 2 * 9.81 * 5, feedback: 'That is $v^2$. Take the square root.' }],
    steps: [
      'Energy is conserved: $mgh = \\tfrac{1}{2}mv^2$, so the mass cancels and $v = \\sqrt{2gh}$.',
      '$v = \\sqrt{2(9.81)(5.0)} = \\sqrt{98.1} = 9.90\\ \\text{m/s}$',
    ],
    answerText: '9.90 m/s',
  },
  {
    id: 'hoist-power',
    answer: { value: (50 * 9.81 * 12) / 8 },
    mistakes: [
      {
        value: (50 * 12) / 8,
        feedback: 'The force needed is the load’s weight, $mg$, not its mass.',
      },
    ],
    steps: [
      'Work against gravity: $W = mgh = (50)(9.81)(12) = 5886\\ \\text{J}$',
      'Power: $P = W/t = 5886 / 8.0 = 736\\ \\text{W}$',
    ],
    answerText: '736 W',
  },
  {
    id: 'projectile-range',
    // R = v0² sin(2θ) / g, θ = 40°: sin 80° = 0.984808
    answer: { value: (25 ** 2 * Math.sin((80 * Math.PI) / 180)) / 9.81 },
    mistakes: [
      {
        value: (25 ** 2 * Math.sin((40 * Math.PI) / 180)) / 9.81,
        feedback: 'The range formula uses $\\sin(2\\theta)$, not $\\sin\\theta$.',
      },
    ],
    steps: [
      '$R = v_0^2 \\sin(2\\theta)/g$',
      '$R = (25)^2 \\sin 80^\\circ / 9.81 = 625 \\times 0.9848 / 9.81 = 62.7\\ \\text{m}$',
    ],
    answerText: '62.7 m',
  },
  {
    id: 'incline-friction',
    answer: { value: 9.81 * (0.5 - 0.2 * Math.cos(Math.PI / 6)) },
    mistakes: [
      {
        value: 9.81 * 0.5,
        feedback: 'That ignores friction. Subtract the friction force $\\mu_k mg\\cos\\theta$.',
      },
      {
        value: 9.81 * (0.5 - 0.2 * 0.5),
        feedback: 'The normal force on an incline is $mg\\cos\\theta$, not $mg\\sin\\theta$.',
      },
      {
        value: 9.81 * (0.5 - 0.2),
        feedback: 'Friction depends on the normal force $mg\\cos\\theta$, not on $mg$.',
      },
    ],
    steps: [
      'Along the slope: $ma = mg\\sin\\theta - \\mu_k mg\\cos\\theta$; the mass cancels.',
      '$a = g(\\sin\\theta - \\mu_k\\cos\\theta) = 9.81(0.500 - 0.20 \\times 0.866)$',
      '$a = 9.81 \\times 0.3268 = 3.21\\ \\text{m/s}^2$',
    ],
    answerText: '3.21 m/s²',
  },
  {
    id: 'spring-stops-block',
    answer: { value: 100 * Math.sqrt((2 * 3 ** 2) / 800) },
    mistakes: [
      {
        value: Math.sqrt((2 * 3 ** 2) / 800),
        feedback: 'That is in metres. The answer is asked for in centimetres.',
      },
      {
        value: 100 * ((2 * 3 ** 2) / 800),
        feedback: 'That is $x^2$ (in m², scaled). Take the square root.',
      },
    ],
    steps: [
      'Kinetic energy: $\\tfrac{1}{2}mv^2 = \\tfrac{1}{2}(2.0)(3.0)^2 = 9.0\\ \\text{J}$',
      'At maximum compression: $\\tfrac{1}{2}kx^2 = 9.0$, so $x = \\sqrt{2(9.0)/800} = 0.150\\ \\text{m}$',
      '$x = 15.0\\ \\text{cm}$',
    ],
    answerText: '15.0 cm',
  },

  // ---------------- Thermodynamics ----------------
  {
    id: 'kelvin-conversion',
    answer: { option: 'a' },
    optionFeedback: {
      b: 'That adds 273 instead of subtracting it. To go from kelvin to Celsius, subtract 273.15.',
      c: 'Check the sign: 300 K is above 273.15 K (0 °C), so it is above freezing.',
      d: 'Kelvin and Celsius degrees are the same size, but the scales start at different points.',
    },
    steps: [
      '$T(^\\circ\\text{C}) = T(\\text{K}) - 273.15 = 300 - 273.15 = 26.85 \\approx 27\\ ^\\circ\\text{C}$',
    ],
    answerText: '27 °C',
  },
  {
    id: 'heating-water',
    answer: { value: (2 * 4186 * 60) / 1000 },
    mistakes: [
      { value: 2 * 4186 * 60, feedback: 'That is in joules. Divide by 1000 for kilojoules.' },
    ],
    steps: [
      '$Q = mc\\Delta T = (2.0)(4186)(80 - 20)$',
      '$Q = 502\\,320\\ \\text{J} = 502\\ \\text{kJ}$',
    ],
    answerText: '502 kJ',
  },
  {
    id: 'second-law',
    answer: { option: 'b' },
    optionFeedback: {
      a: 'The second law says the opposite: heat flows on its own from hot to cold.',
      c: 'No engine creates energy; that would break the first law.',
      d: 'An isolated system’s entropy never decreases, but its temperature need not rise.',
    },
    steps: [
      'The second law (Kelvin–Planck statement): no cyclic engine can convert all the heat it absorbs into work. Some heat must always be rejected to a colder reservoir.',
    ],
    answerText: 'No heat engine can turn all of the heat it absorbs into work',
  },
  {
    id: 'first-law-gas',
    answer: { option: 'a' },
    optionFeedback: {
      b: 'Work done BY the gas takes energy out, so subtract it.',
      c: 'The gas gained more energy as heat than it lost as work, so its internal energy rose.',
      d: 'Heat added to the gas increases its energy; only the work is subtracted.',
    },
    steps: [
      'First law: $\\Delta U = Q - W$, where $W$ is work done by the gas.',
      '$\\Delta U = 500 - 200 = +300\\ \\text{J}$',
    ],
    answerText: '+300 J',
  },
  {
    id: 'carnot-limit',
    answer: { value: 100 * (1 - 300.15 / 800.15) },
    mistakes: [
      {
        value: 100 * (1 - 27 / 527),
        feedback: 'Carnot efficiency needs absolute temperatures. Convert to kelvin first.',
      },
      {
        value: 100 * (300.15 / 800.15),
        feedback: 'That is $T_C/T_H$. Efficiency is $1 - T_C/T_H$.',
      },
    ],
    steps: [
      '$T_H = 527 + 273.15 = 800.15\\ \\text{K}$, $T_C = 27 + 273.15 = 300.15\\ \\text{K}$',
      '$\\eta_\\text{max} = 1 - T_C/T_H = 1 - 300.15/800.15 = 0.625$',
      '$\\eta_\\text{max} = 62.5\\,\\%$',
    ],
    answerText: '62.5 %',
  },
  {
    id: 'ice-to-water',
    answer: { value: (0.5 * 2090 * 10 + 0.5 * 334_000 + 0.5 * 4186 * 20) / 1000 },
    mistakes: [
      {
        value: (0.5 * 2090 * 10 + 0.5 * 4186 * 20) / 1000,
        feedback: 'You skipped melting. The latent heat is the largest part.',
      },
      {
        value: 0.5 * 2090 * 10 + 0.5 * 334_000 + 0.5 * 4186 * 20,
        feedback: 'That is in joules. Divide by 1000 for kilojoules.',
      },
    ],
    steps: [
      'Warm the ice: $Q_1 = (0.50)(2090)(10) = 10\\,450\\ \\text{J}$',
      'Melt it: $Q_2 = (0.50)(334\\,000) = 167\\,000\\ \\text{J}$',
      'Warm the water: $Q_3 = (0.50)(4186)(20) = 41\\,860\\ \\text{J}$',
      'Total: $Q = 219\\,310\\ \\text{J} \\approx 219\\ \\text{kJ}$',
    ],
    answerText: '219 kJ',
  },

  // ---------------- Fluid mechanics ----------------
  {
    id: 'pressure-at-depth',
    answer: { value: (1000 * 9.81 * 10) / 1000 },
    mistakes: [
      { value: 1000 * 9.81 * 10, feedback: 'That is in pascals. Divide by 1000 for kilopascals.' },
    ],
    steps: [
      '$P = \\rho g h = (1000)(9.81)(10) = 98\\,100\\ \\text{Pa}$',
      '$P = 98.1\\ \\text{kPa}$',
    ],
    answerText: '98.1 kPa',
  },
  {
    id: 'rock-buoyancy',
    answer: { value: 1025 * 9.81 * 0.002 },
    mistakes: [
      {
        value: 1025 * 0.002,
        feedback: 'That is the mass of water displaced. Multiply by $g$ for its weight.',
      },
    ],
    steps: [
      'Buoyant force = weight of the displaced seawater: $F_b = \\rho g V$',
      '$F_b = (1025)(9.81)(0.0020) = 20.1\\ \\text{N}$',
    ],
    answerText: '20.1 N',
  },
  {
    id: 'steel-ship',
    answer: { option: 'a' },
    optionFeedback: {
      b: 'Steel’s mass doesn’t change in water. What changes is the upward buoyant force.',
      c: 'Water pressure acts on every surface, but it is greater lower down. That difference is buoyancy.',
      d: 'A ship floats at rest in harbour with its engines off.',
    },
    steps: [
      'An object floats when it can displace its own weight of water before it is fully submerged.',
      'The hull is mostly air, so the ship’s average density (steel plus air) is less than water’s.',
    ],
    answerText: 'Its hull encloses air, so its average density is less than water’s',
  },
  {
    id: 'floating-block',
    answer: { value: 60 },
    mistakes: [{ value: 40, feedback: 'That is the fraction above the surface.' }],
    steps: [
      'Floating: weight = buoyant force, so $\\rho_\\text{block} V g = \\rho_\\text{water} V_\\text{sub} g$',
      '$V_\\text{sub}/V = \\rho_\\text{block}/\\rho_\\text{water} = 600/1000 = 0.60 = 60\\,\\%$',
    ],
    answerText: '60 %',
  },
  {
    id: 'pipe-narrowing',
    answer: { value: 8 },
    mistakes: [
      {
        value: 4,
        feedback: 'Area depends on diameter squared, so halving the diameter quarters the area.',
      },
      { value: 0.5, feedback: 'The water speeds up in the narrow section, it doesn’t slow down.' },
    ],
    steps: [
      'Continuity: $v_2 = v_1 (A_1/A_2) = v_1 (d_1/d_2)^2$',
      '$v_2 = 2.0 \\times (10/5.0)^2 = 2.0 \\times 4 = 8.0\\ \\text{m/s}$',
    ],
    answerText: '8.0 m/s',
  },
  {
    id: 'bernoulli-pressure',
    answer: { value: (150_000 - 0.5 * 1000 * (6 ** 2 - 2 ** 2)) / 1000 },
    mistakes: [
      {
        value: (150_000 + 0.5 * 1000 * (6 ** 2 - 2 ** 2)) / 1000,
        feedback: 'Where the flow is faster, the pressure is lower, not higher.',
      },
    ],
    steps: [
      '$P_2 = P_1 - \\tfrac{1}{2}\\rho(v_2^2 - v_1^2)$',
      '$P_2 = 150\\,000 - \\tfrac{1}{2}(1000)(36 - 4) = 150\\,000 - 16\\,000 = 134\\,000\\ \\text{Pa}$',
      '$P_2 = 134\\ \\text{kPa}$',
    ],
    answerText: '134 kPa',
  },

  // ---------------- Mechanical systems ----------------
  {
    id: 'gear-output-speed',
    answer: { value: 400 },
    mistakes: [
      {
        value: 3600,
        feedback: 'The ratio was applied the wrong way: a larger driven gear turns more slowly.',
      },
    ],
    steps: [
      'Gear ratio: $GR = N_\\text{driven}/N_\\text{driver} = 45/15 = 3$',
      '$n_\\text{out} = n_\\text{in}/GR = 1200/3 = 400\\ \\text{rpm}$',
    ],
    answerText: '400 rpm',
  },
  {
    id: 'crowbar-effort',
    answer: { value: (600 * 0.1) / 0.9 },
    mistakes: [
      {
        value: (600 * 0.9) / 0.1,
        feedback: 'The arms are swapped: the long effort arm reduces the effort needed.',
      },
    ],
    steps: [
      'Moments about the fulcrum: $E \\times 0.90 = 600 \\times 0.10$',
      '$E = 60/0.90 = 66.7\\ \\text{N}$ (a mechanical advantage of 9)',
    ],
    answerText: '66.7 N',
  },
  {
    id: 'idler-gear',
    answer: { option: 'a' },
    optionFeedback: {
      b: 'The idler’s tooth count cancels out of the overall ratio, so speed and torque are unchanged.',
      c: 'The idler’s teeth appear in both stages and cancel, so the speed is unchanged.',
      d: 'Each extra external mesh reverses rotation, so the direction does change.',
    },
    steps: [
      'Overall ratio: $(N_\\text{idler}/N_\\text{driver})(N_\\text{driven}/N_\\text{idler}) = N_\\text{driven}/N_\\text{driver}$; the idler cancels.',
      'Each external mesh reverses direction, so adding one idler reverses the output.',
    ],
    answerText: 'Only its direction of rotation',
  },
  {
    id: 'gear-torque',
    answer: { value: 10 },
    mistakes: [
      { value: 0.4, feedback: 'A reduction gear multiplies torque; it doesn’t divide it.' },
    ],
    steps: [
      '$GR = 60/12 = 5$',
      '$\\tau_\\text{out} = \\tau_\\text{in} \\times GR = 2.0 \\times 5 = 10\\ \\text{N·m}$',
    ],
    answerText: '10.0 N·m',
  },
  {
    id: 'pulley-system',
    answer: { option: 'a' },
    optionFeedback: {
      b: 'The effort is right, but force is traded for distance: four segments must each shorten by 0.50 m.',
      c: 'With four supporting segments, the effort is a quarter of the load.',
      d: 'That divides the distance and multiplies the force, the opposite of what pulleys do here.',
    },
    steps: [
      'Ideal mechanical advantage = number of supporting segments = 4',
      'Effort: $800/4 = 200\\ \\text{N}$',
      'Rope pulled: $4 \\times 0.50 = 2.0\\ \\text{m}$ (work in = work out: $200 \\times 2.0 = 800 \\times 0.50$)',
    ],
    answerText: '200 N, pulling 2.0 m of rope',
  },
  {
    id: 'angled-wrench',
    answer: { value: 0.3 * 50 * 0.5 },
    mistakes: [
      {
        value: 0.3 * 50,
        feedback:
          'That assumes the force is perpendicular. At 30°, only $F\\sin 30^\\circ$ turns the bolt.',
      },
      {
        value: 0.3 * 50 * Math.cos(Math.PI / 6),
        feedback:
          'The angle is measured from the handle, so use $\\sin\\theta$, not $\\cos\\theta$.',
      },
    ],
    steps: [
      '$\\tau = rF\\sin\\theta = (0.30)(50)\\sin 30^\\circ$',
      '$\\tau = 15 \\times 0.5 = 7.50\\ \\text{N·m}$',
    ],
    answerText: '7.50 N·m',
  },
  {
    id: 'compound-train',
    answer: { value: 200 },
    mistakes: [
      {
        value: 600,
        feedback: 'That is after the first stage only. The second stage reduces speed again.',
      },
      { value: 16_200, feedback: 'The ratio was applied the wrong way: this train reduces speed.' },
    ],
    steps: [
      'Stage 1: $36/12 = 3$. Stage 2: $45/15 = 3$.',
      'Overall: $GR = 3 \\times 3 = 9$',
      '$n_\\text{out} = 1800/9 = 200\\ \\text{rpm}$',
    ],
    answerText: '200 rpm',
  },
  {
    id: 'ramp-efficiency',
    answer: { value: 80 },
    mistakes: [{ value: 31.25, feedback: 'That is effort ÷ load. Efficiency is AMA ÷ IMA.' }],
    steps: [
      'Actual mechanical advantage: $AMA = 400/125 = 3.2$',
      'Ideal mechanical advantage: $IMA = 4.0/1.0 = 4.0$',
      'Efficiency: $3.2/4.0 = 0.80 = 80\\,\\%$',
    ],
    answerText: '80 %',
  },
  {
    id: 'flywheel-revolutions',
    answer: { value: 25 },
    mistakes: [
      {
        value: 50,
        feedback:
          'That uses the final speed for the whole time. The speed rose from zero, so use the average.',
      },
    ],
    steps: [
      '$600\\ \\text{rpm} = 10\\ \\text{rev/s}$; average speed $= (0 + 10)/2 = 5\\ \\text{rev/s}$',
      'Revolutions $= 5 \\times 5.0 = 25\\ \\text{rev}$',
    ],
    answerText: '25 rev',
  },

  // ---------------- Materials science ----------------
  {
    id: 'rod-stress',
    answer: { value: 200 },
    mistakes: [{ value: 0.2, feedback: 'Convert the load to newtons: 10 kN = 10 000 N.' }],
    steps: [
      '$\\sigma = F/A = 10\\,000\\ \\text{N} / 50\\ \\text{mm}^2 = 200\\ \\text{N/mm}^2$',
      '$\\sigma = 200\\ \\text{MPa}$',
    ],
    answerText: '200 MPa',
  },
  {
    id: 'spring-force-basic',
    answer: { value: 20 },
    mistakes: [{ value: 8000, feedback: 'Hooke’s law multiplies: $F = kx$.' }],
    steps: ['$F = kx = (400)(0.050) = 20.0\\ \\text{N}$'],
    answerText: '20.0 N',
  },
  {
    id: 'brittle-material',
    answer: { option: 'b' },
    optionFeedback: {
      a: 'Copper is very ductile; it is drawn into wire.',
      c: 'Mild steel is ductile at room temperature and bends a long way before breaking.',
      d: 'Aluminium alloys are ductile; they are rolled into foil and cans.',
    },
    steps: [
      'Glass fractures with almost no plastic deformation, the definition of brittle failure. The metals listed are all ductile at room temperature.',
    ],
    answerText: 'Glass',
  },
  {
    id: 'wire-stretch',
    answer: { value: (100e6 / 200e9) * 2000 },
    mistakes: [
      {
        value: (100e6 / 200e9) * 2,
        feedback: 'That is in metres. The answer is asked for in millimetres.',
      },
    ],
    steps: [
      'Strain: $\\varepsilon = \\sigma/E = 100 \\times 10^6 / 200 \\times 10^9 = 5.0 \\times 10^{-4}$',
      'Extension: $\\Delta L = \\varepsilon L = (5.0 \\times 10^{-4})(2000\\ \\text{mm}) = 1.00\\ \\text{mm}$',
    ],
    answerText: '1.00 mm',
  },
  {
    id: 'tie-rod-index',
    answer: { option: 'b' },
    optionFeedback: {
      a: 'A high E alone could come with a high density, making the rod heavy for its stiffness.',
      c: 'That ranks resistance to yielding, not to stretching.',
      d: 'Low density matters, but only in combination with stiffness.',
    },
    steps: [
      'Stretch: $\\delta = FL/(AE)$. Mass: $m = \\rho A L$, so $A = m/(\\rho L)$.',
      'Substituting: $\\delta = F L^2 / (m\\,E/\\rho)$. For a given mass, stretch is smallest when $E/\\rho$ is largest.',
    ],
    answerText: 'Specific stiffness E/ρ',
  },
  {
    id: 'bar-yield-load',
    answer: { value: (250 * Math.PI * 5 ** 2) / 1000 },
    mistakes: [
      {
        value: (250 * Math.PI * 10 ** 2) / 1000,
        feedback: 'Use the radius (5 mm), not the diameter, in $A = \\pi r^2$.',
      },
      {
        value: 250 * Math.PI * 5 ** 2,
        feedback: 'That is in newtons. Divide by 1000 for kilonewtons.',
      },
    ],
    steps: [
      'Area: $A = \\pi r^2 = \\pi (5.0\\ \\text{mm})^2 = 78.5\\ \\text{mm}^2$',
      'Load: $F = \\sigma_y A = 250\\ \\text{N/mm}^2 \\times 78.5\\ \\text{mm}^2 = 19\\,600\\ \\text{N}$',
      '$F = 19.6\\ \\text{kN}$',
    ],
    answerText: '19.6 kN',
  },

  // ---------------- Robotics fundamentals ----------------
  {
    id: 'planar-dof',
    answer: { option: 'c' },
    optionFeedback: {
      a: 'Sliding in two directions already uses two degrees of freedom, and it can also rotate.',
      b: 'Don’t forget that the object can also rotate in the plane.',
      d: 'Six is for a body moving freely in three dimensions.',
    },
    steps: [
      'In a plane, a rigid body can move in $x$ and $y$ and rotate about an axis perpendicular to the plane: three degrees of freedom.',
    ],
    answerText: '3',
  },
  {
    id: 'arm-reach',
    answer: { value: 0.7 },
    mistakes: [{ value: 0.2, feedback: 'That is the minimum reach, $|L_1 - L_2|$.' }],
    steps: ['Fully extended: $r_\\text{max} = L_1 + L_2 = 0.45 + 0.25 = 0.70\\ \\text{m}$'],
    answerText: '0.70 m',
  },
  {
    id: 'encoder-gearbox',
    answer: { value: 360 / (500 * 20) },
    mistakes: [
      {
        value: 360 / 500,
        feedback:
          'That is the motor shaft’s resolution. The gearbox divides it by 20 at the joint.',
      },
    ],
    steps: [
      'Counts per joint revolution: $500 \\times 20 = 10\\,000$',
      'Resolution: $360^\\circ / 10\\,000 = 0.036^\\circ$',
    ],
    answerText: '0.036°',
  },
  {
    id: 'joint-torque',
    answer: { value: 0.25 * 50 * 0.8 },
    mistakes: [
      {
        value: 0.25 * 50,
        feedback: 'That is the ideal torque. An 80 % efficient gearbox delivers 80 % of it.',
      },
      { value: (0.25 / 50) * 0.8, feedback: 'A reduction gearbox multiplies torque.' },
    ],
    steps: [
      'Ideal: $0.25 \\times 50 = 12.5\\ \\text{N·m}$',
      'With losses: $12.5 \\times 0.80 = 10.0\\ \\text{N·m}$',
    ],
    answerText: '10.0 N·m',
  },
  {
    id: 'steady-state-error',
    answer: { option: 'b' },
    optionFeedback: {
      a: 'Derivative action damps fast changes; it does nothing about a constant error.',
      c: 'A smaller proportional gain makes the remaining error larger.',
      d: 'Without feedback, nothing corrects the error at all.',
    },
    steps: [
      'With proportional-only control, a constant load needs a constant command, which needs a constant error.',
      'The integral term keeps growing while any error remains, so it can supply that command with zero error.',
    ],
    answerText: 'An integral term',
  },
  {
    id: 'arm-forward-kinematics',
    answer: { value: 0.5 * Math.cos(Math.PI / 3) + 0.4 * Math.cos((15 * Math.PI) / 180) },
    mistakes: [
      {
        value: 0.5 * Math.cos(Math.PI / 3) + 0.4 * Math.cos((-45 * Math.PI) / 180),
        feedback:
          '$\\theta_2$ is relative to link 1, so link 2 points at $\\theta_1 + \\theta_2 = 15^\\circ$.',
      },
    ],
    steps: [
      '$x = L_1\\cos\\theta_1 + L_2\\cos(\\theta_1 + \\theta_2)$',
      '$x = 0.50\\cos 60^\\circ + 0.40\\cos 15^\\circ = 0.250 + 0.386$',
      '$x = 0.636\\ \\text{m}$',
    ],
    answerText: '0.636 m',
  },
];

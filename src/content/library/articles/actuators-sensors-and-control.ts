import type { Article } from '../types';

export const article: Article = {
  slug: 'actuators-sensors-and-control',
  title: 'Actuators, Sensors and Feedback Control',
  subject: 'robotics-fundamentals',
  readingMinutes: 7,
  summary:
    'The motors that move robots, the sensors that measure them, and the feedback loops (including PID control) that keep them on target.',
  sections: [
    {
      id: 'actuators',
      heading: 'Actuators: making things move',
      blocks: [
        {
          type: 'list',
          items: [
            'Electric motors are the most common. DC and brushless motors spin fast with modest torque, so they usually drive a gearbox. Stepper motors move in fixed steps. Servo motors include a sensor and controller to hold a commanded position.',
            'Hydraulic actuators use pressurised oil for very large forces, as in excavators and heavy industrial robots.',
            'Pneumatic actuators use compressed air. They are fast, light and naturally springy, which suits grippers.',
          ],
        },
        {
          type: 'p',
          text: 'Motors trade torque for speed through gearing, just like any gear train: a 50 : 1 gearbox multiplies torque by about 50 and divides speed by 50.',
        },
      ],
    },
    {
      id: 'sensors',
      heading: 'Sensors: measuring the world',
      blocks: [
        {
          type: 'list',
          items: [
            'Encoders measure joint angle or wheel rotation by counting marks on a disc.',
            'Inertial measurement units (IMUs) combine accelerometers and gyroscopes to sense tilt and rotation.',
            'Force and torque sensors let a robot feel contact, essential for safe work alongside people.',
            'Cameras and lidar build a picture of the surroundings.',
          ],
        },
        {
          type: 'example',
          title: 'Encoder resolution',
          problem:
            'An encoder produces 1024 counts per revolution. What is the smallest angle it can detect?',
          steps: ['$\\Delta\\theta = 360^\\circ / 1024$'],
          answer:
            '$\\Delta\\theta \\approx 0.35^\\circ$. Reading both channels of a quadrature encoder gives 4096 counts, or about $0.088^\\circ$.',
        },
      ],
    },
    {
      id: 'open-closed',
      heading: 'Open-loop and closed-loop control',
      blocks: [
        {
          type: 'p',
          text: 'Open-loop control sends a command and hopes for the best: a toaster runs for a set time regardless of how brown the bread is. Closed-loop (feedback) control measures the result, compares it with the target, and corrects the difference, which is the error:',
        },
        { type: 'eq', tex: 'e(t) = r(t) - y(t)' },
        {
          type: 'p',
          text: 'Here $r$ is the setpoint (what you want) and $y$ is the measured output (what you have). Feedback makes systems accurate even when loads change or parts wear.',
        },
      ],
    },
    {
      id: 'pid',
      heading: 'PID control',
      blocks: [
        { type: 'p', text: 'The most widely used feedback controller combines three terms:' },
        { type: 'eq', tex: 'u(t) = K_p\\,e(t) + K_i \\int_0^t e\\,d\\tau + K_d\\,\\frac{de}{dt}' },
        {
          type: 'list',
          items: [
            'Proportional: pushes harder the bigger the error is right now.',
            'Integral: accumulates past error and removes any steady offset that remains.',
            'Derivative: reacts to how fast the error is changing, damping overshoot.',
          ],
        },
        {
          type: 'callout',
          title: 'Tuning trade-offs',
          text: 'A high proportional gain responds quickly but overshoots and oscillates; too much integral gain causes slow, large swings. Tuning balances speed, overshoot and stability.',
        },
      ],
    },
  ],
  equations: [
    { name: 'Error', tex: 'e = r - y', where: 'r: setpoint, y: measured output' },
    {
      name: 'PID control law',
      tex: 'u = K_p e + K_i\\!\\int e\\,dt + K_d\\,\\dot e',
      where: 'u: actuator command, K: tuning gains',
    },
    {
      name: 'Encoder resolution',
      tex: '\\Delta\\theta = 360^\\circ / N_{\\text{counts}}',
      where: 'N: counts per revolution',
    },
  ],
  diagram: {
    key: 'feedback-loop',
    caption:
      'A closed feedback loop: the controller compares the setpoint with the sensor’s measurement and drives the actuator to remove the error.',
  },
  applications: [
    {
      title: 'Cruise control',
      text: 'A car’s cruise control measures speed and adjusts the throttle to hold the setpoint up hills and down.',
    },
    {
      title: 'Thermostats',
      text: 'A heating system compares room temperature with the setpoint and switches the heater to close the gap.',
    },
    {
      title: 'Drones',
      text: 'Quadcopters run feedback loops hundreds of times per second, using IMU data to keep level in gusty wind.',
    },
  ],
  related: {
    calculators: ['gear-ratio', 'mechanical-power'],
    simulations: ['spring'],
    articles: ['degrees-of-freedom-and-robot-arms'],
  },
  quiz: [
    {
      question:
        'A thermostat that switches on the heating when the room drops below the setpoint is an example of…',
      options: [
        'open-loop control',
        'closed-loop (feedback) control',
        'inverse kinematics',
        'a prismatic joint',
      ],
      answer: 1,
      explanation:
        'It measures the output (temperature) and acts on the error, so it is a feedback loop.',
    },
    {
      question: 'An encoder has 2000 counts per revolution. What is its angular resolution?',
      options: ['0.18°', '1.8°', '0.36°', '2°'],
      answer: 0,
      explanation: '360° / 2000 = 0.18°.',
    },
    {
      question: 'Which PID term mainly removes a steady-state error?',
      options: ['Proportional', 'Integral', 'Derivative', 'None of them'],
      answer: 1,
      explanation: 'The integral term keeps growing while any error persists, pushing it to zero.',
    },
  ],
};

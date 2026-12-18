import { Zap } from 'lucide-react';
import { solvePower, type PowerResult } from '@/calculations/power';
import { cosDeg } from '@/calculations/trig';
import { texNumber, texQuantity as q } from '@/lib/tex';
import { defineMode, type CalculatorSpec } from '../types';
import { PowerVisual } from '../visuals';

export const powerCalculator: CalculatorSpec = {
  slug: 'mechanical-power',
  name: 'Mechanical Power',
  summary: 'Rate of doing work, in watts and kilowatts.',
  icon: Zap,
  subject: 'classical-mechanics',
  modes: [
    defineMode<PowerResult>({
      id: 'force-velocity',
      label: 'Force and velocity',
      description: 'Power delivered by a force acting on a moving object.',
      fields: [
        { id: 'force', label: 'Force', symbol: 'F', quantity: 'force', defaultValue: '200' },
        { id: 'velocity', label: 'Speed', symbol: 'v', quantity: 'velocity', defaultValue: '3' },
        {
          id: 'angle',
          label: 'Angle between force and velocity',
          symbol: '\\theta',
          quantity: 'angle',
          defaultValue: '0',
          hint: '0° means the force points along the motion.',
        },
      ],
      solve: (v) =>
        solvePower({ force: v.force ?? NaN, velocity: v.velocity ?? NaN, angle: v.angle ?? NaN }),
      results: (r) => [
        {
          id: 'power',
          label: 'Power',
          symbol: 'P',
          value: r.power,
          quantity: 'power',
          also: ['kW', 'hp'],
          primary: true,
        },
        {
          id: 'effective',
          label: 'Force along the motion',
          symbol: 'F\\cos\\theta',
          value: r.effectiveForce,
          quantity: 'force',
        },
      ],
      formulas: [
        { tex: 'P = F\\,v\\,\\cos\\theta', caption: 'Instantaneous power' },
        {
          tex: '1\\,\\mathrm{kW} = 1000\\,\\mathrm{W},\\qquad 1\\,\\mathrm{hp} \\approx 745.7\\,\\mathrm{W}',
        },
      ],
      steps: (v, r) => [
        {
          label: 'Component of the force along the motion',
          tex: `F\\cos\\theta = ${q(v.force ?? 0, 'force')}\\times\\cos ${q(v.angle ?? 0, 'angle', undefined, 4)} = ${q(r.effectiveForce, 'force')}`,
        },
        {
          label: 'Multiply by the speed',
          tex: `P = (${q(r.effectiveForce, 'force')})(${q(v.velocity ?? 0, 'velocity')}) = ${q(r.power, 'power')}`,
        },
        {
          label: 'Convert to kilowatts',
          tex: `P = \\dfrac{${texNumber(r.power)}\\,\\mathrm{W}}{1000} = ${q(r.power, 'power', 'kW')}`,
        },
        {
          label: 'cos θ used',
          tex: `\\cos ${q(v.angle ?? 0, 'angle', undefined, 4)} = ${texNumber(cosDeg(v.angle ?? 0))}`,
        },
      ],
      Visual: PowerVisual,
      examples: [
        { label: 'Pushing a cart', values: { force: '200', velocity: '1.5', angle: '0' } },
        { label: 'Towing at 30°', values: { force: '500', velocity: '2', angle: '30' } },
        { label: 'Braking', values: { force: '800', velocity: '10', angle: '180' } },
      ],
    }),
  ],
  assumptions: [
    'Force and velocity are constant at the instant considered (instantaneous power).',
    'θ is the angle between the force and the direction of motion, 0° to 180°.',
    'Horsepower is mechanical horsepower (550 ft·lbf/s ≈ 745.7 W).',
  ],
  about: [
    {
      title: 'Power is the rate of work',
      body: (
        <p>
          Work is energy transferred by a force; power is how fast that transfer happens. Lifting a
          box slowly or quickly does the same work, but doing it quickly takes more power. One watt
          is one joule per second.
        </p>
      ),
    },
    {
      title: 'Why the angle matters',
      body: (
        <p>
          Only the part of the force pointing along the motion transfers energy. Pull a sled with a
          rope at 30° and only cos 30° ≈ 87 % of your force is useful. A force at 90° (like the
          normal force on a moving car) delivers no power, and a force opposing the motion, like
          brakes, removes energy: negative power.
        </p>
      ),
    },
  ],
  related: { articles: ['work-energy-and-power'], simulations: [] },
};

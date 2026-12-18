import { BatteryCharging } from 'lucide-react';
import { cosDeg } from '@/calculations/trig';
import {
  solveKineticEnergy,
  solvePotentialEnergy,
  solveWork,
  type KineticResult,
  type PotentialResult,
  type WorkResult,
} from '@/calculations/workEnergy';
import { texNumber, texQuantity as q } from '@/lib/tex';
import { defineMode, type CalculatorSpec } from '../types';
import { KineticVisual, PotentialVisual, WorkVisual } from '../visuals';

export const workEnergyCalculator: CalculatorSpec = {
  slug: 'work-energy',
  name: 'Work and Energy',
  summary: 'Work done, kinetic energy and gravitational potential energy.',
  icon: BatteryCharging,
  subject: 'classical-mechanics',
  modes: [
    defineMode<WorkResult>({
      id: 'work',
      label: 'Work',
      description: 'Work done by a constant force over a straight displacement.',
      fields: [
        { id: 'force', label: 'Force', symbol: 'F', quantity: 'force', defaultValue: '50' },
        {
          id: 'distance',
          label: 'Distance moved',
          symbol: 'd',
          quantity: 'length',
          defaultValue: '10',
        },
        {
          id: 'angle',
          label: 'Angle between force and motion',
          symbol: '\\theta',
          quantity: 'angle',
          defaultValue: '0',
        },
      ],
      solve: (v) =>
        solveWork({ force: v.force ?? NaN, distance: v.distance ?? NaN, angle: v.angle ?? NaN }),
      results: (r) => [
        {
          id: 'work',
          label: 'Work done',
          symbol: 'W',
          value: r.work,
          quantity: 'energy',
          also: ['kJ'],
          primary: true,
        },
        {
          id: 'eff',
          label: 'Force along the motion',
          symbol: 'F\\cos\\theta',
          value: r.effectiveForce,
          quantity: 'force',
        },
      ],
      formulas: [{ tex: 'W = F\\,d\\,\\cos\\theta', caption: 'Work by a constant force' }],
      steps: (v, r) => [
        {
          label: 'Substitute',
          tex: `W = (${q(v.force ?? 0, 'force')})(${q(v.distance ?? 0, 'length')})\\cos ${q(v.angle ?? 0, 'angle', undefined, 4)}`,
        },
        {
          label: 'cos θ',
          tex: `\\cos ${q(v.angle ?? 0, 'angle', undefined, 4)} = ${texNumber(cosDeg(v.angle ?? 0))}`,
        },
        { label: 'Multiply', tex: `W = ${q(r.work, 'energy')}` },
      ],
      Visual: WorkVisual,
      examples: [
        { label: 'Pushing a crate', values: { force: '150', distance: '4', angle: '0' } },
        { label: 'Pulling a sled at 30°', values: { force: '80', distance: '25', angle: '30' } },
      ],
    }),
    defineMode<KineticResult>({
      id: 'kinetic',
      label: 'Kinetic energy',
      description: 'Energy of a moving object.',
      fields: [
        { id: 'mass', label: 'Mass', symbol: 'm', quantity: 'mass', defaultValue: '2' },
        { id: 'velocity', label: 'Speed', symbol: 'v', quantity: 'velocity', defaultValue: '3' },
      ],
      solve: (v) => solveKineticEnergy({ mass: v.mass ?? NaN, velocity: v.velocity ?? NaN }),
      results: (r) => [
        {
          id: 'ke',
          label: 'Kinetic energy',
          symbol: 'KE',
          value: r.kineticEnergy,
          quantity: 'energy',
          also: ['kJ'],
          primary: true,
        },
      ],
      formulas: [{ tex: 'KE = \\tfrac{1}{2}\\,m\\,v^2', caption: 'Translational kinetic energy' }],
      steps: (v, r) => [
        {
          label: 'Square the speed',
          tex: `v^2 = (${q(v.velocity ?? 0, 'velocity')})^2 = ${texNumber((v.velocity ?? 0) ** 2)}\\,\\mathrm{m^2/s^2}`,
        },
        {
          label: 'Multiply by half the mass',
          tex: `KE = \\tfrac{1}{2}(${q(v.mass ?? 0, 'mass')})(${texNumber((v.velocity ?? 0) ** 2)}\\,\\mathrm{m^2/s^2}) = ${q(r.kineticEnergy, 'energy')}`,
        },
      ],
      Visual: KineticVisual,
      examples: [
        { label: 'Baseball pitch', values: { mass: '0.145', velocity: '40' } },
        {
          label: 'Car at 50 km/h',
          values: { mass: '1200', velocity: '50' },
          units: { velocity: 'km/h' },
        },
      ],
    }),
    defineMode<PotentialResult>({
      id: 'potential',
      label: 'Potential energy',
      description: 'Gravitational potential energy relative to a reference level.',
      fields: [
        { id: 'mass', label: 'Mass', symbol: 'm', quantity: 'mass', defaultValue: '2' },
        {
          id: 'gravity',
          label: 'Gravitational acceleration',
          symbol: 'g',
          quantity: 'acceleration',
          defaultValue: '9.81',
        },
        {
          id: 'height',
          label: 'Height above reference',
          symbol: 'h',
          quantity: 'length',
          defaultValue: '10',
        },
      ],
      solve: (v) =>
        solvePotentialEnergy({
          mass: v.mass ?? NaN,
          gravity: v.gravity ?? NaN,
          height: v.height ?? NaN,
        }),
      results: (r) => [
        {
          id: 'pe',
          label: 'Potential energy',
          symbol: 'PE',
          value: r.potentialEnergy,
          quantity: 'energy',
          also: ['kJ'],
          primary: true,
        },
      ],
      formulas: [
        { tex: 'PE = m\\,g\\,h', caption: 'Near a planet’s surface, where g is constant' },
      ],
      steps: (v, r) => [
        {
          label: 'Substitute',
          tex: `PE = (${q(v.mass ?? 0, 'mass')})(${q(v.gravity ?? 0, 'acceleration')})(${q(v.height ?? 0, 'length')})`,
        },
        { label: 'Multiply', tex: `PE = ${q(r.potentialEnergy, 'energy')}` },
      ],
      Visual: PotentialVisual,
      examples: [
        { label: 'Book on a shelf', values: { mass: '1.5', gravity: '9.81', height: '2' } },
        { label: 'Climber at 100 m', values: { mass: '70', gravity: '9.81', height: '100' } },
      ],
    }),
  ],
  assumptions: [
    'Work: the force is constant and the path is a straight line.',
    'Kinetic energy: non-relativistic speeds (far below the speed of light).',
    'Potential energy: height is small compared with the planet’s radius, so g is constant.',
  ],
  about: [
    {
      title: 'Work transfers energy',
      body: (
        <p>
          A force does work when it moves something along the direction it pushes. Work is measured
          in joules: one newton pushing through one metre is one joule. A force perpendicular to the
          motion does no work at all.
        </p>
      ),
    },
    {
      title: 'Kinetic and potential energy',
      body: (
        <p>
          Kinetic energy depends on the square of speed, so a car at 100 km/h carries four times the
          energy it has at 50 km/h, which is why braking distances grow so quickly. Potential energy
          stores work done against gravity; drop the object and (ignoring air resistance) all of
          that mgh turns back into kinetic energy.
        </p>
      ),
    },
  ],
  related: { articles: ['work-energy-and-power'], simulations: ['projectile'] },
};

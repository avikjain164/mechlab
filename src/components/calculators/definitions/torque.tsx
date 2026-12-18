import { Wrench } from 'lucide-react';
import { solveTorque, type TorqueResult } from '@/calculations/torque';
import { sinDeg } from '@/calculations/trig';
import { formatSig } from '@/lib/format';
import { texNumber, texQuantity as q } from '@/lib/tex';
import { defineMode, type CalculatorSpec } from '../types';
import { TorqueVisual } from '../visuals';

export const torqueCalculator: CalculatorSpec = {
  slug: 'torque',
  name: 'Torque',
  summary: 'Turning effect of a force about a pivot.',
  icon: Wrench,
  subject: 'mechanical-systems',
  modes: [
    defineMode<TorqueResult>({
      id: 'lever',
      label: 'Force on a lever',
      description: 'A single force applied at a distance from a pivot.',
      fields: [
        { id: 'force', label: 'Applied force', symbol: 'F', quantity: 'force', defaultValue: '50' },
        {
          id: 'distance',
          label: 'Distance from pivot',
          symbol: 'r',
          quantity: 'length',
          defaultValue: '0.3',
          hint: 'From the pivot to where the force is applied.',
        },
        {
          id: 'angle',
          label: 'Angle between arm and force',
          symbol: '\\theta',
          quantity: 'angle',
          defaultValue: '90',
          hint: '90° means the force is perpendicular to the arm.',
        },
      ],
      solve: (v) =>
        solveTorque({ force: v.force ?? NaN, distance: v.distance ?? NaN, angle: v.angle ?? NaN }),
      results: (r) => [
        {
          id: 'torque',
          label: 'Torque',
          symbol: '\\tau',
          value: r.torque,
          quantity: 'torque',
          also: ['lbf·ft'],
          primary: true,
        },
        {
          id: 'perp',
          label: 'Perpendicular force',
          symbol: 'F_{\\perp}',
          value: r.perpendicularForce,
          quantity: 'force',
        },
        {
          id: 'arm',
          label: 'Moment arm',
          symbol: 'r_{\\perp}',
          value: r.momentArm,
          quantity: 'length',
        },
        {
          id: 'eff',
          label: 'Share of maximum torque',
          text: `${formatSig(r.effectiveness * 100, 3)} % (sin θ = ${formatSig(r.effectiveness, 3)})`,
        },
      ],
      formulas: [
        { tex: '\\tau = F\\,r\\,\\sin\\theta', caption: 'Torque' },
        {
          tex: 'r_{\\perp} = r\\sin\\theta',
          caption: 'Moment arm: perpendicular distance from pivot to the line of force',
        },
      ],
      steps: (v, r) => [
        { label: 'Write the torque equation', tex: '\\tau = F\\,r\\,\\sin\\theta' },
        {
          label: 'Substitute the values',
          tex: `\\tau = (${q(v.force ?? 0, 'force')})(${q(v.distance ?? 0, 'length')})\\,\\sin(${q(v.angle ?? 0, 'angle', undefined, 4)})`,
        },
        {
          label: 'Evaluate the sine',
          tex: `\\sin(${q(v.angle ?? 0, 'angle', undefined, 4)}) = ${texNumber(sinDeg(v.angle ?? 0))}`,
        },
        { label: 'Multiply', tex: `\\tau = ${q(r.torque, 'torque')}` },
      ],
      Visual: TorqueVisual,
      examples: [
        { label: 'Wrench, square push', values: { force: '50', distance: '0.3', angle: '90' } },
        { label: 'Same push at 30°', values: { force: '50', distance: '0.3', angle: '30' } },
        { label: 'Door handle', values: { force: '20', distance: '0.8', angle: '90' } },
      ],
    }),
  ],
  assumptions: [
    'The lever is rigid and turns about a fixed pivot.',
    'The force acts in the plane of rotation at the given distance from the pivot.',
    'θ is measured between the lever arm (pivot → point of application) and the force, from 0° to 180°.',
  ],
  about: [
    {
      title: 'Lever length matters',
      body: (
        <p>
          Torque grows in direct proportion to the distance from the pivot. Double the length of a
          wrench and the same push produces twice the torque. That is why stuck bolts are loosened
          with long breaker bars, and why door handles sit on the side far from the hinges.
        </p>
      ),
    },
    {
      title: 'Only the perpendicular part turns',
      body: (
        <p>
          Split the force into a part along the arm and a part across it. The part along the arm
          just pushes or pulls on the pivot; only the perpendicular part, F sin θ, makes the lever
          turn. Torque is greatest at 90° and zero when you push straight along the arm.
        </p>
      ),
    },
    {
      title: 'N·m is not a joule',
      body: (
        <p>
          Torque and energy share the base units newton × metre, but they are different quantities.
          Engineers write torque in N·m and energy in joules to keep them apart.
        </p>
      ),
    },
  ],
  related: {
    articles: ['torque-and-rotational-motion', 'simple-machines'],
    simulations: ['gears'],
  },
};

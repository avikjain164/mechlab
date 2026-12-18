import { RotateCw } from 'lucide-react';
import { solveRotationalMotion, type RotationalResult } from '@/calculations/rotationalMotion';
import { texNumber, texQuantity as q } from '@/lib/tex';
import { defineMode, type CalculatorSpec } from '../types';
import { RotationalVisual } from '../visuals';

export const rotationalMotionCalculator: CalculatorSpec = {
  slug: 'rotational-motion',
  name: 'Rotational Motion',
  summary: 'Constant angular acceleration: final speed and angle turned.',
  icon: RotateCw,
  subject: 'mechanical-systems',
  modes: [
    defineMode<RotationalResult>({
      id: 'constant-alpha',
      label: 'Constant angular acceleration',
      description: 'Rotation about a fixed axis with constant α.',
      fields: [
        {
          id: 'initialAngularVelocity',
          label: 'Initial angular velocity',
          symbol: '\\omega_0',
          quantity: 'angularVelocity',
          defaultValue: '2',
          hint: 'Counter-clockwise is positive.',
        },
        {
          id: 'angularAcceleration',
          label: 'Angular acceleration',
          symbol: '\\alpha',
          quantity: 'angularAcceleration',
          defaultValue: '0.5',
          hint: 'Negative to slow a positive rotation.',
        },
        { id: 'time', label: 'Time', symbol: 't', quantity: 'time', defaultValue: '4' },
      ],
      solve: (v) =>
        solveRotationalMotion({
          initialAngularVelocity: v.initialAngularVelocity ?? NaN,
          angularAcceleration: v.angularAcceleration ?? NaN,
          time: v.time ?? NaN,
        }),
      results: (r) => [
        {
          id: 'w',
          label: 'Final angular velocity',
          symbol: '\\omega',
          value: r.finalAngularVelocity,
          quantity: 'angularVelocity',
          also: ['rpm'],
          primary: true,
        },
        {
          id: 'theta',
          label: 'Angular displacement',
          symbol: '\\theta',
          value: r.angularDisplacement,
          quantity: 'angularDisplacement',
          also: ['rev', 'deg'],
          primary: true,
        },
        {
          id: 'avg',
          label: 'Average angular velocity',
          symbol: '\\bar{\\omega}',
          value: r.averageAngularVelocity,
          quantity: 'angularVelocity',
        },
        ...(r.reversalTime !== null
          ? [
              {
                id: 'total',
                label: 'Total angle turned',
                value: r.totalAngleTurned,
                quantity: 'angularDisplacement' as const,
                also: ['rev'],
              },
            ]
          : []),
      ],
      formulas: [
        { tex: '\\omega = \\omega_0 + \\alpha\\,t', caption: 'Final angular velocity' },
        {
          tex: '\\theta = \\omega_0\\,t + \\tfrac{1}{2}\\,\\alpha\\,t^2',
          caption: 'Angular displacement',
        },
        {
          tex: '\\bar{\\omega} = \\dfrac{\\omega_0 + \\omega}{2}',
          caption: 'Average angular velocity (constant α)',
        },
      ],
      steps: (v, r) => {
        const w0 = v.initialAngularVelocity ?? 0;
        const a = v.angularAcceleration ?? 0;
        const t = v.time ?? 0;
        return [
          {
            label: 'Final angular velocity',
            tex: `\\omega = ${q(w0, 'angularVelocity')} + (${q(a, 'angularAcceleration')})(${q(t, 'time')}) = ${q(r.finalAngularVelocity, 'angularVelocity')}`,
          },
          {
            label: 'Angular displacement',
            tex: `\\theta = (${q(w0, 'angularVelocity')})(${q(t, 'time')}) + \\tfrac{1}{2}(${q(a, 'angularAcceleration')})(${q(t, 'time')})^2 = ${q(r.angularDisplacement, 'angularDisplacement')}`,
          },
          {
            label: 'In revolutions',
            tex: `\\dfrac{${texNumber(r.angularDisplacement)}\\,\\mathrm{rad}}{2\\pi} = ${q(r.angularDisplacement, 'angularDisplacement', 'rev')}`,
          },
          {
            label: 'Average angular velocity',
            tex: `\\bar{\\omega} = \\dfrac{${texNumber(w0)} + (${texNumber(r.finalAngularVelocity)})}{2} = ${q(r.averageAngularVelocity, 'angularVelocity')}`,
          },
        ];
      },
      Visual: RotationalVisual,
      examples: [
        {
          label: 'Fan spinning up',
          values: { initialAngularVelocity: '0', angularAcceleration: '10', time: '3' },
        },
        {
          label: 'Flywheel slowing (reverses)',
          values: { initialAngularVelocity: '300', angularAcceleration: '-2', time: '20' },
          units: { initialAngularVelocity: 'rpm' },
        },
        {
          label: 'Steady 120 rpm',
          values: { initialAngularVelocity: '120', angularAcceleration: '0', time: '5' },
          units: { initialAngularVelocity: 'rpm' },
        },
      ],
    }),
  ],
  assumptions: [
    'Angular acceleration is constant throughout the time interval.',
    'Rotation is about a fixed axis; counter-clockwise is positive.',
    'Angles are computed in radians (one revolution = 2π rad).',
  ],
  about: [
    {
      title: 'Same equations, new symbols',
      body: (
        <p>
          Rotation follows the same constant-acceleration equations as straight-line motion. Swap
          position x for angle θ, velocity v for angular velocity ω, and acceleration a for angular
          acceleration α, and every kinematics equation you know still works.
        </p>
      ),
    },
    {
      title: 'Why radians',
      body: (
        <p>
          A radian is the angle at which the arc length equals the radius. Using radians makes the
          link to linear motion exact: a point at radius r moves at v = ωr. One revolution is 2π ≈
          6.283 rad, and 60 rpm is exactly 2π rad/s.
        </p>
      ),
    },
  ],
  related: { articles: ['torque-and-rotational-motion'], simulations: ['gears'] },
};

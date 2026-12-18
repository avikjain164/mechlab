import { Rocket } from 'lucide-react';
import { solveProjectile, type ProjectileResult } from '@/calculations/projectileMotion';
import { texNumber, texQuantity as q } from '@/lib/tex';
import { defineMode, type CalculatorSpec } from '../types';
import { ProjectileVisual } from '../visuals';

export const projectileCalculator: CalculatorSpec = {
  slug: 'projectile-motion',
  name: 'Projectile Motion',
  summary: 'Range, peak height and flight time for ideal ballistic flight.',
  icon: Rocket,
  subject: 'classical-mechanics',
  modes: [
    defineMode<ProjectileResult & { warnings: string[] }>({
      id: 'launch',
      label: 'Launch',
      description: 'A point mass launched over flat ground.',
      fields: [
        {
          id: 'initialSpeed',
          label: 'Launch speed',
          symbol: 'v_0',
          quantity: 'velocity',
          defaultValue: '20',
        },
        {
          id: 'launchAngle',
          label: 'Launch angle',
          symbol: '\\theta',
          quantity: 'angle',
          defaultValue: '45',
          hint: 'From the horizontal; −90° to 90°. Negative means launched downward.',
        },
        {
          id: 'initialHeight',
          label: 'Launch height',
          symbol: 'h_0',
          quantity: 'length',
          defaultValue: '0',
          hint: 'Above the landing ground.',
        },
        {
          id: 'gravity',
          label: 'Gravitational acceleration',
          symbol: 'g',
          quantity: 'acceleration',
          defaultValue: '9.81',
          hint: 'Earth 9.81 · Mars 3.72 · Moon 1.62 m/s²',
        },
      ],
      solve: (v) => {
        const result = solveProjectile({
          initialSpeed: v.initialSpeed ?? NaN,
          launchAngle: v.launchAngle ?? NaN,
          initialHeight: v.initialHeight ?? NaN,
          gravity: v.gravity ?? NaN,
        });
        if (!result.ok) return result;
        const warnings =
          result.value.flightTime === 0
            ? [
                'Launched level or downward from ground level, so the projectile never leaves the ground.',
              ]
            : [];
        return { ok: true, value: { ...result.value, warnings } };
      },
      results: (r) => [
        {
          id: 'range',
          label: 'Horizontal range',
          symbol: 'R',
          value: r.range,
          quantity: 'length',
          primary: true,
        },
        {
          id: 'maxHeight',
          label: 'Maximum height',
          symbol: 'H',
          value: r.maxHeight,
          quantity: 'length',
          primary: true,
        },
        {
          id: 'flightTime',
          label: 'Flight time',
          symbol: 'T',
          value: r.flightTime,
          quantity: 'time',
          primary: true,
        },
        {
          id: 'vx',
          label: 'Horizontal velocity',
          symbol: 'v_x',
          value: r.horizontalVelocity,
          quantity: 'velocity',
        },
        {
          id: 'vy',
          label: 'Initial vertical velocity',
          symbol: 'v_{y0}',
          value: r.initialVerticalVelocity,
          quantity: 'velocity',
        },
        {
          id: 'impactSpeed',
          label: 'Impact speed',
          symbol: 'v_{\\text{impact}}',
          value: r.impactSpeed,
          quantity: 'velocity',
        },
        {
          id: 'impactAngle',
          label: 'Impact angle below horizontal',
          value: r.impactAngle,
          quantity: 'angle',
          sigFigs: 3,
        },
      ],
      formulas: [
        {
          tex: 'v_x = v_0\\cos\\theta,\\qquad v_{y0} = v_0\\sin\\theta',
          caption: 'Velocity components',
        },
        {
          tex: 'H = h_0 + \\dfrac{v_{y0}^2}{2g}',
          caption: 'Maximum height (when launched upward)',
        },
        {
          tex: 'T = \\dfrac{v_{y0} + \\sqrt{v_{y0}^2 + 2gh_0}}{g}',
          caption: 'Flight time: the positive root of y(T) = 0',
        },
        { tex: 'R = v_x\\,T', caption: 'Range' },
      ],
      steps: (v, r) => {
        const g = v.gravity ?? 0;
        const h0 = v.initialHeight ?? 0;
        return [
          {
            label: 'Resolve the launch velocity',
            tex: `v_x = ${q(v.initialSpeed ?? 0, 'velocity')}\\cos ${q(v.launchAngle ?? 0, 'angle', undefined, 4)} = ${q(r.horizontalVelocity, 'velocity')}`,
          },
          {
            label: '',
            tex: `v_{y0} = ${q(v.initialSpeed ?? 0, 'velocity')}\\sin ${q(v.launchAngle ?? 0, 'angle', undefined, 4)} = ${q(r.initialVerticalVelocity, 'velocity')}`,
          },
          {
            label: 'Maximum height',
            tex:
              r.initialVerticalVelocity > 0
                ? `H = ${q(h0, 'length')} + \\dfrac{(${q(r.initialVerticalVelocity, 'velocity')})^2}{2(${q(g, 'acceleration')})} = ${q(r.maxHeight, 'length')}`
                : `v_{y0} \\le 0 \\Rightarrow H = h_0 = ${q(r.maxHeight, 'length')}`,
          },
          {
            label: 'Flight time (positive root)',
            tex: `T = \\dfrac{${texNumber(r.initialVerticalVelocity)} + \\sqrt{(${texNumber(r.initialVerticalVelocity)})^2 + 2(${texNumber(g)})(${texNumber(h0)})}}{${texNumber(g)}} = ${q(r.flightTime, 'time')}`,
          },
          {
            label: 'Range',
            tex: `R = (${q(r.horizontalVelocity, 'velocity')})(${q(r.flightTime, 'time')}) = ${q(r.range, 'length')}`,
          },
        ];
      },
      Visual: ProjectileVisual,
      examples: [
        {
          label: 'Kicked ball',
          values: { initialSpeed: '20', launchAngle: '35', initialHeight: '0', gravity: '9.81' },
        },
        {
          label: 'Off a 20 m cliff',
          values: { initialSpeed: '10', launchAngle: '0', initialHeight: '20', gravity: '9.81' },
        },
        {
          label: 'Jump on the Moon',
          values: { initialSpeed: '5', launchAngle: '45', initialHeight: '0', gravity: '1.62' },
        },
      ],
    }),
  ],
  assumptions: [
    'No air resistance: real balls fall short of these ranges, especially at high speed.',
    'Constant gravitational acceleration, acting straight down.',
    'Flat, level landing ground at height 0; launch height is measured above it.',
    'The projectile is treated as a point (no size or spin).',
  ],
  about: [
    {
      title: 'Two independent motions',
      body: (
        <p>
          Without air resistance nothing pushes the projectile sideways, so its horizontal velocity
          never changes. Gravity only acts vertically, slowing the rise and speeding the fall at
          9.81 m/s every second. Solving a projectile problem means treating these two motions
          separately and linking them through time.
        </p>
      ),
    },
    {
      title: 'Why 45° goes farthest',
      body: (
        <p>
          From flat ground, range depends on sin 2θ, which peaks at θ = 45°. Complementary angles
          such as 30° and 60° land in the same place, but the steeper one flies higher and stays up
          longer. Launching from a height shifts the best angle below 45°.
        </p>
      ),
    },
  ],
  related: { articles: ['kinematics-and-projectile-motion'], simulations: ['projectile'] },
};

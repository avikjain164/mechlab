import { Waves } from 'lucide-react';
import { solveSpringForce, type SpringResult } from '@/calculations/springForce';
import { texQuantity as q } from '@/lib/tex';
import { defineMode, type CalculatorSpec } from '../types';
import { SpringVisual } from '../visuals';

export const springForceCalculator: CalculatorSpec = {
  slug: 'spring-force',
  name: 'Spring Force',
  summary: "Hooke's law: restoring force of a linear spring.",
  icon: Waves,
  subject: 'materials-science',
  modes: [
    defineMode<SpringResult>({
      id: 'hooke',
      label: "Hooke's law",
      description: 'A linear spring stretched or compressed from its free length.',
      fields: [
        {
          id: 'springConstant',
          label: 'Spring constant',
          symbol: 'k',
          quantity: 'springConstant',
          defaultValue: '200',
          hint: 'Stiffness: force per unit of stretch.',
        },
        {
          id: 'displacement',
          label: 'Displacement from free length',
          symbol: 'x',
          quantity: 'length',
          defaultValue: '5',
          defaultUnit: 'cm',
          hint: 'Positive = stretched, negative = compressed.',
        },
      ],
      solve: (v) =>
        solveSpringForce({
          springConstant: v.springConstant ?? NaN,
          displacement: v.displacement ?? NaN,
        }),
      results: (r) => [
        {
          id: 'force',
          label: 'Spring force (magnitude)',
          symbol: '|F|',
          value: r.forceMagnitude,
          quantity: 'force',
          also: ['lbf'],
          primary: true,
        },
        {
          id: 'direction',
          label: 'Direction of the restoring force',
          text:
            r.state === 'extension'
              ? 'Back toward the free length (the spring pulls)'
              : r.state === 'compression'
                ? 'Back toward the free length (the spring pushes)'
                : 'None: the spring is at its free length',
        },
        {
          id: 'energy',
          label: 'Elastic energy stored',
          symbol: 'U',
          value: r.energy,
          quantity: 'energy',
        },
      ],
      formulas: [
        { tex: '|F| = k\\,|x|', caption: 'Magnitude' },
        {
          tex: 'F_s = -k\\,x',
          caption: 'Restoring force: the minus sign means it opposes the displacement',
        },
        { tex: 'U = \\tfrac{1}{2}\\,k\\,x^2', caption: 'Elastic potential energy' },
      ],
      steps: (v, r) => [
        {
          label: 'Use the magnitude of the displacement',
          tex: `|x| = ${q(Math.abs(v.displacement ?? 0), 'length')}`,
        },
        {
          label: "Apply Hooke's law",
          tex: `|F| = (${q(v.springConstant ?? 0, 'springConstant')})(${q(Math.abs(v.displacement ?? 0), 'length')}) = ${q(r.forceMagnitude, 'force')}`,
        },
        {
          label: 'Energy stored',
          tex: `U = \\tfrac{1}{2}(${q(v.springConstant ?? 0, 'springConstant')})(${q(v.displacement ?? 0, 'length')})^2 = ${q(r.energy, 'energy')}`,
        },
      ],
      Visual: SpringVisual,
      examples: [
        {
          label: 'Stretched spring',
          values: { springConstant: '200', displacement: '5' },
          units: { springConstant: 'N/m', displacement: 'cm' },
        },
        {
          label: 'Suspension spring, compressed',
          values: { springConstant: '25', displacement: '-4' },
          units: { springConstant: 'kN/m', displacement: 'cm' },
        },
        {
          label: 'Soft spring',
          values: { springConstant: '50', displacement: '10' },
          units: { springConstant: 'N/m', displacement: 'cm' },
        },
      ],
    }),
  ],
  assumptions: [
    'The spring is linear: force is proportional to displacement (true only within its elastic range).',
    'Displacement is measured from the free (unloaded) length.',
    'The spring is massless and the load is applied slowly (static equilibrium).',
  ],
  about: [
    {
      title: "Hooke's law",
      body: (
        <p>
          For many springs, the force needed to stretch or compress them grows in a straight line
          with the distance moved: F = kx. The spring constant k measures stiffness: a car
          suspension spring might be 25 000 N/m, a pen spring under 1 000 N/m.
        </p>
      ),
    },
    {
      title: 'The minus sign',
      body: (
        <p>
          A spring always pushes or pulls back toward its free length. Stretch it to the right and
          it pulls left; compress it and it pushes outward. Writing F = −kx captures that direction;
          the magnitude is simply k|x|.
        </p>
      ),
    },
    {
      title: 'Where Hooke’s law stops',
      body: (
        <p>
          Stretch a spring too far and it passes its elastic limit: it deforms permanently and the
          straight-line law no longer applies. Coils can also touch when compressed (coil bind).
          Some springs are deliberately non-linear, such as progressive-rate car springs.
        </p>
      ),
    },
  ],
  related: { articles: ['stress-strain-and-hookes-law'], simulations: ['spring'] },
};

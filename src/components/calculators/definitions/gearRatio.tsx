import { Cog } from 'lucide-react';
import { solveGearRatio, type GearResult } from '@/calculations/gearRatio';
import { texNumber, texQuantity as q } from '@/lib/tex';
import { defineMode, type CalculatorSpec } from '../types';
import { GearVisual } from '../visuals';

export const gearRatioCalculator: CalculatorSpec = {
  slug: 'gear-ratio',
  name: 'Gear Ratio',
  summary: 'Speed, torque and direction through a simple external gear pair.',
  icon: Cog,
  subject: 'mechanical-systems',
  modes: [
    defineMode<GearResult>({
      id: 'pair',
      label: 'Gear pair',
      description: 'Two external spur gears in mesh.',
      fields: [
        {
          id: 'inputTeeth',
          label: 'Input (driver) teeth',
          symbol: 'N_{\\text{in}}',
          quantity: 'count',
          defaultValue: '20',
          hint: 'Whole number of teeth on the gear connected to the motor.',
        },
        {
          id: 'outputTeeth',
          label: 'Output (driven) teeth',
          symbol: 'N_{\\text{out}}',
          quantity: 'count',
          defaultValue: '60',
        },
        {
          id: 'inputSpeed',
          label: 'Input speed',
          symbol: 'n_{\\text{in}}',
          quantity: 'rotationalSpeed',
          defaultValue: '1200',
        },
      ],
      solve: (v) =>
        solveGearRatio({
          inputTeeth: v.inputTeeth ?? NaN,
          outputTeeth: v.outputTeeth ?? NaN,
          inputSpeed: v.inputSpeed ?? NaN,
        }),
      results: (r) => [
        {
          id: 'outputSpeed',
          label: 'Output speed',
          symbol: 'n_{\\text{out}}',
          value: r.outputSpeed,
          quantity: 'rotationalSpeed',
          also: ['rad/s'],
          primary: true,
        },
        {
          id: 'ratio',
          label: 'Gear ratio',
          symbol: '\\text{GR}',
          value: r.ratio,
          quantity: 'ratio',
          primary: true,
        },
        {
          id: 'direction',
          label: 'Output direction',
          text: 'Opposite to the input',
        },
        {
          id: 'change',
          label: 'Effect',
          text:
            r.speedChange === 'reduction'
              ? `Speed ÷ ${plainNumber(r.ratio)}, torque × ${plainNumber(r.torqueMultiplier)} (ideal)`
              : r.speedChange === 'increase'
                ? `Speed × ${plainNumber(1 / r.ratio)}, torque ÷ ${plainNumber(1 / r.ratio)} (ideal)`
                : 'Same speed and torque',
        },
      ],
      formulas: [
        {
          tex: '\\text{GR} = \\dfrac{N_{\\text{out}}}{N_{\\text{in}}}',
          caption: 'Gear ratio (speed reduction)',
        },
        { tex: 'n_{\\text{out}} = \\dfrac{n_{\\text{in}}}{\\text{GR}}', caption: 'Output speed' },
        {
          tex: 'T_{\\text{out}} = \\text{GR}\\cdot T_{\\text{in}}',
          caption: 'Ideal output torque',
        },
      ],
      steps: (v, r) => [
        {
          label: 'Divide output teeth by input teeth',
          tex: `\\text{GR} = \\dfrac{${texNumber(v.outputTeeth ?? 0, 6)}}{${texNumber(v.inputTeeth ?? 0, 6)}} = ${texNumber(r.ratio)}`,
        },
        {
          label: 'Divide the input speed by the ratio',
          tex: `n_{\\text{out}} = \\dfrac{${q(v.inputSpeed ?? 0, 'rotationalSpeed')}}{${texNumber(r.ratio)}} = ${q(r.outputSpeed, 'rotationalSpeed')}`,
        },
        {
          label: 'Direction: an external pair reverses rotation',
          tex: '\\text{input clockwise} \\;\\Rightarrow\\; \\text{output counter-clockwise}',
        },
      ],
      Visual: GearVisual,
      examples: [
        {
          label: 'Reduction 3 : 1',
          values: { inputTeeth: '15', outputTeeth: '45', inputSpeed: '900' },
        },
        {
          label: 'Speed increaser',
          values: { inputTeeth: '48', outputTeeth: '16', inputSpeed: '300' },
        },
        {
          label: 'Equal gears',
          values: { inputTeeth: '30', outputTeeth: '30', inputSpeed: '600' },
        },
      ],
    }),
  ],
  assumptions: [
    'Two external spur gears in direct mesh (no idler, rack or internal gear).',
    'Rigid teeth with no slip: both gears move at the same speed where they touch.',
    'Torque figures are ideal. Real spur-gear meshes lose about 1–2 % to friction.',
  ],
  about: [
    {
      title: 'Why the bigger gear turns slower',
      body: (
        <p>
          Where two gears touch, their teeth move past each other at exactly the same speed,
          otherwise they would grind or slip. A gear with three times as many teeth has three times
          the circumference, so it needs three times as long to complete one revolution. That is the
          whole idea behind the ratio: count the teeth, divide, and you know how the speed changes.
        </p>
      ),
    },
    {
      title: 'Speed for torque',
      body: (
        <p>
          A gear pair cannot create energy. If the output turns three times slower, an ideal gear
          pair delivers three times the torque, because power (torque × angular speed) stays the
          same. That is why a bicycle&apos;s low gear makes hills easier, and why a drill&apos;s
          gearbox lets a small motor drive a large screw.
        </p>
      ),
    },
    {
      title: 'Direction',
      body: (
        <p>
          External gears always turn in opposite directions. To keep the same direction, engineers
          add a third gear, an idler, between them. The idler changes the direction but not the
          overall ratio.
        </p>
      ),
    },
  ],
  related: {
    articles: ['gears-and-gear-trains', 'torque-and-rotational-motion'],
    simulations: ['gears'],
  },
};

/** Plain-text multiplier for result sentences (3 significant figures). */
function plainNumber(value: number): string {
  return Number(value.toPrecision(3)).toString();
}

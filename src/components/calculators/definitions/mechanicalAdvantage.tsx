import { Scale } from 'lucide-react';
import {
  solveActualMA,
  solveIdealMA,
  solveMachineEfficiency,
  type ActualMAResult,
  type EfficiencyResult,
  type IdealMAResult,
} from '@/calculations/mechanicalAdvantage';
import { formatSig } from '@/lib/format';
import { texNumber, texQuantity as q } from '@/lib/tex';
import { defineMode, type CalculatorSpec } from '../types';
import { ActualMAVisual, EfficiencyVisual, IdealMAVisual } from '../visuals';

export const mechanicalAdvantageCalculator: CalculatorSpec = {
  slug: 'mechanical-advantage',
  name: 'Mechanical Advantage',
  summary: 'Force amplification of levers and simple machines.',
  icon: Scale,
  subject: 'mechanical-systems',
  modes: [
    defineMode<ActualMAResult>({
      id: 'actual',
      label: 'Measured forces',
      description: 'Actual mechanical advantage from the forces you measured.',
      fields: [
        {
          id: 'inputForce',
          label: 'Input (effort) force',
          symbol: 'F_{\\text{in}}',
          quantity: 'force',
          defaultValue: '100',
        },
        {
          id: 'outputForce',
          label: 'Output (load) force',
          symbol: 'F_{\\text{out}}',
          quantity: 'force',
          defaultValue: '450',
        },
      ],
      solve: (v) =>
        solveActualMA({ inputForce: v.inputForce ?? NaN, outputForce: v.outputForce ?? NaN }),
      results: (r) => [
        {
          id: 'ama',
          label: 'Actual mechanical advantage',
          symbol: '\\text{AMA}',
          value: r.actualMA,
          quantity: 'ratio',
          primary: true,
        },
      ],
      formulas: [
        {
          tex: '\\text{AMA} = \\dfrac{F_{\\text{out}}}{F_{\\text{in}}}',
          caption: 'Includes friction and other losses',
        },
      ],
      steps: (v, r) => [
        {
          label: 'Divide output force by input force',
          tex: `\\text{AMA} = \\dfrac{${q(v.outputForce ?? 0, 'force')}}{${q(v.inputForce ?? 0, 'force')}} = ${texNumber(r.actualMA)}`,
        },
      ],
      Visual: ActualMAVisual,
      examples: [
        { label: 'Car jack', values: { inputForce: '150', outputForce: '6000' } },
        { label: 'Pulley block', values: { inputForce: '220', outputForce: '800' } },
      ],
    }),
    defineMode<IdealMAResult>({
      id: 'lever',
      label: 'Lever geometry',
      description: 'Ideal mechanical advantage of a lever from its arm lengths.',
      fields: [
        {
          id: 'effortArm',
          label: 'Effort arm',
          symbol: 'd_{\\text{effort}}',
          quantity: 'length',
          defaultValue: '1.2',
          hint: 'Distance from the fulcrum to where you push.',
        },
        {
          id: 'loadArm',
          label: 'Load arm',
          symbol: 'd_{\\text{load}}',
          quantity: 'length',
          defaultValue: '0.3',
          hint: 'Distance from the fulcrum to the load.',
        },
        {
          id: 'inputForce',
          label: 'Input (effort) force',
          symbol: 'F_{\\text{in}}',
          quantity: 'force',
          defaultValue: '100',
        },
      ],
      solve: (v) =>
        solveIdealMA({
          effortArm: v.effortArm ?? NaN,
          loadArm: v.loadArm ?? NaN,
          inputForce: v.inputForce ?? NaN,
        }),
      results: (r) => [
        {
          id: 'ima',
          label: 'Ideal mechanical advantage',
          symbol: '\\text{IMA}',
          value: r.idealMA,
          quantity: 'ratio',
          primary: true,
        },
        {
          id: 'out',
          label: 'Ideal output force',
          symbol: 'F_{\\text{out}}',
          value: r.idealOutputForce,
          quantity: 'force',
          primary: true,
        },
      ],
      formulas: [
        {
          tex: '\\text{IMA} = \\dfrac{d_{\\text{effort}}}{d_{\\text{load}}}',
          caption: 'Ideal (frictionless) lever',
        },
        {
          tex: 'F_{\\text{out}} = \\text{IMA}\\cdot F_{\\text{in}}',
          caption: 'Ideal output force',
        },
      ],
      steps: (v, r) => [
        {
          label: 'Ratio of the arm lengths',
          tex: `\\text{IMA} = \\dfrac{${q(v.effortArm ?? 0, 'length')}}{${q(v.loadArm ?? 0, 'length')}} = ${texNumber(r.idealMA)}`,
        },
        {
          label: 'Multiply the effort',
          tex: `F_{\\text{out}} = ${texNumber(r.idealMA)} \\times ${q(v.inputForce ?? 0, 'force')} = ${q(r.idealOutputForce, 'force')}`,
        },
      ],
      Visual: IdealMAVisual,
      examples: [
        { label: 'Crowbar', values: { effortArm: '1.2', loadArm: '0.1', inputForce: '200' } },
        {
          label: 'Seesaw, balanced arms',
          values: { effortArm: '1.5', loadArm: '1.5', inputForce: '300' },
        },
      ],
    }),
    defineMode<EfficiencyResult>({
      id: 'efficiency',
      label: 'Efficiency',
      description: 'Compare ideal and actual mechanical advantage of a lever.',
      fields: [
        {
          id: 'effortArm',
          label: 'Effort arm',
          symbol: 'd_{\\text{effort}}',
          quantity: 'length',
          defaultValue: '1.2',
        },
        {
          id: 'loadArm',
          label: 'Load arm',
          symbol: 'd_{\\text{load}}',
          quantity: 'length',
          defaultValue: '0.3',
        },
        {
          id: 'inputForce',
          label: 'Measured input force',
          symbol: 'F_{\\text{in}}',
          quantity: 'force',
          defaultValue: '100',
        },
        {
          id: 'outputForce',
          label: 'Measured output force',
          symbol: 'F_{\\text{out}}',
          quantity: 'force',
          defaultValue: '320',
        },
      ],
      solve: (v) =>
        solveMachineEfficiency({
          effortArm: v.effortArm ?? NaN,
          loadArm: v.loadArm ?? NaN,
          inputForce: v.inputForce ?? NaN,
          outputForce: v.outputForce ?? NaN,
        }),
      results: (r) => [
        {
          id: 'eff',
          label: 'Efficiency',
          symbol: '\\eta',
          text: `${formatSig(r.efficiency * 100, 3)} %`,
          primary: true,
        },
        {
          id: 'ima',
          label: 'Ideal MA',
          symbol: '\\text{IMA}',
          value: r.idealMA,
          quantity: 'ratio',
        },
        {
          id: 'ama',
          label: 'Actual MA',
          symbol: '\\text{AMA}',
          value: r.actualMA,
          quantity: 'ratio',
        },
      ],
      formulas: [
        {
          tex: '\\text{IMA} = \\dfrac{d_{\\text{effort}}}{d_{\\text{load}}},\\qquad \\text{AMA} = \\dfrac{F_{\\text{out}}}{F_{\\text{in}}}',
        },
        {
          tex: '\\eta = \\dfrac{\\text{AMA}}{\\text{IMA}}\\times 100\\,\\%',
          caption: 'Efficiency',
        },
      ],
      steps: (v, r) => [
        {
          label: 'Ideal MA from geometry',
          tex: `\\text{IMA} = \\dfrac{${q(v.effortArm ?? 0, 'length')}}{${q(v.loadArm ?? 0, 'length')}} = ${texNumber(r.idealMA)}`,
        },
        {
          label: 'Actual MA from forces',
          tex: `\\text{AMA} = \\dfrac{${q(v.outputForce ?? 0, 'force')}}{${q(v.inputForce ?? 0, 'force')}} = ${texNumber(r.actualMA)}`,
        },
        {
          label: 'Efficiency',
          tex: `\\eta = \\dfrac{${texNumber(r.actualMA)}}{${texNumber(r.idealMA)}}\\times 100\\,\\% = ${texNumber(r.efficiency * 100, 3)}\\,\\%`,
        },
      ],
      Visual: EfficiencyVisual,
      examples: [
        {
          label: 'Wheelbarrow-style lever',
          values: { effortArm: '1.2', loadArm: '0.4', inputForce: '120', outputForce: '330' },
        },
      ],
    }),
  ],
  assumptions: [
    'Ideal mechanical advantage assumes a frictionless, rigid machine.',
    'Lever geometry: arm lengths are measured from the fulcrum, perpendicular to the forces.',
    'Forces are steady (no acceleration of the load).',
  ],
  about: [
    {
      title: 'Ideal versus actual',
      body: (
        <p>
          Ideal mechanical advantage comes from geometry alone: a lever with an effort arm four
          times longer than its load arm has an IMA of 4. Actual mechanical advantage uses measured
          forces, so it includes friction and flexing. It is always a little lower, and the ratio
          AMA ÷ IMA is the machine&apos;s efficiency.
        </p>
      ),
    },
    {
      title: 'Force for distance',
      body: (
        <p>
          No machine gives something for nothing. A lever that multiplies your force by four makes
          you move your end four times farther than the load moves. Levers, pulleys, ramps and
          screws all trade distance for force, or force for speed and range of motion when the
          advantage is below 1, as in your forearm.
        </p>
      ),
    },
  ],
  related: { articles: ['simple-machines', 'torque-and-rotational-motion'], simulations: [] },
};

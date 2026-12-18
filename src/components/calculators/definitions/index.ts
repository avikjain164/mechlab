import type { CalculatorSpec } from '../types';
import { gearRatioCalculator } from './gearRatio';
import { mechanicalAdvantageCalculator } from './mechanicalAdvantage';
import { powerCalculator } from './power';
import { projectileCalculator } from './projectile';
import { rotationalMotionCalculator } from './rotationalMotion';
import { springForceCalculator } from './springForce';
import { torqueCalculator } from './torque';
import { workEnergyCalculator } from './workEnergy';

/** All calculators, in catalog order. */
export const CALCULATOR_SPECS: readonly CalculatorSpec[] = [
  gearRatioCalculator,
  torqueCalculator,
  projectileCalculator,
  springForceCalculator,
  mechanicalAdvantageCalculator,
  powerCalculator,
  workEnergyCalculator,
  rotationalMotionCalculator,
];

export const getCalculatorSpec = (slug: string): CalculatorSpec | undefined =>
  CALCULATOR_SPECS.find((c) => c.slug === slug);

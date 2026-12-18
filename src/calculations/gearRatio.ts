/**
 * Gear ratio for a simple external spur-gear pair.
 *
 * Assumptions
 *  - Two external gears in mesh (no idler, no internal/ring gear).
 *  - Rigid teeth, no slip: the pitch-line speed is the same on both gears.
 *  - Ideal (lossless) transmission for the torque figure.
 *
 * Equations
 *  GR    = N_out / N_in                (speed reduction ratio)
 *  n_out = n_in / GR                   (rpm)
 *  T_out = T_in · GR                   (ideal torque multiplication)
 *  An external pair reverses the direction of rotation.
 */
import { Checker, failure, success, type CalculationResult } from './types';

export type GearField = 'inputTeeth' | 'outputTeeth' | 'inputSpeed';

export interface GearInput {
  inputTeeth: number;
  outputTeeth: number;
  /** Input (driver) speed, rpm, ≥ 0. */
  inputSpeed: number;
}

export interface GearResult {
  ratio: number;
  outputSpeed: number;
  speedChange: 'reduction' | 'increase' | 'none';
  /** Ideal output torque ÷ input torque. */
  torqueMultiplier: number;
  /** External gear pairs always reverse rotation. */
  direction: 'opposite';
  warnings: string[];
}

/** Below this, 20° full-depth involute spur gears undercut without profile shift. */
export const MIN_TEETH_WITHOUT_UNDERCUT = 13;

export function solveGearRatio(input: GearInput): CalculationResult<GearResult, GearField> {
  const c = new Checker<GearField>();
  for (const [field, label] of [
    ['inputTeeth', 'the input gear tooth count'],
    ['outputTeeth', 'the output gear tooth count'],
  ] as const) {
    const n = input[field];
    if (c.finite(field, n, label)) {
      c.require(field, Number.isInteger(n) && n >= 1, 'Tooth counts are whole numbers, 1 or more.');
    }
  }
  if (c.finite('inputSpeed', input.inputSpeed, 'the input speed')) {
    c.require(
      'inputSpeed',
      input.inputSpeed >= 0,
      'Enter a speed of 0 or more. Direction is reported separately.',
    );
  }
  if (c.issues.length) return failure(c.issues);

  const ratio = input.outputTeeth / input.inputTeeth;
  const warnings: string[] = [];
  const small = [input.inputTeeth, input.outputTeeth].filter((n) => n < MIN_TEETH_WITHOUT_UNDERCUT);
  if (small.length) {
    warnings.push(
      `Spur gears with fewer than ${MIN_TEETH_WITHOUT_UNDERCUT} teeth (20° pressure angle) undercut unless the tooth profile is shifted. The ratio is still correct.`,
    );
  }

  return success({
    ratio,
    outputSpeed: input.inputSpeed / ratio,
    speedChange: ratio > 1 ? 'reduction' : ratio < 1 ? 'increase' : 'none',
    torqueMultiplier: ratio,
    direction: 'opposite',
    warnings,
  });
}

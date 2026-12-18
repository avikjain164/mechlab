/**
 * Spring force from Hooke's law.
 *
 * Assumptions
 *  - Linear-elastic spring: force proportional to displacement, within the elastic limit.
 *  - Massless spring, static (equilibrium) loading.
 *  - Displacement is measured from the spring's free (unloaded) length:
 *    positive = extension (stretched), negative = compression.
 *
 * Equations
 *  |F|  = k · |x|           force magnitude
 *  F_s  = −k · x            restoring force: always opposes the displacement
 *  U    = ½ · k · x²        elastic potential energy stored
 */
import { Checker, failure, success, type CalculationResult } from './types';

export type SpringField = 'springConstant' | 'displacement';

export interface SpringInput {
  /** Spring constant k, N/m (> 0). */
  springConstant: number;
  /** Displacement from free length, m (+ extension, − compression). */
  displacement: number;
}

export interface SpringResult {
  forceMagnitude: number;
  /** Signed restoring force on the attached object (opposite to displacement), N. */
  restoringForce: number;
  state: 'extension' | 'compression' | 'rest';
  energy: number;
  warnings: string[];
}

export function solveSpringForce(input: SpringInput): CalculationResult<SpringResult, SpringField> {
  const c = new Checker<SpringField>();
  if (c.finite('springConstant', input.springConstant, 'the spring constant')) {
    c.require(
      'springConstant',
      input.springConstant > 0,
      'The spring constant must be greater than 0.',
    );
  }
  c.finite('displacement', input.displacement, 'the displacement');
  if (c.issues.length) return failure(c.issues);

  const { springConstant: k, displacement: x } = input;
  const restoring = x === 0 ? 0 : -k * x;
  return success({
    forceMagnitude: k * Math.abs(x),
    restoringForce: restoring,
    state: x > 0 ? 'extension' : x < 0 ? 'compression' : 'rest',
    energy: 0.5 * k * x * x,
    warnings: [],
  });
}

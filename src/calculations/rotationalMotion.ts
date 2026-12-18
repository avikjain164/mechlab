/**
 * Rotational kinematics with constant angular acceleration.
 *
 * Assumptions
 *  - Constant angular acceleration α over the interval 0 → t.
 *  - Rotation about a fixed axis. Counter-clockwise is positive.
 *
 * Equations
 *  ω   = ω₀ + α t
 *  θ   = ω₀ t + ½ α t²             (net angular displacement)
 *  ω̄   = (ω₀ + ω) / 2              (average angular velocity, valid for constant α)
 *  rev = θ / 2π
 * If ω changes sign during the interval (at t_r = −ω₀/α) the rotation reverses; the total
 * angle turned is then larger than the net displacement and is reported separately.
 */
import { Checker, failure, success, type CalculationResult } from './types';

export type RotationalField = 'initialAngularVelocity' | 'angularAcceleration' | 'time';

export interface RotationalInput {
  /** rad/s */
  initialAngularVelocity: number;
  /** rad/s² */
  angularAcceleration: number;
  /** s, ≥ 0 */
  time: number;
}

export interface RotationalResult {
  finalAngularVelocity: number;
  angularDisplacement: number;
  averageAngularVelocity: number;
  revolutions: number;
  /** Time at which ω passes through zero within the interval, else null. */
  reversalTime: number | null;
  /** Total angle swept (always ≥ |θ|), rad. */
  totalAngleTurned: number;
  warnings: string[];
}

export function angleAt(input: RotationalInput, t: number): number {
  return input.initialAngularVelocity * t + 0.5 * input.angularAcceleration * t * t;
}

export function solveRotationalMotion(
  input: RotationalInput,
): CalculationResult<RotationalResult, RotationalField> {
  const c = new Checker<RotationalField>();
  c.finite('initialAngularVelocity', input.initialAngularVelocity, 'the initial angular velocity');
  c.finite('angularAcceleration', input.angularAcceleration, 'the angular acceleration');
  if (c.finite('time', input.time, 'the time'))
    c.require('time', input.time >= 0, 'Time must be 0 or more.');
  if (c.issues.length) return failure(c.issues);

  const { initialAngularVelocity: w0, angularAcceleration: a, time: t } = input;
  const w = w0 + a * t;
  const theta = angleAt(input, t);
  const tr = a !== 0 ? -w0 / a : null;
  const reversalTime = tr !== null && tr > 0 && tr < t ? tr : null;
  const totalAngleTurned =
    reversalTime === null
      ? Math.abs(theta)
      : Math.abs(angleAt(input, reversalTime)) + Math.abs(theta - angleAt(input, reversalTime));

  const warnings =
    reversalTime === null
      ? []
      : [
          `The rotation stops and reverses at t = ${reversalTime.toPrecision(3)} s. θ is the net displacement; the total angle turned is larger.`,
        ];

  return success({
    finalAngularVelocity: w,
    angularDisplacement: theta,
    averageAngularVelocity: (w0 + w) / 2,
    revolutions: theta / (2 * Math.PI),
    reversalTime,
    totalAngleTurned,
    warnings,
  });
}

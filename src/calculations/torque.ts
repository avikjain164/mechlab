/**
 * Torque produced by a force applied to a lever arm.
 *
 * Assumptions
 *  - Rigid lever, pivot fixed; the force acts in the plane of rotation.
 *  - θ is the angle between the lever arm (pivot → point of application) and the force, 0–180°.
 *
 * Equations
 *  τ   = F · r · sin θ
 *  F⊥  = F · sin θ        (the component that turns the lever)
 *  F∥  = F · cos θ        (the component along the arm; produces no torque)
 *  r⊥  = r · sin θ        (moment arm: perpendicular distance from pivot to the force's line)
 */
import { cosDeg, sinDeg } from './trig';
import { Checker, failure, success, type CalculationResult } from './types';

export type TorqueField = 'force' | 'distance' | 'angle';

export interface TorqueInput {
  /** Force magnitude, N (≥ 0). */
  force: number;
  /** Distance from pivot to the point of application, m (≥ 0). */
  distance: number;
  /** Angle between lever arm and force, degrees, 0–180. */
  angle: number;
}

export interface TorqueResult {
  torque: number;
  perpendicularForce: number;
  parallelForce: number;
  momentArm: number;
  /** τ / τ_max, i.e. sin θ. */
  effectiveness: number;
  warnings: string[];
}

export function solveTorque(input: TorqueInput): CalculationResult<TorqueResult, TorqueField> {
  const c = new Checker<TorqueField>();
  if (c.finite('force', input.force, 'the force')) {
    c.require(
      'force',
      input.force >= 0,
      'Enter the force magnitude (0 or more). Use the angle for its direction.',
    );
  }
  if (c.finite('distance', input.distance, 'the distance')) {
    c.require('distance', input.distance >= 0, 'Distance from the pivot must be 0 or more.');
  }
  if (c.finite('angle', input.angle, 'the angle')) {
    c.require(
      'angle',
      input.angle >= 0 && input.angle <= 180,
      'The angle between the arm and the force is between 0° and 180°.',
    );
  }
  if (c.issues.length) return failure(c.issues);

  const s = sinDeg(input.angle);
  const warnings: string[] = [];
  if (s === 0 && input.force > 0 && input.distance > 0) {
    warnings.push(
      'The force acts along the lever arm, so it produces no torque: it only pushes or pulls on the pivot.',
    );
  }
  return success({
    torque: input.force * input.distance * s,
    perpendicularForce: input.force * s,
    parallelForce: input.force * cosDeg(input.angle),
    momentArm: input.distance * s,
    effectiveness: s,
    warnings,
  });
}

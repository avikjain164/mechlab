/**
 * Mechanical power delivered by a force acting on a moving object.
 *
 * Assumptions
 *  - Constant force and velocity over the instant considered (instantaneous power).
 *  - θ is the angle between the force and the velocity, 0–180°.
 *
 * Equations
 *  P = F · v · cos θ          (W)
 *  F_∥ = F · cos θ            (force component along the motion; only it does work)
 *  1 hp (mechanical) = 550 ft·lbf/s ≈ 745.7 W
 */
import { cosDeg } from './trig';
import { Checker, failure, success, type CalculationResult } from './types';
import { getUnit } from './units';

export type PowerField = 'force' | 'velocity' | 'angle';

export interface PowerInput {
  force: number;
  velocity: number;
  angle: number;
}

export interface PowerResult {
  power: number;
  kilowatts: number;
  horsepower: number;
  effectiveForce: number;
  warnings: string[];
}

export function solvePower(input: PowerInput): CalculationResult<PowerResult, PowerField> {
  const c = new Checker<PowerField>();
  if (c.finite('force', input.force, 'the force')) {
    c.require(
      'force',
      input.force >= 0,
      'Enter the force magnitude (0 or more). Use the angle for its direction.',
    );
  }
  if (c.finite('velocity', input.velocity, 'the velocity')) {
    c.require(
      'velocity',
      input.velocity >= 0,
      'Enter the speed (0 or more). Use the angle for direction.',
    );
  }
  if (c.finite('angle', input.angle, 'the angle')) {
    c.require(
      'angle',
      input.angle >= 0 && input.angle <= 180,
      'The angle between force and velocity is between 0° and 180°.',
    );
  }
  if (c.issues.length) return failure(c.issues);

  const cos = cosDeg(input.angle);
  const power = input.force * input.velocity * cos;
  const warnings: string[] = [];
  if (cos === 0 && input.force > 0 && input.velocity > 0) {
    warnings.push(
      'The force is perpendicular to the motion, so it transfers no energy (zero power).',
    );
  } else if (cos < 0) {
    warnings.push(
      'The force opposes the motion, so power is negative: energy is being removed, as in braking.',
    );
  }
  return success({
    power,
    kilowatts: power / 1000,
    horsepower: power / getUnit('power', 'hp').factor,
    effectiveForce: input.force * cos,
    warnings,
  });
}

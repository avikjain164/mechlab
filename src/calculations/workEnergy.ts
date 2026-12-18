/**
 * Work, kinetic energy and gravitational potential energy.
 *
 * Equations
 *  W  = F · d · cos θ       work by a constant force over a straight displacement
 *  KE = ½ · m · v²          translational kinetic energy (non-relativistic)
 *  PE = m · g · h           gravitational PE near a surface, h measured from a chosen reference
 */
import { cosDeg } from './trig';
import { Checker, failure, success, type CalculationResult } from './types';

export type WorkField = 'force' | 'distance' | 'angle';
export type KineticField = 'mass' | 'velocity';
export type PotentialField = 'mass' | 'gravity' | 'height';

export interface WorkResult {
  work: number;
  effectiveForce: number;
  warnings: string[];
}

export function solveWork(input: {
  force: number;
  distance: number;
  angle: number;
}): CalculationResult<WorkResult, WorkField> {
  const c = new Checker<WorkField>();
  if (c.finite('force', input.force, 'the force')) {
    c.require(
      'force',
      input.force >= 0,
      'Enter the force magnitude (0 or more). Use the angle for its direction.',
    );
  }
  if (c.finite('distance', input.distance, 'the distance')) {
    c.require('distance', input.distance >= 0, 'Enter the distance moved (0 or more).');
  }
  if (c.finite('angle', input.angle, 'the angle')) {
    c.require(
      'angle',
      input.angle >= 0 && input.angle <= 180,
      'The angle between force and displacement is between 0° and 180°.',
    );
  }
  if (c.issues.length) return failure(c.issues);
  const cos = cosDeg(input.angle);
  const warnings: string[] = [];
  if (cos === 0 && input.force > 0 && input.distance > 0) {
    warnings.push(
      'The force is perpendicular to the displacement, so it does no work (like carrying a bag horizontally at constant height).',
    );
  } else if (cos < 0) {
    warnings.push(
      'The force opposes the displacement, so the work is negative: the force removes energy from the object (friction does this).',
    );
  }
  return success({
    work: input.force * input.distance * cos,
    effectiveForce: input.force * cos,
    warnings,
  });
}

export interface KineticResult {
  kineticEnergy: number;
  warnings: string[];
}

export function solveKineticEnergy(input: {
  mass: number;
  velocity: number;
}): CalculationResult<KineticResult, KineticField> {
  const c = new Checker<KineticField>();
  if (c.finite('mass', input.mass, 'the mass'))
    c.require('mass', input.mass > 0, 'Mass must be greater than 0.');
  c.finite('velocity', input.velocity, 'the velocity');
  if (c.issues.length) return failure(c.issues);
  const warnings =
    input.velocity < 0
      ? [
          'Kinetic energy depends on speed, not direction: a negative velocity gives the same energy as a positive one.',
        ]
      : [];
  return success({ kineticEnergy: 0.5 * input.mass * input.velocity * input.velocity, warnings });
}

export interface PotentialResult {
  potentialEnergy: number;
  warnings: string[];
}

export function solvePotentialEnergy(input: {
  mass: number;
  gravity: number;
  height: number;
}): CalculationResult<PotentialResult, PotentialField> {
  const c = new Checker<PotentialField>();
  if (c.finite('mass', input.mass, 'the mass'))
    c.require('mass', input.mass > 0, 'Mass must be greater than 0.');
  if (c.finite('gravity', input.gravity, 'gravitational acceleration')) {
    c.require(
      'gravity',
      input.gravity > 0,
      'Gravity must be greater than 0 (Earth is about 9.81 m/s²).',
    );
  }
  c.finite('height', input.height, 'the height');
  if (c.issues.length) return failure(c.issues);
  const warnings =
    input.height < 0
      ? [
          'A negative height means the object is below your reference level, so its potential energy relative to that level is negative.',
        ]
      : [];
  return success({ potentialEnergy: input.mass * input.gravity * input.height, warnings });
}

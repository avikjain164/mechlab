/**
 * Block on an inclined plane with Coulomb friction (simplified model).
 *
 * Assumptions
 *  - Rigid block, flat plane, released from rest; no air resistance; constant g.
 *  - Coulomb friction: static friction holds up to μₛ·N, sliding friction is μₖ·N (μₖ ≤ μₛ).
 *
 * Equations (θ = incline angle)
 *  W = m g,   W∥ = m g sin θ (down the slope),   W⊥ = m g cos θ
 *  N = m g cos θ
 *  If W∥ ≤ μₛ N  → static: friction = W∥ up the slope, a = 0          (θ ≤ θc = arctan μₛ)
 *  else          → sliding: friction = μₖ N up the slope, a = g (sin θ − μₖ cos θ)
 */
import { cosDeg, radToDeg, sinDeg } from '@/calculations/trig';
import { Checker, failure, success, type CalculationResult } from '@/calculations/types';

export type InclineField = 'angle' | 'mass' | 'staticFriction' | 'kineticFriction' | 'gravity';

export interface InclineParams {
  /** degrees, 0–89 */
  angle: number;
  /** kg, > 0 */
  mass: number;
  /** μₛ ≥ 0 */
  staticFriction: number;
  /** μₖ, 0 ≤ μₖ ≤ μₛ */
  kineticFriction: number;
  /** m/s², > 0 */
  gravity: number;
}

export interface InclineResult {
  weight: number;
  parallelWeight: number;
  perpendicularWeight: number;
  normalForce: number;
  /** Friction magnitude, acting up the slope. */
  friction: number;
  frictionKind: 'static' | 'kinetic' | 'none';
  maxStaticFriction: number;
  /** Down-slope acceleration, m/s² (0 when static). */
  acceleration: number;
  /** Angle at which the block starts to slip, degrees. */
  criticalAngle: number;
  sliding: boolean;
  warnings: string[];
}

export function solveIncline(p: InclineParams): CalculationResult<InclineResult, InclineField> {
  const c = new Checker<InclineField>();
  if (c.finite('angle', p.angle, 'the angle'))
    c.require(
      'angle',
      p.angle >= 0 && p.angle < 90,
      'Use an incline angle from 0° up to (but not including) 90°.',
    );
  if (c.finite('mass', p.mass, 'the mass'))
    c.require('mass', p.mass > 0, 'Mass must be greater than 0.');
  if (c.finite('staticFriction', p.staticFriction, 'μₛ'))
    c.require('staticFriction', p.staticFriction >= 0, 'μₛ must be 0 or more.');
  if (c.finite('kineticFriction', p.kineticFriction, 'μₖ')) {
    c.require('kineticFriction', p.kineticFriction >= 0, 'μₖ must be 0 or more.');
    c.require(
      'kineticFriction',
      p.kineticFriction <= p.staticFriction,
      'μₖ cannot exceed μₛ: sliding friction is never larger than the static limit.',
    );
  }
  if (c.finite('gravity', p.gravity, 'gravity'))
    c.require('gravity', p.gravity > 0, 'Gravity must be greater than 0.');
  if (c.issues.length) return failure(c.issues);

  const weight = p.mass * p.gravity;
  const parallel = weight * sinDeg(p.angle);
  const perpendicular = weight * cosDeg(p.angle);
  const normal = perpendicular;
  const maxStatic = p.staticFriction * normal;
  const criticalAngle = radToDeg(Math.atan(p.staticFriction));
  // Tolerance so that θ exactly at θc counts as holding (friction can just balance).
  const sliding = parallel > maxStatic * (1 + 1e-12);
  const friction = sliding ? p.kineticFriction * normal : parallel;
  const acceleration = sliding
    ? p.gravity * (sinDeg(p.angle) - p.kineticFriction * cosDeg(p.angle))
    : 0;
  const warnings: string[] = [];
  if (!sliding && p.angle > 0 && maxStatic > 0 && parallel / maxStatic > 0.9) {
    warnings.push(
      'Static friction is close to its limit: a slightly steeper slope will make the block slip.',
    );
  }

  return success({
    weight,
    parallelWeight: parallel,
    perpendicularWeight: perpendicular,
    normalForce: normal,
    friction,
    frictionKind: friction === 0 ? 'none' : sliding ? 'kinetic' : 'static',
    maxStaticFriction: maxStatic,
    acceleration,
    criticalAngle,
    sliding,
    warnings,
  });
}

/** Distance slid down the slope after t seconds from rest. */
export const slideDistance = (acceleration: number, t: number): number =>
  0.5 * acceleration * t * t;

/** Friction force for a block at rest/sliding at angle θ (for the friction-vs-angle chart). */
export function frictionAtAngle(p: Omit<InclineParams, 'angle'>, angle: number): number {
  const result = solveIncline({ ...p, angle });
  return result.ok ? result.value.friction : 0;
}

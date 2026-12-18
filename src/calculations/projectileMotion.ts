/**
 * Projectile motion: ideal ballistic flight over flat ground.
 *
 * Model and assumptions
 *  - No air resistance (drag-free).
 *  - Uniform gravitational field of magnitude g acting straight down.
 *  - Launch from height h₀ ≥ 0 above flat, level ground; flight ends when y = 0.
 *  - Point mass (no rotation, no size).
 *
 * Equations (θ measured from the horizontal, positive upward)
 *  vₓ   = v₀·cos θ                      (constant)
 *  v_y0 = v₀·sin θ
 *  x(t) = vₓ·t
 *  y(t) = h₀ + v_y0·t − ½·g·t²
 *  Time to apex   t_apex = v_y0 / g                  (only if v_y0 > 0)
 *  Maximum height H      = h₀ + v_y0² / (2g)         (h₀ if v_y0 ≤ 0)
 *  Flight time    T      = (v_y0 + √(v_y0² + 2·g·h₀)) / g   (the positive root of y(T) = 0)
 *  Range          R      = vₓ·T
 */
import {
  failure,
  isFiniteNumber,
  success,
  type CalculationResult,
  type ValidationIssue,
} from './types';
import { cosDeg, radToDeg, sinDeg } from './trig';

export type ProjectileField = 'initialSpeed' | 'launchAngle' | 'initialHeight' | 'gravity';

export interface ProjectileInput {
  /** Launch speed v₀ in m/s (≥ 0). */
  initialSpeed: number;
  /** Launch angle θ in degrees from horizontal, in [−90, 90]. Negative means launched downward. */
  launchAngle: number;
  /** Launch height h₀ in m above the landing ground (≥ 0). */
  initialHeight: number;
  /** Gravitational acceleration g in m/s² (> 0). */
  gravity: number;
}

export interface ProjectileResult {
  /** Horizontal velocity component vₓ (m/s); constant throughout flight. */
  horizontalVelocity: number;
  /** Initial vertical velocity component v_y0 (m/s); positive is upward. */
  initialVerticalVelocity: number;
  /** Time from launch to the highest point (s); 0 when launched level or downward. */
  timeToApex: number;
  /** Horizontal position of the highest point (m). */
  apexDistance: number;
  /** Highest point above the ground (m). */
  maxHeight: number;
  /** Time from launch to landing (s). */
  flightTime: number;
  /** Horizontal distance travelled when it lands (m). */
  range: number;
  /** Speed at impact (m/s). */
  impactSpeed: number;
  /** Impact angle below the horizontal (degrees). */
  impactAngle: number;
}

export interface TrajectoryPoint {
  t: number;
  x: number;
  y: number;
}

export function validateProjectileInput(
  input: ProjectileInput,
): ValidationIssue<ProjectileField>[] {
  const issues: ValidationIssue<ProjectileField>[] = [];
  const { initialSpeed, launchAngle, initialHeight, gravity } = input;

  if (!isFiniteNumber(initialSpeed)) {
    issues.push({ field: 'initialSpeed', message: 'Enter the launch speed as a number.' });
  } else if (initialSpeed < 0) {
    issues.push({
      field: 'initialSpeed',
      message: 'Speed cannot be negative. Use the launch angle to set direction.',
    });
  }

  if (!isFiniteNumber(launchAngle)) {
    issues.push({ field: 'launchAngle', message: 'Enter the launch angle as a number.' });
  } else if (launchAngle < -90 || launchAngle > 90) {
    issues.push({
      field: 'launchAngle',
      message: 'Launch angle must be between −90° (straight down) and 90° (straight up).',
    });
  }

  if (!isFiniteNumber(initialHeight)) {
    issues.push({ field: 'initialHeight', message: 'Enter the launch height as a number.' });
  } else if (initialHeight < 0) {
    issues.push({
      field: 'initialHeight',
      message: 'Launch height must be 0 or greater (measured above the landing ground).',
    });
  }

  if (!isFiniteNumber(gravity)) {
    issues.push({ field: 'gravity', message: 'Enter gravitational acceleration as a number.' });
  } else if (gravity <= 0) {
    issues.push({
      field: 'gravity',
      message: 'Gravity must be greater than 0 m/s² (Earth is about 9.81 m/s²).',
    });
  }

  return issues;
}

/**
 * Positive landing time for y(t) = h₀ + v_y0·t − ½gt² = 0.
 *
 * Uses the numerically stable form of the quadratic root: when v_y0 < 0 the textbook form
 * (v_y0 + √D)/g subtracts nearly equal numbers, so we use the algebraically identical
 * 2h₀ / (√D − v_y0) instead.
 */
function landingTime(vy0: number, h0: number, g: number): number {
  const root = Math.sqrt(vy0 * vy0 + 2 * g * h0);
  if (vy0 >= 0) return (vy0 + root) / g;
  const denominator = root - vy0; // strictly positive because vy0 < 0
  return (2 * h0) / denominator;
}

export function solveProjectile(
  input: ProjectileInput,
): CalculationResult<ProjectileResult, ProjectileField> {
  const issues = validateProjectileInput(input);
  if (issues.length > 0) return failure(issues);

  const { initialSpeed: v0, launchAngle: theta, initialHeight: h0, gravity: g } = input;

  const vx = v0 * cosDeg(theta);
  const vy0 = v0 * sinDeg(theta);

  const rising = vy0 > 0;
  const timeToApex = rising ? vy0 / g : 0;
  const maxHeight = rising ? h0 + (vy0 * vy0) / (2 * g) : h0;
  const flightTime = landingTime(vy0, h0, g);
  const range = vx * flightTime;

  const vyImpact = vy0 - g * flightTime;
  const impactSpeed = Math.hypot(vx, vyImpact);
  const impactAngle = flightTime === 0 ? 0 : radToDeg(Math.atan2(-vyImpact, vx));

  return success({
    horizontalVelocity: vx,
    initialVerticalVelocity: vy0,
    timeToApex,
    apexDistance: vx * timeToApex,
    maxHeight,
    flightTime,
    range,
    impactSpeed,
    impactAngle,
  });
}

/** Position at time t (s). Valid for 0 ≤ t ≤ flightTime. */
export function positionAt(input: ProjectileInput, t: number): TrajectoryPoint {
  const vx = input.initialSpeed * cosDeg(input.launchAngle);
  const vy0 = input.initialSpeed * sinDeg(input.launchAngle);
  return {
    t,
    x: vx * t,
    y: input.initialHeight + vy0 * t - 0.5 * input.gravity * t * t,
  };
}

/**
 * Evenly time-spaced samples from launch to landing (inclusive).
 * The final point is pinned to y = 0 to avoid floating-point residue below the ground line.
 */
export function sampleTrajectory(
  input: ProjectileInput,
  flightTime: number,
  samples = 96,
): TrajectoryPoint[] {
  if (flightTime <= 0) return [positionAt(input, 0)];
  const count = Math.max(2, Math.floor(samples));
  const points: TrajectoryPoint[] = [];
  for (let i = 0; i < count; i += 1) {
    const t = (flightTime * i) / (count - 1);
    points.push(positionAt(input, t));
  }
  const last = points[points.length - 1];
  if (last) last.y = 0;
  return points;
}

export const EARTH_GRAVITY = 9.81;

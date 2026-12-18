/**
 * Degree-based trigonometry with exact results at multiples of 30°.
 *
 * Why: `Math.sin(Math.PI)` is 1.22e-16, not 0. Engineering results such as torque at 180°
 * or power with a 90° force must be exactly zero, not a tiny residue that formats as
 * "1.225 × 10⁻¹⁶". Exact table values also make textbook angles (30°, 60°) reproducible.
 */

const SQRT3_2 = Math.sqrt(3) / 2;
/** sin of 0°, 30°, 60°, …, 330° */
const SIN_TABLE = [
  0,
  0.5,
  SQRT3_2,
  1,
  SQRT3_2,
  0.5,
  0,
  -0.5,
  -SQRT3_2,
  -1,
  -SQRT3_2,
  -0.5,
] as const;

const DEG_TO_RAD = Math.PI / 180;

/** Normalize any finite angle to the half-open interval [0, 360). */
export function normalizeDegrees(degrees: number): number {
  const r = degrees % 360;
  const n = r < 0 ? r + 360 : r;
  // Avoid returning -0 or 360 due to floating point.
  return n === 360 || Object.is(n, -0) ? 0 : n;
}

export function sinDeg(degrees: number): number {
  const n = normalizeDegrees(degrees);
  if (n % 30 === 0) return SIN_TABLE[n / 30] as number;
  return Math.sin(n * DEG_TO_RAD);
}

export function cosDeg(degrees: number): number {
  return sinDeg(degrees + 90);
}

export const degToRad = (degrees: number): number => degrees * DEG_TO_RAD;
export const radToDeg = (radians: number): number => radians / DEG_TO_RAD;

/**
 * Mass on a linear spring with viscous damping, driven by a constant applied force.
 *
 *   m ẍ + c ẋ + k x = F          (x measured from the spring's free length)
 *   equilibrium   x_eq = F / k   (Hooke's law: the spring force −k·x_eq balances F)
 *   natural freq  ω_n = √(k/m),  damping ratio ζ = c / (2√(k m)),  period T = 2π/ω_d
 *
 * Integrated with classical RK4 at a fixed step, which is accurate and stable for the
 * parameter ranges the simulator allows (checked by tests against the analytic solution).
 */

export interface SpringParams {
  /** N/m, > 0 */
  springConstant: number;
  /** N (positive pulls to stretch, negative pushes to compress) */
  appliedForce: number;
  /** kg, > 0 */
  mass: number;
  /** ζ, 0 ≤ ζ */
  dampingRatio: number;
}

export interface SpringMotionState {
  x: number;
  v: number;
}

export const equilibrium = ({ springConstant, appliedForce }: SpringParams): number =>
  appliedForce / springConstant;

export const naturalFrequency = ({ springConstant, mass }: SpringParams): number =>
  Math.sqrt(springConstant / mass);

/** Damped period (s); Infinity when critically or over-damped. */
export function dampedPeriod(p: SpringParams): number {
  const wn = naturalFrequency(p);
  if (p.dampingRatio >= 1) return Number.POSITIVE_INFINITY;
  return (2 * Math.PI) / (wn * Math.sqrt(1 - p.dampingRatio ** 2));
}

function acceleration(p: SpringParams, x: number, v: number): number {
  const c = 2 * p.dampingRatio * Math.sqrt(p.springConstant * p.mass);
  return (p.appliedForce - c * v - p.springConstant * x) / p.mass;
}

/** One RK4 step of size dt. */
export function stepSpring(p: SpringParams, s: SpringMotionState, dt: number): SpringMotionState {
  const k1x = s.v;
  const k1v = acceleration(p, s.x, s.v);
  const k2x = s.v + 0.5 * dt * k1v;
  const k2v = acceleration(p, s.x + 0.5 * dt * k1x, s.v + 0.5 * dt * k1v);
  const k3x = s.v + 0.5 * dt * k2v;
  const k3v = acceleration(p, s.x + 0.5 * dt * k2x, s.v + 0.5 * dt * k2v);
  const k4x = s.v + dt * k3v;
  const k4v = acceleration(p, s.x + dt * k3x, s.v + dt * k3v);
  return {
    x: s.x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x),
    v: s.v + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v),
  };
}

/** Advance by `elapsed` seconds using fixed sub-steps (frame-rate independent). */
export function advanceSpring(
  p: SpringParams,
  s: SpringMotionState,
  elapsed: number,
  maxStep = 1 / 480,
): SpringMotionState {
  let state = s;
  let remaining = elapsed;
  while (remaining > 1e-12) {
    const dt = Math.min(maxStep, remaining);
    state = stepSpring(p, state, dt);
    remaining -= dt;
  }
  return state;
}

/** Total mechanical energy relative to the free length (spring PE + KE − work potential of F). */
export function springEnergy(p: SpringParams, s: SpringMotionState): number {
  return 0.5 * p.mass * s.v * s.v + 0.5 * p.springConstant * s.x * s.x - p.appliedForce * s.x;
}

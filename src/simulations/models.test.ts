import { describe, expect, it } from 'vitest';
import { drivenAngleFor, driverAngleAt, gearState, playbackRate } from './gears/model';
import { frictionAtAngle, slideDistance, solveIncline } from './inclinedPlane/model';
import {
  advanceSpring,
  dampedPeriod,
  equilibrium,
  springEnergy,
  type SpringParams,
} from './spring/model';

describe('gear simulation', () => {
  it('matches the gear-ratio calculator', () => {
    const s = gearState({ inputTeeth: 20, outputTeeth: 60, inputRpm: 1200 });
    expect(s.ratio).toBe(3);
    expect(s.outputRpm).toBe(400);
    expect(s.inputOmega).toBeCloseTo(125.66371, 4);
  });

  it('keeps the teeth in mesh: tooth-pitch arc lengths agree at every instant', () => {
    for (const t of [0, 0.37, 1.5, 12.25]) {
      const a1 = driverAngleAt(90, t);
      const a2 = drivenAngleFor(a1, 12, 30);
      // Teeth passed through the mesh: N₁·(θ₁/360) must equal −N₂·(θ₂/360).
      expect((12 * a1) / 360).toBeCloseTo((-30 * a2) / 360, 9);
    }
  });

  it('slows the animation of fast gears and says by how much', () => {
    expect(playbackRate(20)).toBe(1); // 1/3 rev/s is visible in real time
    expect(playbackRate(1200)).toBeCloseTo(0.025, 12); // 20 rev/s shown at 1/40 speed
  });
});

describe('spring simulation (RK4)', () => {
  const base: SpringParams = { springConstant: 100, appliedForce: 20, mass: 1, dampingRatio: 0.2 };

  it('settles at the Hooke’s-law equilibrium x = F/k', () => {
    const s = advanceSpring(base, { x: 0, v: 0 }, 20);
    expect(equilibrium(base)).toBe(0.2);
    expect(s.x).toBeCloseTo(0.2, 6);
    expect(s.v).toBeCloseTo(0, 6);
  });

  it('matches the analytic undamped solution x(t) = x_eq(1 − cos ω t)', () => {
    const p = { ...base, dampingRatio: 0 };
    const w = Math.sqrt(p.springConstant / p.mass);
    for (const t of [0.1, 0.5, 1.3]) {
      const s = advanceSpring(p, { x: 0, v: 0 }, t);
      expect(s.x).toBeCloseTo(0.2 * (1 - Math.cos(w * t)), 7);
    }
    expect(dampedPeriod(p)).toBeCloseTo((2 * Math.PI) / 10, 12);
  });

  it('conserves energy without damping and loses it with damping', () => {
    const undamped = { ...base, dampingRatio: 0 };
    const e0 = springEnergy(undamped, { x: 0, v: 0 });
    const e1 = springEnergy(undamped, advanceSpring(undamped, { x: 0, v: 0 }, 5));
    expect(e1).toBeCloseTo(e0, 6);
    const damped = springEnergy(base, advanceSpring(base, { x: 0, v: 0 }, 5));
    expect(damped).toBeLessThan(e0);
  });

  it('is frame-rate independent', () => {
    const one = advanceSpring(base, { x: 0, v: 0 }, 1);
    let many = { x: 0, v: 0 };
    for (let i = 0; i < 60; i += 1) many = advanceSpring(base, many, 1 / 60);
    expect(many.x).toBeCloseTo(one.x, 9);
  });
});

describe('inclined plane', () => {
  const p = { mass: 10, staticFriction: 0.6, kineticFriction: 0.4, gravity: 9.81 };

  it('holds with static friction below the critical angle', () => {
    const r = solveIncline({ ...p, angle: 30 });
    if (!r.ok) throw new Error('invalid');
    expect(r.value.sliding).toBe(false);
    expect(r.value.frictionKind).toBe('static');
    expect(r.value.friction).toBeCloseTo(49.05, 9); // = m g sin 30° exactly balances
    expect(r.value.acceleration).toBe(0);
    expect(r.value.normalForce).toBeCloseTo(98.1 * Math.cos(Math.PI / 6), 9);
    expect(r.value.criticalAngle).toBeCloseTo(30.9638, 3); // arctan 0.6
  });

  it('slides with kinetic friction above the critical angle', () => {
    const r = solveIncline({ ...p, angle: 40 });
    if (!r.ok) throw new Error('invalid');
    expect(r.value.sliding).toBe(true);
    expect(r.value.frictionKind).toBe('kinetic');
    // a = g(sin 40° − 0.4 cos 40°) = 3.2996 m/s²
    expect(r.value.acceleration).toBeCloseTo(3.2996, 3);
    expect(r.value.friction).toBeCloseTo(0.4 * 98.1 * Math.cos((40 * Math.PI) / 180), 9);
    expect(slideDistance(r.value.acceleration, 2)).toBeCloseTo(2 * r.value.acceleration, 9);
  });

  it('friction jumps down from the static limit to kinetic at θc', () => {
    const below = frictionAtAngle(p, 30.9);
    const above = frictionAtAngle(p, 31.1);
    expect(above).toBeLessThan(below);
  });

  it('has no friction on a flat surface and rejects μₖ > μₛ', () => {
    const flat = solveIncline({ ...p, angle: 0 });
    if (!flat.ok) throw new Error('invalid');
    expect(flat.value.friction).toBe(0);
    expect(flat.value.frictionKind).toBe('none');
    const bad = solveIncline({ ...p, angle: 20, kineticFriction: 0.7 });
    expect(bad.ok).toBe(false);
  });
});

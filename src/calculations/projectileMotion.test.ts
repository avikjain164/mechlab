import { describe, expect, it } from 'vitest';
import {
  EARTH_GRAVITY,
  positionAt,
  sampleTrajectory,
  solveProjectile,
  type ProjectileInput,
} from './projectileMotion';

const solve = (input: ProjectileInput) => {
  const result = solveProjectile(input);
  if (!result.ok) throw new Error(`Expected success, got ${JSON.stringify(result.issues)}`);
  return result.value;
};

describe('solveProjectile: reference cases', () => {
  it('45° launch from the ground (textbook symmetric case)', () => {
    // v0 = 20 m/s, θ = 45°, g = 9.81 → R = v0²/g = 40.7747 m, H = v0²/(4g) = 10.1937 m
    const r = solve({ initialSpeed: 20, launchAngle: 45, initialHeight: 0, gravity: 9.81 });
    expect(r.horizontalVelocity).toBeCloseTo(14.142136, 5);
    expect(r.initialVerticalVelocity).toBeCloseTo(14.142136, 5);
    expect(r.timeToApex).toBeCloseTo(1.441604, 5);
    expect(r.maxHeight).toBeCloseTo(10.19368, 5);
    expect(r.flightTime).toBeCloseTo(2.883207, 5);
    expect(r.range).toBeCloseTo(40.77472, 4);
    expect(r.apexDistance).toBeCloseTo(r.range / 2, 9);
    // Symmetric flight: lands at launch speed and mirrored angle.
    expect(r.impactSpeed).toBeCloseTo(20, 9);
    expect(r.impactAngle).toBeCloseTo(45, 9);
  });

  it('horizontal launch from a height (θ = 0)', () => {
    // T = √(2h/g) = √(40 / 9.81) = 2.019275 s; R = v0·T
    const r = solve({ initialSpeed: 10, launchAngle: 0, initialHeight: 20, gravity: 9.81 });
    expect(r.initialVerticalVelocity).toBe(0);
    expect(r.timeToApex).toBe(0);
    expect(r.maxHeight).toBe(20);
    expect(r.flightTime).toBeCloseTo(2.019275, 5);
    expect(r.range).toBeCloseTo(20.19275, 4);
    // v_impact = √(v0² + 2gh) = √(100 + 392.4)
    expect(r.impactSpeed).toBeCloseTo(Math.sqrt(492.4), 9);
    expect(r.impactAngle).toBeCloseTo(63.22, 1);
  });

  it('downward launch from a height uses the positive, numerically stable root', () => {
    // v0 = 10, θ = −30° → vy0 = −5, vx = 8.660254; T = 2h / (√(vy0² + 2gh) − vy0)
    const r = solve({ initialSpeed: 10, launchAngle: -30, initialHeight: 10, gravity: 9.81 });
    expect(r.initialVerticalVelocity).toBe(-5);
    expect(r.horizontalVelocity).toBeCloseTo(8.660254, 6);
    expect(r.maxHeight).toBe(10);
    expect(r.flightTime).toBeCloseTo(1.006401, 6);
    expect(r.range).toBeCloseTo(8.715689, 5);
    const landing = positionAt(
      { initialSpeed: 10, launchAngle: -30, initialHeight: 10, gravity: 9.81 },
      r.flightTime,
    );
    expect(landing.y).toBeCloseTo(0, 9);
  });

  it('straight up: zero range exactly, H = v0²/2g', () => {
    const r = solve({ initialSpeed: 10, launchAngle: 90, initialHeight: 0, gravity: 9.81 });
    expect(r.horizontalVelocity).toBe(0);
    expect(r.range).toBe(0);
    expect(r.maxHeight).toBeCloseTo(100 / 19.62, 9);
    expect(r.flightTime).toBeCloseTo(20 / 9.81, 9);
  });

  it('non-Earth gravity scales range by 1/g (Moon, g = 1.62 m/s²)', () => {
    const r = solve({ initialSpeed: 20, launchAngle: 45, initialHeight: 0, gravity: 1.62 });
    expect(r.range).toBeCloseTo(400 / 1.62, 6);
  });

  it('zero speed from a height is a free-fall drop', () => {
    const r = solve({ initialSpeed: 0, launchAngle: 30, initialHeight: 5, gravity: EARTH_GRAVITY });
    expect(r.range).toBe(0);
    expect(r.flightTime).toBeCloseTo(Math.sqrt(10 / 9.81), 9);
  });

  it('no flight when launched level or downward from ground level', () => {
    for (const launchAngle of [0, -10, -90]) {
      const r = solve({ initialSpeed: 15, launchAngle, initialHeight: 0, gravity: 9.81 });
      expect(r.flightTime).toBe(0);
      expect(r.range).toBe(0);
      expect(r.impactAngle).toBe(0);
    }
  });

  it('complementary angles give equal range from ground level', () => {
    const a = solve({ initialSpeed: 25, launchAngle: 30, initialHeight: 0, gravity: 9.81 });
    const b = solve({ initialSpeed: 25, launchAngle: 60, initialHeight: 0, gravity: 9.81 });
    expect(a.range).toBeCloseTo(b.range, 9);
    expect(b.maxHeight).toBeCloseTo(3 * a.maxHeight, 9);
  });
});

describe('solveProjectile: validation', () => {
  const valid: ProjectileInput = {
    initialSpeed: 10,
    launchAngle: 45,
    initialHeight: 0,
    gravity: 9.81,
  };

  it.each([
    ['initialSpeed', { initialSpeed: -1 }],
    ['initialSpeed', { initialSpeed: Number.NaN }],
    ['launchAngle', { launchAngle: 95 }],
    ['launchAngle', { launchAngle: -91 }],
    ['launchAngle', { launchAngle: Number.POSITIVE_INFINITY }],
    ['initialHeight', { initialHeight: -0.5 }],
    ['gravity', { gravity: 0 }],
    ['gravity', { gravity: -9.81 }],
  ] as const)('rejects invalid %s %o', (field, patch) => {
    const result = solveProjectile({ ...valid, ...patch });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues).toHaveLength(1);
      expect(result.issues[0]?.field).toBe(field);
      expect(result.issues[0]?.message.length).toBeGreaterThan(10);
    }
  });

  it('reports every invalid field at once', () => {
    const result = solveProjectile({
      initialSpeed: -1,
      launchAngle: 200,
      initialHeight: -1,
      gravity: 0,
    });
    expect(result.ok).toBe(false);
    if (!result.ok)
      expect(result.issues.map((i) => i.field)).toEqual([
        'initialSpeed',
        'launchAngle',
        'initialHeight',
        'gravity',
      ]);
  });

  it('accepts boundary angles ±90°', () => {
    expect(solveProjectile({ ...valid, launchAngle: 90 }).ok).toBe(true);
    expect(solveProjectile({ ...valid, launchAngle: -90, initialHeight: 3 }).ok).toBe(true);
  });
});

describe('sampleTrajectory', () => {
  const input: ProjectileInput = {
    initialSpeed: 18,
    launchAngle: 50,
    initialHeight: 1.5,
    gravity: 9.81,
  };

  it('starts at the launch point and ends exactly on the ground at the range', () => {
    const r = solve(input);
    const points = sampleTrajectory(input, r.flightTime, 64);
    expect(points).toHaveLength(64);
    expect(points[0]).toEqual({ t: 0, x: 0, y: 1.5 });
    const last = points.at(-1);
    expect(last?.y).toBe(0);
    expect(last?.x).toBeCloseTo(r.range, 9);
  });

  it('never exceeds the computed maximum height', () => {
    const r = solve(input);
    const peak = Math.max(...sampleTrajectory(input, r.flightTime, 500).map((p) => p.y));
    expect(peak).toBeLessThanOrEqual(r.maxHeight + 1e-12);
    expect(peak).toBeGreaterThan(r.maxHeight - 1e-3);
  });

  it('returns only the launch point when there is no flight', () => {
    expect(sampleTrajectory(input, 0)).toEqual([{ t: 0, x: 0, y: 1.5 }]);
  });
});

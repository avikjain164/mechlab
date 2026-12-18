import { describe, expect, it } from 'vitest';
import { solveGearRatio } from './gearRatio';
import { solveActualMA, solveIdealMA, solveMachineEfficiency } from './mechanicalAdvantage';
import { solvePower } from './power';
import { solveRotationalMotion } from './rotationalMotion';
import { solveSpringForce } from './springForce';
import { solveTorque } from './torque';
import { solveKineticEnergy, solvePotentialEnergy, solveWork } from './workEnergy';
import type { CalculationResult } from './types';

function ok<T>(result: CalculationResult<T>): T {
  if (!result.ok) throw new Error(`Expected success: ${JSON.stringify(result.issues)}`);
  return result.value;
}
function fields(result: CalculationResult<unknown>): string[] {
  if (result.ok) throw new Error('Expected validation failure');
  return result.issues.map((i) => i.field);
}

describe('gear ratio', () => {
  it('reduces speed and multiplies torque with a larger driven gear', () => {
    const r = ok(solveGearRatio({ inputTeeth: 15, outputTeeth: 45, inputSpeed: 900 }));
    expect(r.ratio).toBe(3);
    expect(r.outputSpeed).toBe(300);
    expect(r.speedChange).toBe('reduction');
    expect(r.torqueMultiplier).toBe(3);
    expect(r.direction).toBe('opposite');
    expect(r.warnings).toEqual([]);
  });

  it('increases speed with a smaller driven gear, and handles equal gears', () => {
    const up = ok(solveGearRatio({ inputTeeth: 40, outputTeeth: 20, inputSpeed: 1200 }));
    expect(up.ratio).toBe(0.5);
    expect(up.outputSpeed).toBe(2400);
    expect(up.speedChange).toBe('increase');
    expect(
      ok(solveGearRatio({ inputTeeth: 30, outputTeeth: 30, inputSpeed: 50 })).speedChange,
    ).toBe('none');
  });

  it('handles a stationary input', () => {
    expect(ok(solveGearRatio({ inputTeeth: 20, outputTeeth: 50, inputSpeed: 0 })).outputSpeed).toBe(
      0,
    );
  });

  it('warns about undercutting below 13 teeth', () => {
    expect(
      ok(solveGearRatio({ inputTeeth: 10, outputTeeth: 40, inputSpeed: 100 })).warnings,
    ).toHaveLength(1);
  });

  it('rejects fractional, zero and negative inputs', () => {
    expect(fields(solveGearRatio({ inputTeeth: 12.5, outputTeeth: 0, inputSpeed: -5 }))).toEqual([
      'inputTeeth',
      'outputTeeth',
      'inputSpeed',
    ]);
  });
});

describe('torque', () => {
  it('is F·r at 90° and exactly half at 30°', () => {
    expect(ok(solveTorque({ force: 50, distance: 0.3, angle: 90 })).torque).toBeCloseTo(15, 12);
    const r = ok(solveTorque({ force: 50, distance: 0.3, angle: 30 }));
    expect(r.torque).toBeCloseTo(7.5, 12);
    expect(r.perpendicularForce).toBe(25);
    expect(r.momentArm).toBeCloseTo(0.15, 12);
    expect(r.effectiveness).toBe(0.5);
  });

  it('is exactly zero along the arm, with an explanation', () => {
    for (const angle of [0, 180]) {
      const r = ok(solveTorque({ force: 50, distance: 0.3, angle }));
      expect(r.torque).toBe(0);
      expect(r.warnings).toHaveLength(1);
    }
  });

  it('rejects out-of-range angles and negative magnitudes', () => {
    expect(fields(solveTorque({ force: -1, distance: -1, angle: 200 }))).toEqual([
      'force',
      'distance',
      'angle',
    ]);
  });
});

describe('spring force', () => {
  it('extension: F = kx, restoring force opposes it, energy ½kx²', () => {
    const r = ok(solveSpringForce({ springConstant: 200, displacement: 0.05 }));
    expect(r.forceMagnitude).toBeCloseTo(10, 12);
    expect(r.restoringForce).toBeCloseTo(-10, 12);
    expect(r.state).toBe('extension');
    expect(r.energy).toBeCloseTo(0.25, 12);
  });

  it('compression uses the magnitude and pushes back outward', () => {
    const r = ok(solveSpringForce({ springConstant: 200, displacement: -0.03 }));
    expect(r.forceMagnitude).toBeCloseTo(6, 12);
    expect(r.restoringForce).toBeCloseTo(6, 12);
    expect(r.state).toBe('compression');
  });

  it('no displacement means no force (never −0)', () => {
    const r = ok(solveSpringForce({ springConstant: 200, displacement: 0 }));
    expect(Object.is(r.restoringForce, 0)).toBe(true);
    expect(r.state).toBe('rest');
  });

  it('requires a positive spring constant', () => {
    expect(fields(solveSpringForce({ springConstant: 0, displacement: 0.1 }))).toEqual([
      'springConstant',
    ]);
  });
});

describe('mechanical advantage', () => {
  it('actual MA from measured forces', () => {
    expect(ok(solveActualMA({ inputForce: 100, outputForce: 450 })).actualMA).toBe(4.5);
  });

  it('ideal MA from lever geometry and the ideal load it can lift', () => {
    const r = ok(solveIdealMA({ effortArm: 1.2, loadArm: 0.3, inputForce: 100 }));
    expect(r.idealMA).toBeCloseTo(4, 12);
    expect(r.idealOutputForce).toBeCloseTo(400, 10);
  });

  it('efficiency = AMA / IMA, and flags impossible measurements', () => {
    const real = ok(
      solveMachineEfficiency({ effortArm: 1.2, loadArm: 0.3, inputForce: 100, outputForce: 320 }),
    );
    expect(real.efficiency).toBeCloseTo(0.8, 12);
    expect(real.warnings).toEqual([]);
    const impossible = ok(
      solveMachineEfficiency({ effortArm: 1.2, loadArm: 0.3, inputForce: 100, outputForce: 500 }),
    );
    expect(impossible.efficiency).toBeCloseTo(1.25, 12);
    expect(impossible.warnings).toHaveLength(1);
  });

  it('explains MA below 1', () => {
    expect(ok(solveActualMA({ inputForce: 100, outputForce: 40 })).warnings).toHaveLength(1);
  });

  it('requires positive inputs', () => {
    expect(fields(solveIdealMA({ effortArm: 0, loadArm: -1, inputForce: 0 }))).toEqual([
      'effortArm',
      'loadArm',
      'inputForce',
    ]);
  });
});

describe('mechanical power', () => {
  it('P = F·v with aligned force, in W, kW and hp', () => {
    const r = ok(solvePower({ force: 200, velocity: 3, angle: 0 }));
    expect(r.power).toBe(600);
    expect(r.kilowatts).toBe(0.6);
    expect(r.horsepower).toBeCloseTo(600 / 745.69987158227, 9);
  });

  it('is exactly half at 60°, zero at 90°, negative beyond', () => {
    expect(ok(solvePower({ force: 200, velocity: 3, angle: 60 })).power).toBeCloseTo(300, 12);
    const perp = ok(solvePower({ force: 200, velocity: 3, angle: 90 }));
    expect(perp.power).toBe(0);
    expect(perp.warnings).toHaveLength(1);
    const braking = ok(solvePower({ force: 200, velocity: 3, angle: 120 }));
    expect(braking.power).toBeCloseTo(-300, 12);
    expect(braking.warnings[0]).toMatch(/negative/);
  });
});

describe('work and energy', () => {
  it('work W = F·d·cos θ', () => {
    expect(ok(solveWork({ force: 50, distance: 10, angle: 0 })).work).toBe(500);
    expect(ok(solveWork({ force: 50, distance: 10, angle: 60 })).work).toBeCloseTo(250, 12);
    expect(ok(solveWork({ force: 50, distance: 10, angle: 180 })).work).toBe(-500);
  });

  it('kinetic energy ½mv² depends on speed only', () => {
    expect(ok(solveKineticEnergy({ mass: 2, velocity: 3 })).kineticEnergy).toBe(9);
    const reverse = ok(solveKineticEnergy({ mass: 2, velocity: -3 }));
    expect(reverse.kineticEnergy).toBe(9);
    expect(reverse.warnings).toHaveLength(1);
  });

  it('potential energy mgh relative to a reference level', () => {
    expect(
      ok(solvePotentialEnergy({ mass: 2, gravity: 9.81, height: 10 })).potentialEnergy,
    ).toBeCloseTo(196.2, 10);
    expect(
      ok(solvePotentialEnergy({ mass: 2, gravity: 9.81, height: -2 })).potentialEnergy,
    ).toBeCloseTo(-39.24, 10);
  });

  it('validates mass and gravity', () => {
    expect(fields(solvePotentialEnergy({ mass: 0, gravity: 0, height: 1 }))).toEqual([
      'mass',
      'gravity',
    ]);
  });
});

describe('rotational motion', () => {
  it('constant α: ω = ω₀ + αt, θ = ω₀t + ½αt², ω̄ = (ω₀ + ω)/2', () => {
    const r = ok(
      solveRotationalMotion({ initialAngularVelocity: 2, angularAcceleration: 0.5, time: 4 }),
    );
    expect(r.finalAngularVelocity).toBe(4);
    expect(r.angularDisplacement).toBe(12);
    expect(r.averageAngularVelocity).toBe(3);
    expect(r.revolutions).toBeCloseTo(12 / (2 * Math.PI), 12);
    expect(r.reversalTime).toBeNull();
    expect(r.totalAngleTurned).toBe(12);
  });

  it('detects a reversal and reports the total angle turned', () => {
    // ω₀ = 10, α = −2: stops at t = 5 s after 25 rad, then turns back 9 rad by t = 8 s.
    const r = ok(
      solveRotationalMotion({ initialAngularVelocity: 10, angularAcceleration: -2, time: 8 }),
    );
    expect(r.finalAngularVelocity).toBe(-6);
    expect(r.angularDisplacement).toBe(16);
    expect(r.reversalTime).toBe(5);
    expect(r.totalAngleTurned).toBe(34);
    expect(r.warnings).toHaveLength(1);
  });

  it('requires non-negative time', () => {
    expect(
      fields(
        solveRotationalMotion({ initialAngularVelocity: 1, angularAcceleration: 1, time: -1 }),
      ),
    ).toEqual(['time']);
  });
});

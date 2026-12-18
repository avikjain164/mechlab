import { describe, expect, it } from 'vitest';
import { centerDistance, gearDimensions, gearPath, meshingOffset } from './geometry';

describe('gear geometry', () => {
  it('uses standard full-depth proportions', () => {
    expect(gearDimensions(20, 4)).toEqual({ pitchRadius: 40, tipRadius: 44, rootRadius: 35 });
  });

  it('places meshing gears with tangent pitch circles', () => {
    const c = centerDistance(12, 20, 4);
    expect(c).toBe(64);
    expect(c).toBe(gearDimensions(12, 4).pitchRadius + gearDimensions(20, 4).pitchRadius);
  });

  it('teeth of a meshing pair do not overlap on the line of centers', () => {
    // Driver tooth tip vs driven root: tip of one must not pass the other's root circle.
    const driver = gearDimensions(12, 4);
    const driven = gearDimensions(20, 4);
    expect(driver.tipRadius + driven.rootRadius).toBeLessThan(centerDistance(12, 20, 4));
  });

  it('offsets the driven gear by half a tooth pitch', () => {
    expect(meshingOffset(20)).toBe(9);
  });

  it('emits five vertices per tooth in a closed path', () => {
    const d = gearPath(0, 0, 12, 4);
    expect(d.startsWith('M')).toBe(true);
    expect(d.endsWith('Z')).toBe(true);
    expect(d.split('L')).toHaveLength(12 * 5);
  });
});

import { describe, expect, it } from 'vitest';
import { cosDeg, normalizeDegrees, sinDeg } from './trig';

describe('degree trigonometry', () => {
  it('is exact at multiples of 90° (no 1e-16 residue)', () => {
    expect(sinDeg(0)).toBe(0);
    expect(sinDeg(90)).toBe(1);
    expect(sinDeg(180)).toBe(0);
    expect(sinDeg(270)).toBe(-1);
    expect(cosDeg(90)).toBe(0);
    expect(cosDeg(180)).toBe(-1);
    expect(cosDeg(270)).toBe(0);
  });

  it('is exact at the textbook half-values', () => {
    expect(sinDeg(30)).toBe(0.5);
    expect(sinDeg(150)).toBe(0.5);
    expect(sinDeg(-30)).toBe(-0.5);
    expect(cosDeg(60)).toBe(0.5);
    expect(cosDeg(120)).toBe(-0.5);
  });

  it('matches Math.sin elsewhere', () => {
    expect(sinDeg(45)).toBeCloseTo(Math.SQRT1_2, 15);
    expect(cosDeg(37)).toBeCloseTo(Math.cos((37 * Math.PI) / 180), 15);
  });

  it('handles negative and wrapped angles', () => {
    expect(sinDeg(450)).toBe(1);
    expect(sinDeg(-90)).toBe(-1);
    expect(cosDeg(-180)).toBe(-1);
  });

  it('normalizes to [0, 360) without returning −0 or 360', () => {
    expect(normalizeDegrees(-30)).toBe(330);
    expect(normalizeDegrees(720)).toBe(0);
    expect(Object.is(normalizeDegrees(-0), 0)).toBe(true);
    expect(Object.is(normalizeDegrees(-360), 0)).toBe(true);
    expect(normalizeDegrees(-1e-20)).toBe(0);
  });
});

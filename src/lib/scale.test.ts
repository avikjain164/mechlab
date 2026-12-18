import { describe, expect, it } from 'vitest';
import { linearScale, niceAxis, niceCeil, niceStep, ticks } from './scale';

describe('niceStep', () => {
  it('returns 1/2/5 × 10ⁿ steps', () => {
    expect(niceStep(10, 5)).toBe(2);
    expect(niceStep(47, 5)).toBe(10);
    expect(niceStep(240, 5)).toBe(50);
    expect(niceStep(0.3, 5)).toBeCloseTo(0.1, 12);
  });

  it('falls back to 1 for degenerate spans', () => {
    expect(niceStep(0)).toBe(1);
    expect(niceStep(-4)).toBe(1);
    expect(niceStep(Number.NaN)).toBe(1);
  });
});

describe('niceCeil', () => {
  it('snaps up to the bound ladder', () => {
    expect(niceCeil(37)).toBe(40);
    expect(niceCeil(41)).toBe(50);
    expect(niceCeil(100)).toBe(100);
    expect(niceCeil(11)).toBe(12);
    expect(niceCeil(0.27)).toBeCloseTo(0.3, 12);
  });

  it('returns 0 for non-positive input', () => {
    expect(niceCeil(0)).toBe(0);
    expect(niceCeil(-3)).toBe(0);
  });
});

describe('ticks', () => {
  it('produces inclusive, float-clean tick values', () => {
    expect(ticks(0, 40, 10)).toEqual([0, 10, 20, 30, 40]);
    expect(ticks(0, 1, 0.2)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
    expect(ticks(3, 17, 5)).toEqual([5, 10, 15]);
  });

  it('returns nothing for invalid arguments', () => {
    expect(ticks(0, 10, 0)).toEqual([]);
    expect(ticks(10, 0, 1)).toEqual([]);
  });
});

describe('linearScale', () => {
  it('maps domain to range, including inverted ranges (SVG y)', () => {
    expect(linearScale(0, 10, 0, 100)(5)).toBe(50);
    expect(linearScale(0, 10, 200, 0)(2.5)).toBe(150);
  });
});

describe('niceAxis', () => {
  it('keeps exact zero as the lower bound', () => {
    expect(niceAxis(0, 20)).toEqual({ domain: [0, 20], ticks: [0, 5, 10, 15, 20] });
  });

  it('expands to round bounds around signed data', () => {
    // span 0.15 / 5 ticks → step 0.05 → bounds snap to ±0.1
    const axis = niceAxis(-0.075, 0.075);
    expect(axis.domain[0]).toBeCloseTo(-0.1, 12);
    expect(axis.domain[1]).toBeCloseTo(0.1, 12);
    expect(axis.ticks).toEqual([-0.1, -0.05, 0, 0.05, 0.1]);
  });

  it('pads a flat series so it is still drawable', () => {
    const axis = niceAxis(5, 5);
    expect(axis.domain[0]).toBeLessThan(5);
    expect(axis.domain[1]).toBeGreaterThan(5);
  });
});

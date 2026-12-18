import { describe, expect, it } from 'vitest';
import { parseNumber } from '@/lib/parseNumber';
import { fromCanonical, getUnit, QUANTITIES, toCanonical } from './units';

describe('unit conversions (exact definitions)', () => {
  it('converts imperial units by their exact definitions', () => {
    expect(toCanonical(1, 'length', 'in')).toBe(0.0254);
    expect(toCanonical(1, 'length', 'ft')).toBe(0.3048);
    expect(toCanonical(1, 'force', 'lbf')).toBeCloseTo(4.4482216152605, 12);
    expect(toCanonical(1, 'mass', 'lb')).toBe(0.45359237);
    expect(toCanonical(1, 'power', 'hp')).toBeCloseTo(745.69987158227, 8);
    expect(toCanonical(1, 'energy', 'ft·lbf')).toBeCloseTo(1.3558179483314, 12);
    expect(toCanonical(1, 'springConstant', 'lbf/in')).toBeCloseTo(175.12683524647, 8);
  });

  it('handles metric prefixes and speed units', () => {
    expect(toCanonical(250, 'length', 'mm')).toBe(0.25);
    expect(toCanonical(36, 'velocity', 'km/h')).toBeCloseTo(10, 12);
    expect(toCanonical(60, 'velocity', 'mph')).toBeCloseTo(26.8224, 10);
    expect(toCanonical(2, 'power', 'kW')).toBe(2000);
  });

  it('converts angles: plane angles to degrees, rotation to radians', () => {
    expect(toCanonical(Math.PI, 'angle', 'rad')).toBeCloseTo(180, 12);
    expect(toCanonical(60, 'angularVelocity', 'rpm')).toBeCloseTo(2 * Math.PI, 12);
    expect(toCanonical(1, 'angularDisplacement', 'rev')).toBeCloseTo(2 * Math.PI, 12);
    expect(toCanonical(2 * Math.PI, 'rotationalSpeed', 'rad/s')).toBeCloseTo(60, 12);
  });

  it('round-trips every unit of every quantity', () => {
    for (const quantity of Object.values(QUANTITIES)) {
      for (const unit of quantity.units) {
        expect(
          fromCanonical(toCanonical(12.345, quantity.id, unit.id), quantity.id, unit.id),
        ).toBeCloseTo(12.345, 10);
      }
    }
  });

  it('lists the canonical unit first with factor 1', () => {
    for (const quantity of Object.values(QUANTITIES)) expect(quantity.units[0]?.factor).toBe(1);
  });

  it('throws on unknown units (programming error, not user error)', () => {
    expect(() => getUnit('force', 'furlong')).toThrow();
  });
});

describe('parseNumber', () => {
  it.each([
    ['42', 42],
    [' 3.5 ', 3.5],
    ['-2', -2],
    ['−2', -2],
    ['+7', 7],
    ['.5', 0.5],
    ['1,500', 1500],
    ['1,234.5', 1234.5],
    ['1 500', 1500],
    ['2,5', 2.5],
    ['1.2e3', 1200],
    ['4.5E-2', 0.045],
    ['-0', 0],
  ])('parses %j as %d', (raw, expected) => {
    const result = parseNumber(raw);
    expect(result).toEqual({ ok: true, value: expected });
  });

  it.each(['', '   '])('reports empty input %j', (raw) => {
    expect(parseNumber(raw)).toEqual({ ok: false, reason: 'empty' });
  });

  it.each(['abc', '1.2.3', '--4', '5kg', 'e5', '1e', 'Infinity', '1e999'])('rejects %j', (raw) => {
    expect(parseNumber(raw)).toEqual({ ok: false, reason: 'invalid' });
  });
});

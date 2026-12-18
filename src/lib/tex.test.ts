import { describe, expect, it } from 'vitest';
import { texNumber, texQuantity } from './tex';

describe('texNumber', () => {
  it('matches the readout precision policy', () => {
    expect(texNumber(40.77472)).toBe('40.77');
    expect(texNumber(-5.25)).toBe('-5.250');
    expect(texNumber(12345)).toBe('12{,}350');
  });

  it('typesets scientific notation', () => {
    expect(texNumber(2_500_000)).toBe('2.500\\times 10^{6}');
    expect(texNumber(0.0004567)).toBe('4.567\\times 10^{-4}');
  });
});

describe('texQuantity', () => {
  it('adds a thin space and upright unit', () => {
    expect(texQuantity(7.5, 'torque')).toBe('7.500\\,\\mathrm{N{\\cdot}m}');
    expect(texQuantity(0.3, 'length', 'cm', 3)).toBe('30.0\\,\\mathrm{cm}');
  });

  it('attaches degrees without a space', () => {
    expect(texQuantity(30, 'angle', undefined, 2)).toBe('30^{\\circ}');
  });

  it('omits units for dimensionless quantities', () => {
    expect(texQuantity(3, 'ratio', undefined, 3)).toBe('3.00');
  });
});

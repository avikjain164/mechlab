import { describe, expect, it } from 'vitest';
import { formatQuantity, formatSig } from './format';

const NBSP = ' ';

describe('formatSig', () => {
  it('rounds to 4 significant figures by default', () => {
    expect(formatSig(40.77472)).toBe('40.77');
    expect(formatSig(2.883207)).toBe('2.883');
    expect(formatSig(0.001234)).toBe('0.001234');
  });

  it('honours a custom precision', () => {
    expect(formatSig(10.19368, 3)).toBe('10.2');
    expect(formatSig(63.2161, 2)).toBe('63');
  });

  it('keeps significant trailing zeros', () => {
    expect(formatSig(5)).toBe('5.000');
    expect(formatSig(2.5, 3)).toBe('2.50');
  });

  it('groups thousands and avoids exponent form for mid-size integers', () => {
    expect(formatSig(1234.5)).toBe('1,235');
    expect(formatSig(12345)).toBe('12,350');
    expect(formatSig(999.96)).toBe('1,000');
  });

  it('switches to scientific notation for very large and very small magnitudes', () => {
    expect(formatSig(2_500_000)).toBe(`2.500${NBSP}×${NBSP}10⁶`);
    expect(formatSig(999_999.6)).toBe(`1.000${NBSP}×${NBSP}10⁶`);
    expect(formatSig(0.0004567)).toBe(`4.567${NBSP}×${NBSP}10⁻⁴`);
  });

  it('uses a true minus sign and never shows −0', () => {
    expect(formatSig(-5.25)).toBe('−5.250');
    expect(formatSig(-0)).toBe('0');
    expect(formatSig(0)).toBe('0');
  });

  it('renders non-finite values as an em dash', () => {
    expect(formatSig(Number.NaN)).toBe('—');
    expect(formatSig(Number.POSITIVE_INFINITY)).toBe('—');
  });
});

describe('formatQuantity', () => {
  it('separates value and unit with a non-breaking space', () => {
    expect(formatQuantity(58.24, 'm')).toBe(`58.24${NBSP}m`);
    expect(formatQuantity(1500, 'N·m', 3)).toBe(`1,500${NBSP}N·m`);
  });

  it('attaches degree symbols directly (SI exception)', () => {
    expect(formatQuantity(42, '°', 2)).toBe('42°');
  });

  it('omits the separator when there is no unit', () => {
    expect(formatQuantity(3, '', 2)).toBe('3.0');
  });
});

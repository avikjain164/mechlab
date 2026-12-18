import { fromCanonical, getUnit, QUANTITIES, type QuantityId } from '@/calculations/units';
import { DEFAULT_SIG_FIGS, formatSig } from './format';

const SUP_DIGITS: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁻': '-',
};

/**
 * A number formatted by the shared precision policy (`formatSig`), as TeX.
 * Equations and readouts therefore always show identical digits.
 */
export function texNumber(value: number, sigFigs: number = DEFAULT_SIG_FIGS): string {
  const text = formatSig(value, sigFigs);
  if (text === '—') return '\\text{—}';
  return text
    .replace(/−/g, '-')
    .replace(/,/g, '{,}')
    .replace(/\u00A0×\u00A010([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, sup: string) => {
      const exponent = [...sup].map((ch) => SUP_DIGITS[ch] ?? '').join('');
      return `\\times 10^{${exponent}}`;
    });
}

/** A canonical value shown in `unitId` (default: canonical) with its unit, as TeX. */
export function texQuantity(
  canonicalValue: number,
  quantity: QuantityId,
  unitId?: string,
  sigFigs: number = DEFAULT_SIG_FIGS,
): string {
  const unit = unitId ? getUnit(quantity, unitId) : getUnit(quantity, defaultUnitId(quantity));
  const number = texNumber(fromCanonical(canonicalValue, quantity, unit.id), sigFigs);
  if (!unit.tex) return number;
  if (unit.tex.startsWith('^')) return `${number}${unit.tex}`;
  return `${number}\\,${unit.tex}`;
}

/** Value in parentheses when negative, so substitutions read correctly: (−3.0 m/s). */
export function texSub(
  canonicalValue: number,
  quantity: QuantityId,
  unitId?: string,
  sigFigs?: number,
): string {
  const q = texQuantity(canonicalValue, quantity, unitId, sigFigs);
  return `(${q})`;
}

/** Every quantity lists its canonical unit first (plane angles: degrees). */
const defaultUnitId = (quantity: QuantityId): string => QUANTITIES[quantity].units[0]?.id ?? '';

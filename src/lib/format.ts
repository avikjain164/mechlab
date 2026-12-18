/**
 * Number formatting for engineering readouts (Master §11 "Precision policy").
 *
 *  - Results are shown to a fixed number of significant figures (default 4).
 *  - Trailing zeros produced by the precision are kept: they are significant.
 *  - Magnitudes ≥ 10⁶ or < 10⁻³ switch to scientific notation "1.234 × 10⁶".
 *  - The typographic minus sign (U+2212) is used for negatives; −0 is shown as 0.
 */

const NBSP = ' ';
const MINUS = '−';
const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
};

const toSuperscript = (n: number): string =>
  String(n)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] ?? ch)
    .join('');

const groupThousands = (digits: string): string => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const DEFAULT_SIG_FIGS = 4;

/** Format a number to `sigFigs` significant figures for display. Non-finite values render as "—". */
export function formatSig(value: number, sigFigs: number = DEFAULT_SIG_FIGS): string {
  if (!Number.isFinite(value)) return '—';
  const sig = Math.min(Math.max(Math.round(sigFigs), 1), 15);

  const rounded = Number(value.toPrecision(sig));
  if (rounded === 0) return '0';

  const negative = rounded < 0;
  const magnitude = Math.abs(rounded);
  let body: string;

  if (magnitude >= 1e6 || magnitude < 1e-3) {
    const [mantissa = '0', exponent = '0'] = magnitude.toExponential(sig - 1).split('e');
    body = `${mantissa}${NBSP}×${NBSP}10${toSuperscript(Number(exponent))}`;
  } else {
    const precise = magnitude.toPrecision(sig);
    // toPrecision uses exponent form when the integer part has more digits than `sig`.
    const plain = precise.includes('e') ? String(Math.round(magnitude)) : precise;
    const [intPart = '0', fracPart] = plain.split('.');
    body =
      fracPart !== undefined ? `${groupThousands(intPart)}.${fracPart}` : groupThousands(intPart);
  }

  return negative ? `${MINUS}${body}` : body;
}

/** Units that attach directly to the number without a space (SI exception for plane angle). */
const ATTACHED_UNITS = new Set(['°', '′', '″', '%']);

/** Format a value with its unit, e.g. "58.24 m", "42°". */
export function formatQuantity(
  value: number,
  unit: string,
  sigFigs: number = DEFAULT_SIG_FIGS,
): string {
  const number = formatSig(value, sigFigs);
  if (!unit) return number;
  return ATTACHED_UNITS.has(unit) ? `${number}${unit}` : `${number}${NBSP}${unit}`;
}

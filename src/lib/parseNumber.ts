/**
 * Forgiving numeric input parsing (UI UX Pro Max `forgiving-formats`).
 *
 * Accepts: surrounding/inner spaces, the typographic minus (−), a leading "+",
 * thousands separators ("1,500" / "1 500"), a decimal comma when unambiguous ("2,5"),
 * and scientific notation ("1.2e3", "4.5E-2").
 */

export type ParseResult = { ok: true; value: number } | { ok: false; reason: 'empty' | 'invalid' };

const THOUSANDS = /^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/;

export function parseNumber(raw: string): ParseResult {
  let s = raw
    .trim()
    .replace(/[\u2212\u2012\u2013]/g, '-') // minus sign, figure dash, en dash → hyphen-minus
    .replace(/[\s\u00A0\u202F\u2009]/g, ''); // spaces incl. no-break and thin spaces
  if (s === '') return { ok: false, reason: 'empty' };

  if (s.includes(',') && s.includes('.')) {
    s = s.replace(/,/g, ''); // "1,234.5" → grouping commas
  } else if (THOUSANDS.test(s)) {
    s = s.replace(/,/g, ''); // "1,500" → 1500
  } else if (/^[+-]?\d*,\d+$/.test(s)) {
    s = s.replace(',', '.'); // "2,5" → 2.5 (decimal comma)
  }

  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return { ok: false, reason: 'invalid' };
  const value = Number(s);
  if (!Number.isFinite(value)) return { ok: false, reason: 'invalid' };
  return { ok: true, value: Object.is(value, -0) ? 0 : value };
}

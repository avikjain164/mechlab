/**
 * Shared contract for every MechLab calculation.
 *
 * Calculation functions are pure: they never throw for bad user input. They return either a
 * value or a list of field-level issues that the UI can render next to the offending input.
 * Successful results may carry `warnings`: the math is valid, but something deserves attention
 * (for example a gear with so few teeth it would undercut).
 */

export interface ValidationIssue<Field extends string = string> {
  /** The input field the issue belongs to. */
  field: Field;
  /** User-facing message that states the problem and how to fix it. */
  message: string;
}

export type CalculationResult<Value, Field extends string = string> =
  { ok: true; value: Value } | { ok: false; issues: ValidationIssue<Field>[] };

export const success = <Value>(value: Value): { ok: true; value: Value } => ({ ok: true, value });

export const failure = <Field extends string>(
  issues: ValidationIssue<Field>[],
): { ok: false; issues: ValidationIssue<Field>[] } => ({ ok: false, issues });

/** True when `value` is a finite number (rejects NaN, ±Infinity). */
export const isFiniteNumber = (value: number): boolean => Number.isFinite(value);

/** Small validation helper used by every calculation. */
export class Checker<Field extends string> {
  readonly issues: ValidationIssue<Field>[] = [];

  /** Records an issue when `value` is not finite; returns whether it is usable. */
  finite(field: Field, value: number, label: string): boolean {
    if (isFiniteNumber(value)) return true;
    this.issues.push({ field, message: `Enter ${label} as a number.` });
    return false;
  }

  /** Requires `condition`; otherwise records `message` for `field`. */
  require(field: Field, condition: boolean, message: string): void {
    if (!condition) this.issues.push({ field, message });
  }

  has(field: Field): boolean {
    return this.issues.some((i) => i.field === field);
  }
}

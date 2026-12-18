/**
 * Axis scale helpers: "nice" numbers for tick steps and domain bounds.
 * Ticks use 1/2/5 × 10ⁿ steps; domain bounds snap to a slightly finer ladder so plots
 * don't waste space but also don't jitter on every small input change.
 */

const STEP_LADDER = [1, 2, 5, 10] as const;
const BOUND_LADDER = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] as const;

function snapUp(value: number, ladder: readonly number[]): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const exponent = Math.floor(Math.log10(value));
  const base = 10 ** exponent;
  const fraction = value / base;
  // Tolerance guards against values like 2.0000000000000004 skipping a rung.
  const rung = ladder.find((r) => fraction <= r + 1e-9) ?? 10;
  return rung * base;
}

/** Tick step (1, 2 or 5 × 10ⁿ) that splits `span` into about `targetTicks` intervals. */
export function niceStep(span: number, targetTicks = 5): number {
  if (!Number.isFinite(span) || span <= 0 || targetTicks <= 0) return 1;
  return snapUp(span / targetTicks, STEP_LADDER);
}

/** Smallest "nice" bound ≥ value (1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8 × 10ⁿ). */
export function niceCeil(value: number): number {
  return snapUp(value, BOUND_LADDER);
}

/** Tick values from `min` to `max` inclusive at `step`, rounded to kill float residue. */
export function ticks(min: number, max: number, step: number): number[] {
  if (!(step > 0) || !Number.isFinite(min) || !Number.isFinite(max) || max < min) return [];
  const first = Math.ceil(min / step - 1e-9) * step;
  const decimals = Math.max(0, -Math.floor(Math.log10(step)) + 1);
  const out: number[] = [];
  for (let v = first; v <= max + step * 1e-9; v += step) {
    out.push(Number(v.toFixed(decimals)));
    if (out.length > 1000) break; // safety for pathological inputs
  }
  return out;
}

/** Linear map from a domain [d0, d1] to a range [r0, r1]. */
export function linearScale(d0: number, d1: number, r0: number, r1: number) {
  const span = d1 - d0 || 1;
  return (value: number) => r0 + ((value - d0) / span) * (r1 - r0);
}

/** Nice 1/2/5 × 10ⁿ bounds and ticks covering [min, max] (dataviz: clean, readable axes). */
export function niceAxis(
  min: number,
  max: number,
  count = 5,
): { domain: [number, number]; ticks: number[] } {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { domain: [0, 1], ticks: [0, 1] };
  if (min === max) {
    const pad = Math.abs(min) || 1;
    min -= pad;
    max += pad;
  }
  const step = niceStep(max - min, count);
  // Tolerances pull values that are within float noise of a tick onto it (0 must stay 0).
  const lo = Math.floor(min / step + 1e-9) * step;
  const hi = Math.ceil(max / step - 1e-9) * step;
  return { domain: [lo, hi], ticks: ticks(lo, hi, step) };
}

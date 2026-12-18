import { cosDeg, sinDeg } from '@/calculations/trig';

/** Circular arc from angle `from` to `to` (degrees, SVG screen convention: +y down). */
export function arcPath(cx: number, cy: number, r: number, from: number, to: number): string {
  const sweep = to > from ? 1 : 0;
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  const s = { x: cx + r * cosDeg(from), y: cy + r * sinDeg(from) };
  const e = { x: cx + r * cosDeg(to), y: cy + r * sinDeg(to) };
  return `M${s.x.toFixed(2)} ${s.y.toFixed(2)} A${r} ${r} 0 ${large} ${sweep} ${e.x.toFixed(2)} ${e.y.toFixed(2)}`;
}

/**
 * Physical-quantity colors (Master §3, revised). Only the first three series slots are mutually
 * distinguishable all-pairs (dataviz validator: blue/orange/aqua), so no diagram uses more than
 * three force hues, and every vector also carries a text label. White marks resultants/outputs.
 */
export const QUANTITY_COLOR = {
  applied: 'var(--color-series-1)',
  weight: 'var(--color-series-1)',
  friction: 'var(--color-series-2)',
  elastic: 'var(--color-series-2)',
  normal: 'var(--color-series-3)',
  velocity: 'var(--color-series-3)',
  net: 'var(--color-fg)',
} as const;

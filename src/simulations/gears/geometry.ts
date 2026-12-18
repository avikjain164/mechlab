import { cosDeg, sinDeg } from '@/calculations/trig';

/**
 * Spur-gear geometry (standard full-depth proportions).
 *   pitch radius     r_p = m·N / 2
 *   addendum         a   = m          → tip radius  r_a = r_p + m
 *   dedendum         b   = 1.25·m     → root radius r_f = r_p − 1.25·m
 *   center distance  C   = m·(N₁ + N₂) / 2   for an external pair
 * Teeth are drawn as trapezoids (a clear schematic, not a manufacturing involute profile).
 */

export interface GearDimensions {
  pitchRadius: number;
  tipRadius: number;
  rootRadius: number;
}

export function gearDimensions(teeth: number, module: number): GearDimensions {
  const pitchRadius = (module * teeth) / 2;
  return { pitchRadius, tipRadius: pitchRadius + module, rootRadius: pitchRadius - 1.25 * module };
}

export function centerDistance(teethA: number, teethB: number, module: number): number {
  return (module * (teethA + teethB)) / 2;
}

/**
 * Rotation (degrees) that puts a tooth gap of the driven gear on the line of centers when the
 * driver has a tooth there: half a tooth pitch.
 */
export const meshingOffset = (teeth: number): number => 180 / teeth;

/** SVG path for a gear outline centered at (cx, cy), first tooth centered at `rotationDeg`. */
export function gearPath(
  cx: number,
  cy: number,
  teeth: number,
  module: number,
  rotationDeg = 0,
): string {
  const { tipRadius: ra, rootRadius: rf } = gearDimensions(teeth, module);
  const p = 360 / teeth;
  const pt = (r: number, a: number) =>
    `${(cx + r * cosDeg(a)).toFixed(2)},${(cy + r * sinDeg(a)).toFixed(2)}`;
  const points: string[] = [];
  for (let i = 0; i < teeth; i += 1) {
    const a = rotationDeg + i * p;
    points.push(
      pt(rf, a - 0.5 * p),
      pt(rf, a - 0.27 * p),
      pt(ra, a - 0.13 * p),
      pt(ra, a + 0.13 * p),
      pt(rf, a + 0.27 * p),
    );
  }
  return `M${points.join(' L')} Z`;
}

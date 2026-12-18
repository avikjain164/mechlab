import { useMemo } from 'react';
import { formatQuantity } from '@/lib/format';
import {
  centerDistance,
  gearDimensions,
  gearPath,
  meshingOffset,
} from '@/simulations/gears/geometry';
import { DiagramFrame, Label, RotationArrow } from './Diagram';
import { QUANTITY_COLOR } from './geometry';

interface GearPairProps {
  inputTeeth: number;
  outputTeeth: number;
  inputSpeed?: number;
  outputSpeed?: number;
  /** Driver rotation in degrees (clockwise positive). The driven gear follows kinematically. */
  driverAngle?: number;
  showArrows?: boolean;
}

const W = 520;
const H = 280;
const MAX_DRAWN_TEETH = 150;

/**
 * Two external spur gears drawn to scale from their tooth counts (same module, tangent pitch
 * circles). The driven gear's angle is derived from the driver's: θ₂ = −θ₁·N₁/N₂ (+ half-pitch
 * mesh offset), so any animation of `driverAngle` keeps the teeth exactly in mesh.
 */
export function GearPair({
  inputTeeth: n1,
  outputTeeth: n2,
  inputSpeed,
  outputSpeed,
  driverAngle = 0,
  showArrows = true,
}: GearPairProps) {
  const module = Math.min((W - 60) / (n1 + n2 + 2), (H - 90) / (Math.max(n1, n2) + 2));
  const g1 = gearDimensions(n1, module);
  const g2 = gearDimensions(n2, module);
  const span = g1.tipRadius + centerDistance(n1, n2, module) + g2.tipRadius;
  const cy = 22 + Math.max(g1.tipRadius, g2.tipRadius);
  const x1 = (W - span) / 2 + g1.tipRadius;
  const x2 = x1 + centerDistance(n1, n2, module);
  const driven = meshingOffset(n2) - (driverAngle * n1) / n2;
  const contact = x1 + g1.pitchRadius;
  // Tooth outlines are computed once per geometry; animation only changes the rotate() transform.
  const path1 = useMemo(() => gearPath(x1, cy, n1, module, 0), [x1, cy, n1, module]);
  const path2 = useMemo(() => gearPath(x2, cy, n2, module, 0), [x2, cy, n2, module]);

  const label = `Gear pair: driver with ${n1} teeth, driven gear with ${n2} teeth. The driven gear turns in the opposite direction${
    outputSpeed !== undefined ? ` at ${formatQuantity(outputSpeed, 'rpm', 4)}` : ''
  }.`;

  const gearShape = (cx: number, n: number, angle: number, stroke: string, path: string) =>
    n <= MAX_DRAWN_TEETH ? (
      <path
        d={path}
        transform={`rotate(${angle} ${cx} ${cy})`}
        fill="var(--color-well)"
        stroke={stroke}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    ) : (
      <circle
        cx={cx}
        cy={cy}
        r={gearDimensions(n, module).pitchRadius}
        fill="var(--color-well)"
        stroke={stroke}
        strokeWidth={1.5}
      />
    );

  return (
    <DiagramFrame width={W} height={H} label={label}>
      <circle cx={x1} cy={cy} r={g1.pitchRadius} fill="none" stroke="var(--color-line-strong)" />
      <circle cx={x2} cy={cy} r={g2.pitchRadius} fill="none" stroke="var(--color-line-strong)" />
      {gearShape(x1, n1, driverAngle, 'var(--color-primary)', path1)}
      {gearShape(x2, n2, driven, 'var(--color-fg-muted)', path2)}
      <line x1={x1} y1={cy} x2={x2} y2={cy} stroke="var(--color-line-strong)" />
      {[x1, x2].map((x) => (
        <g key={x} stroke="var(--color-fg)" strokeWidth={1}>
          <line x1={x - 5} x2={x + 5} y1={cy} y2={cy} />
          <line x1={x} x2={x} y1={cy - 5} y2={cy + 5} />
        </g>
      ))}
      {showArrows ? (
        <>
          <RotationArrow
            cx={x1}
            cy={cy}
            r={g1.tipRadius + 10}
            from={-165}
            to={-115}
            color={QUANTITY_COLOR.velocity}
          />
          <RotationArrow
            cx={x2}
            cy={cy}
            r={g2.tipRadius + 10}
            from={-15}
            to={-65}
            color={QUANTITY_COLOR.velocity}
          />
        </>
      ) : null}
      {/* Labels anchor outward from the contact point so they never collide, whatever the sizes. */}
      <Label x={contact - 14} y={H - 40} anchor="end" tone="fg">
        Driver · N₁ = {n1}
      </Label>
      <Label x={contact + 14} y={H - 40} anchor="start" tone="fg">
        Driven · N₂ = {n2}
      </Label>
      {inputSpeed !== undefined ? (
        <Label x={contact - 14} y={H - 20} anchor="end" tone="subtle">
          {formatQuantity(inputSpeed, 'rpm', 4)} · clockwise
        </Label>
      ) : null}
      {outputSpeed !== undefined ? (
        <Label x={contact + 14} y={H - 20} anchor="start" tone="subtle">
          {formatQuantity(outputSpeed, 'rpm', 4)} · counter-clockwise
        </Label>
      ) : null}
    </DiagramFrame>
  );
}

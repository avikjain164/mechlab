import type { ReactNode } from 'react';
import { cosDeg, sinDeg } from '@/calculations/trig';
import { arcPath } from './geometry';
import { cn } from '@/lib/cn';
import { Arrow } from './Arrow';

/** Responsive SVG frame for engineering diagrams (text stays legible via viewBox sizing). */
export function DiagramFrame({
  width,
  height,
  label,
  children,
  className,
}: {
  width: number;
  height: number;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className={cn('block h-auto w-full font-sans', className)}
      fontSize={13}
    >
      {children}
    </svg>
  );
}

/** Arc with an arrowhead at its end, indicating a sense of rotation. */
export function RotationArrow({
  cx,
  cy,
  r,
  from,
  to,
  color,
}: {
  cx: number;
  cy: number;
  r: number;
  from: number;
  to: number;
  color: string;
}) {
  const back = to > from ? to - 8 : to + 8;
  return (
    <g>
      <path d={arcPath(cx, cy, r, from, to)} fill="none" stroke={color} strokeWidth={1.75} />
      <Arrow
        x1={cx + r * cosDeg(back)}
        y1={cy + r * sinDeg(back)}
        x2={cx + r * cosDeg(to)}
        y2={cy + r * sinDeg(to)}
        color={color}
        width={1.75}
        head={7}
      />
    </g>
  );
}

export function Label({
  x,
  y,
  children,
  anchor = 'middle',
  tone = 'muted',
}: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: 'start' | 'middle' | 'end';
  tone?: 'fg' | 'muted' | 'subtle';
}) {
  const fill =
    tone === 'fg'
      ? 'var(--color-fg)'
      : tone === 'subtle'
        ? 'var(--color-fg-subtle)'
        : 'var(--color-fg-muted)';
  return (
    <text x={x} y={y} textAnchor={anchor} fill={fill} dominantBaseline="middle">
      {children}
    </text>
  );
}

/**
 * Subscript inside an SVG <Label>, e.g. Q<Sub>H</Sub>. Uses `dy` (supported everywhere, unlike
 * `baseline-shift`) and a zero-width tspan of the same size to return to the baseline.
 */
export function Sub({ children }: { children: ReactNode }) {
  return (
    <>
      <tspan dy="0.3em" fontSize="0.75em">
        {children}
      </tspan>
      <tspan dy="-0.3em" fontSize="0.75em">
        {'​'}
      </tspan>
    </>
  );
}

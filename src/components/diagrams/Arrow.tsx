interface ArrowProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width?: number;
  head?: number;
}

/**
 * Vector arrow with a solid head, drawn without SVG <marker>s (no id collisions, exact color).
 * Reused by force diagrams: a vector's length is meaningful, so the head is drawn inside the
 * segment and the shaft stops at the head's base.
 */
export function Arrow({ x1, y1, x2, y2, color, width = 2, head = 7 }: ArrowProps) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = Math.hypot(dx, dy);
  if (length < 1e-6) return null;
  const ux = dx / length;
  const uy = dy / length;
  const h = Math.min(head, length * 0.6);
  const baseX = x2 - ux * h;
  const baseY = y2 - uy * h;
  const halfW = h * 0.55;
  const points = [
    `${x2},${y2}`,
    `${baseX - uy * halfW},${baseY + ux * halfW}`,
    `${baseX + uy * halfW},${baseY - ux * halfW}`,
  ].join(' ');
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={baseX}
        y2={baseY}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
      <polygon points={points} fill={color} />
    </g>
  );
}

/** Two-headed dimension line (engineering drawing convention) with a centered label. */
export function Dimension({
  x1,
  y1,
  x2,
  y2,
  label,
  labelOffset = { x: 0, y: -6 },
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  labelOffset?: { x: number; y: number };
}) {
  const color = 'var(--color-fg-subtle)';
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <Arrow x1={mx} y1={my} x2={x1} y2={y1} color={color} width={1} head={5} />
      <Arrow x1={mx} y1={my} x2={x2} y2={y2} color={color} width={1} head={5} />
      <text
        x={mx + labelOffset.x}
        y={my + labelOffset.y}
        textAnchor="middle"
        fill="var(--color-fg-muted)"
        fontSize={11}
      >
        {label}
      </text>
    </g>
  );
}

import { useMemo, type CSSProperties } from 'react';
import { sampleTrajectory, solveProjectile } from '@/calculations/projectileMotion';
import { cosDeg, sinDeg } from '@/calculations/trig';
import { Arrow, Dimension } from '@/components/diagrams/Arrow';
import { centerDistance, gearPath, meshingOffset } from '@/simulations/gears/geometry';

/**
 * Technical schematics for the simulations preview. Static drawings, but geometrically and
 * physically correct: real gear tooth geometry, a computed trajectory, proportional force vectors.
 */

const VIEW = '0 0 240 150';
const STROKE = 'var(--color-fg-muted)';
const FAINT = 'var(--color-line-strong)';

function Frame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox={VIEW}
      role="img"
      aria-label={label}
      className="block h-auto w-full font-sans"
      fontSize={11}
    >
      {children}
    </svg>
  );
}

/* ---------------- Gears ---------------- */

function Cross({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="var(--color-fg)" strokeWidth={1}>
      <line x1={x - 4} x2={x + 4} y1={y} y2={y} />
      <line x1={x} x2={x} y1={y - 4} y2={y + 4} />
    </g>
  );
}

function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const sweep = to > from ? 1 : 0;
  const s = { x: cx + r * cosDeg(from), y: cy + r * sinDeg(from) };
  const e = { x: cx + r * cosDeg(to), y: cy + r * sinDeg(to) };
  return {
    d: `M${s.x} ${s.y} A${r} ${r} 0 0 ${sweep} ${e.x} ${e.y}`,
    end: e,
    beforeEnd: {
      x: cx + r * cosDeg(to - (to > from ? 6 : -6)),
      y: cy + r * sinDeg(to - (to > from ? 6 : -6)),
    },
  };
}

export function GearSchematic() {
  const m = 4;
  const g1 = { x: 84, y: 76, n: 12 };
  const g2 = { x: 84 + centerDistance(g1.n, 20, m), y: 76, n: 20 };
  const motion = 'var(--color-series-3)'; // velocity/rotation (validated vs the blue gear)
  const a1 = arc(g1.x, g1.y, 36, -160, -105); // driver: clockwise
  const a2 = arc(g2.x, g2.y, 52, -20, -75); // driven: counter-clockwise
  return (
    <Frame label="Schematic: a 12-tooth driver gear meshing with a 20-tooth driven gear; they rotate in opposite directions.">
      {[g1, g2].map((g) => (
        <circle
          key={g.n}
          cx={g.x}
          cy={g.y}
          r={(m * g.n) / 2}
          fill="none"
          stroke={FAINT}
          strokeWidth={1}
        />
      ))}
      {/* Both gears spin on hover with periods in the ratio N₂/N₁ and opposite senses, so the
          teeth stay in mesh: exactly the kinematics the Gear Ratio calculator computes. */}
      <g
        className="schematic-spin"
        style={{ transformOrigin: `${g1.x}px ${g1.y}px`, '--spin-dur': '4s' } as CSSProperties}
      >
        <path
          d={gearPath(g1.x, g1.y, g1.n, m, 0)}
          fill="var(--color-well)"
          stroke="var(--color-primary)"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <Cross x={g1.x} y={g1.y} />
      </g>
      {/* Half-pitch offset so a tooth of gear 1 meets a gap of gear 2 on the line of centers. */}
      <g
        className="schematic-spin"
        style={
          {
            transformOrigin: `${g2.x}px ${g2.y}px`,
            '--spin-dur': `${(4 * g2.n) / g1.n}s`,
            '--spin-dir': 'reverse',
          } as CSSProperties
        }
      >
        <path
          d={gearPath(g2.x, g2.y, g2.n, m, meshingOffset(g2.n))}
          fill="var(--color-well)"
          stroke={STROKE}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <Cross x={g2.x} y={g2.y} />
      </g>
      <path d={a1.d} fill="none" stroke={motion} strokeWidth={1.5} />
      <Arrow
        x1={a1.beforeEnd.x}
        y1={a1.beforeEnd.y}
        x2={a1.end.x}
        y2={a1.end.y}
        color={motion}
        width={1.5}
        head={6}
      />
      <path d={a2.d} fill="none" stroke={motion} strokeWidth={1.5} />
      <Arrow
        x1={a2.beforeEnd.x}
        y1={a2.beforeEnd.y}
        x2={a2.end.x}
        y2={a2.end.y}
        color={motion}
        width={1.5}
        head={6}
      />
      <text x={38} y={30} fill="var(--color-fg-muted)">
        n₁
      </text>
      <text x={196} y={22} fill="var(--color-fg-muted)">
        n₂
      </text>
      <text x={g1.x} y={140} textAnchor="middle" fill="var(--color-fg-subtle)">
        N₁ = 12
      </text>
      <text x={g2.x} y={140} textAnchor="middle" fill="var(--color-fg-subtle)">
        N₂ = 20
      </text>
    </Frame>
  );
}

/* ---------------- Projectile ---------------- */

export function ProjectileSchematic() {
  const input = { initialSpeed: 15, launchAngle: 50, initialHeight: 1.5, gravity: 9.81 };
  const solved = useMemo(() => solveProjectile(input), []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!solved.ok) return null;
  const r = solved.value;
  const scale = 168 / r.range; // equal scale on both axes
  const ox = 36;
  const oy = 118;
  const X = (x: number) => ox + x * scale;
  const Y = (y: number) => oy - y * scale;
  const d = sampleTrajectory(input, r.flightTime, 48)
    .map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`)
    .join(' ');
  const len = 26;
  return (
    <Frame label="Schematic: a projectile launched at 50 degrees from a small height follows a parabola to the ground; range R is dimensioned.">
      <line x1={16} x2={224} y1={oy} y2={oy} stroke={STROKE} strokeWidth={1.25} />
      <rect
        x={ox - 8}
        y={Y(input.initialHeight)}
        width={8}
        height={input.initialHeight * scale}
        fill={FAINT}
      />
      <path
        d={d}
        pathLength={1}
        strokeDasharray={1}
        className="schematic-draw"
        fill="none"
        stroke="var(--color-series-1)"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Arrow
        x1={X(0)}
        y1={Y(input.initialHeight)}
        x2={X(0) + len * cosDeg(input.launchAngle)}
        y2={Y(input.initialHeight) - len * sinDeg(input.launchAngle)}
        color="var(--color-series-3)"
      />
      {/* Outer side of the tangent (the parabola lies below it). */}
      <text
        x={X(0) + len * cosDeg(input.launchAngle) - 11 * sinDeg(input.launchAngle)}
        y={
          Y(input.initialHeight) - len * sinDeg(input.launchAngle) - 11 * cosDeg(input.launchAngle)
        }
        textAnchor="middle"
        dominantBaseline="middle"
        fill="var(--color-fg-muted)"
      >
        v₀
      </text>
      <circle
        cx={X(r.apexDistance)}
        cy={Y(r.maxHeight)}
        r={3.5}
        fill="var(--color-series-1)"
        stroke="var(--color-panel)"
        strokeWidth={2}
      />
      <text
        x={X(r.apexDistance)}
        y={Y(r.maxHeight) - 8}
        textAnchor="middle"
        fill="var(--color-fg-muted)"
      >
        H
      </text>
      <line x1={X(0)} x2={X(0)} y1={oy + 3} y2={oy + 16} stroke={FAINT} />
      <line x1={X(r.range)} x2={X(r.range)} y1={oy + 3} y2={oy + 16} stroke={FAINT} />
      <Dimension
        x1={X(0)}
        y1={oy + 12}
        x2={X(r.range)}
        y2={oy + 12}
        label="R"
        labelOffset={{ x: 0, y: 14 }}
      />
    </Frame>
  );
}

/* ---------------- Spring ---------------- */

const AMP = 10; // oscillation amplitude, px

export function SpringSchematic() {
  const y = 78;
  const wallX = 22;
  const restX = 96; // free length end
  const blockX = 134; // stretched by x = 38 px
  const coils = 9;
  const zig = Array.from({ length: coils * 2 + 1 }, (_, i) => {
    const x = wallX + 10 + ((blockX - wallX - 20) * i) / (coils * 2);
    const dy = i === 0 || i === coils * 2 ? 0 : i % 2 ? -9 : 9;
    return `${x.toFixed(1)} ${y + dy}`;
  });
  return (
    <Frame label="Schematic: a spring fixed to a wall is stretched by a distance x when a force F pulls the block.">
      <line x1={wallX} x2={wallX} y1={40} y2={100} stroke={STROKE} strokeWidth={1.5} />
      {Array.from({ length: 7 }, (_, i) => (
        <line
          key={i}
          x1={wallX}
          y1={44 + i * 9}
          x2={wallX - 7}
          y2={51 + i * 9}
          stroke={FAINT}
          strokeWidth={1}
        />
      ))}
      <line x1={wallX} x2={224} y1={100} y2={100} stroke={STROKE} strokeWidth={1.25} />
      {/* Oscillates symmetrically about equilibrium (simple harmonic motion) on hover. */}
      <g
        className="schematic-osc-spring"
        style={
          {
            transformOrigin: `${wallX}px ${y}px`,
            '--osc-a': (blockX - wallX - AMP) / (blockX - wallX),
            '--osc-b': (blockX - wallX + AMP) / (blockX - wallX),
          } as CSSProperties
        }
      >
        <path
          d={`M${wallX} ${y} L${wallX + 10} ${y} L${zig.join(' L')} L${blockX} ${y}`}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth={1.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>
      <g className="schematic-osc-block" style={{ '--osc-shift': `${-AMP}px` } as CSSProperties}>
        <rect
          x={blockX}
          y={58}
          width={40}
          height={42}
          rx={2}
          fill="var(--color-well)"
          stroke={STROKE}
          strokeWidth={1.5}
        />
        <text x={blockX + 20} y={83} textAnchor="middle" fill="var(--color-fg-muted)">
          m
        </text>
        <Arrow x1={blockX + 40} y1={y} x2={blockX + 82} y2={y} color="var(--color-series-1)" />
        <text x={blockX + 64} y={y - 8} textAnchor="middle" fill="var(--color-fg-muted)">
          F
        </text>
      </g>
      <g className="schematic-fade">
        <line x1={restX} x2={restX} y1={104} y2={128} stroke={FAINT} />
        <line x1={blockX} x2={blockX} y1={104} y2={128} stroke={FAINT} />
        <Dimension
          x1={restX}
          y1={122}
          x2={blockX}
          y2={122}
          label="x"
          labelOffset={{ x: 0, y: 14 }}
        />
        <text x={restX - 6} y={118} textAnchor="end" fill="var(--color-fg-subtle)">
          rest
        </text>
      </g>
    </Frame>
  );
}

/* ---------------- Inclined plane ---------------- */

export function InclinedPlaneSchematic() {
  const theta = 28;
  const mu = 0.4; // kinetic; μ < tan θ (0.53), so the block slides down and friction acts up the slope
  const base = { x: 24, y: 128 };
  const run = 192;
  const rise = run * Math.tan((theta * Math.PI) / 180);
  const s = 0.52; // block position along the slope
  const P = { x: base.x + s * run, y: base.y - s * rise };
  const n = { x: -sinDeg(theta), y: -cosDeg(theta) }; // outward normal (screen coords)
  const up = { x: cosDeg(theta), y: -sinDeg(theta) }; // up the slope
  const C = { x: P.x + 11 * n.x, y: P.y + 11 * n.y }; // block center (half height = 11)

  // Proportional free-body vectors: |mg| = 52 px, N = mg cos θ, f = μ N (kinetic, sliding down).
  const mg = 52;
  const N = mg * cosDeg(theta);
  const f = mu * N;

  return (
    <Frame label="Free-body diagram on an inclined plane at 28 degrees: weight acts straight down, the normal force acts perpendicular to the surface, and friction acts up the slope.">
      <path
        d={`M${base.x} ${base.y} L${base.x + run} ${base.y} L${base.x + run} ${base.y - rise} Z`}
        fill="var(--color-well)"
        stroke={STROKE}
        strokeWidth={1.25}
        strokeLinejoin="round"
      />
      <path
        d={arc(base.x, base.y, 30, 0, -theta).d}
        fill="none"
        stroke="var(--color-fg-subtle)"
        strokeWidth={1}
      />
      <text x={base.x + 36} y={base.y - 5} fill="var(--color-fg-muted)">
        θ
      </text>
      {/* On hover the block slides down with constant acceleration (ease-in), carrying its
          free-body vectors: μ_k < tan θ, so it cannot stay at rest. */}
      <g
        className="schematic-slide"
        style={{ '--slide-x': `${-up.x * 34}px`, '--slide-y': `${-up.y * 34}px` } as CSSProperties}
      >
        <rect
          x={C.x - 16}
          y={C.y - 11}
          width={32}
          height={22}
          rx={2}
          fill="var(--color-panel)"
          stroke={STROKE}
          strokeWidth={1.5}
          transform={`rotate(${-theta} ${C.x} ${C.y})`}
        />
        <Arrow x1={C.x} y1={C.y} x2={C.x} y2={C.y + mg} color="var(--color-series-1)" />
        <text x={C.x + 6} y={C.y + mg} fill="var(--color-fg-muted)">
          mg
        </text>
        <Arrow
          x1={C.x}
          y1={C.y}
          x2={C.x + N * n.x}
          y2={C.y + N * n.y}
          color="var(--color-series-3)"
        />
        <text
          x={C.x + N * n.x - 4}
          y={C.y + N * n.y - 6}
          textAnchor="middle"
          fill="var(--color-fg-muted)"
        >
          N
        </text>
        {/* Friction acts along the contact surface: drawn from the block's up-slope edge, true length μN. */}
        <Arrow
          x1={P.x + 16 * up.x + 2 * n.x}
          y1={P.y + 16 * up.y + 2 * n.y}
          x2={P.x + (16 + f) * up.x + 2 * n.x}
          y2={P.y + (16 + f) * up.y + 2 * n.y}
          color="var(--color-series-2)"
        />
        <text
          x={P.x + (20 + f) * up.x + 6}
          y={P.y + (20 + f) * up.y + 2}
          fill="var(--color-fg-muted)"
        >
          f
        </text>
        <circle cx={C.x} cy={C.y} r={2} fill="var(--color-fg)" />
      </g>
    </Frame>
  );
}

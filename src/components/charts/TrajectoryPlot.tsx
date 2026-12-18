import { useId, useMemo, useRef } from 'react';
import {
  positionAt,
  sampleTrajectory,
  type ProjectileInput,
  type ProjectileResult,
  type TrajectoryPoint,
} from '@/calculations/projectileMotion';
import { cosDeg, sinDeg } from '@/calculations/trig';
import { useElementSize } from '@/hooks/useElementSize';
import { formatQuantity } from '@/lib/format';
import { linearScale, niceCeil, niceStep, ticks } from '@/lib/scale';

interface TrajectoryPlotProps {
  input: ProjectileInput;
  result: ProjectileResult;
  /** Live position of the projectile during a launch (cyan marker). */
  marker?: TrajectoryPoint | null;
  height: number;
  sigFigs?: number;
  /** Animate the trajectory being drawn the first time it renders. */
  drawIn?: boolean;
}

const MARGIN = { top: 14, right: 14, bottom: 46, left: 52 };
const LABEL_CHAR_WIDTH = 7.5; // ≈ advance width of a 12px Inter capital

/**
 * Projectile trajectory on equal-scale axes (Master §3: physical plots use true geometry).
 * The domain snaps to "nice" bounds so the curve visibly grows and shrinks as inputs change
 * instead of always filling the box. Sized in real pixels so labels stay 12px on any screen.
 */
export function TrajectoryPlot({
  input,
  result,
  marker = null,
  height,
  sigFigs = 3,
  drawIn = false,
}: TrajectoryPlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { width } = useElementSize(containerRef);
  const titleId = useId();
  const descId = useId();

  const geometry = useMemo((): Geometry | null => {
    if (width <= 0) return null;
    const plotW = Math.max(width - MARGIN.left - MARGIN.right, 40);
    const plotH = Math.max(height - MARGIN.top - MARGIN.bottom, 40);
    const aspect = plotW / plotH;

    // Reserve real pixels to the right of the landing point for its symbol label, so it never
    // sits on the descending curve: (domainW − R)/domainW · plotW ≥ labelPx.
    const labelPx = LABEL_CHAR_WIDTH + 16;
    const labelFactor = plotW > labelPx * 1.5 ? plotW / (plotW - labelPx) : 1.5;
    const needW = Math.max(result.range * Math.max(labelFactor, 1.08), 1);
    const needH = Math.max(result.maxHeight * 1.22, input.initialHeight * 1.1, 1);
    const domainW = niceCeil(Math.max(needW, needH * aspect));
    const domainH = domainW / aspect;
    const step = niceStep(domainW, plotW < 360 ? 4 : 6);

    const x = linearScale(0, domainW, MARGIN.left, MARGIN.left + plotW);
    const y = linearScale(0, domainH, MARGIN.top + plotH, MARGIN.top);
    const points = sampleTrajectory(input, result.flightTime, 120);
    const path = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.x).toFixed(2)} ${y(p.y).toFixed(2)}`)
      .join(' ');

    return {
      plotW,
      plotH,
      x,
      y,
      path,
      step,
      xTicks: ticks(0, domainW, step),
      yTicks: ticks(0, domainH, step),
    };
  }, [width, height, input, result]);

  const summary =
    `Trajectory for a launch at ${formatQuantity(input.initialSpeed, 'm/s', 3)} and ${formatQuantity(input.launchAngle, '°', 2)} ` +
    `from ${formatQuantity(input.initialHeight, 'm', 2)}: maximum height ${formatQuantity(result.maxHeight, 'm', sigFigs)}, ` +
    `range ${formatQuantity(result.range, 'm', sigFigs)}, flight time ${formatQuantity(result.flightTime, 's', sigFigs)}.`;

  return (
    <div ref={containerRef} className="w-full" style={{ height }}>
      {geometry ? (
        <svg
          width={width}
          height={height}
          role="img"
          aria-labelledby={`${titleId} ${descId}`}
          className="block overflow-visible font-sans text-[12px] tabular-nums"
        >
          <title id={titleId}>Projectile trajectory</title>
          <desc id={descId}>{summary}</desc>
          <Plot geometry={geometry} input={input} result={result} marker={marker} drawIn={drawIn} />
        </svg>
      ) : null}
    </div>
  );
}

interface Geometry {
  plotW: number;
  plotH: number;
  x: (value: number) => number;
  y: (value: number) => number;
  path: string;
  step: number;
  xTicks: number[];
  yTicks: number[];
}

/**
 * Path from launch to time t. Not `sampleTrajectory`, which pins its final sample to the ground
 * (correct for a complete flight, wrong for a partial one).
 */
function travelledPath(input: ProjectileInput, t: number, g: Geometry): string {
  const count = 48;
  let d = '';
  for (let i = 0; i <= count; i += 1) {
    const p = positionAt(input, (t * i) / count);
    d += `${i === 0 ? 'M' : 'L'}${g.x(p.x).toFixed(2)} ${g.y(Math.max(p.y, 0)).toFixed(2)}`;
  }
  return d;
}

const tickLabel = (value: number, step: number) =>
  step >= 1 ? String(Math.round(value)) : value.toFixed(Math.min(3, Math.ceil(-Math.log10(step))));

/** Keep a centered label of `text` inside the plot's horizontal bounds. */
function clampLabelX(cx: number, text: string, minX: number, maxX: number) {
  const half = (text.length * LABEL_CHAR_WIDTH) / 2;
  return Math.min(Math.max(cx, minX + half), maxX - half);
}

function Plot({
  geometry: g,
  input,
  result,
  marker,
  drawIn,
}: {
  geometry: Geometry;
  input: ProjectileInput;
  result: ProjectileResult;
  marker: TrajectoryPoint | null;
  drawIn: boolean;
}) {
  const left = MARGIN.left;
  const right = MARGIN.left + g.plotW;
  const top = MARGIN.top;
  const bottom = MARGIN.top + g.plotH;
  const crisp = (v: number) => Math.round(v) + 0.5;

  const apexX = g.x(result.apexDistance);
  const apexY = g.y(result.maxHeight);
  const landX = g.x(result.range);
  const landY = g.y(0);
  const launchX = g.x(0);
  const launchY = g.y(input.initialHeight);
  const showApex = result.timeToApex > 0;

  // Points are labeled with their symbols only; the values live in the paired readouts
  // ("Range R", "Max height H") and in the SVG description, so numbers appear in one place.
  const apexText = 'H';
  const rangeText = 'R';
  const rangeFitsRight = landX + 8 + rangeText.length * LABEL_CHAR_WIDTH <= right;

  // Launch direction indicator: fixed visual length; on equal-scale axes its on-screen angle is exactly θ.
  const arrowLen = 34;
  const ax = launchX + arrowLen * cosDeg(input.launchAngle);
  const ay = launchY - arrowLen * sinDeg(input.launchAngle);

  return (
    <g>
      <rect x={left} y={top} width={g.plotW} height={g.plotH} fill="var(--color-well)" />

      {/* Gridlines: hairline, solid, recessive */}
      <g stroke="var(--color-line)" strokeWidth={1} shapeRendering="crispEdges">
        {g.xTicks
          .filter((t) => t > 0)
          .map((t) => (
            <line key={`gx${t}`} x1={crisp(g.x(t))} x2={crisp(g.x(t))} y1={top} y2={bottom} />
          ))}
        {g.yTicks
          .filter((t) => t > 0)
          .map((t) => (
            <line key={`gy${t}`} x1={left} x2={right} y1={crisp(g.y(t))} y2={crisp(g.y(t))} />
          ))}
      </g>

      {/* Axes */}
      <g stroke="var(--color-line-strong)" strokeWidth={1} shapeRendering="crispEdges">
        <line x1={left} x2={right} y1={crisp(bottom)} y2={crisp(bottom)} />
        <line x1={crisp(left)} x2={crisp(left)} y1={top} y2={bottom} />
      </g>

      {/* Tick labels */}
      <g fill="var(--color-fg-subtle)">
        {g.xTicks.map((t) => (
          <text key={`tx${t}`} x={g.x(t)} y={bottom + 16} textAnchor="middle">
            {tickLabel(t, g.step)}
          </text>
        ))}
        {g.yTicks.map((t) => (
          <text key={`ty${t}`} x={left - 8} y={g.y(t)} textAnchor="end" dominantBaseline="middle">
            {tickLabel(t, g.step)}
          </text>
        ))}
      </g>

      {/* Axis titles with units */}
      <g fill="var(--color-fg-muted)" fontSize={12}>
        <text x={left + g.plotW / 2} y={bottom + 36} textAnchor="middle">
          Horizontal distance (m)
        </text>
        <text
          transform={`translate(${left - 38} ${top + g.plotH / 2}) rotate(-90)`}
          textAnchor="middle"
        >
          Height (m)
        </text>
      </g>

      {/* Launch height reference */}
      {input.initialHeight > 0 ? (
        <line
          x1={launchX}
          x2={launchX}
          y1={landY}
          y2={launchY}
          stroke="var(--color-fg-subtle)"
          strokeWidth={3}
        />
      ) : null}

      {/* Trajectory: series 1. During a launch the path ahead is dimmed and the travelled
          part is drawn at full strength, so the motion reads as cause → effect. */}
      <path
        d={g.path}
        pathLength={1}
        fill="none"
        stroke="var(--color-series-1)"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeDasharray={drawIn ? 1 : undefined}
        opacity={marker ? 0.35 : 1}
        className={drawIn ? 'animate-draw' : undefined}
      />
      {marker ? (
        <path
          d={travelledPath(input, marker.t, g)}
          fill="none"
          stroke="var(--color-series-1)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ) : null}

      {/* Launch direction: velocity color (aqua), validated against the blue trajectory */}
      <g stroke="var(--color-series-3)" fill="var(--color-series-3)">
        <defs>
          <marker
            id="traj-arrow"
            viewBox="0 0 8 8"
            refX="6.5"
            refY="4"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L8 4 L0 8 z" stroke="none" />
          </marker>
        </defs>
        <line
          x1={launchX}
          y1={launchY}
          x2={ax}
          y2={ay}
          strokeWidth={2}
          markerEnd="url(#traj-arrow)"
        />
      </g>
      {/* The path lies below its own tangent (concave down), so the label goes on the outer side:
          upper-left for shallow launches; for steep ones that side is the y-axis, so go right. */}
      {input.launchAngle < 55 ? (
        <text
          x={ax - 12 * sinDeg(input.launchAngle)}
          y={ay - 12 * cosDeg(input.launchAngle)}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="var(--color-fg-muted)"
        >
          v₀
        </text>
      ) : (
        <text x={ax + 8} y={ay + 4} fill="var(--color-fg-muted)">
          v₀
        </text>
      )}

      {/* Apex marker + label */}
      {showApex ? (
        <g>
          <circle
            cx={apexX}
            cy={apexY}
            r={4}
            fill="var(--color-series-1)"
            stroke="var(--color-well)"
            strokeWidth={2}
          />
          <text
            x={clampLabelX(apexX, apexText, left + 2, right - 2)}
            y={apexY - 10}
            textAnchor="middle"
            fill="var(--color-fg-muted)"
          >
            {apexText}
          </text>
        </g>
      ) : null}

      {/* Landing marker + label */}
      {result.range > 0 ? (
        <g>
          <circle
            cx={landX}
            cy={landY}
            r={4}
            fill="var(--color-series-1)"
            stroke="var(--color-well)"
            strokeWidth={2}
          />
          {rangeFitsRight ? (
            <text x={landX + 8} y={landY - 8} fill="var(--color-fg-muted)">
              {rangeText}
            </text>
          ) : (
            <text x={landX - 8} y={landY - 24} textAnchor="end" fill="var(--color-fg-muted)">
              {rangeText}
            </text>
          )}
        </g>
      ) : null}

      {/* Live marker (cyan: measured/live) */}
      {marker ? (
        <g>
          <circle
            cx={g.x(marker.x)}
            cy={g.y(Math.max(marker.y, 0))}
            r={11}
            fill="var(--color-accent)"
            opacity={0.16}
          />
          <circle
            cx={g.x(marker.x)}
            cy={g.y(Math.max(marker.y, 0))}
            r={5.5}
            fill="var(--color-accent)"
            stroke="var(--color-well)"
            strokeWidth={2}
          />
        </g>
      ) : null}
    </g>
  );
}

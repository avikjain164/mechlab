import { useRef } from 'react';
import { useElementSize } from '@/hooks/useElementSize';
import { linearScale, niceAxis } from '@/lib/scale';

interface LiveTraceProps {
  title: string;
  /** Samples (t in seconds, v in `unit`), oldest first. */
  points: { t: number; v: number }[];
  /** Visible time window, seconds (the trace scrolls). */
  window: number;
  now: number;
  /** Value range to keep in view. */
  range: [number, number];
  reference?: { v: number; label: string };
  yLabel: string;
  height?: number;
  summary: string;
}

const M = { top: 12, right: 16, bottom: 40, left: 56 };

/**
 * Lightweight scrolling time trace in plain SVG, for values that update every animation frame
 * (re-rendering a full chart library at 60 fps would drop frames). Same visual rules as LineChart.
 */
export function LiveTrace({
  title,
  points,
  window,
  now,
  range,
  reference,
  yLabel,
  height = 200,
  summary,
}: LiveTraceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useElementSize(ref);
  const t0 = Math.max(0, now - window);
  const plotW = Math.max(width - M.left - M.right, 40);
  const plotH = height - M.top - M.bottom;
  const y = niceAxis(range[0], range[1], 4);
  const x = niceAxis(t0, t0 + window, 5);
  const sx = linearScale(x.domain[0], x.domain[1], M.left, M.left + plotW);
  const sy = linearScale(y.domain[0], y.domain[1], M.top + plotH, M.top);
  const visible = points.filter((p) => p.t >= x.domain[0]);
  const d = visible
    .map(
      (p, i) =>
        `${i ? 'L' : 'M'}${sx(p.t).toFixed(1)} ${sy(Math.min(Math.max(p.v, y.domain[0]), y.domain[1])).toFixed(1)}`,
    )
    .join(' ');
  const last = visible.at(-1);

  return (
    <figure className="min-w-0">
      <figcaption className="mb-2 text-[13px] font-medium text-fg-muted">{title}</figcaption>
      <p className="sr-only">{summary}</p>
      <div ref={ref} style={{ height }}>
        {width > 0 ? (
          <svg
            width={width}
            height={height}
            aria-hidden="true"
            className="block font-sans text-[12px] tabular-nums"
          >
            <g stroke="var(--color-line)" shapeRendering="crispEdges">
              {x.ticks.map((t) => (
                <line key={`x${t}`} x1={sx(t)} x2={sx(t)} y1={M.top} y2={M.top + plotH} />
              ))}
              {y.ticks.map((v) => (
                <line key={`y${v}`} x1={M.left} x2={M.left + plotW} y1={sy(v)} y2={sy(v)} />
              ))}
            </g>
            <rect
              x={M.left}
              y={M.top}
              width={plotW}
              height={plotH}
              fill="none"
              stroke="var(--color-line-strong)"
            />
            {reference ? (
              <g>
                <line
                  x1={M.left}
                  x2={M.left + plotW}
                  y1={sy(reference.v)}
                  y2={sy(reference.v)}
                  stroke="var(--color-accent)"
                  strokeDasharray="5 4"
                />
                <text
                  x={M.left + plotW - 4}
                  y={sy(reference.v) - 6}
                  textAnchor="end"
                  fill="var(--color-fg-muted)"
                  fontSize={11}
                >
                  {reference.label}
                </text>
              </g>
            ) : null}
            <path
              d={d}
              fill="none"
              stroke="var(--color-series-1)"
              strokeWidth={2}
              strokeLinejoin="round"
            />
            {last ? (
              <circle
                cx={sx(last.t)}
                cy={sy(last.v)}
                r={4.5}
                fill="var(--color-accent)"
                stroke="var(--color-panel)"
                strokeWidth={2}
              />
            ) : null}
            <g fill="var(--color-fg-subtle)">
              {x.ticks.map((t) => (
                <text key={`tx${t}`} x={sx(t)} y={M.top + plotH + 16} textAnchor="middle">
                  {Number(t.toFixed(2))}
                </text>
              ))}
              {y.ticks.map((v) => (
                <text
                  key={`ty${v}`}
                  x={M.left - 8}
                  y={sy(v)}
                  textAnchor="end"
                  dominantBaseline="middle"
                >
                  {Number(v.toPrecision(3))}
                </text>
              ))}
            </g>
            <text
              x={M.left + plotW / 2}
              y={height - 6}
              textAnchor="middle"
              fill="var(--color-fg-muted)"
            >
              Time t (s)
            </text>
            <text
              transform={`translate(14 ${M.top + plotH / 2}) rotate(-90)`}
              textAnchor="middle"
              fill="var(--color-fg-muted)"
            >
              {yLabel}
            </text>
          </svg>
        ) : null}
      </div>
    </figure>
  );
}

import { useId } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { formatSig } from '@/lib/format';
import { niceAxis, niceStep, ticks as niceTicks } from '@/lib/scale';

export interface SeriesSpec {
  key: string;
  label: string;
  color: string;
}

type Row = { x: number } & Record<string, number>;

interface Marker {
  x: number;
  y: number;
  label?: string;
  /** Where the label sits relative to the point (default above). */
  labelPosition?: 'top' | 'bottom' | 'left' | 'right';
}

interface LineChartProps {
  title: string;
  /** Axis titles include units, e.g. "Angle θ (°)" (Master §3). */
  xLabel: string;
  yLabel: string;
  /** Rows with `x` and one key per series (`y` for single-series charts). */
  data: Row[];
  /** Two or more series render a legend (dataviz: identity never by color alone). */
  series?: SeriesSpec[];
  marker?: Marker | null;
  markers?: Marker[];
  /** Shade the area under the (first) line, e.g. work as area under F–d. */
  area?: boolean;
  color?: string;
  height?: number;
  xDomain?: [number, number];
  yDomain?: [number | 'auto', number | 'auto'];
  /** Text alternative describing the chart's key insight (screen readers). */
  summary: string;
  /** Zero line for signed quantities. */
  zeroLine?: boolean;
  /** Horizontal reference value, e.g. an equilibrium. */
  reference?: { y: number; label: string } | null;
  xUnit?: string;
  yUnit?: string;
  /** Disable entry animation (live charts that update every frame). */
  animate?: boolean;
  /** Hide the data-table disclosure (e.g. rapidly updating live traces). */
  hideTable?: boolean;
}

const tick = (v: number) => {
  if (!Number.isFinite(v)) return '';
  const abs = Math.abs(v);
  if (abs === 0) return '0';
  return new Intl.NumberFormat('en-US', {
    maximumSignificantDigits: 4,
    notation: abs >= 1e5 || abs < 1e-3 ? 'scientific' : 'standard',
  }).format(v);
};

const stripUnit = (label: string) => label.replace(/\s*\(.*\)$/, '');

/**
 * Line chart following the dataviz rules: 2 px lines, hairline solid grid, axis titles with units,
 * nice 1/2/5 ticks, legend only for ≥ 2 series, crosshair + tooltip, keyboard accessibility
 * (Recharts accessibility layer) and a data-table alternative.
 */
export function LineChart({
  title,
  xLabel,
  yLabel,
  data,
  series,
  marker,
  markers = [],
  area = false,
  color = 'var(--color-series-1)',
  height = 240,
  xDomain,
  yDomain = ['auto', 'auto'],
  summary,
  zeroLine = false,
  reference = null,
  xUnit = '',
  yUnit = '',
  animate = true,
  hideTable = false,
}: LineChartProps) {
  const reducedMotion = usePrefersReducedMotion();
  const titleId = useId();
  const lines: SeriesSpec[] = series ?? [{ key: 'y', label: stripUnit(yLabel), color }];
  const allMarkers = [...(marker ? [marker] : []), ...markers];

  const xs = data.map((d) => d.x);
  const ys = [
    ...data.flatMap((d) =>
      lines.map((s) => d[s.key]).filter((v): v is number => Number.isFinite(v)),
    ),
    ...allMarkers.map((m) => m.y),
    ...(zeroLine ? [0] : []),
    ...(reference ? [reference.y] : []),
  ];
  const xAxis = xDomain
    ? {
        domain: xDomain,
        ticks: niceTicks(xDomain[0], xDomain[1], niceStep(xDomain[1] - xDomain[0], 5)),
      }
    : niceAxis(Math.min(...xs), Math.max(...xs));
  const yAxis =
    typeof yDomain[0] === 'number' && typeof yDomain[1] === 'number'
      ? niceAxis(yDomain[0], yDomain[1])
      : niceAxis(Math.min(...ys), Math.max(...ys));
  const tableRows = data.filter((_, i) => i % Math.max(1, Math.ceil(data.length / 10)) === 0);
  const animated = animate && !reducedMotion;

  return (
    <figure aria-labelledby={titleId} className="min-w-0">
      <figcaption id={titleId} className="mb-2 text-[13px] font-medium text-fg-muted">
        {title}
      </figcaption>
      {lines.length > 1 ? (
        <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1" aria-label="Legend">
          {lines.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5 text-xs text-fg-muted">
              <span
                aria-hidden="true"
                className="h-0.5 w-4 rounded-full"
                style={{ background: s.color }}
              />
              {s.label}
            </li>
          ))}
        </ul>
      ) : null}
      <p className="sr-only">{summary}</p>
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 520, height }}>
          <ComposedChart data={data} margin={{ top: 10, right: 16, bottom: 26, left: 8 }}>
            <CartesianGrid stroke="var(--color-line)" />
            <XAxis
              dataKey="x"
              type="number"
              domain={xAxis.domain}
              ticks={xAxis.ticks}
              interval={0}
              tickFormatter={tick}
              tick={{ fill: 'var(--color-fg-subtle)', fontSize: 12 }}
              stroke="var(--color-line-strong)"
              tickLine={false}
              allowDataOverflow
              label={{
                value: xLabel,
                position: 'insideBottom',
                offset: -16,
                fill: 'var(--color-fg-muted)',
                fontSize: 12,
              }}
            />
            <YAxis
              type="number"
              domain={yAxis.domain}
              ticks={yAxis.ticks}
              interval={0}
              tickFormatter={tick}
              tick={{ fill: 'var(--color-fg-subtle)', fontSize: 12 }}
              stroke="var(--color-line-strong)"
              tickLine={false}
              width={56}
              allowDataOverflow
              label={{
                value: yLabel,
                angle: -90,
                position: 'insideLeft',
                offset: 4,
                fill: 'var(--color-fg-muted)',
                fontSize: 12,
                style: { textAnchor: 'middle' },
              }}
            />
            {zeroLine ? <ReferenceLine y={0} stroke="var(--color-control)" /> : null}
            {reference ? (
              <ReferenceLine
                y={reference.y}
                stroke="var(--color-accent)"
                strokeDasharray="5 4"
                label={{
                  value: reference.label,
                  position: 'insideTopRight',
                  fill: 'var(--color-fg-muted)',
                  fontSize: 11,
                }}
              />
            ) : null}
            <Tooltip
              cursor={{ stroke: 'var(--color-control)', strokeWidth: 1 }}
              isAnimationActive={false}
              content={({ active, payload }) => {
                const row = payload?.[0]?.payload as Row | undefined;
                if (!active || !row) return null;
                return (
                  <div className="rounded-md border border-line-strong bg-raised px-2.5 py-1.5 text-xs shadow-md">
                    <p className="text-fg-muted">
                      {stripUnit(xLabel)}:{' '}
                      <span className="font-mono text-fg">
                        {formatSig(row.x, 3)} {xUnit}
                      </span>
                    </p>
                    {lines.map((s) =>
                      Number.isFinite(row[s.key]) ? (
                        <p key={s.key} className="flex items-center gap-1.5 text-fg-muted">
                          {lines.length > 1 ? (
                            <span
                              aria-hidden="true"
                              className="h-0.5 w-3 rounded-full"
                              style={{ background: s.color }}
                            />
                          ) : null}
                          {s.label}:{' '}
                          <span className="font-mono text-fg">
                            {formatSig(row[s.key] as number, 3)} {yUnit}
                          </span>
                        </p>
                      ) : null,
                    )}
                  </div>
                );
              }}
            />
            {area ? (
              <Area
                type="linear"
                dataKey={lines[0]?.key ?? 'y'}
                stroke="none"
                fill={lines[0]?.color ?? color}
                fillOpacity={0.12}
                isAnimationActive={animated}
                animationDuration={600}
              />
            ) : null}
            {lines.map((s) => (
              <Line
                key={s.key}
                type="linear"
                dataKey={s.key}
                stroke={s.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: s.color, stroke: 'var(--color-panel)', strokeWidth: 2 }}
                isAnimationActive={animated}
                animationDuration={700}
                connectNulls={false}
              />
            ))}
            {allMarkers.map((m, i) => (
              <ReferenceDot
                key={i}
                x={m.x}
                y={m.y}
                r={5}
                fill="var(--color-accent)"
                stroke="var(--color-panel)"
                strokeWidth={2}
                label={
                  m.label
                    ? {
                        value: m.label,
                        position: m.labelPosition ?? 'top',
                        fill: 'var(--color-fg-muted)',
                        fontSize: 12,
                        offset: 10,
                      }
                    : undefined
                }
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      {hideTable ? null : (
        <details className="mt-2 text-xs text-fg-subtle">
          <summary className="w-fit cursor-pointer rounded-sm hover:text-fg-muted">
            Data table
          </summary>
          <div className="mt-2 max-h-48 overflow-auto rounded-md border border-line">
            <table className="w-full text-left tabular-nums">
              <thead className="sticky top-0 bg-raised text-fg-muted">
                <tr>
                  <th scope="col" className="px-3 py-1.5 font-medium">
                    {xLabel}
                  </th>
                  {lines.map((s) => (
                    <th key={s.key} scope="col" className="px-3 py-1.5 font-medium">
                      {lines.length > 1 ? s.label : yLabel}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row) => (
                  <tr key={row.x} className="border-t border-line text-fg-muted">
                    <td className="px-3 py-1 font-mono">{formatSig(row.x, 4)}</td>
                    {lines.map((s) => (
                      <td key={s.key} className="px-3 py-1 font-mono">
                        {Number.isFinite(row[s.key]) ? formatSig(row[s.key] as number, 4) : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  );
}

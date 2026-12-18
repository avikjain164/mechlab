import { Rocket } from 'lucide-react';
import { useMemo, useState } from 'react';
import { positionAt, solveProjectile } from '@/calculations/projectileMotion';
import { cosDeg, sinDeg } from '@/calculations/trig';
import { LineChart } from '@/components/charts/LineChart';
import { sample } from '@/components/charts/sample';
import { TrajectoryPlot } from '@/components/charts/TrajectoryPlot';
import { LiveValue, SliderField, Transport } from '@/components/simulations/controls';
import { SimulationShell } from '@/components/simulations/SimulationShell';
import { useRecordRunOnce } from '@/hooks/useRecordRunOnce';
import { Badge } from '@/components/ui/Badge';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useSimulationClock } from '@/hooks/useSimulationClock';
import { useUrlNumbers, type NumberSpec } from '@/hooks/useUrlNumbers';
import { formatSig } from '@/lib/format';

const SPECS = {
  v0: { min: 1, max: 50, default: 18 },
  angle: { min: 0, max: 90, default: 50 },
  h0: { min: 0, max: 50, default: 2 },
  g: { min: 0.5, max: 30, default: 9.81 },
} satisfies Record<string, NumberSpec>;

const BODIES = [
  { label: 'Earth', g: 9.81 },
  { label: 'Mars', g: 3.72 },
  { label: 'Moon', g: 1.62 },
  { label: 'Jupiter', g: 24.79 },
];

const SPEEDS = [
  { value: '0.5', label: '0.5×' },
  { value: '1', label: '1×' },
  { value: '2', label: '2×' },
] as const;

export function ProjectileSimulationPage() {
  const { values, set } = useUrlNumbers(SPECS);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]['value']>('1');
  const markRun = useRecordRunOnce('projectile');
  const wide = useMediaQuery('(min-width: 640px)');

  const input = useMemo(
    () => ({
      initialSpeed: values.v0,
      launchAngle: values.angle,
      initialHeight: values.h0,
      gravity: values.g,
    }),
    [values],
  );
  const solved = solveProjectile(input);
  const result = solved.ok ? solved.value : null;
  const clock = useSimulationClock({ rate: Number(speed), until: result?.flightTime ?? 0 });
  const t = clock.time;
  const p = positionAt(input, t);
  const vx = values.v0 * cosDeg(values.angle);
  const vy = values.v0 * sinDeg(values.angle) - values.g * t;
  const landed = result !== null && t >= result.flightTime && t > 0;

  const change = (key: keyof typeof SPECS) => (v: number) => {
    set(key, v);
    clock.reset();
  };

  const toggle = () => {
    if (!clock.playing) {
      markRun();
      if (landed) clock.seek(0);
    }
    clock.setPlaying(!clock.playing);
  };

  const status = clock.playing
    ? 'In flight'
    : landed
      ? 'Landed'
      : t > 0
        ? 'Paused'
        : 'Ready to launch';
  const T = result?.flightTime ?? 0;

  return (
    <SimulationShell
      slug="projectile"
      title="Projectile Motion"
      summary="Launch a projectile and trace its path against live graphs of the motion."
      icon={Rocket}
      status={
        <Badge variant={clock.playing ? 'accent' : landed ? 'success' : 'neutral'}>{status}</Badge>
      }
      stage={
        result ? (
          <TrajectoryPlot
            input={input}
            result={result}
            marker={t > 0 || clock.playing ? { t, x: p.x, y: Math.max(p.y, 0) } : null}
            height={wide ? 360 : 260}
            sigFigs={3}
          />
        ) : null
      }
      readouts={
        <>
          <LiveValue label="Time" symbol="t" value={formatSig(t, 3)} unit="s" accent />
          <LiveValue
            label="Horizontal position"
            symbol="x"
            value={formatSig(p.x, 3)}
            unit="m"
            accent
          />
          <LiveValue
            label="Height"
            symbol="y"
            value={formatSig(Math.max(p.y, 0), 3)}
            unit="m"
            accent
          />
          <LiveValue
            label="Vertical velocity"
            symbol="v_y"
            value={formatSig(vy, 3)}
            unit="m/s"
            accent
          />
          <LiveValue label="Horizontal velocity" symbol="v_x" value={formatSig(vx, 3)} unit="m/s" />
          <LiveValue label="Range" symbol="R" value={formatSig(result?.range ?? 0, 3)} unit="m" />
          <LiveValue
            label="Max height"
            symbol="H"
            value={formatSig(result?.maxHeight ?? 0, 3)}
            unit="m"
          />
          <LiveValue label="Flight time" symbol="T" value={formatSig(T, 3)} unit="s" />
        </>
      }
      controls={
        <>
          <SliderField
            label="Launch speed"
            symbol="v_0"
            value={values.v0}
            min={1}
            max={50}
            step={0.5}
            unit="m/s"
            unitSpoken="metres per second"
            onChange={change('v0')}
          />
          <SliderField
            label="Launch angle"
            symbol="\theta"
            value={values.angle}
            min={0}
            max={90}
            step={1}
            decimals={0}
            unit="°"
            unitSpoken="degrees"
            onChange={change('angle')}
          />
          <SliderField
            label="Launch height"
            symbol="h_0"
            value={values.h0}
            min={0}
            max={50}
            step={0.5}
            unit="m"
            unitSpoken="metres"
            onChange={change('h0')}
          />
          <SliderField
            label="Gravity"
            symbol="g"
            value={values.g}
            min={0.5}
            max={30}
            step={0.01}
            decimals={2}
            unit="m/s²"
            unitSpoken="metres per second squared"
            onChange={change('g')}
          />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Gravity presets">
            {BODIES.map((b) => (
              <button
                key={b.label}
                type="button"
                aria-pressed={Math.abs(values.g - b.g) < 1e-9}
                onClick={() => change('g')(b.g)}
                className="touch-target rounded-md border border-line-strong px-2.5 py-1 text-[13px] text-fg-muted transition-ui hover:border-control hover:text-fg aria-pressed:border-primary/50 aria-pressed:bg-primary/12 aria-pressed:text-fg"
              >
                {b.label} <span className="font-mono text-[11px] text-fg-subtle">{b.g}</span>
              </button>
            ))}
          </div>
          <SegmentedControl
            legend="Playback speed"
            options={SPEEDS}
            value={speed}
            onChange={setSpeed}
          />
          <Transport
            playing={clock.playing}
            onToggle={toggle}
            onReset={clock.reset}
            playLabel={landed ? 'Launch again' : 'Launch'}
          />
        </>
      }
      charts={
        <div className="grid gap-6 xl:grid-cols-2">
          <LineChart
            title="Height over time"
            xLabel="Time t (s)"
            yLabel="Height y (m)"
            xUnit="s"
            yUnit="m"
            height={220}
            data={sample((s) => Math.max(positionAt(input, s).y, 0), 0, T || 1, 60)}
            marker={{ x: t, y: Math.max(p.y, 0) }}
            animate={false}
            summary="A downward-opening parabola: height rises, peaks when vertical velocity reaches zero, then falls faster and faster."
          />
          <LineChart
            title="Vertical velocity over time"
            xLabel="Time t (s)"
            yLabel="Vertical velocity vᵧ (m/s)"
            xUnit="s"
            yUnit="m/s"
            height={220}
            data={sample((s) => values.v0 * sinDeg(values.angle) - values.g * s, 0, T || 1, 20)}
            marker={{ x: t, y: vy }}
            zeroLine
            animate={false}
            summary={`A straight line with slope −g = −${formatSig(values.g, 3)} m/s². It crosses zero at the top of the flight.`}
          />
        </div>
      }
      about={[
        {
          title: 'Horizontal: constant',
          body: (
            <p>
              Watch the vₓ readout: it never changes during the flight. With no air resistance
              nothing pushes sideways, so equal times cover equal horizontal distances.
            </p>
          ),
        },
        {
          title: 'Vertical: constant acceleration',
          body: (
            <p>
              The vertical velocity falls by g every second, a straight line on the graph. It passes
              through zero at the highest point, exactly when the height curve peaks.
            </p>
          ),
        },
        {
          title: 'Change the planet',
          body: (
            <p>
              On the Moon (g = 1.62 m/s²) the same throw goes about six times farther and stays up
              six times longer. Flight time scales with 1/g, and so does range from flat ground.
            </p>
          ),
        },
      ]}
      assumptions={[
        'No air resistance or wind; the projectile is a point mass.',
        'Uniform gravity acting straight down; flat landing ground at height 0.',
        'Real time by default: one simulated second takes one second (adjustable playback speed).',
      ]}
      related={{
        calculators: ['projectile-motion', 'work-energy'],
        articles: ['kinematics-and-projectile-motion'],
      }}
      snapshot={() => ({
        title: `Projectile ${formatSig(values.v0, 3)} m/s at ${formatSig(values.angle, 3)}°, g = ${formatSig(values.g, 3)}`,
        params: { ...values },
      })}
    />
  );
}

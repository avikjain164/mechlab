import { Play, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import {
  positionAt,
  solveProjectile,
  type ProjectileInput,
  type TrajectoryPoint,
} from '@/calculations/projectileMotion';
import { TrajectoryPlot } from '@/components/charts/TrajectoryPlot';
import { Button } from '@/components/ui/Button';
import { Readout } from '@/components/ui/Readout';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Slider } from '@/components/ui/Slider';
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { MathText } from '@/components/ui/MathText';
import { formatQuantity, formatSig } from '@/lib/format';

const DEFAULTS = { speed: 18, angle: 52, height: 1.5, body: 'earth' as Body };

/** Standard surface gravities (m/s²). */
const GRAVITY = { earth: 9.81, moon: 1.62, mars: 3.72 } as const;
type Body = keyof typeof GRAVITY;
const BODY_OPTIONS = [
  { value: 'earth', label: 'Earth' },
  { value: 'mars', label: 'Mars' },
  { value: 'moon', label: 'Moon' },
] as const;
const SIG_FIGS = 3;

/**
 * Live projectile instrument for the landing hero (landing override: "Product Demo" pattern).
 * Every number and the drawn path come from the tested `solveProjectile` function.
 */
export function HeroInstrument() {
  const [speed, setSpeed] = useState(DEFAULTS.speed);
  const [angle, setAngle] = useState(DEFAULTS.angle);
  const [height, setHeight] = useState(DEFAULTS.height);
  const [body, setBody] = useState<Body>(DEFAULTS.body);
  const [marker, setMarker] = useState<TrajectoryPoint | null>(null);
  const frame = useRef<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const wide = useMediaQuery('(min-width: 640px)');

  const input: ProjectileInput = useMemo(
    () => ({
      initialSpeed: speed,
      launchAngle: angle,
      initialHeight: height,
      gravity: GRAVITY[body],
    }),
    [speed, angle, height, body],
  );
  const solved = useMemo(() => solveProjectile(input), [input]);

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);

  useEffect(() => stop, [stop]);

  // Any parameter change invalidates a flight in progress.
  const change =
    <V,>(setter: (v: V) => void) =>
    (value: V) => {
      stop();
      setMarker(null);
      setter(value);
    };

  const launch = () => {
    if (!solved.ok) return;
    stop();
    const { flightTime } = solved.value;
    if (reducedMotion || flightTime === 0) {
      setMarker(positionAt(input, flightTime));
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / 1000, flightTime); // real time: 1 s simulated = 1 s shown
      setMarker(positionAt(input, t));
      frame.current = t < flightTime ? requestAnimationFrame(tick) : null;
    };
    frame.current = requestAnimationFrame(tick);
  };

  // Demonstrate the instrument once after load (skipped under reduced motion). Any user
  // interaction cancels it, because every control calls stop().
  const autoLaunch = useEffectEvent(() => launch());
  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setTimeout(autoLaunch, 1500);
    return () => window.clearTimeout(id);
  }, [reducedMotion]);

  const reset = () => {
    stop();
    setMarker(null);
    setSpeed(DEFAULTS.speed);
    setAngle(DEFAULTS.angle);
    setHeight(DEFAULTS.height);
    setBody(DEFAULTS.body);
  };

  return (
    <section
      aria-label="Live projectile motion instrument"
      className="overflow-hidden rounded-xl border border-line-strong surface-raised"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-2.5">
        <p className="flex items-center gap-2 text-[13px] font-medium text-fg">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
          Projectile motion
          <span className="font-normal text-fg-subtle">· live</span>
        </p>
        <p className="text-xs text-fg-subtle">g = {GRAVITY[body]} m/s² · no air resistance</p>
      </header>

      {/* Mobile order: plot, readouts, controls (readouts stay in view while dragging).
          Desktop: plot | controls on row 1, readouts across row 2. */}
      <div className="grid lg:grid-cols-[1fr_15rem]">
        <div className="relative min-w-0 px-2 pt-3 pb-1 sm:px-3 lg:col-start-1 lg:row-start-1">
          {solved.ok ? (
            <TrajectoryPlot
              input={input}
              result={solved.value}
              marker={marker}
              height={wide ? 300 : 236}
              sigFigs={SIG_FIGS}
              drawIn
            />
          ) : null}
          {marker ? (
            <p
              className="absolute top-9 right-9 rounded-sm border border-line bg-panel px-1.5 py-0.5 font-mono text-xs text-fg tabular-nums"
              aria-hidden="true"
            >
              t = {formatSig(marker.t, 3)} s
            </p>
          ) : null}
        </div>

        {solved.ok ? (
          <dl className="grid grid-cols-3 gap-3 border-t border-line px-4 py-3.5 lg:col-span-2 lg:row-start-2">
            <Readout
              label="Range"
              symbol="R"
              value={solved.value.range}
              unit="m"
              sigFigs={SIG_FIGS}
            />
            <Readout
              label="Max height"
              symbol="H"
              value={solved.value.maxHeight}
              unit="m"
              sigFigs={SIG_FIGS}
            />
            <Readout
              label="Flight time"
              symbol="T"
              value={solved.value.flightTime}
              unit="s"
              sigFigs={SIG_FIGS}
            />
          </dl>
        ) : null}
        {solved.ok ? (
          <p className="border-t border-line px-4 py-2.5 text-[13px] text-fg-muted tabular-nums lg:col-span-2 lg:row-start-3">
            <span className="mr-2 text-xs font-medium text-fg-subtle">Working</span>
            <MathText>{`R = v_{x} · T = ${formatQuantity(solved.value.horizontalVelocity, 'm/s', SIG_FIGS)} × ${formatQuantity(solved.value.flightTime, 's', SIG_FIGS)} = ${formatQuantity(solved.value.range, 'm', SIG_FIGS)}`}</MathText>
          </p>
        ) : null}

        <div className="flex flex-col gap-4 border-t border-line px-4 py-4 lg:col-start-2 lg:row-start-1 lg:border-t-0 lg:border-l">
          <Slider
            label="Launch speed v₀"
            value={speed}
            min={5}
            max={30}
            step={0.5}
            unit="m/s"
            unitSpoken="metres per second"
            format={(v) => v.toFixed(1)}
            onChange={change(setSpeed)}
          />
          <Slider
            label="Launch angle θ"
            value={angle}
            min={5}
            max={85}
            step={1}
            unit="°"
            unitSpoken="degrees"
            onChange={change(setAngle)}
          />
          <Slider
            label="Launch height h₀"
            value={height}
            min={0}
            max={10}
            step={0.5}
            unit="m"
            unitSpoken="metres"
            format={(v) => v.toFixed(1)}
            onChange={change(setHeight)}
          />
          <SegmentedControl
            legend="Gravity"
            options={BODY_OPTIONS}
            value={body}
            onChange={change(setBody)}
          />
          <div className="mt-auto flex gap-2 pt-1">
            <Button
              variant="secondary"
              size="sm"
              leadingIcon={<Play aria-hidden="true" />}
              onClick={launch}
              className="flex-1"
            >
              Launch
            </Button>
            <Button
              variant="ghost"
              size="sm"
              leadingIcon={<RotateCcw aria-hidden="true" />}
              onClick={reset}
            >
              Reset
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

import { Cog } from 'lucide-react';
import { useState } from 'react';
import { LineChart } from '@/components/charts/LineChart';
import { GearPair } from '@/components/diagrams/GearPair';
import { QUANTITY_COLOR } from '@/components/diagrams/geometry';
import { LiveValue, SliderField, Toggle, Transport } from '@/components/simulations/controls';
import { SimulationShell } from '@/components/simulations/SimulationShell';
import { useRecordRunOnce } from '@/hooks/useRecordRunOnce';
import { Badge } from '@/components/ui/Badge';
import { Callout } from '@/components/ui/Callout';
import { useSimulationClock } from '@/hooks/useSimulationClock';
import { useUrlNumbers, type NumberSpec } from '@/hooks/useUrlNumbers';
import { formatSig } from '@/lib/format';
import { drivenAngleFor, driverAngleAt, gearState, playbackRate } from '@/simulations/gears/model';

const SPECS = {
  n1: { min: 8, max: 80, default: 16, integer: true },
  n2: { min: 8, max: 80, default: 40, integer: true },
  rpm: { min: 0, max: 3000, default: 60 },
} satisfies Record<string, NumberSpec>;

/** "2", "40", "2.5": the slow-motion divisor to two significant figures, without padding. */
const slowFactor = (rate: number) => String(Number((1 / rate).toPrecision(2)));

const PRESETS = [
  { label: 'Reduction 16 : 40', values: { n1: 16, n2: 40, rpm: 60 } },
  { label: 'Speed-up 48 : 16', values: { n1: 48, n2: 16, rpm: 20 } },
  { label: 'Motor at 1500 rpm', values: { n1: 12, n2: 60, rpm: 1500 } },
];

export function GearSimulationPage() {
  const { values, set, setMany } = useUrlNumbers(SPECS);
  const [slowMotion, setSlowMotion] = useState(true);
  const markRun = useRecordRunOnce('gears');
  const state = gearState({ inputTeeth: values.n1, outputTeeth: values.n2, inputRpm: values.rpm });
  const rate = slowMotion ? playbackRate(values.rpm) : 1;
  const clock = useSimulationClock({ rate });

  const driverAngle = driverAngleAt(values.rpm, clock.time);
  const drivenAngle = drivenAngleFor(driverAngle, values.n1, values.n2);
  const fastRealTime = !slowMotion && values.rpm / 60 > 4;

  // Chart window: time for the slower gear to complete three revolutions (or 10 s if stopped).
  const slowerRps = Math.min(values.rpm, state.outputRpm) / 60;
  const window = slowerRps > 0 ? 3 / slowerRps : 10;
  const data = Array.from({ length: 41 }, (_, i) => {
    const t = (window * i) / 40;
    return { x: t, driver: (values.rpm / 60) * t, driven: (state.outputRpm / 60) * t };
  });
  const tShown = clock.time <= window ? clock.time : null;

  const toggle = () => {
    if (!clock.playing) markRun();
    clock.setPlaying(!clock.playing);
  };

  return (
    <SimulationShell
      slug="gears"
      title="Gear Train"
      summary="Two meshing spur gears turning at physically consistent relative speeds."
      icon={Cog}
      status={
        <Badge variant={clock.playing ? 'accent' : 'neutral'}>
          {clock.playing
            ? rate < 1
              ? `Running · 1/${slowFactor(rate)} speed`
              : 'Running · real time'
            : 'Paused'}
        </Badge>
      }
      stage={
        <div className="mx-auto max-w-2xl">
          <GearPair
            inputTeeth={values.n1}
            outputTeeth={values.n2}
            inputSpeed={values.rpm}
            outputSpeed={state.outputRpm}
            driverAngle={driverAngle}
          />
        </div>
      }
      readouts={
        <>
          <LiveValue
            label="Input speed"
            symbol="n_{\text{in}}"
            value={formatSig(values.rpm, 4)}
            unit="rpm"
          />
          <LiveValue
            label="Output speed"
            symbol="n_{\text{out}}"
            value={formatSig(state.outputRpm, 4)}
            unit="rpm"
            accent
          />
          <LiveValue
            label="Gear ratio"
            symbol="\text{GR}"
            value={`${formatSig(state.ratio, 3)} : 1`}
          />
          <LiveValue label="Output turns" value="Opposite" />
          <LiveValue label="Driver revolutions" value={formatSig(driverAngle / 360, 3)} accent />
          <LiveValue
            label="Driven revolutions"
            value={formatSig(Math.abs(drivenAngle) / 360, 3)}
            accent
          />
          <LiveValue label="Simulated time" value={formatSig(clock.time, 3)} unit="s" />
        </>
      }
      controls={
        <>
          <SliderField
            label="Driver teeth"
            symbol="N_1"
            value={values.n1}
            min={8}
            max={80}
            step={1}
            decimals={0}
            onChange={(v) => set('n1', v)}
          />
          <SliderField
            label="Driven teeth"
            symbol="N_2"
            value={values.n2}
            min={8}
            max={80}
            step={1}
            decimals={0}
            onChange={(v) => set('n2', v)}
          />
          <SliderField
            label="Input speed"
            symbol="n_1"
            value={values.rpm}
            min={0}
            max={3000}
            step={10}
            decimals={0}
            unit="rpm"
            unitSpoken="revolutions per minute"
            onChange={(v) => set('rpm', v)}
          />
          <Toggle
            label="Slow motion"
            description={
              rate < 1
                ? `Shown at 1/${slowFactor(rate)} of real speed`
                : 'Real speed is slow enough to watch'
            }
            checked={slowMotion}
            onChange={setSlowMotion}
          />
          <Transport playing={clock.playing} onToggle={toggle} onReset={clock.reset} />
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setMany(p.values);
                  clock.reset();
                }}
                className="touch-target rounded-md border border-line-strong bg-raised px-2.5 py-1.5 text-[13px] text-fg-muted transition-ui hover:border-control hover:text-fg"
              >
                {p.label}
              </button>
            ))}
          </div>
          {fastRealTime ? (
            <Callout variant="warning" title="Too fast to see">
              At {formatSig(values.rpm / 60, 3)} revolutions per second the screen can’t show every
              position, so the gears may appear to stand still or turn backwards (the wagon-wheel
              effect). Turn slow motion back on.
            </Callout>
          ) : null}
        </>
      }
      charts={
        <LineChart
          title="Revolutions completed over time"
          xLabel="Time t (s)"
          yLabel="Revolutions"
          xUnit="s"
          data={data}
          series={[
            { key: 'driver', label: `Driver (${values.n1} teeth)`, color: QUANTITY_COLOR.applied },
            { key: 'driven', label: `Driven (${values.n2} teeth)`, color: QUANTITY_COLOR.velocity },
          ]}
          markers={
            tShown === null
              ? []
              : [
                  { x: tShown, y: (values.rpm / 60) * tShown },
                  { x: tShown, y: (state.outputRpm / 60) * tShown },
                ]
          }
          animate={false}
          summary={`Both lines are straight: each gear turns at a constant rate. The driven line's slope is ${formatSig(1 / state.ratio, 3)} times the driver's, which is the gear ratio N₁/N₂.`}
        />
      }
      about={[
        {
          title: 'Teeth set the ratio',
          body: (
            <p>
              Count how many times each gear turns: while the driver completes{' '}
              {formatSig(state.ratio, 3)} revolutions, the driven gear completes one. The teeth that
              pass the contact point must match on both gears, so speed scales with N₁/N₂.
            </p>
          ),
        },
        {
          title: 'Opposite directions',
          body: (
            <p>
              Every external gear pair reverses the direction of rotation. The arrows and the
              readout show the driver turning clockwise and the driven gear counter-clockwise.
            </p>
          ),
        },
        {
          title: 'Why slow motion',
          body: (
            <p>
              Machines spin far faster than a screen can show: 1 500 rpm is 25 revolutions every
              second. Slow motion keeps the true ratio between the gears and tells you exactly how
              much the animation has been slowed.
            </p>
          ),
        },
      ]}
      assumptions={[
        'Two external spur gears with the same module (tooth size), meshing without slip or backlash.',
        'The driver turns at a constant speed; speeds are steady-state values.',
        'Teeth are drawn as simplified trapezoids for clarity, not exact involute profiles.',
      ]}
      related={{
        calculators: ['gear-ratio', 'rotational-motion'],
        articles: ['gears-and-gear-trains'],
      }}
      snapshot={() => ({
        title: `Gear train ${values.n1} : ${values.n2} at ${formatSig(values.rpm, 4)} rpm`,
        params: { n1: values.n1, n2: values.n2, rpm: values.rpm },
      })}
    />
  );
}

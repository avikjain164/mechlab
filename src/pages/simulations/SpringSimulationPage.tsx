import { Waves } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LineChart } from '@/components/charts/LineChart';
import { LiveTrace } from '@/components/charts/LiveTrace';
import { sample } from '@/components/charts/sample';
import { Arrow } from '@/components/diagrams/Arrow';
import { DiagramFrame, Label } from '@/components/diagrams/Diagram';
import { QUANTITY_COLOR } from '@/components/diagrams/geometry';
import { LiveValue, SliderField, Transport } from '@/components/simulations/controls';
import { SimulationShell } from '@/components/simulations/SimulationShell';
import { useRecordRunOnce } from '@/hooks/useRecordRunOnce';
import { Badge } from '@/components/ui/Badge';
import { useSimulationClock } from '@/hooks/useSimulationClock';
import { useUrlNumbers, type NumberSpec } from '@/hooks/useUrlNumbers';
import { formatQuantity, formatSig } from '@/lib/format';
import { niceCeil, niceStep } from '@/lib/scale';
import {
  advanceSpring,
  dampedPeriod,
  equilibrium,
  type SpringMotionState,
  type SpringParams,
} from '@/simulations/spring/model';

const SPECS = {
  k: { min: 10, max: 1000, default: 100 },
  F: { min: -100, max: 100, default: 20 },
  m: { min: 0.1, max: 10, default: 1 },
  zeta: { min: 0, max: 1, default: 0.1 },
} satisfies Record<string, NumberSpec>;

const TRACE_WINDOW = 6;

interface SimState extends SpringMotionState {
  trace: { t: number; v: number }[];
  /** Seconds the block has stayed at equilibrium (auto-pause after 0.5 s). */
  settledFor: number;
}

const INITIAL: SimState = { x: 0, v: 0, trace: [{ t: 0, v: 0 }], settledFor: 0 };

function stepSim(prev: SimState, p: SpringParams, dt: number): SimState {
  const next = advanceSpring(p, prev, dt);
  const now = (prev.trace.at(-1)?.t ?? 0) + dt;
  const trace = [
    ...prev.trace.filter((pt) => pt.t >= now - TRACE_WINDOW - 0.5),
    { t: now, v: next.x },
  ];
  const xEq = equilibrium(p);
  const tol = Math.max(Math.abs(xEq), 0.01) * 0.003;
  const still = Math.abs(next.x - xEq) < tol && Math.abs(next.v) < tol * 4;
  return { ...next, trace, settledFor: still ? prev.settledFor + dt : 0 };
}

export function SpringSimulationPage() {
  const { values, set } = useUrlNumbers(SPECS);
  const markRun = useRecordRunOnce('spring');
  const params: SpringParams = {
    springConstant: values.k,
    appliedForce: values.F,
    mass: values.m,
    dampingRatio: values.zeta,
  };
  const xEq = equilibrium(params);

  // Simulation state lives in React state; each frame applies a pure RK4 update. Parameters are
  // read from a ref inside the tick callback so a running simulation always uses the latest values.
  const paramsRef = useRef(params);
  useEffect(() => {
    paramsRef.current = params;
  });
  const [sim, setSim] = useState<SimState>(INITIAL);

  const clock = useSimulationClock({
    onTick: (dt) => setSim((prev) => stepSim(prev, paramsRef.current, dt)),
  });

  const settled = sim.settledFor > 0.5;
  useEffect(() => {
    if (settled && clock.playing) clock.setPlaying(false);
  }, [settled, clock]);

  const { x, v } = sim;
  const springForce = -values.k * x;

  const reset = () => {
    setSim(INITIAL);
    clock.reset();
  };

  const toggle = () => {
    if (!clock.playing) {
      markRun();
      setSim((prev) => ({ ...prev, settledFor: 0 }));
    }
    clock.setPlaying(!clock.playing);
  };

  const change = (key: keyof typeof SPECS) => (value: number) => {
    set(key, value);
    setSim((prev) => ({ ...prev, settledFor: 0 }));
  };

  // Drawing scale: underdamped motion from rest overshoots up to 2·x_eq; snap to a nice range.
  const span = niceCeil(Math.max(2 * Math.abs(xEq), Math.abs(x), 0.05));
  const pxPerM = 210 / span;
  const T = dampedPeriod(params);
  const status = clock.playing
    ? 'Oscillating'
    : settled
      ? 'At equilibrium'
      : clock.time > 0
        ? 'Paused'
        : 'At free length';
  const range: [number, number] = [
    Math.min(0, 2 * xEq, x) * 1.05,
    Math.max(0, 2 * xEq, x) * 1.05 || 0.01,
  ];

  return (
    <SimulationShell
      slug="spring"
      title="Spring and Mass"
      summary="A mass on a spring settling under an applied force, governed by Hooke's law."
      icon={Waves}
      status={
        <Badge variant={clock.playing ? 'accent' : settled ? 'success' : 'neutral'}>{status}</Badge>
      }
      stage={
        <SpringStage
          x={x}
          xEq={xEq}
          pxPerM={pxPerM}
          span={span}
          appliedForce={values.F}
          springForce={springForce}
        />
      }
      readouts={
        <>
          <LiveValue
            label="Displacement"
            symbol="x"
            value={formatSig(x * 100, 3)}
            unit="cm"
            accent
          />
          <LiveValue
            label="Spring force"
            symbol="F_s = -kx"
            value={formatSig(springForce, 3)}
            unit="N"
            accent
          />
          <LiveValue label="Velocity" symbol="v" value={formatSig(v, 3)} unit="m/s" accent />
          <LiveValue
            label="Equilibrium"
            symbol="x_{eq} = F/k"
            value={formatSig(xEq * 100, 3)}
            unit="cm"
          />
          <LiveValue label="Applied force" symbol="F" value={formatSig(values.F, 3)} unit="N" />
          <LiveValue
            label="Period"
            symbol="T"
            value={Number.isFinite(T) ? formatSig(T, 3) : 'no oscillation'}
            unit={Number.isFinite(T) ? 's' : undefined}
          />
          <LiveValue
            label="Energy in spring"
            symbol="\tfrac12 kx^2"
            value={formatSig(0.5 * values.k * x * x, 3)}
            unit="J"
          />
        </>
      }
      controls={
        <>
          <SliderField
            label="Spring constant"
            symbol="k"
            value={values.k}
            min={10}
            max={1000}
            step={10}
            decimals={0}
            unit="N/m"
            unitSpoken="newtons per metre"
            onChange={change('k')}
          />
          <SliderField
            label="Applied force"
            symbol="F"
            value={values.F}
            min={-100}
            max={100}
            step={1}
            decimals={0}
            unit="N"
            unitSpoken="newtons"
            hint="Positive stretches the spring, negative compresses it."
            onChange={change('F')}
          />
          <SliderField
            label="Mass"
            symbol="m"
            value={values.m}
            min={0.1}
            max={10}
            step={0.1}
            unit="kg"
            unitSpoken="kilograms"
            onChange={change('m')}
          />
          <SliderField
            label="Damping ratio"
            symbol="\zeta"
            value={values.zeta}
            min={0}
            max={1}
            step={0.01}
            decimals={2}
            hint="0 = no friction (keeps oscillating), 1 = critical damping."
            onChange={change('zeta')}
          />
          <Transport
            playing={clock.playing}
            onToggle={toggle}
            onReset={reset}
            playLabel={clock.time === 0 ? 'Release' : 'Resume'}
          />
        </>
      }
      charts={
        <div className="grid gap-6 xl:grid-cols-2">
          <LiveTrace
            title="Displacement over time"
            points={sim.trace.map((p) => ({ t: p.t, v: p.v * 100 }))}
            window={TRACE_WINDOW}
            now={sim.trace.at(-1)?.t ?? 0}
            range={[range[0] * 100, range[1] * 100]}
            reference={{ v: xEq * 100, label: `equilibrium ${formatSig(xEq * 100, 3)} cm` }}
            yLabel="x (cm)"
            summary="The block overshoots and oscillates around the equilibrium position, with the swings shrinking as damping removes energy."
          />
          <LineChart
            title="Hooke's law for this spring"
            xLabel="Displacement x (m)"
            yLabel="Spring force Fₛ (N)"
            xUnit="m"
            yUnit="N"
            height={200}
            data={sample((d) => -values.k * d, -span, span, 20)}
            marker={{ x: xEq, y: -values.k * xEq, label: 'equilibrium' }}
            zeroLine
            animate={false}
            summary={`A straight line of slope −k. At equilibrium the spring force, ${formatQuantity(-values.F, 'N', 3)}, exactly cancels the applied force.`}
          />
        </div>
      }
      about={[
        {
          title: 'Equilibrium is Hooke’s law',
          body: (
            <p>
              The block comes to rest where the spring force balances the applied force: kx = F, so
              x = F/k. A stiffer spring (bigger k) stretches less for the same force.
            </p>
          ),
        },
        {
          title: 'Why it overshoots',
          body: (
            <p>
              When released from its free length, the block has to accelerate to reach equilibrium,
              so it arrives moving and overshoots. Mass carries it past; the spring pulls it back.
              That is oscillation.
            </p>
          ),
        },
        {
          title: 'Mass, stiffness and damping',
          body: (
            <p>
              The period is about 2π√(m/k): heavier blocks swing slower and stiffer springs faster.
              Damping does not change where the block ends up; it only decides how quickly it gets
              there.
            </p>
          ),
        },
      ]}
      assumptions={[
        "Linear spring (Hooke's law) within its elastic range; massless spring.",
        'Viscous (velocity-proportional) damping, set by the damping ratio ζ.',
        'Horizontal motion on a frictionless surface; x is measured from the free length.',
        'Integrated with fourth-order Runge–Kutta at a fixed step (verified against the exact solution).',
      ]}
      related={{
        calculators: ['spring-force', 'work-energy'],
        articles: ['stress-strain-and-hookes-law'],
      }}
      snapshot={() => ({
        title: `Spring k = ${formatSig(values.k, 3)} N/m, F = ${formatSig(values.F, 3)} N`,
        params: { ...values },
      })}
    />
  );
}

function SpringStage({
  x,
  xEq,
  pxPerM,
  span,
  appliedForce,
  springForce,
}: {
  x: number;
  xEq: number;
  pxPerM: number;
  span: number;
  appliedForce: number;
  springForce: number;
}) {
  const W = 640;
  const wall = 40;
  const free = 300;
  const blockW = 72;
  const yMid = 128;
  const ground = 168;
  const blockLeft = free + x * pxPerM;
  const coils = 12;
  const zig = Array.from({ length: coils * 2 + 1 }, (_, i) => {
    const px = wall + 14 + ((blockLeft - wall - 28) * i) / (coils * 2);
    return `${px.toFixed(1)} ${yMid + (i === 0 || i === coils * 2 ? 0 : i % 2 ? -15 : 15)}`;
  });
  const maxF = Math.max(Math.abs(appliedForce), Math.abs(springForce), 1);
  const fScale = 70 / maxF;
  const bar = niceStep(span, 2);

  return (
    <DiagramFrame
      width={W}
      height={230}
      label={`Spring and block. Displacement ${formatQuantity(x * 100, 'cm', 3)}; equilibrium at ${formatQuantity(xEq * 100, 'cm', 3)}. Applied force ${formatQuantity(appliedForce, 'N', 3)}; spring force ${formatQuantity(springForce, 'N', 3)}.`}
    >
      <line
        x1={wall}
        x2={wall}
        y1={72}
        y2={ground}
        stroke="var(--color-fg-muted)"
        strokeWidth={2.5}
      />
      {Array.from({ length: 9 }, (_, i) => (
        <line
          key={i}
          x1={wall}
          y1={76 + i * 11}
          x2={wall - 10}
          y2={85 + i * 11}
          stroke="var(--color-line-strong)"
        />
      ))}
      <line x1={wall} x2={W - 16} y1={ground} y2={ground} stroke="var(--color-control)" />
      <line
        x1={free}
        x2={free}
        y1={58}
        y2={ground + 20}
        stroke="var(--color-line-strong)"
        strokeDasharray="4 4"
      />
      <Label x={free} y={46} tone="subtle">
        free length
      </Label>
      <line
        x1={free + xEq * pxPerM}
        x2={free + xEq * pxPerM}
        y1={58}
        y2={ground + 20}
        stroke="var(--color-accent)"
        strokeDasharray="5 4"
        opacity={0.8}
      />
      <Label x={free + xEq * pxPerM} y={ground + 32} tone="muted">
        equilibrium
      </Label>
      <path
        d={`M${wall} ${yMid} L${wall + 14} ${yMid} L${zig.join(' L')} L${blockLeft} ${yMid}`}
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <rect
        x={blockLeft}
        y={yMid - 36}
        width={blockW}
        height={72}
        rx={5}
        fill="var(--color-raised)"
        stroke="var(--color-control)"
        strokeWidth={1.5}
      />
      <Label x={blockLeft + blockW / 2} y={yMid} tone="fg">
        m
      </Label>
      {appliedForce !== 0 ? (
        <g>
          <Arrow
            x1={blockLeft + blockW / 2}
            y1={yMid - 14}
            x2={
              blockLeft +
              blockW / 2 +
              Math.sign(appliedForce) *
                Math.max(appliedForce * Math.sign(appliedForce) * fScale, 14)
            }
            y2={yMid - 14}
            color={QUANTITY_COLOR.applied}
            width={2.5}
            head={8}
          />
          <Label
            x={
              blockLeft +
              blockW / 2 +
              Math.sign(appliedForce) * (Math.abs(appliedForce) * fScale + 14)
            }
            y={yMid - 14}
            tone="fg"
          >
            F
          </Label>
        </g>
      ) : null}
      {Math.abs(springForce) > 1e-6 ? (
        <g>
          <Arrow
            x1={blockLeft + blockW / 2}
            y1={yMid + 14}
            x2={
              blockLeft +
              blockW / 2 +
              Math.sign(springForce) * Math.max(Math.abs(springForce) * fScale, 14)
            }
            y2={yMid + 14}
            color={QUANTITY_COLOR.elastic}
            width={2.5}
            head={8}
          />
          <Label
            x={
              blockLeft +
              blockW / 2 +
              Math.sign(springForce) * (Math.abs(springForce) * fScale + 16)
            }
            y={yMid + 14}
            tone="fg"
          >
            Fₛ
          </Label>
        </g>
      ) : null}
      {/* Scale bar */}
      <line
        x1={W - 40 - bar * pxPerM}
        x2={W - 40}
        y1={212}
        y2={212}
        stroke="var(--color-fg-muted)"
      />
      <line
        x1={W - 40 - bar * pxPerM}
        x2={W - 40 - bar * pxPerM}
        y1={207}
        y2={217}
        stroke="var(--color-fg-muted)"
      />
      <line x1={W - 40} x2={W - 40} y1={207} y2={217} stroke="var(--color-fg-muted)" />
      <Label x={W - 40 - (bar * pxPerM) / 2} y={200} tone="subtle">
        {formatQuantity(bar * 100, 'cm', 2)}
      </Label>
    </DiagramFrame>
  );
}

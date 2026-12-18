import type { GearResult } from '@/calculations/gearRatio';
import type {
  EfficiencyResult,
  IdealMAResult,
  ActualMAResult,
} from '@/calculations/mechanicalAdvantage';
import type { PowerResult } from '@/calculations/power';
import type { ProjectileResult } from '@/calculations/projectileMotion';
import { angleAt, type RotationalResult } from '@/calculations/rotationalMotion';
import type { SpringResult } from '@/calculations/springForce';
import type { TorqueResult } from '@/calculations/torque';
import { cosDeg, sinDeg } from '@/calculations/trig';
import { LineChart } from '@/components/charts/LineChart';
import { sample } from '@/components/charts/sample';
import { TrajectoryPlot } from '@/components/charts/TrajectoryPlot';
import { Arrow, Dimension } from '@/components/diagrams/Arrow';
import { DiagramFrame, Label, RotationArrow } from '@/components/diagrams/Diagram';
import { arcPath, QUANTITY_COLOR } from '@/components/diagrams/geometry';
import { GearPair } from '@/components/diagrams/GearPair';
import { formatQuantity, formatSig } from '@/lib/format';
import type { Values } from './types';

/* ---------------- Gear ratio ---------------- */

export function GearVisual({ values, result }: { values: Values; result: GearResult }) {
  return (
    <GearPair
      inputTeeth={values.inputTeeth ?? 1}
      outputTeeth={values.outputTeeth ?? 1}
      inputSpeed={values.inputSpeed}
      outputSpeed={result.outputSpeed}
    />
  );
}

/* ---------------- Torque ---------------- */

export function TorqueVisual({ values, result }: { values: Values; result: TorqueResult }) {
  const F = values.force ?? 0;
  const r = values.distance ?? 0;
  const theta = values.angle ?? 0;
  // Lever drawn 260 px long. The moment-arm foot P satisfies P − O = L·sin θ·(sin θ, cos θ), so it
  // stays within ±L/2 vertically of the lever; the frame is sized for that whole envelope.
  const O = { x: 110, y: 160 };
  const E = { x: 370, y: 160 };
  const d = { x: cosDeg(theta), y: -sinDeg(theta) };
  const tip = { x: E.x + 84 * d.x, y: E.y + 84 * d.y };
  // Foot of the perpendicular from the pivot to the force's line of action: r⊥ = r sin θ.
  const t = (O.x - E.x) * d.x + (O.y - E.y) * d.y;
  const P = { x: E.x + t * d.x, y: E.y + t * d.y };
  const hasArm = result.momentArm > 0;

  return (
    <div className="grid gap-6">
      <DiagramFrame
        width={520}
        height={310}
        label={`Lever of length ${formatQuantity(r, 'm', 3)} with a ${formatQuantity(F, 'N', 3)} force at ${formatSig(theta, 3)} degrees to the arm. The moment arm, the perpendicular distance from the pivot to the force's line of action, is ${formatQuantity(result.momentArm, 'm', 3)}.`}
      >
        {/* Line of action */}
        <line
          x1={E.x - 260 * d.x}
          y1={E.y - 260 * d.y}
          x2={E.x + 140 * d.x}
          y2={E.y + 140 * d.y}
          stroke="var(--color-line-strong)"
          strokeDasharray="4 4"
        />
        {/* Lever and pivot */}
        <rect
          x={O.x}
          y={O.y - 5}
          width={E.x - O.x}
          height={10}
          rx={3}
          fill="var(--color-raised)"
          stroke="var(--color-control)"
        />
        <path
          d={`M${O.x} ${O.y} l-14 26 h28 z`}
          fill="var(--color-well)"
          stroke="var(--color-control)"
          strokeLinejoin="round"
        />
        <circle cx={O.x} cy={O.y} r={5} fill="var(--color-fg)" />
        {/* Moment arm r⊥ */}
        {hasArm ? (
          <g>
            <line
              x1={O.x}
              y1={O.y}
              x2={P.x}
              y2={P.y}
              stroke="var(--color-accent)"
              strokeWidth={1.75}
            />
            {/* Offset along the force direction: the segment itself is perpendicular to d. */}
            <Label x={(O.x + P.x) / 2 - 18 * d.x} y={(O.y + P.y) / 2 - 18 * d.y} tone="fg">
              r⊥
            </Label>
          </g>
        ) : null}
        {/* Force and its perpendicular component */}
        {F > 0 ? (
          <>
            <Arrow
              x1={E.x}
              y1={E.y}
              x2={E.x}
              y2={E.y - 84 * sinDeg(theta)}
              color="var(--color-control)"
              width={1.25}
              head={6}
            />
            {sinDeg(theta) > 0.2 ? (
              <Label x={E.x - 10} y={E.y - 42 * sinDeg(theta)} anchor="end" tone="subtle">
                F⊥
              </Label>
            ) : null}
            <Arrow
              x1={E.x}
              y1={E.y}
              x2={tip.x}
              y2={tip.y}
              color={QUANTITY_COLOR.applied}
              width={2.5}
              head={9}
            />
            <Label x={tip.x + 14 * d.x} y={tip.y + 14 * d.y - 4} tone="fg">
              F
            </Label>
          </>
        ) : null}
        {theta > 0 && theta < 180 ? (
          <>
            <path
              d={arcPath(E.x, E.y, 26, 0, -theta)}
              fill="none"
              stroke="var(--color-fg-subtle)"
            />
            <Label x={E.x + 38 * cosDeg(theta / 2)} y={E.y - 38 * sinDeg(theta / 2)} tone="subtle">
              θ
            </Label>
          </>
        ) : null}
        {result.torque > 0 ? (
          <RotationArrow
            cx={O.x}
            cy={O.y}
            r={34}
            from={60}
            to={-60}
            color={QUANTITY_COLOR.velocity}
          />
        ) : null}
        {result.torque > 0 ? (
          <Label x={O.x - 4} y={O.y - 48} tone="muted">
            τ
          </Label>
        ) : null}
        <Label x={(O.x + E.x) / 2} y={O.y + 22} tone="subtle">
          r = {formatQuantity(r, 'm', 3)}
        </Label>
      </DiagramFrame>
      <LineChart
        title="Torque versus force angle (same force and lever)"
        xLabel="Angle θ (°)"
        yLabel="Torque τ (N·m)"
        xUnit="°"
        yUnit="N·m"
        data={sample((a) => F * r * sinDeg(a), 0, 180, 72)}
        xDomain={[0, 180]}
        marker={{ x: theta, y: result.torque, label: formatQuantity(result.torque, 'N·m', 3) }}
        summary={`Torque peaks at 90 degrees, where all of the force is perpendicular to the arm, and falls to zero at 0 and 180 degrees. At ${formatSig(theta, 3)} degrees it is ${formatQuantity(result.torque, 'N·m', 3)}.`}
      />
    </div>
  );
}

/* ---------------- Projectile ---------------- */

export function ProjectileVisual({ values, result }: { values: Values; result: ProjectileResult }) {
  const input = {
    initialSpeed: values.initialSpeed ?? 0,
    launchAngle: values.launchAngle ?? 0,
    initialHeight: values.initialHeight ?? 0,
    gravity: values.gravity ?? 9.81,
  };
  return <TrajectoryPlot input={input} result={result} height={300} sigFigs={4} drawIn />;
}

/* ---------------- Spring ---------------- */

export function SpringVisual({ values, result }: { values: Values; result: SpringResult }) {
  const k = values.springConstant ?? 0;
  const x = values.displacement ?? 0;
  const wall = 40;
  const rest = 300;
  const dx = Math.sign(x) * 72; // displacement drawn at a fixed, exaggerated size; the label carries the value
  const blockLeft = rest + dx;
  const y = 92;
  const coils = 10;
  const zig = Array.from({ length: coils * 2 + 1 }, (_, i) => {
    const px = wall + 14 + ((blockLeft - wall - 28) * i) / (coils * 2);
    return `${px.toFixed(1)} ${y + (i === 0 || i === coils * 2 ? 0 : i % 2 ? -12 : 12)}`;
  });
  const span = Math.abs(x) || 0.1;
  const restoringDir = -Math.sign(x);

  return (
    <div className="grid gap-6">
      <DiagramFrame
        width={520}
        height={190}
        label={`Spring ${result.state === 'rest' ? 'at its free length' : result.state === 'extension' ? 'stretched' : 'compressed'} by ${formatQuantity(Math.abs(x), 'm', 3)}. The restoring force of ${formatQuantity(result.forceMagnitude, 'N', 3)} points back toward the rest position.`}
      >
        <line x1={wall} x2={wall} y1={44} y2={140} stroke="var(--color-fg-muted)" strokeWidth={2} />
        {Array.from({ length: 9 }, (_, i) => (
          <line
            key={i}
            x1={wall}
            y1={48 + i * 11}
            x2={wall - 9}
            y2={56 + i * 11}
            stroke="var(--color-line-strong)"
          />
        ))}
        <line x1={wall} x2={500} y1={124} y2={124} stroke="var(--color-control)" />
        <path
          d={`M${wall} ${y} L${wall + 14} ${y} L${zig.join(' L')} L${blockLeft} ${y}`}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth={2}
          strokeLinejoin="round"
          className="transition-[d] duration-500"
        />
        <rect
          x={blockLeft}
          y={62}
          width={64}
          height={62}
          rx={4}
          fill="var(--color-raised)"
          stroke="var(--color-control)"
          strokeWidth={1.5}
        />
        <line
          x1={rest}
          x2={rest}
          y1={40}
          y2={160}
          stroke="var(--color-line-strong)"
          strokeDasharray="4 4"
        />
        <Label x={rest} y={30} tone="subtle">
          free length
        </Label>
        {x !== 0 ? (
          <>
            <Arrow
              x1={blockLeft + 32}
              y1={y}
              x2={blockLeft + 32 + restoringDir * 70}
              y2={y}
              color={QUANTITY_COLOR.elastic}
              width={2.5}
              head={9}
            />
            <Label x={blockLeft + 32 + restoringDir * 86} y={y - 18} tone="fg">
              Fₛ
            </Label>
            <Dimension
              x1={rest}
              y1={150}
              x2={blockLeft}
              y2={150}
              label={`x = ${formatQuantity(x, 'm', 3)}`}
              labelOffset={{ x: 0, y: 18 }}
            />
          </>
        ) : null}
      </DiagramFrame>
      <LineChart
        title="Hooke's law: restoring force versus displacement"
        xLabel="Displacement x (m)"
        yLabel="Restoring force Fₛ (N)"
        xUnit="m"
        yUnit="N"
        data={sample((d) => -k * d, -1.5 * span, 1.5 * span, 40)}
        zeroLine
        marker={{
          x,
          y: result.restoringForce,
          label: formatQuantity(result.restoringForce, 'N', 3),
        }}
        summary={`A straight line through the origin with slope −k (−${formatSig(k, 3)} N/m): stretching gives a negative (pulling back) force, compressing gives a positive (pushing out) force.`}
      />
    </div>
  );
}

/* ---------------- Mechanical advantage ---------------- */

function ForceBars({ input, output }: { input: number; output: number }) {
  const max = Math.max(input, output) || 1;
  const rows = [
    { label: 'Input force F_in', value: input, color: QUANTITY_COLOR.applied },
    { label: 'Output force F_out', value: output, color: QUANTITY_COLOR.net },
  ];
  return (
    <div
      className="flex flex-col gap-4"
      role="img"
      aria-label={`Input force ${formatQuantity(input, 'N', 3)}, output force ${formatQuantity(output, 'N', 3)}.`}
    >
      {rows.map((row) => (
        <div key={row.label}>
          <div className="mb-1.5 flex justify-between text-xs text-fg-muted">
            <span>{row.label.replace('_in', 'ᵢₙ').replace('_out', 'ₒᵤₜ')}</span>
            <span className="font-mono text-fg">{formatQuantity(row.value, 'N', 3)}</span>
          </div>
          <div className="h-6 rounded-sm bg-well">
            <div
              className="h-6 rounded-sm transition-[width] duration-500 ease-[var(--ease-enter)]"
              style={{ width: `${(row.value / max) * 100}%`, background: row.color, opacity: 0.85 }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function Lever({
  effortArm,
  loadArm,
  input,
  output,
  outputLabel,
}: {
  effortArm: number;
  loadArm: number;
  input: number;
  output: number;
  outputLabel: string;
}) {
  const total = effortArm + loadArm;
  const x0 = 50;
  const x1 = 470;
  const xf = x0 + ((x1 - x0) * effortArm) / total;
  const beam = 118;
  return (
    <DiagramFrame
      width={520}
      height={230}
      label={`First-class lever: effort arm ${formatQuantity(effortArm, 'm', 3)}, load arm ${formatQuantity(loadArm, 'm', 3)}. An input force of ${formatQuantity(input, 'N', 3)} produces an output force of ${formatQuantity(output, 'N', 3)}.`}
    >
      <rect
        x={x0}
        y={beam - 5}
        width={x1 - x0}
        height={10}
        rx={3}
        fill="var(--color-raised)"
        stroke="var(--color-control)"
      />
      <path
        d={`M${xf} ${beam + 5} l-16 30 h32 z`}
        fill="var(--color-well)"
        stroke="var(--color-control)"
        strokeLinejoin="round"
      />
      <Arrow
        x1={x0 + 4}
        y1={beam - 70}
        x2={x0 + 4}
        y2={beam - 8}
        color={QUANTITY_COLOR.applied}
        width={2.5}
        head={9}
      />
      <Label x={x0 + 4} y={beam - 82} tone="fg">
        Fᵢₙ = {formatQuantity(input, 'N', 3)}
      </Label>
      <Arrow
        x1={x1 - 4}
        y1={beam - 8}
        x2={x1 - 4}
        y2={beam - 70}
        color={QUANTITY_COLOR.net}
        width={2.5}
        head={9}
      />
      <Label x={x1 - 4} y={beam - 82} tone="fg">
        {outputLabel} = {formatQuantity(output, 'N', 3)}
      </Label>
      <line x1={x0} x2={x0} y1={beam + 12} y2={beam + 66} stroke="var(--color-line-strong)" />
      <line x1={xf} x2={xf} y1={beam + 40} y2={beam + 66} stroke="var(--color-line-strong)" />
      <line x1={x1} x2={x1} y1={beam + 12} y2={beam + 66} stroke="var(--color-line-strong)" />
      <Dimension
        x1={x0}
        y1={beam + 60}
        x2={xf}
        y2={beam + 60}
        label={`effort arm ${formatQuantity(effortArm, 'm', 3)}`}
        labelOffset={{ x: 0, y: 18 }}
      />
      <Dimension
        x1={xf}
        y1={beam + 60}
        x2={x1}
        y2={beam + 60}
        label={`load arm ${formatQuantity(loadArm, 'm', 3)}`}
        labelOffset={{ x: 0, y: 18 }}
      />
    </DiagramFrame>
  );
}

export function ActualMAVisual({ values }: { values: Values; result: ActualMAResult }) {
  return <ForceBars input={values.inputForce ?? 0} output={values.outputForce ?? 0} />;
}

export function IdealMAVisual({ values, result }: { values: Values; result: IdealMAResult }) {
  return (
    <Lever
      effortArm={values.effortArm ?? 1}
      loadArm={values.loadArm ?? 1}
      input={values.inputForce ?? 0}
      output={result.idealOutputForce}
      outputLabel="ideal Fₒᵤₜ"
    />
  );
}

export function EfficiencyVisual({ values, result }: { values: Values; result: EfficiencyResult }) {
  const pct = result.efficiency * 100;
  return (
    <div className="grid gap-6">
      <Lever
        effortArm={values.effortArm ?? 1}
        loadArm={values.loadArm ?? 1}
        input={values.inputForce ?? 0}
        output={values.outputForce ?? 0}
        outputLabel="Fₒᵤₜ"
      />
      <div role="img" aria-label={`Efficiency ${formatSig(pct, 3)} percent.`}>
        <div className="mb-1.5 flex justify-between text-xs text-fg-muted">
          <span>Efficiency η</span>
          <span className="font-mono text-fg">{formatSig(pct, 3)}%</span>
        </div>
        <div className="relative h-3 rounded-full bg-primary/15">
          <div
            className="h-3 rounded-full transition-[width] duration-500"
            style={{
              width: `${Math.min(pct, 100)}%`,
              background: pct > 100 ? 'var(--color-warning)' : 'var(--color-primary)',
            }}
          />
        </div>
        <div className="mt-1 flex justify-between font-mono text-[11px] text-fg-subtle">
          <span>0%</span>
          <span>100% (ideal)</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Power ---------------- */

export function PowerVisual({ values, result }: { values: Values; result: PowerResult }) {
  const F = values.force ?? 0;
  const v = values.velocity ?? 0;
  const theta = values.angle ?? 0;
  const C = { x: 150, y: 150 };
  const L = 120;
  const tip = { x: C.x + L * cosDeg(theta), y: C.y - L * sinDeg(theta) };
  return (
    <div className="grid gap-6">
      <DiagramFrame
        width={520}
        height={220}
        label={`Force at ${formatSig(theta, 3)} degrees to the velocity. Only the component along the motion, ${formatQuantity(result.effectiveForce, 'N', 3)}, does work.`}
      >
        <line x1={20} x2={500} y1={182} y2={182} stroke="var(--color-control)" />
        <rect
          x={C.x - 40}
          y={C.y - 32}
          width={80}
          height={64}
          rx={4}
          fill="var(--color-raised)"
          stroke="var(--color-control)"
          strokeWidth={1.5}
        />
        <Arrow
          x1={C.x + 44}
          y1={C.y + 18}
          x2={C.x + 190}
          y2={C.y + 18}
          color={QUANTITY_COLOR.velocity}
          width={2.5}
          head={9}
        />
        <Label x={C.x + 206} y={C.y + 18} anchor="start" tone="fg">
          v = {formatQuantity(v, 'm/s', 3)}
        </Label>
        {F > 0 ? (
          <>
            <line
              x1={tip.x}
              y1={tip.y}
              x2={tip.x}
              y2={C.y}
              stroke="var(--color-line-strong)"
              strokeDasharray="4 4"
            />
            <Arrow
              x1={C.x}
              y1={C.y}
              x2={C.x + L * cosDeg(theta)}
              y2={C.y}
              color="var(--color-control)"
              width={1.5}
              head={7}
            />
            <Arrow
              x1={C.x}
              y1={C.y}
              x2={tip.x}
              y2={tip.y}
              color={QUANTITY_COLOR.applied}
              width={2.5}
              head={9}
            />
            <Label x={tip.x + 12 * cosDeg(theta)} y={tip.y - 14} tone="fg">
              F
            </Label>
            <Label x={C.x + (L * cosDeg(theta)) / 2} y={C.y + 12} tone="subtle">
              F cos θ
            </Label>
          </>
        ) : null}
        {theta > 0 && theta < 180 ? (
          <path d={arcPath(C.x, C.y, 30, 0, -theta)} fill="none" stroke="var(--color-fg-subtle)" />
        ) : null}
      </DiagramFrame>
      <LineChart
        title="Power versus angle between force and velocity"
        xLabel="Angle θ (°)"
        yLabel="Power P (W)"
        xUnit="°"
        yUnit="W"
        data={sample((a) => F * v * cosDeg(a), 0, 180, 72)}
        xDomain={[0, 180]}
        zeroLine
        marker={{ x: theta, y: result.power, label: formatQuantity(result.power, 'W', 3) }}
        summary="Power is greatest when force and motion point the same way, zero at 90 degrees, and negative when the force opposes the motion."
      />
    </div>
  );
}

/* ---------------- Work and energy ---------------- */

export function WorkVisual({
  values,
  result,
}: {
  values: Values;
  result: { work: number; effectiveForce: number };
}) {
  const d = values.distance ?? 0;
  const f = result.effectiveForce;
  return (
    <LineChart
      title="Work is the area under the force–displacement graph"
      xLabel="Position along the path (m)"
      yLabel="Force along the path F cos θ (N)"
      xUnit="m"
      yUnit="N"
      data={[
        { x: 0, y: f },
        { x: d, y: f },
      ]}
      area
      zeroLine
      xDomain={[0, Math.max(d, 1e-9) * 1.15]}
      yDomain={[Math.min(0, f * 1.3), Math.max(0, f * 1.3) || 1]}
      marker={{ x: d, y: f, label: `W = ${formatQuantity(result.work, 'J', 3)}` }}
      summary={`A constant force component of ${formatQuantity(f, 'N', 3)} over ${formatQuantity(d, 'm', 3)}; the shaded rectangle's area is the work, ${formatQuantity(result.work, 'J', 3)}.`}
    />
  );
}

export function KineticVisual({
  values,
  result,
}: {
  values: Values;
  result: { kineticEnergy: number };
}) {
  const m = values.mass ?? 0;
  const v = values.velocity ?? 0;
  const span = Math.abs(v) * 1.5 || 10;
  return (
    <LineChart
      title="Kinetic energy grows with the square of speed"
      xLabel="Speed v (m/s)"
      yLabel="Kinetic energy KE (J)"
      xUnit="m/s"
      yUnit="J"
      data={sample((s) => 0.5 * m * s * s, 0, span, 60)}
      area
      marker={{
        x: Math.abs(v),
        y: result.kineticEnergy,
        label: formatQuantity(result.kineticEnergy, 'J', 3),
      }}
      summary="A parabola: doubling the speed quadruples the kinetic energy."
    />
  );
}

export function PotentialVisual({
  values,
  result,
}: {
  values: Values;
  result: { potentialEnergy: number };
}) {
  const m = values.mass ?? 0;
  const g = values.gravity ?? 9.81;
  const h = values.height ?? 0;
  const lo = Math.min(0, h * 1.5);
  const hi = Math.max(h * 1.5, h === 0 ? 10 : 0);
  return (
    <LineChart
      title="Gravitational potential energy is proportional to height"
      xLabel="Height above reference h (m)"
      yLabel="Potential energy PE (J)"
      xUnit="m"
      yUnit="J"
      data={sample((x) => m * g * x, lo, hi, 40)}
      zeroLine
      marker={{
        x: h,
        y: result.potentialEnergy,
        label: formatQuantity(result.potentialEnergy, 'J', 3),
      }}
      summary={`A straight line with slope mg = ${formatQuantity(m * g, 'N', 3)}: each metre of height adds that many joules.`}
    />
  );
}

/* ---------------- Rotational motion ---------------- */

export function RotationalVisual({ values, result }: { values: Values; result: RotationalResult }) {
  const w0 = values.initialAngularVelocity ?? 0;
  const a = values.angularAcceleration ?? 0;
  const t = values.time ?? 0;
  const end = t > 0 ? t : 1;
  const input = { initialAngularVelocity: w0, angularAcceleration: a, time: t };
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <LineChart
        title="Angular velocity over time"
        xLabel="Time t (s)"
        yLabel="Angular velocity ω (rad/s)"
        xUnit="s"
        yUnit="rad/s"
        height={220}
        data={sample((s) => w0 + a * s, 0, end, 40)}
        zeroLine
        marker={{ x: t, y: result.finalAngularVelocity }}
        summary="A straight line: constant angular acceleration changes ω at a steady rate."
      />
      <LineChart
        title="Angular displacement over time"
        xLabel="Time t (s)"
        yLabel="Angle θ (rad)"
        xUnit="s"
        yUnit="rad"
        height={220}
        data={sample((s) => angleAt(input, s), 0, end, 60)}
        zeroLine
        marker={{ x: t, y: result.angularDisplacement }}
        summary={
          result.reversalTime === null
            ? 'A parabola (or straight line when α = 0): the angle changes faster as ω grows.'
            : `The curve peaks at t = ${formatSig(result.reversalTime, 3)} s, where the rotation stops and reverses.`
        }
      />
    </div>
  );
}

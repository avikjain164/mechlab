import { Triangle } from 'lucide-react';
import { useState } from 'react';
import { cosDeg, sinDeg } from '@/calculations/trig';
import { LineChart } from '@/components/charts/LineChart';
import { Arrow } from '@/components/diagrams/Arrow';
import { DiagramFrame, Label } from '@/components/diagrams/Diagram';
import { arcPath, QUANTITY_COLOR } from '@/components/diagrams/geometry';
import { LiveValue, SliderField, Toggle, Transport } from '@/components/simulations/controls';
import { SimulationShell } from '@/components/simulations/SimulationShell';
import { Badge } from '@/components/ui/Badge';
import { Callout } from '@/components/ui/Callout';
import { useRecordRunOnce } from '@/hooks/useRecordRunOnce';
import { useSimulationClock } from '@/hooks/useSimulationClock';
import { useUrlNumbers, type NumberSpec } from '@/hooks/useUrlNumbers';
import { formatQuantity, formatSig } from '@/lib/format';
import {
  frictionAtAngle,
  slideDistance,
  solveIncline,
  type InclineResult,
} from '@/simulations/inclinedPlane/model';

const SPECS = {
  angle: { min: 0, max: 60, default: 25 },
  mass: { min: 0.5, max: 50, default: 5 },
  mus: { min: 0, max: 1, default: 0.5 },
  muk: { min: 0, max: 1, default: 0.3 },
  g: { min: 1, max: 25, default: 9.81 },
} satisfies Record<string, NumberSpec>;

const PRESETS = [
  { label: 'Wood on wood', values: { mus: 0.5, muk: 0.3 } },
  { label: 'Steel on ice', values: { mus: 0.1, muk: 0.03 } },
  { label: 'Rubber on concrete', values: { mus: 0.9, muk: 0.7 } },
];

const SLOPE_LENGTH = 3; // m
// Distance the block slides before its lower edge reaches the stop at the foot of the slope:
// slope 3 m − 0.3 m start offset − 0.41 m block length − 0.09 m clearance.
const TRAVEL = 2.2;

export function InclinedPlaneSimulationPage() {
  const { values, set, setMany } = useUrlNumbers(SPECS);
  const [components, setComponents] = useState(true);
  const markRun = useRecordRunOnce('inclined-plane');

  const muk = Math.min(values.muk, values.mus);
  const solved = solveIncline({
    angle: values.angle,
    mass: values.mass,
    staticFriction: values.mus,
    kineticFriction: muk,
    gravity: values.g,
  });
  const r = solved.ok ? solved.value : null;
  const tEnd = r && r.sliding && r.acceleration > 0 ? Math.sqrt((2 * TRAVEL) / r.acceleration) : 0;
  const clock = useSimulationClock({ until: tEnd });
  const s = r ? Math.min(slideDistance(r.acceleration, clock.time), TRAVEL) : 0;
  const speed = r ? r.acceleration * clock.time : 0;
  const atBottom = tEnd > 0 && clock.time >= tEnd;

  const change = (key: keyof typeof SPECS) => (v: number) => {
    if (key === 'mus') setMany({ mus: v, muk: Math.min(values.muk, v) });
    else if (key === 'muk') setMany({ muk: v, mus: Math.max(values.mus, v) });
    else set(key, v);
    clock.reset();
  };

  const toggle = () => {
    if (!clock.playing) {
      markRun();
      if (atBottom) clock.seek(0);
    }
    clock.setPlaying(!clock.playing);
  };

  const curve = Array.from({ length: 241 }, (_, i) => {
    const angle = i * 0.25;
    return {
      x: angle,
      friction: frictionAtAngle(
        { mass: values.mass, staticFriction: values.mus, kineticFriction: muk, gravity: values.g },
        angle,
      ),
      drive: values.mass * values.g * sinDeg(angle),
    };
  });

  const status = !r
    ? null
    : r.sliding
      ? clock.playing
        ? 'Sliding: kinetic friction'
        : atBottom
          ? 'Reached the stop'
          : 'Will slide when released'
      : r.frictionKind === 'none'
        ? 'Flat: no friction needed'
        : 'At rest: static friction holds';

  return (
    <SimulationShell
      slug="inclined-plane"
      title="Inclined Plane"
      summary="Resolve weight, normal force and friction on a block resting or sliding on a slope."
      icon={Triangle}
      status={status ? <Badge variant={r?.sliding ? 'accent' : 'success'}>{status}</Badge> : null}
      stage={
        r ? (
          <InclineStage angle={values.angle} result={r} s={s} showComponents={components} />
        ) : null
      }
      readouts={
        r ? (
          <>
            <LiveValue label="Weight" symbol="mg" value={formatSig(r.weight, 3)} unit="N" />
            <LiveValue
              label="Normal force"
              symbol="N"
              value={formatSig(r.normalForce, 3)}
              unit="N"
            />
            <LiveValue
              label={`Friction (${r.frictionKind === 'kinetic' ? 'kinetic' : r.frictionKind === 'static' ? 'static' : 'none'})`}
              symbol="f"
              value={formatSig(r.friction, 3)}
              unit="N"
              accent
            />
            <LiveValue
              label="Down-slope pull"
              symbol="mg\sin\theta"
              value={formatSig(r.parallelWeight, 3)}
              unit="N"
            />
            <LiveValue
              label="Acceleration"
              symbol="a"
              value={formatSig(r.acceleration, 3)}
              unit="m/s²"
              accent
            />
            <LiveValue
              label="Critical angle"
              symbol="\theta_c"
              value={formatSig(r.criticalAngle, 3)}
              unit="°"
            />
            <LiveValue label="Distance slid" symbol="s" value={formatSig(s, 3)} unit="m" accent />
            <LiveValue label="Speed" symbol="v" value={formatSig(speed, 3)} unit="m/s" accent />
          </>
        ) : null
      }
      controls={
        <>
          <SliderField
            label="Incline angle"
            symbol="\theta"
            value={values.angle}
            min={0}
            max={60}
            step={0.5}
            unit="°"
            unitSpoken="degrees"
            onChange={change('angle')}
          />
          <SliderField
            label="Mass"
            symbol="m"
            value={values.mass}
            min={0.5}
            max={50}
            step={0.5}
            unit="kg"
            unitSpoken="kilograms"
            onChange={change('mass')}
          />
          <SliderField
            label="Static friction"
            symbol="\mu_s"
            value={values.mus}
            min={0}
            max={1}
            step={0.01}
            decimals={2}
            onChange={change('mus')}
          />
          <SliderField
            label="Kinetic friction"
            symbol="\mu_k"
            value={muk}
            min={0}
            max={1}
            step={0.01}
            decimals={2}
            hint="Never larger than μₛ: the other slider follows."
            onChange={change('muk')}
          />
          <SliderField
            label="Gravity"
            symbol="g"
            value={values.g}
            min={1}
            max={25}
            step={0.01}
            decimals={2}
            unit="m/s²"
            unitSpoken="metres per second squared"
            onChange={change('g')}
          />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Surface presets">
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
          <Toggle
            label="Show weight components"
            description="mg sin θ along the slope, mg cos θ into it"
            checked={components}
            onChange={setComponents}
          />
          <Transport
            playing={clock.playing}
            onToggle={toggle}
            onReset={clock.reset}
            playLabel={atBottom ? 'Release again' : 'Release'}
            disabled={!r?.sliding}
          />
          {r && !r.sliding && values.angle > 0 ? (
            <Callout>
              Static friction holds the block. Increase the angle past θc ={' '}
              {formatSig(r.criticalAngle, 3)}° (or lower μₛ) to make it slide.
            </Callout>
          ) : null}
          {r?.warnings.map((w) => (
            <Callout key={w} variant="warning">
              {w}
            </Callout>
          ))}
        </>
      }
      charts={
        <LineChart
          title="Friction versus incline angle (same block and surface)"
          xLabel="Incline angle θ (°)"
          yLabel="Force (N)"
          xUnit="°"
          yUnit="N"
          data={curve}
          xDomain={[0, 60]}
          series={[
            { key: 'drive', label: 'Down-slope pull mg sin θ', color: QUANTITY_COLOR.weight },
            { key: 'friction', label: 'Friction f', color: QUANTITY_COLOR.friction },
          ]}
          markers={r ? [{ x: values.angle, y: r.friction }] : []}
          animate={false}
          summary={`Below the critical angle (${formatSig(r?.criticalAngle ?? 0, 3)}°) static friction exactly matches the down-slope pull. Past it, friction drops to the kinetic value μₖN and the block accelerates.`}
        />
      }
      about={[
        {
          title: 'Static friction adjusts',
          body: (
            <p>
              Static friction is not a fixed number: it grows to match whatever pulls the block down
              the slope, up to a limit of μₛN. That is why the two lines on the graph coincide at
              shallow angles.
            </p>
          ),
        },
        {
          title: 'Kinetic friction is constant',
          body: (
            <p>
              Once the block slips, friction drops to μₖN, which is usually smaller than the static
              limit. The difference between the down-slope pull and kinetic friction is what
              accelerates the block.
            </p>
          ),
        },
        {
          title: 'The critical angle',
          body: (
            <p>
              The block starts to slip when tan θ = μₛ. Notice the mass cancels: a heavy block and a
              light one of the same material slip at the same angle, and slide with the same
              acceleration.
            </p>
          ),
        },
      ]}
      assumptions={[
        'Coulomb friction: static friction up to μₛN, constant kinetic friction μₖN once sliding.',
        'Rigid block on a flat, rigid incline; released from rest; no air resistance.',
        'Simplified model: real surfaces show some variation of μ with speed, temperature and wear.',
        `Force arrows are drawn to a common scale (weight = 90 px). The slope is ${SLOPE_LENGTH} m long.`,
      ]}
      related={{
        calculators: ['work-energy', 'mechanical-advantage'],
        articles: ['newtons-laws-of-motion'],
      }}
      snapshot={() => ({
        title: `Incline ${formatSig(values.angle, 3)}°, μₛ ${formatSig(values.mus, 2)}, μₖ ${formatSig(muk, 2)}`,
        params: { ...values, muk },
      })}
    />
  );
}

function InclineStage({
  angle,
  result: r,
  s,
  showComponents,
}: {
  angle: number;
  result: InclineResult;
  s: number;
  showComponents: boolean;
}) {
  // Frame sized so the weight arrow (90 px below the block) and its label stay visible even at the
  // foot of the slope, and the down-slope component label never leaves the left edge.
  const W = 660;
  const H = 420;
  const A = { x: 110, y: 300 };
  const L = 460; // px for the full slope
  const pxPerM = L / SLOPE_LENGTH;
  const u = { x: cosDeg(angle), y: -sinDeg(angle) }; // up the slope
  const n = { x: -sinDeg(angle), y: -cosDeg(angle) }; // outward normal
  const T = { x: A.x + L * u.x, y: A.y + L * u.y };
  const blockLen = 64;
  const blockH = 40;
  // Contact midpoint: starts 0.3 m below the top and moves down the slope by s.
  const along = L - 0.3 * pxPerM - blockLen / 2 - s * pxPerM;
  const P = { x: A.x + along * u.x, y: A.y + along * u.y };
  const C = { x: P.x + (blockH / 2) * n.x, y: P.y + (blockH / 2) * n.y };
  const fs = 90 / r.weight;
  const frictionStart = {
    x: P.x + (blockLen / 2) * u.x + 3 * n.x,
    y: P.y + (blockLen / 2) * u.y + 3 * n.y,
  };

  return (
    <DiagramFrame
      width={W}
      height={H}
      label={`Block on a ${formatSig(angle, 3)} degree incline. Weight ${formatQuantity(r.weight, 'N', 3)} straight down; normal force ${formatQuantity(r.normalForce, 'N', 3)} perpendicular to the surface; ${r.frictionKind} friction ${formatQuantity(r.friction, 'N', 3)} up the slope.`}
    >
      <path
        d={`M${A.x} ${A.y} L${T.x} ${T.y} L${T.x} ${A.y} Z`}
        fill="var(--color-well)"
        stroke="var(--color-fg-muted)"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <line x1={20} x2={W - 20} y1={A.y} y2={A.y} stroke="var(--color-control)" />
      {angle > 0 ? (
        <>
          <path d={arcPath(A.x, A.y, 46, 0, -angle)} fill="none" stroke="var(--color-fg-subtle)" />
          <Label x={A.x + 60 * cosDeg(angle / 2)} y={A.y - 60 * sinDeg(angle / 2)} tone="muted">
            θ
          </Label>
        </>
      ) : null}
      {/* Bottom stop */}
      <rect
        x={A.x + (L - 0.3 * pxPerM - TRAVEL * pxPerM - blockLen) * u.x - 3}
        y={A.y + (L - 0.3 * pxPerM - TRAVEL * pxPerM - blockLen) * u.y - 14}
        width={6}
        height={14}
        fill="var(--color-control)"
        transform={`rotate(${-angle} ${A.x + (L - 0.3 * pxPerM - TRAVEL * pxPerM - blockLen) * u.x} ${A.y + (L - 0.3 * pxPerM - TRAVEL * pxPerM - blockLen) * u.y})`}
      />
      {/* Block */}
      <rect
        x={C.x - blockLen / 2}
        y={C.y - blockH / 2}
        width={blockLen}
        height={blockH}
        rx={4}
        fill="var(--color-raised)"
        stroke="var(--color-control)"
        strokeWidth={1.5}
        transform={`rotate(${-angle} ${C.x} ${C.y})`}
      />
      {showComponents && angle > 0 ? (
        <g opacity={0.75}>
          <line
            x1={C.x}
            y1={C.y}
            x2={C.x - r.parallelWeight * fs * u.x}
            y2={C.y - r.parallelWeight * fs * u.y}
            stroke={QUANTITY_COLOR.weight}
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
          <line
            x1={C.x}
            y1={C.y}
            x2={C.x - r.perpendicularWeight * fs * n.x}
            y2={C.y - r.perpendicularWeight * fs * n.y}
            stroke={QUANTITY_COLOR.weight}
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
          <Label
            x={Math.max(C.x - (r.parallelWeight * fs + 26) * u.x, 34)}
            y={C.y - (r.parallelWeight * fs + 12) * u.y}
            anchor={C.x - (r.parallelWeight * fs + 26) * u.x < 60 ? 'start' : 'middle'}
            tone="subtle"
          >
            mg sin θ
          </Label>
        </g>
      ) : null}
      <Arrow
        x1={C.x}
        y1={C.y}
        x2={C.x}
        y2={C.y + r.weight * fs}
        color={QUANTITY_COLOR.weight}
        width={2.5}
        head={9}
      />
      <Label x={C.x + 10} y={C.y + r.weight * fs + 4} anchor="start" tone="fg">
        mg = {formatQuantity(r.weight, 'N', 3)}
      </Label>
      <Arrow
        x1={C.x}
        y1={C.y}
        x2={C.x + r.normalForce * fs * n.x}
        y2={C.y + r.normalForce * fs * n.y}
        color={QUANTITY_COLOR.normal}
        width={2.5}
        head={9}
      />
      <Label
        x={C.x + (r.normalForce * fs + 16) * n.x}
        y={C.y + (r.normalForce * fs + 16) * n.y}
        tone="fg"
      >
        N
      </Label>
      {r.friction > 0 ? (
        <>
          <Arrow
            x1={frictionStart.x}
            y1={frictionStart.y}
            x2={frictionStart.x + Math.max(r.friction * fs, 12) * u.x}
            y2={frictionStart.y + Math.max(r.friction * fs, 12) * u.y}
            color={QUANTITY_COLOR.friction}
            width={2.5}
            head={9}
          />
          <Label
            x={frictionStart.x + (Math.max(r.friction * fs, 12) + 14) * u.x}
            y={frictionStart.y + (Math.max(r.friction * fs, 12) + 14) * u.y - 8}
            tone="fg"
          >
            f
          </Label>
        </>
      ) : null}
      <circle cx={C.x} cy={C.y} r={2.5} fill="var(--color-fg)" />
    </DiagramFrame>
  );
}

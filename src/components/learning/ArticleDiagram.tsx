import { cosDeg, sinDeg } from '@/calculations/trig';
import { LineChart } from '@/components/charts/LineChart';
import { Arrow, Dimension } from '@/components/diagrams/Arrow';
import { DiagramFrame, Label, RotationArrow, Sub } from '@/components/diagrams/Diagram';
import { GearPair } from '@/components/diagrams/GearPair';
import { arcPath, QUANTITY_COLOR } from '@/components/diagrams/geometry';
import { ProjectileSchematic } from '@/components/landing/Schematics';
import type { DiagramKey } from '@/content/library/types';
import { useElementSize } from '@/hooks/useElementSize';
import { formatSig } from '@/lib/format';
import { useRef, type ReactNode } from 'react';

/** Technical diagrams for library articles. Each is drawn from real values, not decoration. */
export function ArticleDiagram({ diagramKey }: { diagramKey: DiagramKey }) {
  switch (diagramKey) {
    case 'projectile':
      return (
        <div className="mx-auto max-w-lg">
          <ProjectileSchematic />
        </div>
      );
    case 'gear-pair':
      return (
        <div className="mx-auto max-w-xl">
          <GearPair inputTeeth={16} outputTeeth={40} inputSpeed={100} outputSpeed={40} />
        </div>
      );
    case 'heating-curve':
      return <HeatingCurve />;
    case 'stress-strain':
      return <StressStrain />;
    case 'specific-stiffness':
      return <SpecificStiffness />;
    default:
      return <WideFigure>{renderDrawing(diagramKey)}</WideFigure>;
  }
}

function renderDrawing(key: DiagramKey) {
  switch (key) {
    case 'free-body':
      return <FreeBody />;
    case 'energy-bars':
      return <EnergyBars />;
    case 'heat-engine':
      return <HeatEngine />;
    case 'buoyancy':
      return <Buoyancy />;
    case 'venturi':
      return <Venturi />;
    case 'lever-classes':
      return <LeverClasses />;
    case 'wrench-torque':
      return <WrenchTorque />;
    case 'two-link-arm':
      return <TwoLinkArm />;
    case 'feedback-loop':
      return <FeedbackLoop />;
    default:
      return null;
  }
}

/**
 * Labelled drawings keep a minimum width so their 13-unit text stays readable (about 11 px) on
 * phones; narrower screens scroll the figure sideways, like a wide table. The scroller only
 * becomes a tab stop when it actually overflows (keyboard users can then scroll it).
 */
function WideFigure({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useElementSize(ref);
  const overflows = width > 0 && width < MIN_FIGURE_WIDTH;
  return (
    <>
      <div
        ref={ref}
        className="overflow-x-auto overscroll-x-contain"
        tabIndex={overflows ? 0 : undefined}
        role={overflows ? 'region' : undefined}
        aria-label={overflows ? 'Diagram, scrolls sideways' : undefined}
      >
        <div style={{ minWidth: MIN_FIGURE_WIDTH }}>{children}</div>
      </div>
      {overflows ? (
        <p className="mt-2 text-xs text-fg-subtle">Scroll sideways to see the whole diagram.</p>
      ) : null}
    </>
  );
}

const MIN_FIGURE_WIDTH = 520;

/* ---------- Newton: free-body diagram of the pushed box (worked example values) ---------- */
function FreeBody() {
  // Worked example: 20 kg box, 100 N push, μk = 0.30, g = 9.81 m/s².
  const C = { x: 260, y: 190 };
  const weight = 20 * 9.81; // 196.2 N
  const normal = weight;
  const push = 100;
  const friction = 0.3 * normal; // 58.86 N
  const net = push - friction; // 41.14 N
  const s = 0.8; // px per newton, shared by every arrow
  const half = { w: 32, h: 26 };
  return (
    <DiagramFrame
      width={600}
      height={380}
      label="Free-body diagram of the 20 kg box drawn as an isolated object: weight 196 N down, normal force 196 N up, 100 N push to the right and 58.9 N kinetic friction to the left. The net force is 41.1 N to the right."
    >
      <rect
        x={C.x - half.w}
        y={C.y - half.h}
        width={half.w * 2}
        height={half.h * 2}
        rx={4}
        fill="var(--color-raised)"
        stroke="var(--color-control)"
        strokeWidth={1.5}
      />
      <Arrow
        x1={C.x}
        y1={C.y}
        x2={C.x}
        y2={C.y - normal * s}
        color={QUANTITY_COLOR.normal}
        width={2.5}
        head={9}
      />
      <Label x={C.x + 12} y={C.y - normal * s + 8} anchor="start" tone="fg">
        N = {formatSig(normal, 3)} N
      </Label>
      <Arrow
        x1={C.x}
        y1={C.y}
        x2={C.x}
        y2={C.y + weight * s}
        color={QUANTITY_COLOR.weight}
        width={2.5}
        head={9}
      />
      <Label x={C.x + 12} y={C.y + weight * s - 8} anchor="start" tone="fg">
        mg = {formatSig(weight, 3)} N
      </Label>
      <Arrow
        x1={C.x}
        y1={C.y}
        x2={C.x + push * s}
        y2={C.y}
        color={QUANTITY_COLOR.applied}
        width={2.5}
        head={9}
      />
      <Label x={C.x + push * s + 10} y={C.y} anchor="start" tone="fg">
        F = {formatSig(push, 3)} N
      </Label>
      <Arrow
        x1={C.x}
        y1={C.y}
        x2={C.x - friction * s}
        y2={C.y}
        color={QUANTITY_COLOR.friction}
        width={2.5}
        head={9}
      />
      <Label x={C.x - friction * s - 10} y={C.y} anchor="end" tone="fg">
        f = {formatSig(friction, 3)} N
      </Label>
      <circle cx={C.x} cy={C.y} r={3.5} fill="var(--color-fg)" />

      <g>
        <Label x={440} y={70} anchor="start" tone="muted">
          Net force
        </Label>
        <Arrow
          x1={440}
          y1={92}
          x2={440 + net * s}
          y2={92}
          color={QUANTITY_COLOR.net}
          width={2.5}
          head={9}
        />
        <Label x={440} y={116} anchor="start" tone="fg">
          ΣF = {formatSig(net, 3)} N
        </Label>
        <Label x={440} y={136} anchor="start" tone="subtle">
          a = ΣF / m = {formatSig(net / 20, 3)} m/s²
        </Label>
      </g>
      <Label x={300} y={368} tone="subtle">
        The box is isolated from its surroundings; arrows start at its centre and share one scale.
      </Label>
    </DiagramFrame>
  );
}

/* ---------- Energy: a 1 kg ball dropped from 5 m ---------- */
function EnergyBars() {
  const total = 9.81 * 5; // J for 1 kg
  const stages = [
    { label: 'Top (h = 5 m)', pe: total, ke: 0 },
    { label: 'Halfway (h = 2.5 m)', pe: total / 2, ke: total / 2 },
    { label: 'Ground (h = 0)', pe: 0, ke: total },
  ];
  const barH = 180;
  return (
    <DiagramFrame
      width={600}
      height={300}
      label="Energy bars for a dropped 1 kg ball: 49 J of potential energy at the top becomes 49 J of kinetic energy at the ground, with the total constant."
    >
      {stages.map((st, i) => {
        const x = 110 + i * 170;
        const pe = (st.pe / total) * barH;
        const ke = (st.ke / total) * barH;
        return (
          <g key={st.label}>
            <rect
              x={x - 46}
              y={230 - pe}
              width={40}
              height={pe}
              rx={3}
              fill={QUANTITY_COLOR.weight}
            />
            <rect
              x={x + 6}
              y={230 - ke}
              width={40}
              height={ke}
              rx={3}
              fill={QUANTITY_COLOR.velocity}
            />
            <line x1={x - 56} x2={x + 56} y1={230} y2={230} stroke="var(--color-control)" />
            <Label x={x - 26} y={222 - pe} tone="muted">
              {formatSig(st.pe, 3)} J
            </Label>
            <Label x={x + 26} y={222 - ke} tone="muted">
              {formatSig(st.ke, 3)} J
            </Label>
            <Label x={x} y={252} tone="fg">
              {st.label}
            </Label>
          </g>
        );
      })}
      <g>
        <rect x={180} y={274} width={12} height={12} rx={2} fill={QUANTITY_COLOR.weight} />
        <Label x={198} y={280} anchor="start" tone="muted">
          Potential energy mgh
        </Label>
        <rect x={352} y={274} width={12} height={12} rx={2} fill={QUANTITY_COLOR.velocity} />
        <Label x={370} y={280} anchor="start" tone="muted">
          Kinetic energy ½mv²
        </Label>
      </g>
    </DiagramFrame>
  );
}

/* ---------- Heat: heating curve of 1 kg of water (real property values) ---------- */
function HeatingCurve() {
  // Specific heats (J/(kg·K)) and latent heats (J/kg) for water at 1 atm.
  const cIce = 2090;
  const cWater = 4186;
  const cSteam = 2010;
  const Lf = 334_000;
  const Lv = 2_257_000;
  const q1 = (cIce * 20) / 1000;
  const q2 = q1 + Lf / 1000;
  const q3 = q2 + (cWater * 100) / 1000;
  const q4 = q3 + Lv / 1000;
  const q5 = q4 + (cSteam * 20) / 1000;
  const data = [
    { x: 0, y: -20 },
    { x: q1, y: 0 },
    { x: q2, y: 0 },
    { x: q3, y: 100 },
    { x: q4, y: 100 },
    { x: q5, y: 120 },
  ];
  return (
    <LineChart
      title="Heating curve: 1 kg of water at atmospheric pressure"
      xLabel="Heat added Q (kJ)"
      yLabel="Temperature T (°C)"
      xUnit="kJ"
      yUnit="°C"
      data={data}
      height={280}
      markers={[
        { x: (q1 + q2) / 2, y: 0, label: 'melting' },
        { x: (q3 + q4) / 2, y: 100, label: 'boiling' },
      ]}
      zeroLine
      summary={`Sloped segments warm ice, water and steam; the flat plateaus are melting (334 kJ) and boiling (2257 kJ). Boiling takes about ${formatSig(Lv / Lf, 2)} times the energy of melting.`}
    />
  );
}

/* ---------- Thermodynamics: heat engine ---------- */
function HeatEngine() {
  const heat = QUANTITY_COLOR.friction;
  return (
    <DiagramFrame
      width={600}
      height={330}
      label="Heat engine: 1000 J of heat from the hot reservoir, 400 J of work out, 600 J of heat rejected to the cold reservoir; efficiency 40 percent."
    >
      <rect
        x={180}
        y={16}
        width={240}
        height={52}
        rx={8}
        fill="var(--color-well)"
        stroke="var(--color-control)"
      />
      <Label x={300} y={36} tone="fg">
        Hot reservoir
      </Label>
      <Label x={300} y={54} tone="subtle">
        T<Sub>H</Sub>
      </Label>
      <circle
        cx={300}
        cy={165}
        r={44}
        fill="var(--color-raised)"
        stroke="var(--color-control)"
        strokeWidth={1.5}
      />
      <Label x={300} y={165} tone="fg">
        Engine
      </Label>
      <rect
        x={180}
        y={262}
        width={240}
        height={52}
        rx={8}
        fill="var(--color-well)"
        stroke="var(--color-control)"
      />
      <Label x={300} y={282} tone="fg">
        Cold reservoir
      </Label>
      <Label x={300} y={300} tone="subtle">
        T<Sub>C</Sub>
      </Label>
      <Arrow x1={300} y1={70} x2={300} y2={119} color={heat} width={8} head={16} />
      <Label x={316} y={94} anchor="start" tone="fg">
        Q<Sub>H</Sub> = 1000 J
      </Label>
      <Arrow x1={300} y1={211} x2={300} y2={260} color={heat} width={6} head={14} />
      <Label x={316} y={236} anchor="start" tone="fg">
        Q<Sub>C</Sub> = 600 J
      </Label>
      <Arrow
        x1={346}
        y1={165}
        x2={470}
        y2={165}
        color={QUANTITY_COLOR.applied}
        width={5}
        head={13}
      />
      <Label x={478} y={158} anchor="start" tone="fg">
        W = 400 J
      </Label>
      <Label x={478} y={178} anchor="start" tone="subtle">
        η = W / Q<Sub>H</Sub> = 40 %
      </Label>
    </DiagramFrame>
  );
}

/* ---------- Fluids: buoyancy from the pressure difference ---------- */
function Buoyancy() {
  const surface = 60;
  const top = 150;
  const bottom = 230;
  // Arrow length proportional to depth below the surface, since P = ρgh (gauge pressure).
  const k = 0.25;
  const topLength = k * (top - surface);
  const bottomLength = k * (bottom - surface);
  return (
    <DiagramFrame
      width={600}
      height={320}
      label="A block submerged in water. Pressure grows with depth, so the water pushes up on the bottom of the block harder than it pushes down on the top. The difference is the upward buoyant force, rho g V."
    >
      <rect x={40} y={surface} width={520} height={240} fill="rgb(59 130 246 / 0.08)" />
      <line
        x1={40}
        x2={560}
        y1={surface}
        y2={surface}
        stroke="var(--color-primary)"
        strokeWidth={1.5}
      />
      <Label x={556} y={surface - 14} anchor="end" tone="subtle">
        water surface
      </Label>
      <rect
        x={250}
        y={top}
        width={100}
        height={bottom - top}
        rx={3}
        fill="var(--color-raised)"
        stroke="var(--color-control)"
        strokeWidth={1.5}
      />
      <Label x={300} y={(top + bottom) / 2} tone="subtle">
        volume V
      </Label>
      {[270, 300, 330].map((x) => (
        <g key={x}>
          <Arrow
            x1={x}
            y1={top - 2 - topLength}
            x2={x}
            y2={top - 2}
            color="var(--color-fg-muted)"
            width={1.75}
            head={7}
          />
          <Arrow
            x1={x}
            y1={bottom + 2 + bottomLength}
            x2={x}
            y2={bottom + 2}
            color="var(--color-fg-muted)"
            width={1.75}
            head={7}
          />
        </g>
      ))}
      <Label x={236} y={top - 12} anchor="end" tone="muted">
        smaller push down on the top
      </Label>
      <Label x={236} y={bottom + 22} anchor="end" tone="muted">
        larger push up on the bottom
      </Label>
      <Arrow
        x1={410}
        y1={226}
        x2={410}
        y2={154}
        color={QUANTITY_COLOR.normal}
        width={3}
        head={10}
      />
      <Label x={424} y={170} anchor="start" tone="fg">
        F<Sub>b</Sub> = ρ g V
      </Label>
      <Label x={424} y={192} anchor="start" tone="subtle">
        net upward force
      </Label>
    </DiagramFrame>
  );
}

/* ---------- Fluids: venturi tube (continuity + Bernoulli) ---------- */
function Venturi() {
  const mid = 210;
  const wide = 60;
  const narrow = 30;
  const outline = `M40 ${mid - wide} L200 ${mid - wide} L260 ${mid - narrow} L340 ${mid - narrow} L400 ${mid - wide} L560 ${mid - wide}`;
  const outlineBottom = `M40 ${mid + wide} L200 ${mid + wide} L260 ${mid + narrow} L340 ${mid + narrow} L400 ${mid + wide} L560 ${mid + wide}`;
  const column = (x: number, top: number, label: string) => (
    <g>
      <rect x={x - 8} y={top} width={16} height={mid - wide - top} fill="rgb(59 130 246 / 0.25)" />
      <line
        x1={x - 8}
        x2={x - 8}
        y1={20}
        y2={mid - (x === 300 ? narrow : wide)}
        stroke="var(--color-control)"
      />
      <line
        x1={x + 8}
        x2={x + 8}
        y1={20}
        y2={mid - (x === 300 ? narrow : wide)}
        stroke="var(--color-control)"
      />
      <Label x={x + 16} y={top + 2} anchor="start" tone="fg">
        {label}
      </Label>
    </g>
  );
  return (
    <DiagramFrame
      width={600}
      height={300}
      label="Venturi tube: flow speeds up from v1 to about 4 v1 in the narrow throat, and the pressure there, shown by the shorter water column, is lower."
    >
      <path d={outline} fill="none" stroke="var(--color-fg-muted)" strokeWidth={2} />
      <path d={outlineBottom} fill="none" stroke="var(--color-fg-muted)" strokeWidth={2} />
      {column(120, 40, 'P₁')}
      <g>
        <rect
          x={292}
          y={110}
          width={16}
          height={mid - narrow - 110}
          fill="rgb(59 130 246 / 0.25)"
        />
        <line x1={292} x2={292} y1={20} y2={mid - narrow} stroke="var(--color-control)" />
        <line x1={308} x2={308} y1={20} y2={mid - narrow} stroke="var(--color-control)" />
        <Label x={316} y={112} anchor="start" tone="fg">
          P₂ &lt; P₁
        </Label>
      </g>
      {column(480, 52, 'P₃')}
      <Arrow
        x1={70}
        y1={mid}
        x2={130}
        y2={mid}
        color={QUANTITY_COLOR.velocity}
        width={3}
        head={10}
      />
      <Label x={100} y={mid + 22} tone="fg">
        v₁
      </Label>
      <Arrow
        x1={250}
        y1={mid}
        x2={350}
        y2={mid}
        color={QUANTITY_COLOR.velocity}
        width={3}
        head={10}
      />
      <Label x={300} y={mid + 16} tone="fg">
        v₂ = 4 v₁
      </Label>
      <Arrow
        x1={440}
        y1={mid}
        x2={500}
        y2={mid}
        color={QUANTITY_COLOR.velocity}
        width={3}
        head={10}
      />
      <Label x={470} y={mid + 22} tone="subtle">
        v₃ = v₁
      </Label>
      <Label x={300} y={290} tone="subtle">
        throat area ¼ of the pipe; P₃ slightly below P₁ due to friction losses
      </Label>
    </DiagramFrame>
  );
}

/* ---------- Simple machines: three lever classes ---------- */
function LeverClasses() {
  const panels = [
    {
      title: 'Class 1',
      example: 'seesaw, crowbar',
      middle: 'fulcrum in the middle',
      fulcrum: 0.45,
      load: 0.06,
      effort: 0.94,
      effortFrom: 'above',
    },
    {
      title: 'Class 2',
      example: 'wheelbarrow',
      middle: 'load in the middle',
      fulcrum: 0.06,
      load: 0.45,
      effort: 0.94,
      effortFrom: 'below',
    },
    {
      title: 'Class 3',
      example: 'tweezers, forearm',
      middle: 'effort in the middle',
      fulcrum: 0.06,
      load: 0.94,
      effort: 0.45,
      effortFrom: 'below',
    },
  ] as const;
  const beam = 140;
  return (
    <DiagramFrame
      width={660}
      height={270}
      label="Three lever classes: class 1 has the fulcrum in the middle, class 2 the load in the middle, class 3 the effort in the middle."
    >
      {panels.map((p, i) => {
        const x0 = 30 + i * 215;
        const w = 180;
        const at = (f: number) => x0 + f * w;
        const above = p.effortFrom === 'above';
        return (
          <g key={p.title}>
            <Label x={x0 + w / 2} y={22} tone="fg">
              {p.title}
            </Label>
            <Label x={x0 + w / 2} y={42} tone="subtle">
              {p.example}
            </Label>
            <rect
              x={x0}
              y={beam - 4}
              width={w}
              height={8}
              rx={3}
              fill="var(--color-raised)"
              stroke="var(--color-control)"
            />
            <path
              d={`M${at(p.fulcrum)} ${beam + 4} l-12 22 h24 z`}
              fill="var(--color-well)"
              stroke="var(--color-control)"
            />
            <Label x={at(p.fulcrum)} y={beam + 40} tone="subtle">
              fulcrum
            </Label>
            <rect
              x={at(p.load) - 14}
              y={beam - 32}
              width={28}
              height={28}
              rx={3}
              fill="var(--color-well)"
              stroke="var(--color-control)"
            />
            <Label x={at(p.load)} y={beam - 18} tone="muted">
              L
            </Label>
            {above ? (
              <Arrow
                x1={at(p.effort)}
                y1={beam - 60}
                x2={at(p.effort)}
                y2={beam - 6}
                color={QUANTITY_COLOR.applied}
                width={2.5}
                head={8}
              />
            ) : (
              <Arrow
                x1={at(p.effort)}
                y1={beam + 60}
                x2={at(p.effort)}
                y2={beam + 6}
                color={QUANTITY_COLOR.applied}
                width={2.5}
                head={8}
              />
            )}
            <Label x={at(p.effort)} y={above ? beam - 72 : beam + 72} tone="fg">
              Effort
            </Label>
            <Label x={x0 + w / 2} y={252} tone="muted">
              {p.middle}
            </Label>
          </g>
        );
      })}
    </DiagramFrame>
  );
}

/* ---------- Torque: wrench on a bolt ---------- */
function WrenchTorque() {
  const O = { x: 150, y: 190 };
  const L = 300;
  const E = { x: O.x + L, y: O.y };
  const theta = 60;
  const d = { x: cosDeg(theta), y: -sinDeg(theta) };
  const hex = Array.from(
    { length: 6 },
    (_, i) => `${O.x + 22 * cosDeg(i * 60 + 30)},${O.y + 22 * sinDeg(i * 60 + 30)}`,
  ).join(' ');
  return (
    <DiagramFrame
      width={600}
      height={300}
      label="A wrench of length r on a bolt with a force F at 60 degrees to the handle. Only the perpendicular component, F sin theta, turns the bolt."
    >
      <path
        d={`M${O.x} ${O.y - 12} L${E.x} ${O.y - 8} L${E.x} ${O.y + 8} L${O.x} ${O.y + 12} Z`}
        fill="var(--color-raised)"
        stroke="var(--color-control)"
        strokeWidth={1.5}
      />
      <polygon
        points={hex}
        fill="var(--color-well)"
        stroke="var(--color-fg-muted)"
        strokeWidth={1.5}
      />
      <circle cx={O.x} cy={O.y} r={4} fill="var(--color-fg)" />
      <Arrow
        x1={E.x}
        y1={E.y}
        x2={E.x + 110 * d.x}
        y2={E.y + 110 * d.y}
        color={QUANTITY_COLOR.applied}
        width={3}
        head={10}
      />
      <Label x={E.x + 122 * d.x + 10} y={E.y + 122 * d.y} tone="fg">
        F
      </Label>
      <Arrow
        x1={E.x}
        y1={E.y}
        x2={E.x}
        y2={E.y - 110 * sinDeg(theta)}
        color="var(--color-control)"
        width={1.5}
        head={7}
      />
      <Label x={E.x - 10} y={E.y - 60} anchor="end" tone="subtle">
        F sin θ
      </Label>
      <path d={arcPath(E.x, E.y, 30, 0, -theta)} fill="none" stroke="var(--color-fg-subtle)" />
      <Label x={E.x + 44} y={E.y - 16} tone="subtle">
        θ
      </Label>
      {/* Counter-clockwise turning effect, drawn on the side away from the handle. */}
      <RotationArrow cx={O.x} cy={O.y} r={44} from={240} to={120} color={QUANTITY_COLOR.velocity} />
      <Label x={O.x - 20} y={O.y - 66} tone="fg">
        τ = r F sin θ
      </Label>
      <Dimension
        x1={O.x}
        y1={O.y + 40}
        x2={E.x}
        y2={O.y + 40}
        label="r"
        labelOffset={{ x: 0, y: 16 }}
      />
    </DiagramFrame>
  );
}

/* ---------- Materials: illustrative mild-steel stress–strain curve ---------- */
function StressStrain() {
  const E = 200_000; // MPa
  const yieldStress = 250;
  const eY = yieldStress / E;
  const points: { x: number; y: number }[] = [
    { x: 0, y: 0 },
    { x: eY, y: yieldStress },
    { x: 0.02, y: 252 },
  ];
  for (let i = 1; i <= 18; i += 1) {
    const e = 0.02 + (0.18 * i) / 18;
    const u = (e - 0.02) / 0.18;
    points.push({ x: e, y: 250 + 150 * (1 - (1 - u) ** 2) });
  }
  // Necking: engineering stress falls from the ultimate strength to about 300 MPa at fracture.
  for (let i = 1; i <= 5; i += 1) points.push({ x: 0.2 + 0.01 * i, y: 400 - 4 * i * i });
  const last = points.at(-1)!;
  return (
    <LineChart
      title="Stress–strain curve for mild steel (illustrative)"
      xLabel="Strain ε"
      yLabel="Stress σ (MPa)"
      yUnit="MPa"
      data={points}
      height={280}
      markers={[
        { x: eY, y: yieldStress, label: 'yield', labelPosition: 'right' },
        { x: 0.2, y: 400, label: 'ultimate strength', labelPosition: 'bottom' },
        { x: last.x, y: last.y, label: 'fracture', labelPosition: 'left' },
      ]}
      summary="Stress rises in a near-vertical straight line (elastic region, slope 200 GPa) to yield at 250 MPa and a strain of only 0.00125, then the steel stretches plastically, hardens to about 400 MPa, necks, and fractures at about 300 MPa engineering stress and 25 % strain."
    />
  );
}

/* ---------- Materials: specific stiffness bars ---------- */
function SpecificStiffness() {
  // E in GPa, density in g/cm³ (= Mg/m³). E/ρ in GPa/(Mg/m³) = MJ/kg.
  const materials = [
    { name: 'Steel', E: 200, rho: 7.85 },
    { name: 'Aluminium alloy', E: 69, rho: 2.7 },
    { name: 'Titanium alloy', E: 114, rho: 4.43 },
    { name: 'Spruce (along grain)', E: 10, rho: 0.45 },
    { name: 'Carbon-fibre laminate', E: 70, rho: 1.6 },
  ].map((m) => ({ ...m, specific: m.E / m.rho }));
  const max = Math.max(...materials.map((m) => m.specific));
  return (
    <div
      role="img"
      aria-label="Specific stiffness: steel 25.5, aluminium 25.6, titanium 25.7, spruce 22.2, carbon-fibre laminate 43.8 megajoules per kilogram."
      className="flex flex-col gap-3"
    >
      <p className="text-[13px] font-medium text-fg-muted">Specific stiffness E/ρ (MJ/kg)</p>
      {materials.map((m) => (
        <div
          key={m.name}
          className="grid grid-cols-[9.5rem_1fr_3.5rem] items-center gap-3 text-sm sm:grid-cols-[12rem_1fr_3.5rem]"
        >
          <span className="truncate text-fg-muted">{m.name}</span>
          <span className="h-5 rounded-sm bg-well">
            <span
              className="block h-5 rounded-sm bg-primary"
              style={{ width: `${(m.specific / max) * 100}%` }}
            />
          </span>
          <span className="text-right font-mono text-fg tabular-nums">
            {formatSig(m.specific, 3)}
          </span>
        </div>
      ))}
      <p className="text-xs text-fg-subtle">
        Typical values: E (GPa) ÷ density (g/cm³). Carbon fibre shown as a quasi-isotropic laminate;
        along the fibres it is much higher.
      </p>
    </div>
  );
}

/* ---------- Robotics: two-link arm by forward kinematics ---------- */
function TwoLinkArm() {
  const L1 = 0.4;
  const L2 = 0.3;
  const t1 = 30;
  const t2 = 45;
  const s = 360; // px per metre
  const B = { x: 120, y: 290 };
  const J = { x: B.x + s * L1 * cosDeg(t1), y: B.y - s * L1 * sinDeg(t1) };
  const xEnd = L1 * cosDeg(t1) + L2 * cosDeg(t1 + t2);
  const yEnd = L1 * sinDeg(t1) + L2 * sinDeg(t1 + t2);
  const P = { x: B.x + s * xEnd, y: B.y - s * yEnd };
  return (
    <DiagramFrame
      width={600}
      height={330}
      label={`Two-link arm with links 0.40 and 0.30 metres at 30 and 45 degrees. The end point is at x = ${formatSig(xEnd, 3)} m, y = ${formatSig(yEnd, 3)} m.`}
    >
      <path
        d={arcPath(B.x, B.y, s * (L1 + L2), -90, 0)}
        fill="none"
        stroke="var(--color-line-strong)"
        strokeDasharray="5 5"
      />
      <path
        d={arcPath(B.x, B.y, s * (L1 - L2), -90, 0)}
        fill="none"
        stroke="var(--color-line-strong)"
        strokeDasharray="5 5"
      />
      <Label
        x={B.x + s * (L1 + L2) * cosDeg(-12) + 10}
        y={B.y + s * (L1 + L2) * sinDeg(-12)}
        anchor="start"
        tone="subtle"
      >
        max reach 0.70 m
      </Label>
      <line x1={B.x - 30} x2={580} y1={B.y} y2={B.y} stroke="var(--color-control)" />
      <line
        x1={B.x}
        y1={B.y}
        x2={J.x}
        y2={J.y}
        stroke="var(--color-primary)"
        strokeWidth={10}
        strokeLinecap="round"
      />
      <line
        x1={J.x}
        y1={J.y}
        x2={P.x}
        y2={P.y}
        stroke="var(--color-accent)"
        strokeWidth={8}
        strokeLinecap="round"
      />
      <circle
        cx={B.x}
        cy={B.y}
        r={9}
        fill="var(--color-well)"
        stroke="var(--color-fg)"
        strokeWidth={2}
      />
      <circle
        cx={J.x}
        cy={J.y}
        r={8}
        fill="var(--color-well)"
        stroke="var(--color-fg)"
        strokeWidth={2}
      />
      <circle cx={P.x} cy={P.y} r={6} fill="var(--color-fg)" />
      <path d={arcPath(B.x, B.y, 44, 0, -t1)} fill="none" stroke="var(--color-fg-subtle)" />
      <Label x={B.x + 58} y={B.y - 14} tone="muted">
        θ₁
      </Label>
      <line
        x1={J.x}
        y1={J.y}
        x2={J.x + 60 * cosDeg(t1)}
        y2={J.y - 60 * sinDeg(t1)}
        stroke="var(--color-line-strong)"
        strokeDasharray="4 4"
      />
      <path
        d={arcPath(J.x, J.y, 34, -t1, -(t1 + t2))}
        fill="none"
        stroke="var(--color-fg-subtle)"
      />
      <Label x={J.x + 46 * cosDeg(t1 + t2 / 2)} y={J.y - 46 * sinDeg(t1 + t2 / 2)} tone="muted">
        θ₂
      </Label>
      <Label x={P.x + 12} y={P.y - 12} anchor="start" tone="fg">
        ({formatSig(xEnd, 3)}, {formatSig(yEnd, 3)}) m
      </Label>
      <Label x={(B.x + J.x) / 2 + 14} y={(B.y + J.y) / 2 + 14} anchor="start" tone="subtle">
        L₁
      </Label>
      <Label x={(J.x + P.x) / 2 + 12} y={(J.y + P.y) / 2} anchor="start" tone="subtle">
        L₂
      </Label>
    </DiagramFrame>
  );
}

/* ---------- Control: feedback loop block diagram ---------- */
function FeedbackLoop() {
  const y = 110;
  const box = (x: number, w: number, label: string) => (
    <g>
      <rect
        x={x}
        y={y - 26}
        width={w}
        height={52}
        rx={6}
        fill="var(--color-raised)"
        stroke="var(--color-control)"
        strokeWidth={1.5}
      />
      <Label x={x + w / 2} y={y} tone="fg">
        {label}
      </Label>
    </g>
  );
  const flow = 'var(--color-fg-muted)';
  return (
    <DiagramFrame
      width={680}
      height={230}
      label="Feedback loop: setpoint minus measured output gives the error, the controller drives the actuator, which moves the robot joint; a sensor measures the output and feeds it back."
    >
      <Label x={36} y={y - 16} tone="subtle">
        setpoint r
      </Label>
      <Arrow x1={20} y1={y} x2={104} y2={y} color={flow} width={1.75} head={7} />
      <circle
        cx={120}
        cy={y}
        r={16}
        fill="var(--color-well)"
        stroke="var(--color-fg-muted)"
        strokeWidth={1.5}
      />
      <Label x={120} y={y} tone="fg">
        Σ
      </Label>
      <Label x={108} y={y + 30} tone="subtle">
        −
      </Label>
      <Arrow x1={136} y1={y} x2={176} y2={y} color={flow} width={1.75} head={7} />
      <Label x={156} y={y - 14} tone="subtle">
        e
      </Label>
      {box(178, 110, 'Controller')}
      <Arrow x1={288} y1={y} x2={318} y2={y} color={flow} width={1.75} head={7} />
      {box(320, 100, 'Actuator')}
      <Arrow x1={420} y1={y} x2={450} y2={y} color={flow} width={1.75} head={7} />
      {box(452, 110, 'Robot joint')}
      <Arrow x1={562} y1={y} x2={660} y2={y} color={flow} width={1.75} head={7} />
      <Label x={626} y={y - 16} tone="subtle">
        output y
      </Label>
      <line x1={610} y1={y} x2={610} y2={188} stroke={flow} strokeWidth={1.75} />
      <g transform="translate(0 78)">{box(330, 90, 'Sensor')}</g>
      <line x1={610} y1={188} x2={420} y2={188} stroke={flow} strokeWidth={1.75} />
      <line x1={330} y1={188} x2={120} y2={188} stroke={flow} strokeWidth={1.75} />
      <Arrow x1={120} y1={188} x2={120} y2={128} color={flow} width={1.75} head={7} />
    </DiagramFrame>
  );
}

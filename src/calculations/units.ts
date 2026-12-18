/**
 * Unit definitions and conversions.
 *
 * Every quantity has a canonical unit used by the calculation functions. Conversions are
 * linear factors: canonical = value × factor. Factors use exact definitions where they exist
 * (inch = 0.0254 m, lb = 0.45359237 kg, lbf = lb × 9.80665 m/s², hp = 550 ft·lbf/s).
 *
 * Angles: plane angles used with trigonometry are canonical in DEGREES (so `sinDeg` stays exact),
 * while rotational kinematics (angular displacement/velocity/acceleration) are canonical in RADIANS.
 */

const LB = 0.45359237; // kg, exact
const G0 = 9.80665; // m/s², standard gravity, exact
const LBF = LB * G0; // N, exact by definition (4.4482216152605)
const FT = 0.3048; // m, exact
const INCH = 0.0254; // m, exact
const TWO_PI = 2 * Math.PI;

export interface UnitDef {
  id: string;
  /** Display symbol (plain text). */
  symbol: string;
  /** TeX form for equations. */
  tex: string;
  /** Spoken/long name for screen readers. */
  name: string;
  /** canonical = value × factor */
  factor: number;
}

export interface QuantityDef {
  id: QuantityId;
  label: string;
  canonical: string;
  units: UnitDef[];
}

export type QuantityId =
  | 'length'
  | 'force'
  | 'mass'
  | 'time'
  | 'velocity'
  | 'acceleration'
  | 'angle'
  | 'angularDisplacement'
  | 'angularVelocity'
  | 'angularAcceleration'
  | 'rotationalSpeed'
  | 'energy'
  | 'power'
  | 'torque'
  | 'springConstant'
  | 'count'
  | 'ratio';

const u = (
  id: string,
  symbol: string,
  name: string,
  factor: number,
  tex = `\\mathrm{${symbol}}`,
): UnitDef => ({
  id,
  symbol,
  name,
  factor,
  tex,
});

export const QUANTITIES: Record<QuantityId, QuantityDef> = {
  length: {
    id: 'length',
    label: 'Length',
    canonical: 'm',
    units: [
      u('m', 'm', 'metres', 1),
      u('cm', 'cm', 'centimetres', 0.01),
      u('mm', 'mm', 'millimetres', 0.001),
      u('km', 'km', 'kilometres', 1000),
      u('in', 'in', 'inches', INCH),
      u('ft', 'ft', 'feet', FT),
    ],
  },
  force: {
    id: 'force',
    label: 'Force',
    canonical: 'N',
    units: [
      u('N', 'N', 'newtons', 1),
      u('kN', 'kN', 'kilonewtons', 1000),
      u('lbf', 'lbf', 'pounds-force', LBF),
    ],
  },
  mass: {
    id: 'mass',
    label: 'Mass',
    canonical: 'kg',
    units: [
      u('kg', 'kg', 'kilograms', 1),
      u('g', 'g', 'grams', 0.001),
      u('lb', 'lb', 'pounds', LB),
    ],
  },
  time: {
    id: 'time',
    label: 'Time',
    canonical: 's',
    units: [
      u('s', 's', 'seconds', 1),
      u('ms', 'ms', 'milliseconds', 0.001),
      u('min', 'min', 'minutes', 60),
    ],
  },
  velocity: {
    id: 'velocity',
    label: 'Velocity',
    canonical: 'm/s',
    units: [
      u('m/s', 'm/s', 'metres per second', 1, '\\mathrm{m/s}'),
      u('km/h', 'km/h', 'kilometres per hour', 1 / 3.6, '\\mathrm{km/h}'),
      u('ft/s', 'ft/s', 'feet per second', FT, '\\mathrm{ft/s}'),
      u('mph', 'mph', 'miles per hour', 0.44704, '\\mathrm{mph}'),
    ],
  },
  acceleration: {
    id: 'acceleration',
    label: 'Acceleration',
    canonical: 'm/s²',
    units: [
      u('m/s²', 'm/s²', 'metres per second squared', 1, '\\mathrm{m/s^2}'),
      u('ft/s²', 'ft/s²', 'feet per second squared', FT, '\\mathrm{ft/s^2}'),
    ],
  },
  angle: {
    id: 'angle',
    label: 'Angle',
    canonical: '°',
    units: [u('deg', '°', 'degrees', 1, '^{\\circ}'), u('rad', 'rad', 'radians', 180 / Math.PI)],
  },
  angularDisplacement: {
    id: 'angularDisplacement',
    label: 'Angular displacement',
    canonical: 'rad',
    units: [
      u('rad', 'rad', 'radians', 1),
      u('deg', '°', 'degrees', Math.PI / 180, '^{\\circ}'),
      u('rev', 'rev', 'revolutions', TWO_PI),
    ],
  },
  angularVelocity: {
    id: 'angularVelocity',
    label: 'Angular velocity',
    canonical: 'rad/s',
    units: [
      u('rad/s', 'rad/s', 'radians per second', 1, '\\mathrm{rad/s}'),
      u('rpm', 'rpm', 'revolutions per minute', TWO_PI / 60),
      u('deg/s', '°/s', 'degrees per second', Math.PI / 180, '^{\\circ}\\mathrm{/s}'),
    ],
  },
  angularAcceleration: {
    id: 'angularAcceleration',
    label: 'Angular acceleration',
    canonical: 'rad/s²',
    units: [
      u('rad/s²', 'rad/s²', 'radians per second squared', 1, '\\mathrm{rad/s^2}'),
      u('deg/s²', '°/s²', 'degrees per second squared', Math.PI / 180, '^{\\circ}\\mathrm{/s^2}'),
      u('rpm/s', 'rpm/s', 'revolutions per minute per second', TWO_PI / 60, '\\mathrm{rpm/s}'),
    ],
  },
  rotationalSpeed: {
    id: 'rotationalSpeed',
    label: 'Rotational speed',
    canonical: 'rpm',
    units: [
      u('rpm', 'rpm', 'revolutions per minute', 1),
      u('rev/s', 'rev/s', 'revolutions per second', 60, '\\mathrm{rev/s}'),
      u('rad/s', 'rad/s', 'radians per second', 60 / TWO_PI, '\\mathrm{rad/s}'),
    ],
  },
  energy: {
    id: 'energy',
    label: 'Energy',
    canonical: 'J',
    units: [
      u('J', 'J', 'joules', 1),
      u('kJ', 'kJ', 'kilojoules', 1000),
      u('ft·lbf', 'ft·lbf', 'foot-pounds', FT * LBF, '\\mathrm{ft{\\cdot}lbf}'),
    ],
  },
  power: {
    id: 'power',
    label: 'Power',
    canonical: 'W',
    units: [
      u('W', 'W', 'watts', 1),
      u('kW', 'kW', 'kilowatts', 1000),
      u('hp', 'hp', 'mechanical horsepower', 550 * FT * LBF),
    ],
  },
  torque: {
    id: 'torque',
    label: 'Torque',
    canonical: 'N·m',
    units: [
      u('N·m', 'N·m', 'newton-metres', 1, '\\mathrm{N{\\cdot}m}'),
      u('lbf·ft', 'lbf·ft', 'pound-feet', LBF * FT, '\\mathrm{lbf{\\cdot}ft}'),
      u('lbf·in', 'lbf·in', 'pound-inches', LBF * INCH, '\\mathrm{lbf{\\cdot}in}'),
    ],
  },
  springConstant: {
    id: 'springConstant',
    label: 'Spring constant',
    canonical: 'N/m',
    units: [
      u('N/m', 'N/m', 'newtons per metre', 1, '\\mathrm{N/m}'),
      u('N/mm', 'N/mm', 'newtons per millimetre', 1000, '\\mathrm{N/mm}'),
      u('kN/m', 'kN/m', 'kilonewtons per metre', 1000, '\\mathrm{kN/m}'),
      u('lbf/in', 'lbf/in', 'pounds-force per inch', LBF / INCH, '\\mathrm{lbf/in}'),
    ],
  },
  count: { id: 'count', label: 'Count', canonical: '', units: [u('', '', '', 1, '')] },
  ratio: { id: 'ratio', label: 'Ratio', canonical: '', units: [u('', '', '', 1, '')] },
};

export function getUnit(quantity: QuantityId, unitId: string): UnitDef {
  const unit = QUANTITIES[quantity].units.find((x) => x.id === unitId);
  if (!unit) throw new Error(`Unknown unit "${unitId}" for ${quantity}`);
  return unit;
}

export const canonicalUnit = (quantity: QuantityId): UnitDef =>
  QUANTITIES[quantity].units[0] as UnitDef;

/** Convert a value expressed in `unitId` to the quantity's canonical unit. */
export const toCanonical = (value: number, quantity: QuantityId, unitId: string): number =>
  value * getUnit(quantity, unitId).factor;

/** Convert a canonical value into `unitId`. */
export const fromCanonical = (value: number, quantity: QuantityId, unitId: string): number =>
  value / getUnit(quantity, unitId).factor;

export const STANDARD_GRAVITY = G0;

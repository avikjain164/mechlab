/**
 * Gear-pair kinematics for animation.
 *
 * θ₁(t) = 360° · (n₁ / 60) · t           driver angle, clockwise positive, degrees
 * θ₂(t) = −θ₁(t) · N₁ / N₂               driven angle (opposite sense, slower by the ratio)
 * Both are measured from the meshed reference position, so the teeth stay in mesh for all t.
 */

export interface GearSimParams {
  inputTeeth: number;
  outputTeeth: number;
  /** Driver speed, rpm (≥ 0). */
  inputRpm: number;
}

export interface GearSimState {
  ratio: number;
  outputRpm: number;
  inputOmega: number;
  outputOmega: number;
}

export function gearState({ inputTeeth, outputTeeth, inputRpm }: GearSimParams): GearSimState {
  const ratio = outputTeeth / inputTeeth;
  const outputRpm = inputRpm / ratio;
  return {
    ratio,
    outputRpm,
    inputOmega: (inputRpm * 2 * Math.PI) / 60,
    outputOmega: (outputRpm * 2 * Math.PI) / 60,
  };
}

/** Driver angle in degrees (clockwise) after t seconds. */
export const driverAngleAt = (inputRpm: number, t: number): number => 360 * (inputRpm / 60) * t;

/** Driven angle in degrees (negative = counter-clockwise) for a given driver angle. */
export const drivenAngleFor = (
  driverAngle: number,
  inputTeeth: number,
  outputTeeth: number,
): number => (-driverAngle * inputTeeth) / outputTeeth;

/**
 * Playback rate so the driver turns at most `maxRevPerSecond` on screen. Real gear speeds
 * (thousands of rpm) would strobe; the UI states the slow-down factor openly.
 */
export function playbackRate(inputRpm: number, maxRevPerSecond = 0.5): number {
  const revPerSecond = inputRpm / 60;
  if (revPerSecond <= maxRevPerSecond) return 1;
  return maxRevPerSecond / revPerSecond;
}

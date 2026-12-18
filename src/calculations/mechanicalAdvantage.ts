/**
 * Mechanical advantage of simple machines.
 *
 * Actual mechanical advantage (AMA) uses measured forces and includes friction losses.
 * Ideal mechanical advantage (IMA) uses geometry only and assumes a frictionless machine.
 *
 * Equations
 *  AMA = F_out / F_in
 *  IMA = d_effort / d_load        (lever: distances from the fulcrum)
 *  η   = AMA / IMA                (efficiency, ≤ 100 % for a real machine)
 */
import { Checker, failure, success, type CalculationResult } from './types';

export type MAField = 'inputForce' | 'outputForce' | 'effortArm' | 'loadArm';

const positive = (c: Checker<MAField>, field: MAField, value: number, label: string) => {
  if (c.finite(field, value, label))
    c.require(
      field,
      value > 0,
      `${label[0]?.toUpperCase()}${label.slice(1)} must be greater than 0.`,
    );
};

function belowOneNote(ma: number): string[] {
  return ma < 1
    ? [
        'A mechanical advantage below 1 trades force for distance and speed, as in a third-class lever such as tweezers or a forearm.',
      ]
    : [];
}

export interface ActualMAResult {
  actualMA: number;
  warnings: string[];
}

export function solveActualMA(input: {
  inputForce: number;
  outputForce: number;
}): CalculationResult<ActualMAResult, MAField> {
  const c = new Checker<MAField>();
  positive(c, 'inputForce', input.inputForce, 'the input (effort) force');
  positive(c, 'outputForce', input.outputForce, 'the output (load) force');
  if (c.issues.length) return failure(c.issues);
  const actualMA = input.outputForce / input.inputForce;
  return success({ actualMA, warnings: belowOneNote(actualMA) });
}

export interface IdealMAResult {
  idealMA: number;
  /** Output force a frictionless lever would deliver for the given effort. */
  idealOutputForce: number;
  warnings: string[];
}

export function solveIdealMA(input: {
  effortArm: number;
  loadArm: number;
  inputForce: number;
}): CalculationResult<IdealMAResult, MAField> {
  const c = new Checker<MAField>();
  positive(c, 'effortArm', input.effortArm, 'the effort arm');
  positive(c, 'loadArm', input.loadArm, 'the load arm');
  positive(c, 'inputForce', input.inputForce, 'the input (effort) force');
  if (c.issues.length) return failure(c.issues);
  const idealMA = input.effortArm / input.loadArm;
  return success({
    idealMA,
    idealOutputForce: input.inputForce * idealMA,
    warnings: belowOneNote(idealMA),
  });
}

export interface EfficiencyResult {
  idealMA: number;
  actualMA: number;
  /** η as a fraction (0.8 = 80 %). */
  efficiency: number;
  warnings: string[];
}

export function solveMachineEfficiency(input: {
  effortArm: number;
  loadArm: number;
  inputForce: number;
  outputForce: number;
}): CalculationResult<EfficiencyResult, MAField> {
  const c = new Checker<MAField>();
  positive(c, 'effortArm', input.effortArm, 'the effort arm');
  positive(c, 'loadArm', input.loadArm, 'the load arm');
  positive(c, 'inputForce', input.inputForce, 'the input (effort) force');
  positive(c, 'outputForce', input.outputForce, 'the output (load) force');
  if (c.issues.length) return failure(c.issues);
  const idealMA = input.effortArm / input.loadArm;
  const actualMA = input.outputForce / input.inputForce;
  const efficiency = actualMA / idealMA;
  const warnings =
    efficiency > 1
      ? [
          'The actual mechanical advantage is larger than the ideal one (efficiency above 100 %). A real machine cannot do this. Check the measured forces and distances.',
        ]
      : [];
  return success({ idealMA, actualMA, efficiency, warnings });
}

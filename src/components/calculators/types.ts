import type { LucideIcon } from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import type { CalculationResult } from '@/calculations/types';
import type { QuantityId } from '@/calculations/units';

/** Canonical (calculation-unit) values keyed by field id. */
export type Values = Record<string, number>;
/** Unit chosen by the user for each field. */
export type Units = Record<string, string>;

export interface FieldSpec {
  id: string;
  label: string;
  /** TeX symbol, e.g. "F" or "\\theta". */
  symbol: string;
  quantity: QuantityId;
  defaultValue: string;
  defaultUnit?: string;
  /** Restrict selectable units (ids). Defaults to every unit of the quantity. */
  units?: string[];
  hint?: string;
}

export interface ResultSpec {
  id: string;
  label: string;
  /** TeX symbol shown beside the label. */
  symbol?: string;
  /** Canonical numeric value (omit for text results). */
  value?: number;
  quantity?: QuantityId;
  /** Display unit id (default canonical). */
  unit?: string;
  /** Extra units to show the same value in, e.g. ['kW', 'hp']. */
  also?: string[];
  sigFigs?: number;
  /** Categorical result, e.g. "Opposite to the input". */
  text?: string;
  primary?: boolean;
}

export interface StepSpec {
  label: string;
  tex: string;
}

export interface ExampleSpec {
  label: string;
  values: Record<string, string>;
  units?: Record<string, string>;
}

export interface ModeSpec<R extends { warnings: string[] } = { warnings: string[] }> {
  id: string;
  label: string;
  description: string;
  fields: FieldSpec[];
  solve: (values: Values) => CalculationResult<R>;
  results: (result: R, values: Values) => ResultSpec[];
  formulas: { tex: string; caption?: string }[];
  steps: (values: Values, result: R, units: Units) => StepSpec[];
  Visual?: ComponentType<{ values: Values; result: R; units: Units }>;
  examples?: ExampleSpec[];
}

export type AnyMode = ModeSpec<{ warnings: string[] }>;

/** Erase a mode's specific result type so modes can share one array. Types flow consistently at runtime. */
export function defineMode<R extends { warnings: string[] }>(mode: ModeSpec<R>): AnyMode {
  return mode as unknown as AnyMode;
}

export interface CalculatorSpec {
  slug: string;
  name: string;
  summary: string;
  icon: LucideIcon;
  /** Library subject slug this calculator belongs to. */
  subject: string;
  modes: AnyMode[];
  assumptions: string[];
  about: { title: string; body: ReactNode }[];
  related: { articles: string[]; simulations: string[] };
}

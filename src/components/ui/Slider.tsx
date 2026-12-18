import { useId, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  /** Display formatter for the live readout, e.g. v => v.toFixed(1). */
  format?: (value: number) => string;
  /** Unit symbol shown after the readout and announced via aria-valuetext. */
  unit?: string;
  /** Spoken unit for screen readers, e.g. "metres per second". Falls back to `unit`. */
  unitSpoken?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Native range input (keyboard, touch and screen reader support built in), styled per
 * Master §11, with a live mono readout so the exact value is always visible.
 */
export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format = (v) => String(v),
  unit,
  unitSpoken,
  disabled = false,
  className,
}: SliderProps) {
  const id = useId();
  const fill = ((value - min) / (max - min || 1)) * 100;
  const display = format(value);
  const attached = unit === '°';

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-fg-muted">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-sm text-fg tabular-nums">
          {display}
          {unit ? (
            <span className="text-fg-muted">
              {attached ? '' : ' '}
              {unit}
            </span>
          ) : null}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className="ml-range touch-target"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={unit ? `${display} ${unitSpoken ?? unit}` : display}
        style={{ '--fill': `${fill}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      />
    </div>
  );
}

import { Pause, Play, RotateCcw } from 'lucide-react';
import { Switch as SwitchPrimitive } from 'radix-ui';
import { useId, useState, type CSSProperties } from 'react';
import { Button } from '@/components/ui/Button';
import { Tex } from '@/components/math/Tex';
import { parseNumber } from '@/lib/parseNumber';
import { cn } from '@/lib/cn';

interface SliderFieldProps {
  label: string;
  /** TeX symbol. */
  symbol?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  unitSpoken?: string;
  decimals?: number;
  onChange: (value: number) => void;
  hint?: string;
}

/**
 * Range slider paired with an exact numeric field (Master §11 Slider: "pairs with a number
 * field when precision matters"). Typed values outside the range are clamped on commit.
 */
export function SliderField({
  label,
  symbol,
  value,
  min,
  max,
  step,
  unit,
  unitSpoken,
  decimals = 1,
  onChange,
  hint,
}: SliderFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const fill = ((value - min) / (max - min || 1)) * 100;
  const shown = value.toFixed(decimals);

  const commit = () => {
    if (draft === null) return;
    const parsed = parseNumber(draft);
    if (parsed.ok) onChange(Math.min(max, Math.max(min, parsed.value)));
    setDraft(null);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <label
          htmlFor={id}
          className="flex items-baseline gap-1.5 text-sm font-medium text-fg-muted"
        >
          {label}
          {symbol ? (
            // The symbol is supplementary; the plain-language label is the accessible name.
            <span aria-hidden="true">
              <Tex tex={symbol} className="text-fg-subtle" />
            </span>
          ) : null}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            aria-label={`${label} value${unitSpoken ? ` in ${unitSpoken}` : ''}`}
            inputMode="decimal"
            value={draft ?? shown}
            onChange={(e) => setDraft(e.currentTarget.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commit();
              }
            }}
            className="h-7 w-[4.5rem] rounded-md border border-line-strong bg-well px-2 text-right font-mono text-[13px] text-fg tabular-nums transition-ui outline-none hover:border-control focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus touch:h-9"
          />
          {unit ? <span className="w-9 font-mono text-xs text-fg-subtle">{unit}</span> : null}
        </div>
      </div>
      <input
        id={id}
        type="range"
        className="ml-range touch-target"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={`${shown} ${unitSpoken ?? unit ?? ''}`.trim()}
        style={{ '--fill': `${fill}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.currentTarget.value))}
      />
      {hint ? <p className="text-xs text-fg-subtle">{hint}</p> : null}
    </div>
  );
}

export function Transport({
  playing,
  onToggle,
  onReset,
  playLabel = 'Play',
  disabled = false,
}: {
  playing: boolean;
  onToggle: () => void;
  onReset: () => void;
  playLabel?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex gap-2">
      <Button
        onClick={onToggle}
        disabled={disabled}
        leadingIcon={playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        className="flex-1"
        aria-pressed={playing}
      >
        {playing ? 'Pause' : playLabel}
      </Button>
      <Button variant="secondary" onClick={onReset} leadingIcon={<RotateCcw aria-hidden="true" />}>
        Reset
      </Button>
    </div>
  );
}

export function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-medium text-fg-muted">{label}</span>
        {description ? <span className="block text-xs text-fg-subtle">{description}</span> : null}
      </label>
      <SwitchPrimitive.Root
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        className={cn(
          'touch-target relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-ui',
          checked ? 'border-primary bg-primary-fill' : 'border-line-strong bg-well',
        )}
      >
        <SwitchPrimitive.Thumb
          className={cn(
            'block size-3.5 rounded-full bg-fg shadow-sm transition-transform duration-150',
            checked ? 'translate-x-[18px]' : 'translate-x-[2px]',
          )}
        />
      </SwitchPrimitive.Root>
    </div>
  );
}

/** Compact live readout for simulation dashboards. */
export function LiveValue({
  label,
  symbol,
  value,
  unit,
  accent = false,
}: {
  label: string;
  symbol?: string;
  value: string;
  unit?: string;
  accent?: boolean;
}) {
  return (
    <div className="relative min-w-0 pl-3">
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-1 bottom-1 left-0 w-0.5 rounded-full',
          accent ? 'bg-accent' : 'bg-line-strong',
        )}
      />
      <dt className="flex items-baseline gap-1.5 truncate text-xs font-medium text-fg-muted">
        {label}
        {symbol ? <Tex tex={symbol} className="text-fg-subtle" /> : null}
      </dt>
      <dd className="mt-0.5 font-mono text-lg leading-7 font-semibold text-fg tabular-nums">
        {value}
        {unit ? (
          <span className="ml-1 font-sans text-xs font-normal text-fg-muted">{unit}</span>
        ) : null}
      </dd>
    </div>
  );
}

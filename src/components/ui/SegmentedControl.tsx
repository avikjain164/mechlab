import { useId } from 'react';
import { cn } from '@/lib/cn';

interface Option<T extends string> {
  value: T;
  label: string;
  /** Extra text announced/visible beside the label, e.g. "9.81". */
  detail?: string;
}

interface SegmentedControlProps<T extends string> {
  legend: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Visually hide the legend (it is still announced). */
  hideLegend?: boolean;
  className?: string;
}

/**
 * Mutually exclusive choice built on native radio inputs: arrow-key navigation, form semantics
 * and screen-reader support come from the platform (Master §11 Tabs/segmented).
 */
export function SegmentedControl<T extends string>({
  legend,
  options,
  value,
  onChange,
  hideLegend = false,
  className,
}: SegmentedControlProps<T>) {
  const name = useId();
  return (
    <fieldset className={cn('min-w-0', className)}>
      <legend className={cn('mb-1.5 text-sm font-medium text-fg-muted', hideLegend && 'sr-only')}>
        {legend}
      </legend>
      <div className="flex rounded-md border border-line bg-well p-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'touch-target relative flex h-8 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 rounded-[5px] px-2 text-[13px] font-medium transition-ui',
              'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-focus',
              option.value === value
                ? 'bg-raised text-fg shadow-sm'
                : 'text-fg-muted hover:text-fg',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span className="truncate">{option.label}</span>
            {option.detail ? (
              <span className="hidden font-mono text-[11px] text-fg-subtle sm:inline">
                {option.detail}
              </span>
            ) : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

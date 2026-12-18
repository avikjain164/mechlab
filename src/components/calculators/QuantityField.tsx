import { ChevronDown } from 'lucide-react';
import { QUANTITIES, type QuantityId } from '@/calculations/units';
import { Field } from '@/components/ui/Field';
import { Tex } from '@/components/math/Tex';
import { cn } from '@/lib/cn';

interface QuantityFieldProps {
  id: string;
  label: string;
  symbol: string;
  quantity: QuantityId;
  value: string;
  unit: string;
  units?: string[];
  hint?: string;
  error?: string | null;
  onChange: (value: string) => void;
  onUnitChange: (unit: string) => void;
  onBlur: () => void;
}

/**
 * Numeric input + attached unit selector (Master §11 Inputs: units attached to the field).
 * Accepts forgiving formats (spaces, commas, −, scientific notation); see lib/parseNumber.
 */
export function QuantityField({
  id,
  label,
  symbol,
  quantity,
  value,
  unit,
  units,
  hint,
  error,
  onChange,
  onUnitChange,
  onBlur,
}: QuantityFieldProps) {
  const options = QUANTITIES[quantity].units.filter((u) => !units || units.includes(u.id));
  const unitDef = options.find((u) => u.id === unit);
  const unitless = options.length === 1 && !options[0]?.symbol;
  const spokenUnit = unitDef?.name ? ` (${unitDef.name})` : '';

  return (
    <Field
      label={
        <span className="flex items-baseline justify-between gap-2">
          <span>{label}</span>
          <Tex tex={symbol} className="text-[13px] text-fg-subtle" />
        </span>
      }
      hint={hint}
      error={error}
    >
      {(control) => (
        <div
          className={cn(
            'flex h-10 w-full items-stretch rounded-md border border-control bg-well transition-ui touch:h-11',
            'focus-within:border-primary hover:border-control-hover',
            error && 'border-danger hover:border-danger',
          )}
        >
          <input
            {...control}
            data-field={id}
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            aria-label={`${label}${spokenUnit}`}
            value={value}
            onChange={(e) => onChange(e.currentTarget.value)}
            onBlur={onBlur}
            className="h-full min-w-0 flex-1 rounded-l-md bg-transparent px-3 font-mono text-sm text-fg tabular-nums outline-none placeholder:text-fg-subtle focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus touch:text-base"
          />
          {unitless ? null : options.length === 1 ? (
            <span className="flex items-center border-l border-line pr-3 pl-2.5 font-mono text-[13px] text-fg-muted">
              {options[0]?.symbol}
            </span>
          ) : (
            <span className="relative flex border-l border-line">
              <select
                aria-label={`${label} unit`}
                value={unit}
                onChange={(e) => onUnitChange(e.currentTarget.value)}
                className="h-full appearance-none rounded-r-md bg-transparent pr-7 pl-2.5 font-mono text-[13px] text-fg-muted transition-ui outline-none hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus"
              >
                {options.map((u) => (
                  <option key={u.id} value={u.id} className="bg-panel text-fg">
                    {u.symbol}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-fg-subtle"
              />
            </span>
          )}
        </div>
      )}
    </Field>
  );
}

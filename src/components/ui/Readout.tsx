import { cn } from '@/lib/cn';
import { formatSig } from '@/lib/format';

interface ReadoutProps {
  label: string;
  value: number;
  unit: string;
  sigFigs?: number;
  /** Symbol shown beside the label, e.g. "R" or "t_f". */
  symbol?: string;
  size?: 'md' | 'lg';
  className?: string;
}

/**
 * A calculated value (Master §11 Readouts): mono value, muted unit, and a cyan tick that marks
 * it as computed ("blue acts, cyan measures").
 */
export function Readout({
  label,
  value,
  unit,
  sigFigs = 4,
  symbol,
  size = 'md',
  className,
}: ReadoutProps) {
  const attached = unit === '°';
  return (
    <div className={cn('relative min-w-0 pl-3', className)}>
      <span
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-0 w-0.5 rounded-full bg-accent"
      />
      <dt className="flex items-baseline gap-1.5 text-xs font-medium text-fg-muted">
        <span>{label}</span>
        {symbol ? <span className="font-mono text-fg-subtle">{symbol}</span> : null}
      </dt>
      <dd
        className={cn(
          'mt-0.5 font-mono font-semibold text-fg tabular-nums',
          size === 'lg' ? 'text-2xl leading-8' : 'text-lg leading-7',
        )}
      >
        {formatSig(value, sigFigs)}
        <span className="ml-0.5 font-sans text-sm font-normal text-fg-muted">
          {attached ? '' : ' '}
          {unit}
        </span>
      </dd>
    </div>
  );
}

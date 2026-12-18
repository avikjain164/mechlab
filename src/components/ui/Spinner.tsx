import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

interface SpinnerProps {
  size?: number;
  className?: string;
  /** When set, the spinner is announced; otherwise it is decorative (e.g. inside a busy button). */
  label?: string;
}

export function Spinner({ size = 16, className, label }: SpinnerProps) {
  return (
    <span
      role={label ? 'status' : undefined}
      className={cn('inline-flex items-center justify-center', className)}
    >
      <LoaderCircle
        aria-hidden="true"
        size={size}
        strokeWidth={2}
        className="animate-spin motion-reduce:animate-none"
      />
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}

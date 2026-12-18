import { CircleAlert } from 'lucide-react';
import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface FieldControlProps {
  id: string;
  'aria-describedby': string | undefined;
  'aria-invalid': true | undefined;
  'aria-required': true | undefined;
}

interface FieldProps {
  label: ReactNode;
  /** Persistent helper text below the control (not a placeholder substitute). */
  hint?: ReactNode;
  /** Error message: states the problem and how to fix it. Shown below the hint. */
  error?: string | null | undefined;
  required?: boolean;
  className?: string;
  /** Render prop receives the wiring for the control: id, aria-describedby, aria-invalid. */
  children: (control: FieldControlProps) => ReactNode;
}

/**
 * Label + control + hint + error with correct ARIA wiring (Master §11 Inputs).
 * Errors are rendered next to the field and linked via aria-describedby.
 */
export function Field({ label, hint, error, required = false, className, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
        {required ? (
          <span className="ml-0.5 text-danger" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        'aria-required': required ? true : undefined,
      })}
      {hint ? (
        <p id={hintId} className="text-[13px] leading-5 text-fg-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="flex items-start gap-1.5 text-[13px] leading-5 text-danger">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

const CONTROL_FRAME =
  'flex h-10 w-full items-center rounded-md border border-control bg-well transition-ui ' +
  'hover:border-control-hover focus-within:border-primary focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus ' +
  'has-[[aria-invalid=true]]:border-danger has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45 touch:h-11';

export interface InputProps extends ComponentPropsWithRef<'input'> {
  /** Unit shown inside the field (visual only; include the unit in the label for screen readers). */
  suffix?: string;
  frameClassName?: string;
}

/** Text/number input in a recessed well. Use inputMode="decimal" for numbers. */
export function Input({ suffix, className, frameClassName, ...props }: InputProps) {
  return (
    <div className={cn(CONTROL_FRAME, frameClassName)}>
      <input
        className={cn(
          'h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-fg outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed touch:text-base',
          className,
        )}
        {...props}
      />
      {suffix ? (
        <span
          className="pr-3 pl-1 font-mono text-[13px] text-fg-muted select-none"
          aria-hidden="true"
        >
          {suffix}
        </span>
      ) : null}
    </div>
  );
}

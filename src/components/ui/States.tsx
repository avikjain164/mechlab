import { CircleAlert, RotateCcw } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Button } from './Button';

type TitleTag = 'p' | 'h1' | 'h2' | 'h3';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  /** Use 'h1' when the state is the page's main content (keeps heading hierarchy valid). */
  titleAs?: TitleTag;
  description: ReactNode;
  action?: ReactNode;
  /** Compact variant for use inside panels. */
  compact?: boolean;
  className?: string;
}

/** What is empty, why, and one action (Master §12). */
export function EmptyState({
  icon,
  title,
  titleAs: Title = 'p',
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center text-center',
        compact ? 'px-4 py-6' : 'px-6 py-12',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="mb-3 inline-flex size-10 items-center justify-center rounded-lg border border-line bg-well text-fg-subtle [&_svg]:size-5"
      >
        {icon}
      </span>
      <Title className="text-sm font-medium text-fg">{title}</Title>
      <p className="mt-1 max-w-sm text-sm text-fg-muted">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  titleAs?: TitleTag;
  description: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  /** Secondary recovery actions (e.g. "Go to dashboard"). */
  actions?: ReactNode;
  /** Technical detail, collapsed by default. */
  detail?: string;
  className?: string;
}

/** Plain-language cause + a recovery path (Master §12, UI UX Pro Max `error-recovery`). */
export function ErrorState({
  title = 'Something went wrong',
  titleAs: Title = 'p',
  description,
  onRetry,
  retryLabel = 'Try again',
  actions,
  detail,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-center px-6 py-12 text-center', className)}
    >
      <span
        aria-hidden="true"
        className="mb-3 inline-flex size-10 items-center justify-center rounded-lg border border-danger/30 bg-danger/10 text-danger"
      >
        <CircleAlert className="size-5" />
      </span>
      <Title className="text-sm font-medium text-fg">{title}</Title>
      <p className="mt-1 max-w-md text-sm text-fg-muted">{description}</p>
      {onRetry || actions ? (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {onRetry ? (
            <Button variant="secondary" size="sm" leadingIcon={<RotateCcw />} onClick={onRetry}>
              {retryLabel}
            </Button>
          ) : null}
          {actions}
        </div>
      ) : null}
      {detail ? (
        <details className="mt-4 w-full max-w-md text-left">
          <summary className="text-xs text-fg-subtle hover:text-fg-muted">
            Technical details
          </summary>
          <pre className="mt-2 overflow-x-auto rounded-md border border-line bg-well p-3 font-mono text-xs whitespace-pre-wrap text-fg-muted">
            {detail}
          </pre>
        </details>
      ) : null}
    </div>
  );
}

/** Layout-matching placeholder for content loading > 300 ms (Master §12). */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('animate-skeleton rounded-md bg-raised', className)} />
  );
}

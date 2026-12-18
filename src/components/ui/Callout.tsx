import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type CalloutVariant = 'info' | 'success' | 'warning' | 'danger';

const STYLES: Record<CalloutVariant, { frame: string; icon: string; Icon: typeof Info }> = {
  info: { frame: 'border-info/30 bg-info/10', icon: 'text-info', Icon: Info },
  success: { frame: 'border-success/30 bg-success/10', icon: 'text-success', Icon: CircleCheck },
  warning: { frame: 'border-warning/30 bg-warning/10', icon: 'text-warning', Icon: TriangleAlert },
  danger: { frame: 'border-danger/30 bg-danger/10', icon: 'text-danger', Icon: CircleAlert },
};

interface CalloutProps {
  variant?: CalloutVariant;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  /** Announce politely when it appears dynamically. */
  live?: boolean;
  className?: string;
}

/** Inline notice. Icon + text, never color alone (Master §2 Status). */
export function Callout({
  variant = 'info',
  title,
  children,
  action,
  live = false,
  className,
}: CalloutProps) {
  const { frame, icon, Icon } = STYLES[variant];
  return (
    <div
      role={live ? (variant === 'danger' ? 'alert' : 'status') : undefined}
      className={cn('flex gap-3 rounded-lg border px-4 py-3', frame, className)}
    >
      <Icon aria-hidden="true" className={cn('mt-0.5 size-4 shrink-0', icon)} />
      <div className="min-w-0 flex-1 text-sm">
        {title ? <p className="font-medium text-fg">{title}</p> : null}
        {children ? <div className={cn('text-fg-muted', title && 'mt-0.5')}>{children}</div> : null}
        {action ? <div className="mt-3">{action}</div> : null}
      </div>
    </div>
  );
}

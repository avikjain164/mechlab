import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type PanelProps<T extends ElementType> = {
  as?: T;
  className?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'className' | 'children'>;

/** The primary content container: panel surface + hairline border (Master §11, elevation 2). */
export function Panel<T extends ElementType = 'section'>({
  as,
  className,
  children,
  ...props
}: PanelProps<T>) {
  const Component = as ?? 'section';
  return (
    <Component className={cn('rounded-lg border border-line surface-panel', className)} {...props}>
      {children}
    </Component>
  );
}

interface PanelHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Heading level; keep the page outline sequential. */
  titleAs?: 'h2' | 'h3';
  icon?: ReactNode;
  id?: string;
  className?: string;
}

export function PanelHeader({
  title,
  description,
  actions,
  titleAs: Heading = 'h2',
  icon,
  id,
  className,
}: PanelHeaderProps) {
  return (
    <div
      className={cn('flex items-start justify-between gap-4 px-4 pt-4 sm:px-5 sm:pt-5', className)}
    >
      <div className="flex min-w-0 items-start gap-3">
        {icon ? (
          <span className="mt-0.5 text-fg-subtle [&_svg]:size-4" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <Heading id={id} className="text-[15px] leading-6 font-semibold text-fg">
            {title}
          </Heading>
          {description ? <p className="mt-0.5 text-sm text-fg-muted">{description}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function PanelBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('p-4 sm:p-5', className)}>{children}</div>;
}

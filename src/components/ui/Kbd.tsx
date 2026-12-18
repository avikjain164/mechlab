import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-line-strong bg-well px-1 font-sans text-[11px] leading-none font-medium text-fg-muted',
        className,
      )}
    >
      {children}
    </kbd>
  );
}

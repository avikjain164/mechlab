import { Tabs as TabsPrimitive } from 'radix-ui';
import type { ComponentPropsWithRef } from 'react';
import { cn } from '@/lib/cn';

/**
 * Tabs (Master §11). `underline` for page-level sections, `segmented` for mode switches inside
 * a panel. Radix provides roving focus and arrow-key navigation.
 */

export const Tabs = TabsPrimitive.Root;
export const TabsContent = TabsPrimitive.Content;

type Variant = 'underline' | 'segmented';

export function TabsList({
  variant = 'underline',
  className,
  ...props
}: ComponentPropsWithRef<typeof TabsPrimitive.List> & { variant?: Variant }) {
  return (
    <TabsPrimitive.List
      className={cn(
        variant === 'underline'
          ? 'flex gap-1 overflow-x-auto border-b border-line'
          : 'inline-flex max-w-full gap-0.5 overflow-x-auto rounded-md border border-line bg-well p-0.5',
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({
  variant = 'underline',
  className,
  ...props
}: ComponentPropsWithRef<typeof TabsPrimitive.Trigger> & { variant?: Variant }) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'touch-target shrink-0 font-medium whitespace-nowrap text-fg-muted transition-ui hover:text-fg data-[state=active]:text-fg',
        variant === 'underline'
          ? 'relative h-9 px-3 text-sm after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full data-[state=active]:after:bg-primary'
          : 'h-7 rounded-[5px] px-2.5 text-[13px] data-[state=active]:bg-raised data-[state=active]:shadow-sm',
        className,
      )}
      {...props}
    />
  );
}

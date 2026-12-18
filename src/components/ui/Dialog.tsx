import { X } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { IconButton } from './IconButton';

/**
 * Modal dialogs and side sheets (Master §11 Modals). Radix handles focus trapping,
 * Escape-to-close, scroll locking and returning focus to the opener.
 */

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

const OVERLAY =
  'fixed inset-0 z-40 bg-canvas/70 backdrop-blur-[2px] data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out';

interface DialogContentProps extends ComponentPropsWithRef<typeof DialogPrimitive.Content> {
  size?: 'md' | 'lg';
  /** Hide the built-in close button (only when the content provides its own clear exit). */
  hideClose?: boolean;
}

export function DialogContent({
  size = 'md',
  hideClose = false,
  className,
  children,
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={OVERLAY} />
      <DialogPrimitive.Content
        className={cn(
          'fixed top-1/2 left-1/2 z-40 w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line-strong bg-panel shadow-lg',
          'max-h-[calc(100dvh-2rem)] overflow-y-auto focus:outline-none',
          'data-[state=closed]:animate-dialog-out data-[state=open]:animate-dialog-in',
          size === 'md' ? 'max-w-[480px]' : 'max-w-[640px]',
          className,
        )}
        {...props}
      >
        {children}
        {hideClose ? null : (
          <DialogPrimitive.Close asChild>
            <IconButton
              label="Close"
              icon={<X />}
              size="sm"
              tooltip={false}
              className="absolute top-3 right-3"
            />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({
  title,
  description,
}: {
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <div className="px-5 pt-5 pr-12">
      <DialogPrimitive.Title className="text-base font-semibold text-fg">
        {title}
      </DialogPrimitive.Title>
      {description ? (
        <DialogPrimitive.Description className="mt-1 text-sm text-fg-muted">
          {description}
        </DialogPrimitive.Description>
      ) : null}
    </div>
  );
}

interface SheetContentProps extends ComponentPropsWithRef<typeof DialogPrimitive.Content> {
  title: string;
}

/** Left-edge sheet used for mobile navigation. Title is visually hidden but announced. */
export function SheetContent({ title, className, children, ...props }: SheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={OVERLAY} />
      <DialogPrimitive.Content
        aria-describedby={undefined}
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[288px] max-w-[85vw] flex-col border-r border-line-strong bg-surface shadow-lg focus:outline-none',
          'data-[state=closed]:animate-drawer-out data-[state=open]:animate-drawer-in',
          className,
        )}
        {...props}
      >
        <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

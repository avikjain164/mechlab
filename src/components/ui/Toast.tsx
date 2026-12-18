import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { Toast as ToastPrimitive } from 'radix-ui';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { ToastContext, type ToastOptions, type ToastVariant } from './toast-context';

/**
 * Notifications (Master §11): polite announcements that never steal focus.
 * Success/info auto-dismiss after 5 s (paused on hover/focus); errors persist until dismissed.
 */

interface ToastItem extends Required<Pick<ToastOptions, 'title' | 'variant'>> {
  id: number;
  description?: string | undefined;
  open: boolean;
}

const MAX_VISIBLE = 3;

const ICONS: Record<ToastVariant, { Icon: typeof Info; className: string }> = {
  info: { Icon: Info, className: 'text-info' },
  success: { Icon: CircleCheck, className: 'text-success' },
  error: { Icon: CircleAlert, className: 'text-danger' },
};

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback(({ title, description, variant = 'info' }: ToastOptions) => {
    const id = nextId++;
    setToasts((current) =>
      [...current, { id, title, description, variant, open: true }].slice(-MAX_VISIBLE),
    );
  }, []);

  const api = useMemo(() => ({ notify }), [notify]);

  const close = (id: number) =>
    setToasts((current) => current.map((t) => (t.id === id ? { ...t, open: false } : t)));
  const remove = (id: number) => setToasts((current) => current.filter((t) => t.id !== id));

  return (
    <ToastContext value={api}>
      <ToastPrimitive.Provider swipeDirection="right" label="Notification">
        {children}
        {toasts.map((toast) => {
          const { Icon, className } = ICONS[toast.variant];
          return (
            <ToastPrimitive.Root
              key={toast.id}
              open={toast.open}
              type={toast.variant === 'error' ? 'foreground' : 'background'}
              duration={toast.variant === 'error' ? Number.POSITIVE_INFINITY : 5000}
              onOpenChange={(open) => (open ? undefined : close(toast.id))}
              onAnimationEnd={() => (toast.open ? undefined : remove(toast.id))}
              className={cn(
                'flex items-start gap-3 rounded-lg border border-line-strong bg-panel p-3.5 pr-10 shadow-md',
                'relative data-[state=closed]:animate-toast-out data-[state=open]:animate-toast-in',
                'data-[swipe=end]:animate-toast-out data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x)',
              )}
            >
              <Icon aria-hidden="true" className={cn('mt-0.5 size-4 shrink-0', className)} />
              <div className="min-w-0 text-sm">
                <ToastPrimitive.Title className="font-medium text-fg">
                  {toast.title}
                </ToastPrimitive.Title>
                {toast.description ? (
                  <ToastPrimitive.Description className="mt-0.5 text-fg-muted">
                    {toast.description}
                  </ToastPrimitive.Description>
                ) : null}
              </div>
              <ToastPrimitive.Close
                aria-label="Dismiss notification"
                className="touch-target absolute top-2.5 right-2.5 inline-flex size-6 items-center justify-center rounded-md text-fg-subtle transition-ui hover:bg-raised hover:text-fg"
              >
                <X aria-hidden="true" className="size-4" />
              </ToastPrimitive.Close>
            </ToastPrimitive.Root>
          );
        })}
        <ToastPrimitive.Viewport className="fixed right-0 bottom-0 z-[60] flex w-full max-w-[400px] flex-col gap-2 p-4 outline-none max-sm:left-1/2 max-sm:-translate-x-1/2" />
      </ToastPrimitive.Provider>
    </ToastContext>
  );
}

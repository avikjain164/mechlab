import { Cloud, HardDrive, LogIn } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '@/contexts/auth-context';
import { appConfig } from '@/config/env';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Menu';
import { cn } from '@/lib/cn';

/**
 * Persistent, quiet indicator of where data goes (Master §12): synced (signed in), not saved
 * (signed out), or local mode (no backend), with an explanation so nobody assumes otherwise.
 */
export function ModeStatus({ compact = false }: { compact?: boolean }) {
  const auth = useAuth();
  if (auth.status === 'signed-in') {
    return (
      <span
        className={cn(
          'inline-flex h-8 items-center gap-2 rounded-md border border-success/30 bg-success/10 text-xs font-medium text-success',
          compact ? 'w-8 justify-center' : 'px-2.5',
        )}
      >
        <Cloud aria-hidden="true" className="size-3.5" />
        {compact ? <span className="sr-only">Synced to your account</span> : <span>Synced</span>}
      </span>
    );
  }
  if (auth.status === 'signed-out') {
    return (
      <Link
        to="/login"
        className={cn(
          'touch-target inline-flex h-8 items-center gap-2 rounded-md border border-line-strong text-xs font-medium text-fg-muted transition-ui hover:border-control hover:text-fg',
          compact ? 'w-8 justify-center' : 'px-2.5',
        )}
      >
        <LogIn aria-hidden="true" className="size-3.5" />
        {compact ? (
          <span className="sr-only">Sign in to save progress</span>
        ) : (
          <span>Sign in to save progress</span>
        )}
      </Link>
    );
  }
  if (auth.status === 'loading') return null;
  return <LocalModeStatus compact={compact} />;
}

function LocalModeStatus({ compact }: { compact: boolean }) {
  const rejected = appConfig.problems.length > 0;
  return (
    <Popover>
      <PopoverTrigger
        aria-label={compact ? 'Local mode: data stays in this browser. Show details' : undefined}
        className={cn(
          'touch-target inline-flex h-8 items-center gap-2 rounded-md border border-line-strong text-xs font-medium text-fg-muted transition-ui hover:border-control hover:text-fg',
          compact ? 'w-8 justify-center' : 'px-2.5',
        )}
      >
        <HardDrive aria-hidden="true" className="size-3.5 text-fg-subtle" />
        {compact ? null : <span>Local mode</span>}
      </PopoverTrigger>
      <PopoverContent>
        <div className="flex items-center gap-2">
          <HardDrive aria-hidden="true" className="size-4 text-fg-muted" />
          <p className="text-sm font-semibold text-fg">Local mode</p>
        </div>
        <p className="mt-2 text-sm text-fg-muted">
          Your activity, saved work, points and achievements are stored in this browser only. They
          are not synced to an account and are lost if you clear this browser&apos;s site data.
        </p>
        <p className="mt-2 text-sm text-fg-muted">
          Accounts are not enabled on this deployment, so there is no leaderboard.
        </p>
        {rejected && import.meta.env.DEV ? (
          <p className="mt-3 border-t border-line pt-3 text-xs text-warning">
            Supabase configuration was rejected. See the browser console for details.
          </p>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

import { Bookmark, LogIn, LogOut, Settings, User, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useToast } from '@/components/ui/toast-context';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/Menu';
import { useAuth } from '@/contexts/auth-context';

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

/** Account menu: signed-in identity and sign-out, or sign-in options. Never shows the email. */
export function AccountMenu() {
  const navigate = useNavigate();
  const auth = useAuth();
  const { notify } = useToast();
  const signedIn = auth.status === 'signed-in';
  const name = auth.profile?.displayName ?? '';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="touch-target inline-flex size-8 items-center justify-center rounded-full border border-line-strong bg-raised text-xs font-semibold text-fg-muted transition-ui hover:border-control hover:text-fg data-[state=open]:border-control"
      >
        {signedIn && name ? (
          <span
            aria-hidden="true"
            className="flex size-full items-center justify-center rounded-full bg-linear-to-br from-primary-fill to-hue-violet/70 text-white"
          >
            {initials(name)}
          </span>
        ) : (
          <User aria-hidden="true" className="size-4" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>
          {signedIn ? (
            <>
              <span className="block text-sm font-medium text-fg">{name || 'Signed in'}</span>
              {auth.profile ? <span className="block">@{auth.profile.username}</span> : null}
            </>
          ) : (
            <>
              <span className="block text-sm font-medium text-fg">Not signed in</span>
              <span className="block">
                {auth.status === 'disabled'
                  ? 'Local mode · this browser only'
                  : 'Progress isn’t being saved'}
              </span>
            </>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate('/profile')}>
          <User aria-hidden="true" /> Profile
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate('/saved')}>
          <Bookmark aria-hidden="true" /> Saved work
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate('/settings')}>
          <Settings aria-hidden="true" /> Settings
        </DropdownMenuItem>
        {auth.status === 'disabled' ? null : (
          <>
            <DropdownMenuSeparator />
            {signedIn ? (
              <DropdownMenuItem
                onSelect={() =>
                  void auth
                    .signOut()
                    .then(() => navigate('/'))
                    .catch((e: Error) =>
                      notify({
                        title: 'Couldn’t sign out',
                        description: e.message,
                        variant: 'error',
                      }),
                    )
                }
              >
                <LogOut aria-hidden="true" /> Sign out
              </DropdownMenuItem>
            ) : (
              <>
                <DropdownMenuItem onSelect={() => navigate('/login')}>
                  <LogIn aria-hidden="true" /> Sign in
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate('/register')}>
                  <UserPlus aria-hidden="true" /> Create account
                </DropdownMenuItem>
              </>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

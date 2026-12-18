import { Menu, Search } from 'lucide-react';
import { useNavigation } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { IconButton } from '@/components/ui/IconButton';
import { Kbd } from '@/components/ui/Kbd';
import { modifierKeyLabel } from '@/hooks/platform';
import { AccountMenu } from './AccountMenu';
import { ModeStatus } from './ModeStatus';

interface TopbarProps {
  onOpenNav: () => void;
  onOpenSearch: () => void;
}

/** Sticky 56 px top bar (workspace override): nav trigger + logo (< lg), search, mode, account. */
export function Topbar({ onOpenNav, onOpenSearch }: TopbarProps) {
  const navigation = useNavigation();
  const loading = navigation.state === 'loading';

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="flex h-14 items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <IconButton
          label="Open navigation"
          icon={<Menu />}
          onClick={onOpenNav}
          className="-ml-2 lg:hidden"
          tooltip={false}
        />
        <Logo to="/dashboard" className="mr-2 lg:hidden" />

        <button
          type="button"
          onClick={onOpenSearch}
          aria-keyshortcuts="Meta+K Control+K"
          className="touch-target hidden h-9 w-full max-w-sm items-center gap-2 rounded-md border border-line-strong bg-well px-3 text-sm text-fg-subtle transition-ui hover:border-control hover:text-fg-muted md:flex"
        >
          <Search aria-hidden="true" className="size-4" />
          <span className="flex-1 text-left">Search MechLab</span>
          <span className="flex items-center gap-1" aria-hidden="true">
            <Kbd>{modifierKeyLabel()}</Kbd>
            <Kbd>K</Kbd>
          </span>
        </button>

        <div className="ml-auto flex items-center gap-2">
          <IconButton
            label="Search"
            icon={<Search />}
            onClick={onOpenSearch}
            className="md:hidden"
            tooltip={false}
          />
          <span className="hidden sm:inline-flex">
            <ModeStatus />
          </span>
          <span className="inline-flex sm:hidden">
            <ModeStatus compact />
          </span>
          <AccountMenu />
        </div>
      </div>
      {/* Route-chunk loading indicator; static under reduced motion. */}
      <div aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 overflow-hidden">
        {loading ? (
          <div className="h-full w-1/3 animate-route-progress bg-primary motion-reduce:w-full motion-reduce:animate-none" />
        ) : null}
      </div>
    </header>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { CommandPalette } from '@/components/search/CommandPalette';
import { DataProvider } from '@/contexts/DataProvider';
import { ToastProvider } from '@/components/ui/Toast';
import { TooltipProvider } from '@/components/ui/Tooltip';
import { usePersistentState } from '@/hooks/usePersistentState';
import { cn } from '@/lib/cn';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';
import { SkipLink } from './SkipLink';
import { Topbar } from './Topbar';

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/**
 * Authenticated / workspace layout: sidebar (≥ lg), drawer (< lg), sticky top bar,
 * global search, skip link and focus management on navigation.
 *
 * Tooltip and toast providers live here (not in main.tsx) so the public landing bundle does
 * not ship Radix Tooltip/Toast code it never uses.
 */
export function AppShell() {
  const [collapsed, setCollapsed] = usePersistentState('mechlab:sidebar-collapsed', false);
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const firstRender = useRef(true);

  // Move focus to the main region after client-side navigation (UI UX Pro Max `focus-on-route-change`).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [location.pathname]);

  const openSearch = useCallback(() => setSearchOpen(true), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((open) => !open);
      } else if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditable(event.target)
      ) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <TooltipProvider delayDuration={300}>
      <ToastProvider>
        <DataProvider>
          <div className="min-h-dvh bg-canvas">
            <SkipLink />
            <Sidebar collapsed={collapsed} onToggleCollapsed={() => setCollapsed(!collapsed)} />
            <div
              className={cn('flex min-h-dvh flex-col', collapsed ? 'lg:pl-16' : 'lg:pl-[248px]')}
            >
              <Topbar onOpenNav={() => setNavOpen(true)} onOpenSearch={openSearch} />
              <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
                {/* Keyed by path so each page enters with a short fade-rise (spatial continuity). */}
                <div key={location.pathname} className="animate-page-in">
                  <Outlet />
                </div>
              </main>
            </div>
            <MobileNav open={navOpen} onOpenChange={setNavOpen} />
            <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
          </div>
        </DataProvider>
      </ToastProvider>
    </TooltipProvider>
  );
}

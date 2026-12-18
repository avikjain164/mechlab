import { Menu, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Logo } from '@/components/brand/Logo';
import { ButtonLink } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { START_PATH } from '@/config/startPath';

const LANDING_SECTIONS = [
  { id: 'calculators', label: 'Calculators' },
  { id: 'simulations', label: 'Simulations' },
  { id: 'library', label: 'Library' },
  { id: 'challenges', label: 'Challenges' },
] as const;

/**
 * Public (marketing) navigation: transparent at top, solid surface once scrolled.
 * Below md the links collapse into a disclosure (WAI-ARIA APG: navigation uses a disclosure
 * button + list of links, not role="menu", which is reserved for application actions).
 */
export function PublicNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the disclosure after navigation or when Escape is pressed / focus leaves the header.
  const [lastLocation, setLastLocation] = useState(location);
  if (location !== lastLocation) {
    setLastLocation(location);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <header
      ref={headerRef}
      className={cn(
        'sticky top-0 z-20 border-b transition-ui',
        scrolled || open ? 'border-line bg-surface' : 'border-transparent bg-canvas',
      )}
    >
      <div className="container-page flex h-16 items-center gap-6">
        <Logo />
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {LANDING_SECTIONS.map((section) => (
              <li key={section.id}>
                <Link
                  to={{ pathname: '/', hash: section.id }}
                  className="touch-target rounded-md px-3 py-2 text-sm font-medium text-fg-muted transition-ui hover:text-fg"
                >
                  {section.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {START_PATH === '/register' ? (
            <ButtonLink to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
              Sign in
            </ButtonLink>
          ) : null}
          <ButtonLink to={START_PATH} size="sm">
            Get started
          </ButtonLink>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
            className="touch-target inline-flex size-9 items-center justify-center rounded-md text-fg-muted transition-ui hover:bg-raised hover:text-fg md:hidden"
          >
            {open ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      </div>
      <nav
        id={panelId}
        aria-label="Sections"
        hidden={!open}
        className="border-t border-line md:hidden"
      >
        <ul className="container-page flex flex-col py-2">
          {LANDING_SECTIONS.map((section) => (
            <li key={section.id}>
              <Link
                to={{ pathname: '/', hash: section.id }}
                className="flex h-11 items-center rounded-md px-2 text-[15px] font-medium text-fg-muted transition-ui hover:bg-raised hover:text-fg"
              >
                {section.label}
              </Link>
            </li>
          ))}
          <li className="mt-1 border-t border-line pt-1">
            <Link
              to="/login"
              className="flex h-11 items-center rounded-md px-2 text-[15px] font-medium text-fg-muted transition-ui hover:bg-raised hover:text-fg"
            >
              Sign in
            </Link>
          </li>
          <li>
            <Link
              to="/dashboard"
              className="flex h-11 items-center rounded-md px-2 text-[15px] font-medium text-fg-muted transition-ui hover:bg-raised hover:text-fg"
            >
              Open workspace
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}

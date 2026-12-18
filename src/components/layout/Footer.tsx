import { Link } from 'react-router';
import { LogoMark } from '@/components/brand/Logo';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Calculators', to: '/calculators' },
      { label: 'Simulations', to: '/simulations' },
      { label: 'Library', to: '/learn' },
      { label: 'Challenges', to: '/challenges' },
    ],
  },
  {
    title: 'Workspace',
    links: [
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Leaderboard', to: '/leaderboard' },
      { label: 'Sign in', to: '/login' },
      { label: 'Create account', to: '/register' },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark size={24} />
            <span className="text-[15px] font-semibold text-fg">MechLab</span>
          </div>
          <p className="mt-3 text-sm text-fg-muted">Explore. Calculate. Engineer.</p>
          <p className="mt-4 max-w-sm text-sm text-fg-subtle">
            An interactive mechanical engineering and physics workspace for high school and early
            college students. Every formula is implemented in code and covered by automated tests.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="eyebrow">{column.title}</p>
            <ul className="mt-3 flex flex-col gap-2">
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-fg-muted transition-ui hover:text-fg">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-fg-subtle sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} MechLab</p>
          <p>Development build · local mode</p>
        </div>
      </div>
    </footer>
  );
}

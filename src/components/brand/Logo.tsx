import { Link } from 'react-router';
import { cn } from '@/lib/cn';

/**
 * The pitch-circle mark: two tangent circles, the pitch circles of a meshing gear pair,
 * with their centers joined by a drafting center line. Ratio, motion, engineering drawing.
 * Geometry: centers 13.5 apart = r₁ + r₂ (8.5 + 5), so the circles are exactly tangent.
 */
export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0', className)}
    >
      <line
        x1="12.5"
        y1="18.5"
        x2="22.84"
        y2="9.82"
        stroke="var(--color-fg-subtle)"
        strokeWidth="1"
        strokeDasharray="1.6 1.4"
        strokeLinecap="round"
      />
      <circle cx="12.5" cy="18.5" r="8.5" stroke="var(--color-primary)" strokeWidth="2.25" />
      <circle cx="22.84" cy="9.82" r="5" stroke="var(--color-accent)" strokeWidth="2.25" />
      <circle cx="12.5" cy="18.5" r="1.6" fill="var(--color-fg)" />
      <circle cx="22.84" cy="9.82" r="1.3" fill="var(--color-fg)" />
    </svg>
  );
}

interface LogoProps {
  to?: string;
  /** Show only the mark (e.g. collapsed sidebar). */
  markOnly?: boolean;
  className?: string;
}

/** Mark + wordmark, linking home. */
export function Logo({ to = '/', markOnly = false, className }: LogoProps) {
  return (
    <Link
      to={to}
      aria-label="MechLab home"
      className={cn('inline-flex items-center gap-2.5 rounded-md text-fg', className)}
    >
      <LogoMark size={28} />
      {markOnly ? null : (
        <span className="text-[15px] font-semibold tracking-[-0.01em]">
          Mech<span className="text-fg-muted">Lab</span>
        </span>
      )}
    </Link>
  );
}

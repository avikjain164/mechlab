import type { LucideIcon } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { toneVar, type Tone } from '@/content/tones';
import { cn } from '@/lib/cn';
import { ToneIcon } from './ToneIcon';

interface PageHeroProps {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: string;
  icon?: LucideIcon;
  tone?: Tone;
  /** Real facts about the page's content (counts), shown as a row of figures. */
  facts?: { label: string; value: ReactNode }[];
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Index-page header band: tinted glow, blueprint grid, icon, H1 and factual figures. */
export function PageHero({
  title,
  description,
  eyebrow,
  icon,
  tone = 'blue',
  facts,
  actions,
  children,
  className,
}: PageHeroProps) {
  return (
    <header
      style={{ '--tone': toneVar(tone) } as CSSProperties}
      className={cn(
        'rounded-2xl relative isolate overflow-hidden border border-line surface-panel px-5 py-6 sm:px-8 sm:py-8',
        className,
      )}
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-blueprint opacity-70" />
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-16 -z-10 size-[26rem] rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--tone)_22%,transparent),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 left-1/4 -z-10 size-[22rem] rounded-full bg-[radial-gradient(circle,rgb(59_130_246/0.10),transparent_65%)]"
      />
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          {icon ? <ToneIcon icon={icon} tone={tone} size="lg" className="hidden sm:flex" /> : null}
          <div className="min-w-0">
            {eyebrow ? (
              <p className="mb-1.5 text-xs font-semibold tracking-[0.08em] text-(--tone) uppercase">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] text-balance text-fg sm:text-[2rem]">
              {title}
            </h1>
            {description ? (
              <p className="mt-2 max-w-2xl text-[15px] leading-6 text-fg-muted">{description}</p>
            ) : null}
          </div>
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {facts?.length ? (
        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-t border-line/70 pt-5">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-xs text-fg-subtle">{f.label}</dt>
              <dd className="mt-0.5 font-mono text-lg font-semibold text-fg tabular-nums">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {children}
    </header>
  );
}

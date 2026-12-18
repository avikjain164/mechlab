import { Calculator, ChevronRight, History, Search, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { CALCULATOR_SPECS } from '@/components/calculators/definitions';
import { PageTitle } from '@/components/layout/PageTitle';
import { MathText } from '@/components/ui/MathText';
import { PageHero } from '@/components/ui/PageHero';
import { ToneIcon, ToneTag } from '@/components/ui/ToneIcon';
import { subjectTone, toneVar } from '@/content/tones';
import { Reveal } from '@/components/ui/Reveal';
import { CALCULATORS, LIBRARY_SUBJECTS } from '@/content/catalog';
import { normalize } from '@/content/search';
import { useRecent } from '@/hooks/useData';
import { cn } from '@/lib/cn';

const SUBJECTS = [...new Set(CALCULATOR_SPECS.map((c) => c.subject))]
  .map((slug) => LIBRARY_SUBJECTS.find((s) => s.slug === slug))
  .filter((s): s is NonNullable<typeof s> => Boolean(s));

export function CalculatorsIndexPage() {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState<string | null>(null);
  const recent = useRecent('calculators', 4);

  const list = useMemo(() => {
    const q = normalize(query);
    return CALCULATOR_SPECS.filter((spec) => {
      if (subject && spec.subject !== subject) return false;
      if (!q) return true;
      const meta = CALCULATORS.find((c) => c.slug === spec.slug);
      return normalize([spec.name, spec.summary, ...(meta?.keywords ?? [])].join(' ')).includes(q);
    });
  }, [query, subject]);

  const recentSpecs = (recent.data ?? [])
    .map((r) => CALCULATOR_SPECS.find((c) => c.slug === r.slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title="Calculators" />
      <PageHero
        eyebrow="Tools"
        icon={Calculator}
        tone="blue"
        title="Calculators"
        description="Unit-aware engineering calculators that show the formula, every step of the working and a diagram of the result."
        facts={[
          { label: 'Calculators', value: CALCULATOR_SPECS.length },
          {
            label: 'Calculation modes',
            value: CALCULATOR_SPECS.reduce((n, c) => n + c.modes.length, 0),
          },
          { label: 'Subjects', value: SUBJECTS.length },
        ]}
      />

      {recentSpecs.length ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-fg-subtle">
            <History aria-hidden="true" className="size-3.5" /> Recently used
          </span>
          {recentSpecs.map((c) => (
            <Link
              key={c.slug}
              to={`/calculators/${c.slug}`}
              className="touch-target rounded-full border border-line-strong bg-raised px-3 py-1 text-[13px] text-fg-muted transition-ui hover:border-control hover:text-fg"
            >
              {c.name}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            placeholder="Filter calculators"
            aria-label="Filter calculators"
            className="h-10 w-full rounded-md border border-control bg-well pr-3 pl-9 text-sm text-fg transition-ui outline-none placeholder:text-fg-subtle hover:border-control-hover focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus touch:text-base"
          />
        </div>
        <div role="group" aria-label="Filter by subject" className="flex flex-wrap gap-2">
          {[{ slug: null as string | null, name: 'All' }, ...SUBJECTS].map((s) => (
            <button
              key={s.slug ?? 'all'}
              type="button"
              aria-pressed={subject === s.slug}
              onClick={() => setSubject(s.slug)}
              className={cn(
                'touch-target h-8 rounded-full border px-3 text-[13px] font-medium transition-ui',
                subject === s.slug
                  ? 'border-primary/50 bg-primary/12 text-fg'
                  : 'border-line-strong text-fg-muted hover:border-control hover:text-fg',
              )}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong px-6 py-14 text-center">
          <p className="text-sm font-medium text-fg">No calculators match “{query}”</p>
          <p className="mt-1 text-sm text-fg-muted">
            Try a quantity such as “torque”, “energy” or “gear”.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSubject(null);
            }}
            className="touch-target mt-4 inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-raised px-3 py-1.5 text-sm text-fg-muted transition-ui hover:text-fg"
          >
            <X aria-hidden="true" className="size-3.5" /> Clear filters
          </button>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {list.map((spec, i) => {
            const meta = CALCULATORS.find((c) => c.slug === spec.slug);
            const Icon = spec.icon;
            return (
              <Reveal as="li" key={spec.slug} delay={(i % 4) * 50}>
                <Link
                  to={`/calculators/${spec.slug}`}
                  className="group card-tone flex h-full flex-col rounded-xl border border-line surface-panel p-5"
                  style={{ '--tone': toneVar(subjectTone(spec.subject)) } as CSSProperties}
                >
                  <div className="flex items-start justify-between">
                    <ToneIcon icon={Icon} tone={subjectTone(spec.subject)} />
                    <ChevronRight
                      aria-hidden="true"
                      className="size-4 text-fg-subtle transition-transform group-hover:translate-x-1 group-hover:text-fg"
                    />
                  </div>
                  <h2 className="mt-4 text-[15px] font-semibold text-fg">{spec.name}</h2>
                  <ToneTag tone={subjectTone(spec.subject)} className="mt-1.5 w-fit">
                    {LIBRARY_SUBJECTS.find((s) => s.slug === spec.subject)?.name}
                  </ToneTag>
                  <p className="mt-1 flex-1 text-sm leading-6 text-fg-muted">{spec.summary}</p>
                  {meta ? (
                    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Governing equations">
                      {meta.equations.map((eq) => (
                        <li
                          key={eq}
                          className="rounded-md border border-line bg-well px-2 py-0.5 text-xs text-fg-muted"
                        >
                          <MathText>{eq}</MathText>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {spec.modes.length > 1 ? (
                    <p className="mt-3 text-xs text-fg-subtle">
                      {spec.modes.length} calculation modes
                    </p>
                  ) : null}
                </Link>
              </Reveal>
            );
          })}
        </ul>
      )}
    </div>
  );
}

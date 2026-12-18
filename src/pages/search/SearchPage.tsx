import {
  Activity,
  BookOpen,
  Calculator,
  ChevronRight,
  FileQuestion,
  FileText,
  Search,
  Target,
  type LucideIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { PageTitle } from '@/components/layout/PageTitle';
import { PageHeader } from '@/components/ui/PageHeader';
import { MODULES } from '@/content/modules';
import {
  buildSearchIndex,
  searchContent,
  SEARCH_TYPE_LABELS,
  SEARCH_TYPE_ORDER,
  type SearchEntry,
  type SearchEntryType,
} from '@/content/search';
import { cn } from '@/lib/cn';

const SEARCH_INDEX = buildSearchIndex();

const TYPE_ICONS: Record<Exclude<SearchEntryType, 'page'>, LucideIcon> = {
  calculator: Calculator,
  simulation: Activity,
  article: FileText,
  challenge: Target,
  subject: BookOpen,
};

const iconFor = (entry: SearchEntry): LucideIcon =>
  entry.type === 'page'
    ? (MODULES.find((m) => `page:${m.id}` === entry.id)?.icon ?? FileQuestion)
    : TYPE_ICONS[entry.type];

const isType = (value: string | null): value is SearchEntryType =>
  SEARCH_TYPE_ORDER.includes(value as SearchEntryType);

const IDEAS = ['friction', 'torque', 'Bernoulli', 'entropy', 'gear ratio', 'stress'];

/** Full results page for global search, with filters by content type. Query lives in the URL. */
export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const urlQuery = params.get('q') ?? '';
  const typeParam = params.get('type');
  const type = isType(typeParam) ? typeParam : null;
  const [draft, setDraft] = useState(urlQuery);
  // Keep the field in sync when the URL changes from outside (palette, back/forward).
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  if (syncedQuery !== urlQuery) {
    setSyncedQuery(urlQuery);
    setDraft(urlQuery);
  }

  const all = useMemo(
    () => (urlQuery.trim() ? searchContent(urlQuery, SEARCH_INDEX, { limit: 200 }) : []),
    [urlQuery],
  );
  const counts = useMemo(() => {
    const map = new Map<SearchEntryType, number>();
    for (const e of all) map.set(e.type, (map.get(e.type) ?? 0) + 1);
    return map;
  }, [all]);
  const results = type ? all.filter((e) => e.type === type) : all;

  const update = (next: { q?: string; type?: SearchEntryType | null }) => {
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        if (next.q !== undefined) {
          if (next.q.trim()) p.set('q', next.q.trim());
          else p.delete('q');
        }
        if (next.type !== undefined) {
          if (next.type) p.set('type', next.type);
          else p.delete('type');
        }
        return p;
      },
      { replace: true, preventScrollReset: true },
    );
  };

  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title={urlQuery ? `Search: ${urlQuery}` : 'Search'} />
      <PageHeader
        title="Search"
        description="Find calculators, simulations, library articles, subjects and pages."
      />

      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          update({ q: draft });
        }}
        className="flex max-w-2xl gap-2"
      >
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle"
          />
          <input
            type="search"
            value={draft}
            onChange={(e) => {
              setDraft(e.currentTarget.value);
              update({ q: e.currentTarget.value });
            }}
            placeholder="Search MechLab"
            aria-label="Search MechLab"
            className="h-11 w-full rounded-md border border-control bg-well pr-3 pl-9 text-[15px] text-fg transition-ui outline-none placeholder:text-fg-subtle hover:border-control-hover focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus touch:text-base"
          />
        </div>
      </form>

      {urlQuery.trim() ? (
        <>
          <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
            {[null, ...SEARCH_TYPE_ORDER].map((t) => {
              const count = t ? (counts.get(t) ?? 0) : all.length;
              if (t && count === 0) return null;
              return (
                <button
                  key={t ?? 'all'}
                  type="button"
                  aria-pressed={type === t}
                  onClick={() => update({ type: t })}
                  className={cn(
                    'touch-target flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-ui',
                    type === t
                      ? 'border-primary/50 bg-primary/12 text-fg'
                      : 'border-line-strong text-fg-muted hover:border-control hover:text-fg',
                  )}
                >
                  {t ? SEARCH_TYPE_LABELS[t] : 'All'}
                  <span className="font-mono text-xs text-fg-subtle tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>

          <p className="sr-only" aria-live="polite">
            {results.length} result{results.length === 1 ? '' : 's'}
          </p>

          {results.length === 0 ? (
            <NoResults query={urlQuery} onPick={(q) => update({ q, type: null })} />
          ) : (
            <ul className="flex max-w-3xl flex-col gap-2">
              {results.map((entry) => {
                const Icon = iconFor(entry);
                return (
                  <li key={entry.id}>
                    <Link
                      to={entry.path}
                      className="group flex items-center gap-4 rounded-lg border border-line surface-panel px-4 py-3 transition-ui hover:border-line-strong hover:bg-raised"
                    >
                      <span
                        aria-hidden="true"
                        className="flex size-9 shrink-0 items-center justify-center rounded-md border border-line bg-well text-fg-subtle group-hover:text-primary-fg"
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-sm font-medium text-fg">{entry.title}</span>
                          <span className="text-xs text-fg-subtle">
                            {SEARCH_TYPE_LABELS[entry.type].replace(/s$/, '')}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[13px] leading-5 text-fg-muted">
                          {entry.description}
                        </span>
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        className="size-4 shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      ) : (
        <div className="max-w-2xl">
          <p className="text-sm text-fg-muted">Try a topic or quantity:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {IDEAS.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => update({ q: idea })}
                className="touch-target h-8 rounded-md border border-line-strong bg-raised px-3 text-sm text-fg-muted transition-ui hover:border-control hover:text-fg"
              >
                {idea}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NoResults({ query, onPick }: { query: string; onPick: (q: string) => void }) {
  return (
    <div className="max-w-3xl rounded-xl border border-dashed border-line-strong px-6 py-12 text-center">
      <p className="text-sm font-medium text-fg">No results for “{query}”</p>
      <p className="mt-1 text-sm text-fg-muted">
        Every word has to match. Try fewer or more general words, such as:
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {IDEAS.slice(0, 4).map((idea) => (
          <button
            key={idea}
            type="button"
            onClick={() => onPick(idea)}
            className="touch-target h-8 rounded-md border border-line-strong bg-raised px-3 text-sm text-fg-muted transition-ui hover:border-control hover:text-fg"
          >
            {idea}
          </button>
        ))}
      </div>
    </div>
  );
}

import { ArrowRight, BookOpen, CircleCheck, Clock, History, Search, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { subjectIconFor } from '@/components/content/subjectIconMap';
import { PageTitle } from '@/components/layout/PageTitle';
import { PageHero } from '@/components/ui/PageHero';
import { ToneIcon } from '@/components/ui/ToneIcon';
import { subjectTone, toneVar } from '@/content/tones';
import { Reveal } from '@/components/ui/Reveal';
import { LIBRARY_SUBJECTS } from '@/content/catalog';
import { ARTICLE_INDEX, findArticleMeta, type ArticleMeta } from '@/content/library/registry';
import { normalize } from '@/content/search';
import { useRecent } from '@/hooks/useData';
import { cn } from '@/lib/cn';

const matches = (article: ArticleMeta, q: string) =>
  normalize([article.title, article.summary, ...article.keywords].join(' ')).includes(q);

export function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const requested = params.get('category');
  const category = LIBRARY_SUBJECTS.some((s) => s.slug === requested) ? requested : null;
  const recent = useRecent('articles', 100);
  const readSlugs = useMemo(() => new Set((recent.data ?? []).map((r) => r.slug)), [recent.data]);
  const continueReading = (recent.data ?? [])
    .slice(0, 3)
    .map((r) => findArticleMeta(r.slug))
    .filter((a): a is ArticleMeta => Boolean(a));

  const setCategory = (slug: string | null) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (slug) next.set('category', slug);
        else next.delete('category');
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  };

  const q = normalize(query);
  const groups = LIBRARY_SUBJECTS.filter((s) => !category || s.slug === category)
    .map((subject) => ({
      subject,
      articles: ARTICLE_INDEX.filter((a) => a.subject === subject.slug && (!q || matches(a, q))),
    }))
    .filter((g) => g.articles.length > 0);
  const total = groups.reduce((n, g) => n + g.articles.length, 0);

  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title="Learning library" />
      <PageHero
        eyebrow="Learn"
        icon={BookOpen}
        tone="teal"
        title="Learning library"
        description="Original articles that explain the idea, work an example, and link to the tools that put it to use."
        facts={[
          { label: 'Articles', value: ARTICLE_INDEX.length },
          { label: 'Subjects', value: LIBRARY_SUBJECTS.length },
          { label: 'Opened', value: `${readSlugs.size} / ${ARTICLE_INDEX.length}` },
        ]}
      />

      {continueReading.length ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-fg-subtle">
            <History aria-hidden="true" className="size-3.5" /> Recently opened
          </span>
          {continueReading.map((a) => (
            <Link
              key={a.slug}
              to={`/learn/${a.slug}`}
              className="touch-target rounded-full border border-line-strong bg-raised px-3 py-1 text-[13px] text-fg-muted transition-ui hover:border-control hover:text-fg"
            >
              {a.title}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            placeholder="Filter articles"
            aria-label="Filter articles"
            className="h-10 w-full rounded-md border border-control bg-well pr-3 pl-9 text-sm text-fg transition-ui outline-none placeholder:text-fg-subtle hover:border-control-hover focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus touch:text-base"
          />
        </div>
        <div role="group" aria-label="Filter by subject" className="flex flex-wrap gap-2">
          {[{ slug: null as string | null, name: 'All subjects' }, ...LIBRARY_SUBJECTS].map((s) => (
            <button
              key={s.slug ?? 'all'}
              type="button"
              aria-pressed={category === s.slug}
              onClick={() => setCategory(s.slug)}
              className={cn(
                'touch-target h-8 rounded-full border px-3 text-[13px] font-medium transition-ui',
                category === s.slug
                  ? 'border-primary/50 bg-primary/12 text-fg'
                  : 'border-line-strong text-fg-muted hover:border-control hover:text-fg',
              )}
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {total} article{total === 1 ? '' : 's'} shown
      </p>

      {total === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong px-6 py-14 text-center">
          <p className="text-sm font-medium text-fg">No articles match “{query}”</p>
          <p className="mt-1 text-sm text-fg-muted">
            Try a topic such as “friction”, “entropy” or “gears”.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory(null);
            }}
            className="touch-target mt-4 inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-raised px-3 py-1.5 text-sm text-fg-muted transition-ui hover:text-fg"
          >
            <X aria-hidden="true" className="size-3.5" /> Clear filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {groups.map(({ subject, articles }) => {
            return (
              <section key={subject.slug} aria-labelledby={`subject-${subject.slug}`}>
                <div className="mb-4 flex items-start gap-3">
                  <ToneIcon
                    icon={subjectIconFor(subject.slug)}
                    tone={subjectTone(subject.slug)}
                    size="sm"
                  />
                  <div>
                    <h2 id={`subject-${subject.slug}`} className="text-base font-semibold text-fg">
                      {subject.name}
                    </h2>
                    <p className="text-sm text-fg-muted">{subject.summary}</p>
                  </div>
                </div>
                <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {articles.map((article, i) => (
                    <Reveal as="li" key={article.slug} delay={(i % 3) * 60}>
                      <ArticleCard article={article} read={readSlugs.has(article.slug)} />
                    </Reveal>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ArticleCard({ article, read }: { article: ArticleMeta; read: boolean }) {
  return (
    <Link
      to={`/learn/${article.slug}`}
      className="group card-tone flex h-full flex-col rounded-xl border border-line surface-panel p-5"
      style={{ '--tone': toneVar(subjectTone(article.subject)) } as CSSProperties}
    >
      <h3 className="text-[15px] leading-6 font-semibold text-balance text-fg">{article.title}</h3>
      <p className="mt-1.5 flex-1 text-sm leading-6 text-fg-muted">{article.summary}</p>
      <div className="mt-4 flex items-center justify-between gap-3 text-xs text-fg-subtle">
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Clock aria-hidden="true" className="size-3.5" />
            {article.readingMinutes} min read
          </span>
          {read ? (
            <span className="flex items-center gap-1 text-success">
              <CircleCheck aria-hidden="true" className="size-3.5" /> Opened
            </span>
          ) : null}
        </span>
        <span className="flex items-center gap-1 font-medium text-(--tone)">
          Read
          <ArrowRight
            aria-hidden="true"
            className="size-3.5 transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}

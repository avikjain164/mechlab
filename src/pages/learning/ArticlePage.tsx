import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  ListChecks,
  Sigma,
  Wrench,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link, useLoaderData } from 'react-router';
import { RelatedLinks } from '@/components/content/RelatedLinks';
import { SubjectIcon } from '@/components/content/SubjectIcon';
import { PageTitle } from '@/components/layout/PageTitle';
import { ArticleBlocks } from '@/components/learning/ArticleBody';
import { ArticleDiagram } from '@/components/learning/ArticleDiagram';
import { KnowledgeCheck } from '@/components/learning/KnowledgeCheck';
import { Tex } from '@/components/math/Tex';
import { LIBRARY_SUBJECTS } from '@/content/catalog';
import { ARTICLE_INDEX } from '@/content/library/registry';
import type { Article } from '@/content/library/types';
import { useActivity } from '@/hooks/useData';
import { cn } from '@/lib/cn';
import { NotFoundContent } from '@/pages/NotFoundPage';
import type { articleLoader } from './articleLoader';

export function ArticlePage() {
  const { article } = useLoaderData<typeof articleLoader>();
  if (!article) return <NotFoundContent />;
  return <ArticleView key={article.slug} article={article} />;
}

interface TocEntry {
  id: string;
  label: string;
}

function ArticleView({ article }: { article: Article }) {
  const articleRef = useRef<HTMLElement>(null);
  const subject = LIBRARY_SUBJECTS.find((s) => s.slug === article.subject);
  const position = ARTICLE_INDEX.findIndex((a) => a.slug === article.slug);
  const previous = position > 0 ? ARTICLE_INDEX[position - 1] : undefined;
  const next = position >= 0 ? ARTICLE_INDEX[position + 1] : undefined;

  const toc: TocEntry[] = [
    ...article.sections.map((s) => ({ id: s.id, label: s.heading })),
    { id: 'key-equations', label: 'Key equations' },
    { id: 'applications', label: 'Where it’s used' },
    { id: 'check', label: 'Check your understanding' },
  ];

  useRecordView(article.slug);

  return (
    <>
      <PageTitle title={article.title} />
      <ReadingProgress targetRef={articleRef} />
      <div className="container-app py-6 sm:py-8">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex min-w-0 items-center gap-1.5 text-sm text-fg-subtle">
            <li>
              <Link to="/learn" className="rounded-sm transition-ui hover:text-fg">
                Library
              </Link>
            </li>
            {subject ? (
              <>
                <li aria-hidden="true">
                  <ChevronRight className="size-3.5" />
                </li>
                <li className="shrink-0">
                  <Link
                    to={`/learn?category=${subject.slug}`}
                    className="rounded-sm transition-ui hover:text-fg"
                  >
                    {subject.name}
                  </Link>
                </li>
              </>
            ) : null}
            <li aria-hidden="true" className="hidden sm:block">
              <ChevronRight className="size-3.5" />
            </li>
            <li aria-current="page" className="hidden min-w-0 truncate text-fg-muted sm:block">
              {article.title}
            </li>
          </ol>
        </nav>

        <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_16rem]">
          <article ref={articleRef} aria-labelledby="article-title" className="min-w-0">
            <div className="max-w-[46rem]">
              <header className="border-b border-line pb-8">
                {subject ? (
                  <p className="flex items-center gap-2 text-[13px] font-medium text-accent">
                    <SubjectIcon slug={article.subject} className="size-4" />
                    {subject.name}
                  </p>
                ) : null}
                <h1
                  id="article-title"
                  className="mt-3 text-[1.875rem] leading-tight font-semibold tracking-[-0.02em] text-balance text-fg sm:text-4xl"
                >
                  {article.title}
                </h1>
                <p className="mt-4 text-base leading-7 text-fg-muted sm:text-lg sm:leading-8">
                  {article.summary}
                </p>
                <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-fg-subtle">
                  <li className="flex items-center gap-1.5">
                    <Clock aria-hidden="true" className="size-3.5" />
                    {article.readingMinutes} min read
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Sigma aria-hidden="true" className="size-3.5" />
                    {article.equations.length} key equations
                  </li>
                  <li className="flex items-center gap-1.5">
                    <ListChecks aria-hidden="true" className="size-3.5" />
                    {article.quiz.length}-question check
                  </li>
                </ul>
              </header>

              <MobileContents entries={toc} />

              <div className="mt-8 flex flex-col gap-12">
                {article.sections.map((section, i) => (
                  <section key={section.id} aria-labelledby={section.id}>
                    <h2
                      id={section.id}
                      className="mb-4 scroll-mt-24 text-xl font-semibold tracking-[-0.01em] text-balance text-fg"
                    >
                      {section.heading}
                    </h2>
                    <ArticleBlocks blocks={section.blocks} />
                    {i === 0 ? (
                      <figure className="mt-8 overflow-hidden rounded-xl border border-line surface-panel">
                        <div className="p-4 sm:p-6">
                          <ArticleDiagram diagramKey={article.diagram.key} />
                        </div>
                        <figcaption className="border-t border-line bg-well/50 px-4 py-3 text-sm leading-6 text-fg-muted sm:px-6">
                          <span className="font-medium text-fg">Figure 1. </span>
                          {article.diagram.caption}
                        </figcaption>
                      </figure>
                    ) : null}
                  </section>
                ))}

                <section aria-labelledby="key-equations">
                  <SectionHeading id="key-equations" icon={<Sigma />}>
                    Key equations
                  </SectionHeading>
                  <dl className="divide-y divide-line overflow-hidden rounded-xl border border-line surface-panel">
                    {article.equations.map((eq) => (
                      <div
                        key={eq.name}
                        className="grid gap-x-6 gap-y-2 px-4 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:px-5"
                      >
                        <dt className="text-sm font-medium text-fg">{eq.name}</dt>
                        <dd className="min-w-0">
                          <div className="overflow-x-auto overflow-y-hidden py-0.5">
                            <Tex
                              tex={`\\displaystyle ${eq.tex}`}
                              className="text-[1.05rem] text-fg"
                            />
                          </div>
                          <p className="mt-1.5 text-xs leading-5 text-fg-subtle">{eq.where}</p>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section aria-labelledby="applications">
                  <SectionHeading id="applications" icon={<Wrench />}>
                    Where it’s used
                  </SectionHeading>
                  <ul className="grid gap-4 sm:grid-cols-3">
                    {article.applications.map((app) => (
                      <li
                        key={app.title}
                        className="relative overflow-hidden rounded-xl border border-line surface-panel p-4"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-primary/70 to-transparent"
                        />
                        <h3 className="text-sm font-semibold text-fg">{app.title}</h3>
                        <p className="mt-1.5 text-sm leading-6 text-fg-muted">{app.text}</p>
                      </li>
                    ))}
                  </ul>
                </section>

                <section aria-labelledby="check">
                  <SectionHeading id="check" icon={<ListChecks />}>
                    Check your understanding
                  </SectionHeading>
                  <KnowledgeCheck questions={article.quiz} articleSlug={article.slug} />
                </section>
              </div>
            </div>

            <div className="mt-12 grid max-w-[46rem] gap-6">
              <RelatedLinks
                calculators={article.related.calculators}
                simulations={article.related.simulations}
                articles={article.related.articles}
                title="Put it to work"
              />
              <nav aria-label="More articles" className="grid gap-3 sm:grid-cols-2">
                {previous ? (
                  <Link
                    to={`/learn/${previous.slug}`}
                    className="group flex card-interactive flex-col rounded-xl border border-line surface-panel p-4"
                  >
                    <span className="flex items-center gap-1.5 text-xs text-fg-subtle">
                      <ArrowLeft
                        aria-hidden="true"
                        className="size-3.5 transition-transform group-hover:-translate-x-0.5"
                      />
                      Previous article
                    </span>
                    <span className="mt-1 text-sm font-medium text-fg">{previous.title}</span>
                  </Link>
                ) : (
                  <span className="hidden sm:block" />
                )}
                {next ? (
                  <Link
                    to={`/learn/${next.slug}`}
                    className="group flex card-interactive flex-col items-end rounded-xl border border-line surface-panel p-4 text-right"
                  >
                    <span className="flex items-center gap-1.5 text-xs text-fg-subtle">
                      Next article
                      <ArrowRight
                        aria-hidden="true"
                        className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      />
                    </span>
                    <span className="mt-1 text-sm font-medium text-fg">{next.title}</span>
                  </Link>
                ) : (
                  <Link
                    to="/learn"
                    className="group flex card-interactive flex-col items-end rounded-xl border border-line surface-panel p-4 text-right"
                  >
                    <span className="flex items-center gap-1.5 text-xs text-fg-subtle">
                      Library
                      <BookOpen aria-hidden="true" className="size-3.5" />
                    </span>
                    <span className="mt-1 text-sm font-medium text-fg">All articles</span>
                  </Link>
                )}
              </nav>
            </div>
          </article>

          <aside aria-label="On this page" className="hidden xl:block">
            <div className="sticky top-24">
              <Contents entries={toc} />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

function SectionHeading({
  id,
  icon,
  children,
}: {
  id: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className="mb-4 flex scroll-mt-24 items-center gap-2.5 text-xl font-semibold tracking-[-0.01em] text-fg"
    >
      <span
        aria-hidden="true"
        className="flex size-7 items-center justify-center rounded-md border border-line-strong bg-well text-accent [&_svg]:size-4"
      >
        {icon}
      </span>
      {children}
    </h2>
  );
}

/** Records one article view per visit (the ref survives StrictMode's double effect). */
function useRecordView(slug: string) {
  const activity = useActivity();
  const recorded = useRef<string | null>(null);
  useEffect(() => {
    if (recorded.current === slug) return;
    recorded.current = slug;
    void activity.articleView(slug);
  }, [activity, slug]);
}

/** Thin bar under the top bar showing how far through the article the reader is. */
function ReadingProgress({ targetRef }: { targetRef: RefObject<HTMLElement | null> }) {
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = targetRef.current;
      const bar = barRef.current;
      if (!el || !bar) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight * 0.6;
      const progress = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 1;
      bar.style.transform = `scaleX(${progress})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [targetRef]);

  return (
    <div aria-hidden="true" className="sticky top-[57px] z-10 h-0.5 bg-transparent">
      <div
        ref={barRef}
        className="h-full origin-left bg-linear-to-r from-primary to-accent"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

/** The id of the last heading that has scrolled past the top bar. */
function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join('|');
  useEffect(() => {
    const list = key.split('|');
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: string | null = null;
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 120) current = id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
    };
  }, [key]);
  return active;
}

function Contents({ entries }: { entries: TocEntry[] }) {
  const active = useActiveHeading(entries.map((e) => e.id));
  return (
    <div>
      <p className="mb-3 eyebrow">On this page</p>
      <ol className="flex flex-col border-l border-line">
        {entries.map((entry) => {
          const isActive = entry.id === active;
          return (
            <li key={entry.id}>
              <a
                href={`#${entry.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  '-ml-px block border-l py-1.5 pl-4 text-[13px] leading-5 transition-ui',
                  isActive
                    ? 'border-primary font-medium text-fg'
                    : 'border-transparent text-fg-subtle hover:border-control hover:text-fg',
                )}
              >
                {entry.label}
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function MobileContents({ entries }: { entries: TocEntry[] }) {
  return (
    <details className="group mt-6 rounded-lg border border-line surface-panel xl:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-fg [&::-webkit-details-marker]:hidden">
        On this page
        <ChevronRight
          aria-hidden="true"
          className="size-4 text-fg-subtle transition-transform group-open:rotate-90"
        />
      </summary>
      <ol className="flex flex-col gap-0.5 border-t border-line px-2 py-2">
        {entries.map((entry) => (
          <li key={entry.id}>
            <a
              href={`#${entry.id}`}
              className="block rounded-md px-2 py-2 text-sm text-fg-muted transition-ui hover:bg-raised hover:text-fg"
            >
              {entry.label}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}

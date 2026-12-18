import { Activity, BookOpen, Calculator, ChevronRight, GraduationCap } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ButtonLink } from '@/components/ui/Button';
import { Panel, PanelBody, PanelHeader } from '@/components/ui/Panel';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { CALCULATORS, LIBRARY_SUBJECTS, SIMULATIONS } from '@/content/catalog';
import { ARTICLE_INDEX, findArticleMeta } from '@/content/library/registry';
import { DifficultyBadge } from '@/components/challenges/DifficultyBadge';
import { dailyChallenge } from '@/content/challenges/daily';
import { POINTS } from '@/content/challenges/types';
import { useChallengeProgress, useRecent, useSavedSimulations } from '@/hooks/useData';
import { RichText } from '@/components/learning/RichText';
import { relativeTime } from '@/lib/time';

/** Recently used calculators, recently viewed articles and saved simulations in one panel. */
export function ActivityPanel() {
  const calculators = useRecent('calculators', 5);
  const articles = useRecent('articles', 5);
  const simulations = useSavedSimulations();

  const calcItems: ActivityRow[] = (calculators.data ?? []).flatMap((u) => {
    const meta = CALCULATORS.find((c) => c.slug === u.slug);
    return meta
      ? [
          {
            key: u.slug,
            title: meta.name,
            meta: `${u.count} ${u.count === 1 ? 'run' : 'runs'} · ${relativeTime(u.lastUsedAt)}`,
            to: `/calculators/${u.slug}`,
          },
        ]
      : [];
  });
  const articleItems: ActivityRow[] = (articles.data ?? []).flatMap((u) => {
    const meta = findArticleMeta(u.slug);
    return meta
      ? [
          {
            key: u.slug,
            title: meta.title,
            meta: `Viewed ${relativeTime(u.lastUsedAt)}`,
            to: `/learn/${u.slug}`,
          },
        ]
      : [];
  });
  const simItems: ActivityRow[] = (simulations.data ?? []).slice(0, 5).map((s) => ({
    key: s.id,
    title: s.title,
    meta: `${SIMULATIONS.find((x) => x.slug === s.simulationSlug)?.name ?? 'Simulation'} · ${relativeTime(s.createdAt)}`,
    to: `/simulations/${s.simulationSlug}?${new URLSearchParams(Object.entries(s.params).map(([k, v]) => [k, String(v)])).toString()}`,
  }));

  return (
    <Panel aria-labelledby="activity-heading">
      <Tabs defaultValue="calculators">
        <PanelHeader
          id="activity-heading"
          title="Your activity"
          description="Recently used tools and saved work."
          className="flex-col sm:flex-row"
          actions={
            <TabsList variant="segmented" aria-label="Activity type">
              <TabsTrigger variant="segmented" value="calculators">
                Calculators
              </TabsTrigger>
              <TabsTrigger variant="segmented" value="articles">
                Articles
              </TabsTrigger>
              <TabsTrigger variant="segmented" value="simulations">
                Saved simulations
              </TabsTrigger>
            </TabsList>
          }
        />
        <TabsContent value="calculators">
          <ActivityList
            loading={calculators.isPending}
            items={calcItems}
            empty={
              <EmptyState
                compact
                icon={<Calculator />}
                title="No calculations yet"
                description="Calculators you use appear here, so you can get back to them quickly."
                action={
                  <ButtonLink to="/calculators" variant="secondary" size="sm">
                    Browse calculators
                  </ButtonLink>
                }
              />
            }
          />
        </TabsContent>
        <TabsContent value="articles">
          <ActivityList
            loading={articles.isPending}
            items={articleItems}
            empty={
              <EmptyState
                compact
                icon={<BookOpen />}
                title="No articles viewed yet"
                description="Articles you read appear here so you can pick up where you left off."
                action={
                  <ButtonLink to="/learn" variant="secondary" size="sm">
                    Open the library
                  </ButtonLink>
                }
              />
            }
          />
        </TabsContent>
        <TabsContent value="simulations">
          <ActivityList
            loading={simulations.isPending}
            items={simItems}
            empty={
              <EmptyState
                compact
                icon={<Activity />}
                title="No saved simulations"
                description="Save a simulation setup to reopen it with the same parameters later."
                action={
                  <ButtonLink to="/simulations" variant="secondary" size="sm">
                    Explore simulations
                  </ButtonLink>
                }
              />
            }
          />
        </TabsContent>
      </Tabs>
    </Panel>
  );
}

interface ActivityRow {
  key: string;
  title: string;
  meta: string;
  to: string;
}

function ActivityList({
  loading,
  items,
  empty,
}: {
  loading: boolean;
  items: ActivityRow[];
  empty: ReactNode;
}) {
  if (loading) {
    return (
      <div className="flex flex-col gap-3 p-5">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }
  if (!items.length) return <>{empty}</>;
  return (
    <ul className="mt-4 divide-y divide-line border-t border-line">
      {items.map((item) => (
        <li key={item.key}>
          <Link
            to={item.to}
            className="group flex items-center justify-between gap-3 px-4 py-3 transition-ui hover:bg-raised sm:px-5"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-fg">{item.title}</span>
              <span className="block text-xs text-fg-subtle">{item.meta}</span>
            </span>
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function DailyChallengePanel() {
  const c = dailyChallenge();
  const progress = useChallengeProgress();
  const done = progress.data?.some((p) => p.challengeId === c.id && p.completed);
  return (
    <Panel aria-labelledby="daily-heading" className="relative overflow-hidden">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-hue-orange to-transparent"
      />
      <PanelHeader
        id="daily-heading"
        title="Daily challenge"
        description="A new pick every day (UTC)."
      />
      <PanelBody className="pt-3">
        <p className="text-[15px] font-semibold text-fg">{c.title}</p>
        <p className="mt-1 line-clamp-3 text-sm text-fg-muted">
          <RichText text={c.prompt} />
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <DifficultyBadge difficulty={c.difficulty} />
          <span className="font-mono text-xs text-fg-subtle">{POINTS[c.difficulty]} pts</span>
          {done ? <span className="text-xs font-medium text-success">Solved</span> : null}
        </div>
        <ButtonLink
          to={`/challenges/${c.id}`}
          size="sm"
          variant={done ? 'secondary' : 'primary'}
          className="mt-4 w-full"
        >
          {done ? 'Review solution' : 'Solve today’s challenge'}
        </ButtonLink>
      </PanelBody>
    </Panel>
  );
}

/** Articles opened per subject (real activity from the current data store). */
export function LearningProgressPanel() {
  const recent = useRecent('articles', 100);
  const opened = new Set((recent.data ?? []).map((r) => r.slug));
  const rows = LIBRARY_SUBJECTS.map((subject) => {
    const articles = ARTICLE_INDEX.filter((a) => a.subject === subject.slug);
    return {
      subject,
      total: articles.length,
      done: articles.filter((a) => opened.has(a.slug)).length,
    };
  });

  return (
    <Panel aria-labelledby="progress-heading">
      <PanelHeader
        id="progress-heading"
        title="Learning progress"
        description={opened.size ? 'Library articles opened, by subject.' : undefined}
        actions={
          opened.size ? (
            <span className="text-xs text-fg-muted tabular-nums">
              {opened.size} / {ARTICLE_INDEX.length}
            </span>
          ) : null
        }
      />
      {recent.isPending ? (
        <PanelBody className="flex flex-col gap-3 pt-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-6" />
          ))}
        </PanelBody>
      ) : opened.size === 0 ? (
        <EmptyState
          compact
          icon={<GraduationCap />}
          title="No articles opened yet"
          description="Progress across the six subjects fills in as you read library articles."
          action={
            <ButtonLink to="/learn" variant="secondary" size="sm">
              Browse the library
            </ButtonLink>
          }
        />
      ) : (
        <PanelBody className="pt-3">
          <ul className="flex flex-col gap-3">
            {rows.map(({ subject, total, done }) => (
              <li key={subject.slug}>
                <Link
                  to={`/learn?category=${subject.slug}`}
                  className="group -mx-2 block rounded-md px-2 py-1 transition-ui hover:bg-raised"
                >
                  <span className="flex items-center justify-between gap-3 text-sm">
                    <span className="truncate text-fg-muted group-hover:text-fg">
                      {subject.name}
                    </span>
                    <span className="shrink-0 text-xs text-fg-subtle tabular-nums">
                      {done} of {total}
                    </span>
                  </span>
                  <span
                    role="meter"
                    aria-label={`${subject.name}: ${done} of ${total} articles opened`}
                    aria-valuemin={0}
                    aria-valuemax={total}
                    aria-valuenow={done}
                    className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-well"
                  >
                    <span
                      className="block h-full rounded-full bg-primary transition-[width] duration-500"
                      style={{ width: `${(done / total) * 100}%` }}
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </PanelBody>
      )}
    </Panel>
  );
}

const RECOMMENDED = [
  { kind: 'Calculator', title: 'Projectile Motion', to: '/calculators/projectile-motion' },
  { kind: 'Library', title: 'Classical Mechanics', to: '/learn?category=classical-mechanics' },
  { kind: 'Simulation', title: 'Gear Train', to: '/simulations/gears' },
  { kind: 'Simulation', title: 'Inclined Plane', to: '/simulations/inclined-plane' },
];

/** Curated starting path. Not personalized yet, and labeled as such. */
export function RecommendedPanel() {
  return (
    <Panel aria-labelledby="recommended-heading">
      <PanelHeader
        id="recommended-heading"
        title="Recommended topics"
        description="A starting path for new users."
      />
      <PanelBody className="pt-3">
        <ul className="-mx-2 flex flex-col">
          {RECOMMENDED.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="group flex items-center justify-between gap-3 rounded-md px-2 py-2 transition-ui hover:bg-raised"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-fg">{item.title}</span>
                  <span className="block text-xs text-fg-muted">{item.kind}</span>
                </span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-fg-subtle group-hover:text-fg"
                />
              </Link>
            </li>
          ))}
        </ul>
      </PanelBody>
    </Panel>
  );
}

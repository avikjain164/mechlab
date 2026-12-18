import {
  ArrowRight,
  CalendarDays,
  CircleCheck,
  Hash,
  ListChecks,
  Search,
  Target,
  X,
} from 'lucide-react';
import { useMemo, useState, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router';
import { PageTitle } from '@/components/layout/PageTitle';
import { ButtonLink } from '@/components/ui/Button';
import { PageHero } from '@/components/ui/PageHero';
import { ToneTag } from '@/components/ui/ToneIcon';
import { LIBRARY_SUBJECTS } from '@/content/catalog';
import { CHALLENGES } from '@/content/challenges/catalog';
import { dailyChallenge } from '@/content/challenges/daily';
import { DifficultyBadge } from '@/components/challenges/DifficultyBadge';
import {
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  POINTS,
  type Challenge,
  type Difficulty,
} from '@/content/challenges/types';
import { normalize } from '@/content/search';
import { subjectTone, toneVar } from '@/content/tones';
import { useRepository } from '@/contexts/repository-context';
import { useChallengeProgress } from '@/hooks/useData';
import { RichText } from '@/components/learning/RichText';
import { cn } from '@/lib/cn';
import type { ChallengeProgressItem } from '@/services/data/types';

const subjectName = (slug: string) => LIBRARY_SUBJECTS.find((s) => s.slug === slug)?.name ?? slug;

type Status = 'all' | 'open' | 'solved';

export function ChallengesPage() {
  const repo = useRepository();
  const progress = useChallengeProgress();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const subject = LIBRARY_SUBJECTS.some((s) => s.slug === params.get('subject'))
    ? params.get('subject')
    : null;
  const difficulty = DIFFICULTIES.includes(params.get('difficulty') as Difficulty)
    ? (params.get('difficulty') as Difficulty)
    : null;
  const status = (
    ['open', 'solved'].includes(params.get('status') ?? '') ? params.get('status') : 'all'
  ) as Status;

  const byId = useMemo(
    () => new Map((progress.data ?? []).map((p) => [p.challengeId, p])),
    [progress.data],
  );
  const solved = CHALLENGES.filter((c) => byId.get(c.id)?.completed).length;
  const points = (progress.data ?? []).reduce((n, p) => n + p.pointsAwarded, 0);
  const maxPoints = CHALLENGES.reduce((n, c) => n + POINTS[c.difficulty], 0);
  const daily = dailyChallenge();

  const setParam = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  const q = normalize(query);
  const list = CHALLENGES.filter((c) => {
    if (subject && c.subject !== subject) return false;
    if (difficulty && c.difficulty !== difficulty) return false;
    const done = byId.get(c.id)?.completed ?? false;
    if (status === 'open' && done) return false;
    if (status === 'solved' && !done) return false;
    return (
      !q ||
      normalize(`${c.title} $<RichText text={c.prompt} /> ${subjectName(c.subject)}`).includes(q)
    );
  });

  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title="Challenges" />
      <PageHero
        eyebrow="Learn"
        icon={Target}
        tone="orange"
        title="Challenges"
        description="Verified engineering problems with worked solutions. Points are awarded once per challenge, and revealing a solution first means it earns none."
        facts={[
          { label: 'Solved', value: `${solved} / ${CHALLENGES.length}` },
          { label: 'Points', value: repo.mode === 'guest' ? '—' : `${points} / ${maxPoints}` },
          {
            label: 'Points per level',
            value: `${POINTS.beginner} · ${POINTS.intermediate} · ${POINTS.advanced}`,
          },
        ]}
      />

      {repo.mode === 'guest' ? (
        <p className="rounded-lg border border-line bg-raised/50 px-4 py-3 text-sm text-fg-muted">
          You can check answers while signed out, but nothing is recorded.{' '}
          <Link
            to="/login?next=/challenges"
            className="font-medium text-primary-fg hover:underline"
          >
            Sign in
          </Link>{' '}
          to earn points and keep your progress.
        </p>
      ) : null}

      <DailyCard challenge={daily} progress={byId.get(daily.id)} />

      <div className="flex flex-col gap-3">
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
              placeholder="Filter challenges"
              aria-label="Filter challenges"
              className="h-10 w-full rounded-md border border-control bg-well pr-3 pl-9 text-sm text-fg transition-ui outline-none placeholder:text-fg-subtle hover:border-control-hover focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus touch:text-base"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <ChipGroup
              label="Difficulty"
              value={difficulty}
              options={[
                { id: null, label: 'All levels' },
                ...DIFFICULTIES.map((d) => ({ id: d, label: DIFFICULTY_LABELS[d] })),
              ]}
              onChange={(v) => setParam('difficulty', v)}
            />
            <ChipGroup
              label="Status"
              value={status === 'all' ? null : status}
              options={[
                { id: null, label: 'Any status' },
                { id: 'open', label: 'Unsolved' },
                { id: 'solved', label: 'Solved' },
              ]}
              onChange={(v) => setParam('status', v)}
            />
          </div>
        </div>
        <ChipGroup
          label="Subject"
          value={subject}
          options={[
            { id: null, label: 'All subjects' },
            ...LIBRARY_SUBJECTS.map((s) => ({ id: s.slug, label: s.name })),
          ]}
          onChange={(v) => setParam('subject', v)}
        />
      </div>

      <p className="sr-only" aria-live="polite">
        {list.length} challenge{list.length === 1 ? '' : 's'} shown
      </p>

      {list.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong px-6 py-14 text-center">
          <p className="text-sm font-medium text-fg">No challenges match these filters</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setParams(new URLSearchParams(), { replace: true });
            }}
            className="touch-target mt-4 inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-raised px-3 py-1.5 text-sm text-fg-muted transition-ui hover:text-fg"
          >
            <X aria-hidden="true" className="size-3.5" /> Clear filters
          </button>
        </div>
      ) : (
        <ul className="overflow-hidden rounded-xl border border-line surface-panel">
          {list.map((c, i) => (
            <li key={c.id} className={cn(i > 0 && 'border-t border-line')}>
              <ChallengeRow challenge={c} progress={byId.get(c.id)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ChipGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | null;
  options: { id: T | null; label: string }[];
  onChange: (v: T | null) => void;
}) {
  return (
    <div
      role="group"
      aria-label={`Filter by ${label.toLowerCase()}`}
      className="flex flex-wrap gap-2"
    >
      {options.map((o) => (
        <button
          key={o.id ?? 'all'}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            'touch-target h-8 rounded-full border px-3 text-[13px] font-medium transition-ui',
            value === o.id
              ? 'border-hue-orange/50 bg-hue-orange/12 text-fg'
              : 'border-line-strong text-fg-muted hover:border-control hover:text-fg',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function StatusIcon({ progress }: { progress: ChallengeProgressItem | undefined }) {
  if (progress?.completed)
    return (
      <span className="flex items-center gap-1 text-xs font-medium text-success">
        <CircleCheck aria-hidden="true" className="size-4" /> Solved
      </span>
    );
  if (progress?.attempts)
    return (
      <span className="text-xs text-fg-subtle">
        {progress.attempts} attempt{progress.attempts === 1 ? '' : 's'}
      </span>
    );
  return null;
}

function ChallengeRow({
  challenge: c,
  progress,
}: {
  challenge: Challenge;
  progress: ChallengeProgressItem | undefined;
}) {
  return (
    <Link
      to={`/challenges/${c.id}`}
      className="group flex flex-col gap-2 px-4 py-4 transition-ui hover:bg-raised/60 sm:flex-row sm:items-center sm:gap-4 sm:px-5"
    >
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-[15px] font-medium text-fg">{c.title}</span>
          <StatusIcon progress={progress} />
        </span>
        <span className="mt-1 line-clamp-1 block text-sm text-fg-muted">
          <RichText text={c.prompt} />
        </span>
      </span>
      <span className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
        <ToneTag tone={subjectTone(c.subject)}>{subjectName(c.subject)}</ToneTag>
        <span className="inline-flex items-center gap-1 rounded-full border border-line-strong px-2 py-0.5 text-xs text-fg-muted">
          {c.type === 'numeric' ? (
            <Hash aria-hidden="true" className="size-3" />
          ) : (
            <ListChecks aria-hidden="true" className="size-3" />
          )}
          {c.type === 'numeric' ? 'Numeric' : 'Multiple choice'}
        </span>
        <DifficultyBadge difficulty={c.difficulty} />
        <span className="w-14 text-right font-mono text-sm text-fg tabular-nums">
          {POINTS[c.difficulty]} pts
        </span>
        <ArrowRight
          aria-hidden="true"
          className="hidden size-4 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg sm:block"
        />
      </span>
    </Link>
  );
}

function DailyCard({
  challenge: c,
  progress,
}: {
  challenge: Challenge;
  progress: ChallengeProgressItem | undefined;
}) {
  return (
    <section
      aria-labelledby="daily-title"
      style={{ '--tone': toneVar('orange') } as CSSProperties}
      className="relative overflow-hidden rounded-xl border border-hue-orange/30 bg-linear-to-r from-hue-orange/12 via-panel to-panel p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-hue-orange uppercase">
            <CalendarDays aria-hidden="true" className="size-4" /> Today’s challenge
          </p>
          <h2 id="daily-title" className="mt-2 text-lg font-semibold text-fg">
            {c.title}
          </h2>
          <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-fg-muted">
            <RichText text={c.prompt} />
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <ToneTag tone={subjectTone(c.subject)}>{subjectName(c.subject)}</ToneTag>
            <DifficultyBadge difficulty={c.difficulty} />
            <StatusIcon progress={progress} />
          </div>
        </div>
        <ButtonLink
          to={`/challenges/${c.id}`}
          trailingIcon={<ArrowRight aria-hidden="true" />}
          className="shrink-0"
        >
          {progress?.completed ? 'Review' : 'Solve it'}
        </ButtonLink>
      </div>
      <p className="mt-4 text-xs text-fg-subtle">
        A new pick every day (UTC). Same points as any other challenge.
      </p>
    </section>
  );
}

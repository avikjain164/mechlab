import {
  ArrowRight,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Eye,
  Lightbulb,
  Trophy,
} from 'lucide-react';
import { useId, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { DifficultyBadge } from '@/components/challenges/DifficultyBadge';
import { RelatedLinks } from '@/components/content/RelatedLinks';
import { PageTitle } from '@/components/layout/PageTitle';
import { RichText } from '@/components/learning/RichText';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { Dialog, DialogClose, DialogContent, DialogHeader } from '@/components/ui/Dialog';
import { Panel } from '@/components/ui/Panel';
import { ToneTag } from '@/components/ui/ToneIcon';
import { LIBRARY_SUBJECTS } from '@/content/catalog';
import { CHALLENGES, findChallenge } from '@/content/challenges/catalog';
import { POINTS, type Challenge } from '@/content/challenges/types';
import { subjectTone } from '@/content/tones';
import { useRepository } from '@/contexts/repository-context';
import { useChallengeProgress, useRevealSolution, useSubmitChallenge } from '@/hooks/useData';
import { cn } from '@/lib/cn';
import { parseNumber } from '@/lib/parseNumber';
import { NotFoundContent } from '@/pages/NotFoundPage';
import type { ChallengeSubmission, RevealedSolution } from '@/services/data/types';

export function ChallengePage() {
  const { id = '' } = useParams();
  const challenge = findChallenge(id);
  if (!challenge) return <NotFoundContent />;
  return <ChallengeView key={challenge.id} challenge={challenge} />;
}

function ChallengeView({ challenge: c }: { challenge: Challenge }) {
  const repo = useRepository();
  const progressQuery = useChallengeProgress();
  const progress = progressQuery.data?.find((p) => p.challengeId === c.id);
  const submit = useSubmitChallenge();
  const reveal = useRevealSolution();
  const [choice, setChoice] = useState<string | null>(null);
  const [value, setValue] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [result, setResult] = useState<ChallengeSubmission | null>(null);
  const [solution, setSolution] = useState<RevealedSolution | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const errorId = useId();

  const subject = LIBRARY_SUBJECTS.find((s) => s.slug === c.subject);
  const index = CHALLENGES.findIndex((x) => x.id === c.id);
  const next = CHALLENGES[(index + 1) % CHALLENGES.length]!;
  const solvedBefore = progress?.completed ?? false;
  const solvedNow = result?.correct ?? false;
  const shownSolution =
    solution ??
    (result?.correct && result.explanation
      ? { explanation: result.explanation, correctAnswer: result.correctAnswer ?? '' }
      : null);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    let answer;
    if (c.type === 'multiple-choice') {
      if (!choice) return setInputError('Choose an answer, then check it.');
      answer = { optionId: choice };
    } else {
      const parsed = parseNumber(value);
      if (!parsed.ok)
        return setInputError(
          parsed.reason === 'empty' ? 'Enter a number.' : 'Enter a number, such as 12.5 or 1.2e3.',
        );
      answer = { value: parsed.value };
    }
    setInputError(null);
    try {
      setResult(await submit.mutateAsync({ id: c.id, answer }));
      requestAnimationFrame(() => feedbackRef.current?.focus());
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const doReveal = async () => {
    setConfirmOpen(false);
    try {
      setSolution(await reveal.mutateAsync(c.id));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="container-app py-6 sm:py-8">
      <PageTitle title={c.title} />
      <nav aria-label="Breadcrumb" className="mb-5">
        <ol className="flex items-center gap-1.5 text-sm text-fg-subtle">
          <li>
            <Link to="/challenges" className="rounded-sm transition-ui hover:text-fg">
              Challenges
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="size-3.5" />
          </li>
          <li aria-current="page" className="truncate text-fg-muted">
            {c.title}
          </li>
        </ol>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <header>
            <div className="flex flex-wrap items-center gap-2">
              {subject ? <ToneTag tone={subjectTone(c.subject)}>{subject.name}</ToneTag> : null}
              <DifficultyBadge difficulty={c.difficulty} />
              <span className="rounded-full border border-hue-amber/30 bg-hue-amber/10 px-2 py-0.5 font-mono text-xs text-hue-amber">
                {POINTS[c.difficulty]} pts
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-[-0.015em] text-balance text-fg sm:text-[1.75rem]">
              {c.title}
            </h1>
          </header>

          {solvedBefore && !result ? (
            <Callout
              variant="success"
              title={
                progress?.pointsAwarded
                  ? `Solved · ${progress.pointsAwarded} points earned`
                  : 'Solved'
              }
            >
              {progress?.pointsAwarded
                ? 'You can answer again for practice; points are only awarded once.'
                : 'Solved after viewing the solution, so no points were awarded. You can still practise it.'}
            </Callout>
          ) : progress?.revealed && !solvedBefore ? (
            <Callout variant="warning" title="Solution viewed">
              This challenge no longer awards points, but you can still solve it to mark it
              complete.
            </Callout>
          ) : null}

          <form
            onSubmit={onSubmit}
            noValidate
            className="overflow-hidden rounded-xl border border-line surface-panel"
          >
            <fieldset
              disabled={solvedNow}
              aria-describedby={inputError ? errorId : undefined}
              className="p-5 sm:p-6"
            >
              <legend className="float-left mb-5 text-base leading-7 text-fg">
                <RichText text={c.prompt} />
              </legend>
              <div className="clear-both">
                {c.type === 'multiple-choice' ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {c.options.map((o, i) => {
                      const chosen = choice === o.id;
                      const wrong = result && !result.correct && chosen;
                      const right = result?.correct && chosen;
                      return (
                        <label
                          key={o.id}
                          className={cn(
                            'touch-target flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-3 text-sm transition-ui',
                            'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                            chosen
                              ? 'border-primary bg-primary/10 text-fg'
                              : 'border-line-strong text-fg-muted hover:border-control hover:text-fg',
                            wrong && 'border-danger/50 bg-danger/10',
                            right && 'border-success/50 bg-success/10',
                          )}
                        >
                          <input
                            type="radio"
                            name={`challenge-${c.id}`}
                            value={o.id}
                            checked={chosen}
                            onChange={() => {
                              setChoice(o.id);
                              setInputError(null);
                              if (result && !result.correct) setResult(null);
                            }}
                            className="size-4 shrink-0 appearance-none rounded-full border border-control bg-well transition-ui checked:border-[5px] checked:border-primary focus-visible:outline-none disabled:opacity-100"
                          />
                          <span className="font-mono text-xs text-fg-subtle">
                            {String.fromCharCode(65 + i)}
                          </span>
                          <span className="flex-1">{o.label}</span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex max-w-sm items-stretch">
                    <label htmlFor={`answer-${c.id}`} className="sr-only">
                      Your answer in {c.unit}
                    </label>
                    <input
                      id={`answer-${c.id}`}
                      inputMode="decimal"
                      autoComplete="off"
                      value={value}
                      onChange={(e) => {
                        setValue(e.currentTarget.value);
                        setInputError(null);
                        if (result && !result.correct) setResult(null);
                      }}
                      aria-invalid={inputError ? true : undefined}
                      placeholder="Your answer"
                      className="h-11 min-w-0 flex-1 rounded-l-md border border-control bg-well px-3 font-mono text-base text-fg transition-ui outline-none placeholder:font-sans placeholder:text-fg-subtle hover:border-control-hover focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    />
                    <span className="flex items-center rounded-r-md border border-l-0 border-control bg-raised px-3 text-sm text-fg-muted">
                      {c.unit}
                    </span>
                  </div>
                )}
                {inputError ? (
                  <p
                    id={errorId}
                    role="alert"
                    className="mt-3 flex items-center gap-1.5 text-[13px] text-danger"
                  >
                    <CircleAlert aria-hidden="true" className="size-3.5" /> {inputError}
                  </p>
                ) : null}
              </div>
            </fieldset>

            <div ref={feedbackRef} tabIndex={-1} aria-live="polite" className="outline-none">
              {result ? (
                result.correct ? (
                  <div className="animate-fade-in border-t border-success/25 bg-success/8 px-5 py-4 sm:px-6">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-success">
                      <CircleCheck aria-hidden="true" className="size-5" /> Correct
                      {result.pointsAwarded ? (
                        <span className="ml-1 inline-flex animate-pop items-center gap-1 rounded-full bg-hue-amber/15 px-2 py-0.5 text-hue-amber">
                          <Trophy aria-hidden="true" className="size-3.5" /> +{result.pointsAwarded}{' '}
                          points
                        </span>
                      ) : (
                        <span className="font-normal text-fg-muted">
                          {repo.mode === 'guest'
                            ? '· Sign in to earn points'
                            : result.alreadyCompleted
                              ? '· Already solved, no new points'
                              : '· No points after viewing the solution'}
                        </span>
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="animate-fade-in border-t border-danger/25 bg-danger/8 px-5 py-4 sm:px-6">
                    <p className="flex items-center gap-2 text-sm font-semibold text-danger">
                      <CircleAlert aria-hidden="true" className="size-5" /> Not quite
                    </p>
                    <p className="mt-1 text-sm text-fg-muted">
                      {result.feedback ? (
                        <RichText text={result.feedback} />
                      ) : (
                        'Check your working and try again.'
                      )}
                    </p>
                  </div>
                )
              ) : null}
            </div>

            {error ? (
              <div className="border-t border-line px-5 py-3">
                <Callout variant="danger" live>
                  {error}
                </Callout>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 sm:px-6">
              <div className="flex flex-wrap gap-2">
                {c.hint && !solvedNow ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    leadingIcon={<Lightbulb aria-hidden="true" />}
                    onClick={() => setShowHint((v) => !v)}
                    aria-expanded={showHint}
                  >
                    {showHint ? 'Hide hint' : 'Hint'}
                  </Button>
                ) : null}
                {!shownSolution && repo.mode !== 'guest' ? (
                  solvedBefore ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      leadingIcon={<Eye aria-hidden="true" />}
                      loading={reveal.isPending}
                      onClick={() => void doReveal()}
                    >
                      Worked solution
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      leadingIcon={<Eye aria-hidden="true" />}
                      onClick={() => setConfirmOpen(true)}
                    >
                      Reveal solution
                    </Button>
                  )
                ) : null}
              </div>
              {solvedNow ? (
                <ButtonLink
                  to={`/challenges/${next.id}`}
                  size="sm"
                  trailingIcon={<ArrowRight aria-hidden="true" />}
                >
                  Next challenge
                </ButtonLink>
              ) : (
                <Button type="submit" size="sm" loading={submit.isPending}>
                  Check answer
                </Button>
              )}
            </div>
            {showHint && c.hint && !solvedNow ? (
              <div className="animate-fade-in border-t border-line bg-primary/6 px-5 py-3 text-sm text-fg-muted sm:px-6">
                <span className="font-medium text-fg">Hint: </span>
                <RichText text={c.hint} />
              </div>
            ) : null}
          </form>

          {shownSolution ? (
            <Panel className="animate-fade-in p-5 sm:p-6" aria-labelledby="solution-heading">
              <h2 id="solution-heading" className="text-base font-semibold text-fg">
                Worked solution
              </h2>
              <ol className="mt-3 flex flex-col gap-2 border-l-2 border-line-strong pl-4 text-sm leading-6 text-fg-muted">
                {shownSolution.explanation.split('\n').map((step, i) => (
                  <li key={i}>
                    <RichText text={step} />
                  </li>
                ))}
              </ol>
              <p className="mt-4 rounded-md border border-success/25 bg-success/8 px-3 py-2 text-sm text-fg">
                <span className="font-semibold text-success">Answer: </span>
                {shownSolution.correctAnswer}
              </p>
            </Panel>
          ) : null}
        </div>

        <aside className="flex flex-col gap-4" aria-label="About this challenge">
          <Panel className="p-5">
            <h2 className="text-sm font-semibold text-fg">Your progress</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-fg-subtle">Status</dt>
                <dd className="mt-0.5 text-fg">
                  {solvedBefore || solvedNow ? 'Solved' : 'Unsolved'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-fg-subtle">Attempts</dt>
                <dd className="mt-0.5 font-mono text-fg tabular-nums">
                  {repo.mode === 'guest' ? '—' : (progress?.attempts ?? 0)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-fg-subtle">Worth</dt>
                <dd className="mt-0.5 font-mono text-fg tabular-nums">
                  {POINTS[c.difficulty]} pts
                </dd>
              </div>
              <div>
                <dt className="text-xs text-fg-subtle">Earned</dt>
                <dd className="mt-0.5 font-mono text-fg tabular-nums">
                  {repo.mode === 'guest' ? '—' : (progress?.pointsAwarded ?? 0)}
                </dd>
              </div>
            </dl>
            {repo.mode === 'guest' ? (
              <p className="mt-4 text-xs text-fg-muted">
                <Link
                  to={`/login?next=/challenges/${c.id}`}
                  className="font-medium text-primary-fg hover:underline"
                >
                  Sign in
                </Link>{' '}
                to earn points and save progress.
              </p>
            ) : null}
          </Panel>
          <RelatedLinks
            calculators={c.related?.calculators}
            simulations={c.related?.simulations}
            articles={c.related?.articles}
            title="Helpful tools"
          />
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader
            title="Reveal the solution?"
            description={`You’ll see the worked solution, and this challenge will no longer award its ${POINTS[c.difficulty]} points. You can still solve it to mark it complete.`}
          />
          <div className="flex justify-end gap-2 px-5 pt-5 pb-5">
            <DialogClose asChild>
              <Button variant="ghost">Keep trying</Button>
            </DialogClose>
            <Button variant="secondary" onClick={() => void doReveal()} loading={reveal.isPending}>
              Reveal solution
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

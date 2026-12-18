import { CircleAlert, CircleCheck, RotateCcw } from 'lucide-react';
import { useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import type { KnowledgeCheck as Question } from '@/content/library/types';
import { cn } from '@/lib/cn';

interface Answer {
  choice: number | null;
  checked: boolean;
}

const blank = (n: number): Answer[] =>
  Array.from({ length: n }, () => ({ choice: null, checked: false }));

/**
 * End-of-article practice questions. Answers are checked in the browser because these are
 * self-study checks that award nothing; scored challenges are graded separately.
 */
export function KnowledgeCheck({
  questions,
  articleSlug,
}: {
  questions: Question[];
  articleSlug: string;
}) {
  const [answers, setAnswers] = useState<Answer[]>(() => blank(questions.length));
  const [round, setRound] = useState(0);
  const firstRef = useRef<HTMLDivElement>(null);

  const checked = answers.filter((a) => a.checked);
  const correct = answers.filter((a, i) => a.checked && a.choice === questions[i]?.answer).length;
  const done = checked.length === questions.length;

  const update = (index: number, next: Partial<Answer>) =>
    setAnswers((prev) => prev.map((a, i) => (i === index ? { ...a, ...next } : a)));

  const reset = () => {
    setAnswers(blank(questions.length));
    setRound((r) => r + 1);
    requestAnimationFrame(() => firstRef.current?.querySelector('input')?.focus());
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-fg-muted" aria-live="polite">
          {done ? (
            <span className="font-medium text-fg">
              {correct} of {questions.length} correct.{' '}
              {correct === questions.length
                ? 'Nicely done.'
                : 'Review the explanations, then try again.'}
            </span>
          ) : (
            `${checked.length} of ${questions.length} checked`
          )}
        </p>
        {checked.length ? (
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<RotateCcw aria-hidden="true" />}
            onClick={reset}
          >
            Start over
          </Button>
        ) : null}
      </div>
      <div ref={firstRef} className="flex flex-col gap-4">
        {questions.map((q, i) => (
          <QuestionCard
            key={`${round}-${i}`}
            index={i}
            name={`${articleSlug}-q${i}-r${round}`}
            question={q}
            answer={answers[i] ?? { choice: null, checked: false }}
            onChoose={(choice) => update(i, { choice })}
            onCheck={() => update(i, { checked: true })}
          />
        ))}
      </div>
      <p className="text-xs text-fg-subtle">Practice only: knowledge checks don’t award points.</p>
    </div>
  );
}

function QuestionCard({
  index,
  name,
  question,
  answer,
  onChoose,
  onCheck,
}: {
  index: number;
  name: string;
  question: Question;
  answer: Answer;
  onChoose: (choice: number) => void;
  onCheck: () => void;
}) {
  const [missing, setMissing] = useState(false);
  const errorId = useId();
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const isCorrect = answer.checked && answer.choice === question.answer;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (answer.choice === null) {
      setMissing(true);
      return;
    }
    onCheck();
    requestAnimationFrame(() => feedbackRef.current?.focus());
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-lg border border-line surface-panel"
      aria-label={`Question ${index + 1}`}
    >
      <fieldset
        disabled={answer.checked}
        aria-describedby={missing ? errorId : undefined}
        className="px-4 pt-4 pb-4 sm:px-5"
      >
        <legend className="float-left mb-3 flex gap-3 text-[15px] leading-6 font-medium text-fg">
          <span className="font-mono text-sm leading-6 text-fg-subtle">Q{index + 1}</span>
          <span>{question.question}</span>
        </legend>
        <div className="clear-both grid gap-2 sm:grid-cols-2">
          {question.options.map((option, oi) => {
            const chosen = answer.choice === oi;
            const showCorrect = answer.checked && oi === question.answer;
            const showWrong = answer.checked && chosen && oi !== question.answer;
            return (
              <label
                key={option}
                className={cn(
                  'touch-target flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5 text-sm transition-ui',
                  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                  chosen && !answer.checked
                    ? 'border-primary bg-primary/10 text-fg'
                    : 'border-line-strong text-fg-muted',
                  !answer.checked && 'hover:border-control hover:text-fg',
                  showCorrect && 'border-success/50 bg-success/10 text-fg',
                  showWrong && 'border-danger/50 bg-danger/10 text-fg',
                  answer.checked && 'cursor-default',
                )}
              >
                <input
                  type="radio"
                  name={name}
                  value={oi}
                  checked={chosen}
                  onChange={() => {
                    onChoose(oi);
                    setMissing(false);
                  }}
                  className="size-4 shrink-0 appearance-none rounded-full border border-control bg-well transition-ui checked:border-[5px] checked:border-primary focus-visible:outline-none disabled:opacity-100"
                />
                <span className="flex-1">{option}</span>
                {showCorrect ? (
                  <CircleCheck
                    aria-label="Correct answer"
                    className="size-4 shrink-0 text-success"
                  />
                ) : null}
                {showWrong ? (
                  <CircleAlert aria-label="Your answer" className="size-4 shrink-0 text-danger" />
                ) : null}
              </label>
            );
          })}
        </div>
        {missing ? (
          <p
            id={errorId}
            role="alert"
            className="mt-3 flex items-center gap-1.5 text-[13px] text-danger"
          >
            <CircleAlert aria-hidden="true" className="size-3.5" /> Choose an answer, then check it.
          </p>
        ) : null}
      </fieldset>
      <div aria-live="polite">
        {answer.checked ? (
          <div className="animate-fade-in border-t border-line px-4 py-3 sm:px-5">
            <p
              ref={feedbackRef}
              tabIndex={-1}
              className={cn(
                'flex items-center gap-2 text-sm font-medium outline-none',
                isCorrect ? 'text-success' : 'text-danger',
              )}
            >
              {isCorrect ? (
                <CircleCheck aria-hidden="true" className="size-4" />
              ) : (
                <CircleAlert aria-hidden="true" className="size-4" />
              )}
              {isCorrect
                ? 'Correct.'
                : `Not quite. The answer is “${question.options[question.answer]}”.`}
            </p>
            <p className="mt-1 text-sm leading-6 text-fg-muted">{question.explanation}</p>
          </div>
        ) : (
          <div className="flex justify-end border-t border-line px-4 py-3 sm:px-5">
            <Button type="submit" size="sm" variant="secondary">
              Check answer
            </Button>
          </div>
        )}
      </div>
    </form>
  );
}

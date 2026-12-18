import { CircleAlert, CircleCheck, RotateCcw } from 'lucide-react';
import { useId, useRef, useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MathText } from '@/components/ui/MathText';
import { cn } from '@/lib/cn';

/**
 * One real, verified challenge so visitors can try the format. No points, no persistence.
 *
 * Verification: GR = N_out / N_in = 36 / 12 = 3; n_out = n_in / GR = 900 / 3 = 300 rpm,
 * opposite direction (simple external gear pair).
 */
const QUESTION = {
  prompt:
    'A 12-tooth driver gear turns at 900 rpm and meshes with a 36-tooth driven gear. What is the speed of the driven gear?',
  options: [
    { id: 'a', label: '300 rpm', correct: true, feedback: '' },
    {
      id: 'b',
      label: '900 rpm',
      correct: false,
      feedback:
        'Meshing gears share the same speed at the contact point, not the same rotational speed. The larger gear turns more slowly.',
    },
    {
      id: 'c',
      label: '2,700 rpm',
      correct: false,
      feedback:
        'That is 900 × 3: the ratio applied the wrong way. A larger driven gear reduces speed.',
    },
    {
      id: 'd',
      label: '450 rpm',
      correct: false,
      feedback:
        '450 rpm would need a 2 : 1 ratio (a 24-tooth driven gear). Here the ratio is 36 / 12 = 3.',
    },
  ],
  solution: [
    'Gear ratio: GR = N_{out} / N_{in} = 36 / 12 = 3',
    'Output speed: n_{out} = n_{in} / GR = 900 / 3 = 300 rpm',
    'Direction: an external gear pair reverses rotation, so the driven gear turns the opposite way.',
  ],
} as const;

export function SampleChallenge() {
  const [choice, setChoice] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [missing, setMissing] = useState(false);
  const errorId = useId();
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);

  const selected = QUESTION.options.find((o) => o.id === choice);
  const correct = checked && selected?.correct === true;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!choice) {
      setMissing(true);
      return;
    }
    setChecked(true);
    // The submit button is replaced after checking; move focus to the result instead of <body>.
    requestAnimationFrame(() => feedbackRef.current?.focus());
  };

  const retry = () => {
    setChecked(false);
    setChoice(null);
    requestAnimationFrame(() => fieldsetRef.current?.querySelector('input')?.focus());
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-xl border border-line-strong bg-panel"
      aria-label="Sample challenge"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line px-5 py-3">
        <p className="text-[13px] font-medium whitespace-nowrap text-fg">Sample challenge</p>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral">Mechanical Systems</Badge>
          <Badge variant="success">Beginner</Badge>
        </div>
      </div>

      <fieldset
        ref={fieldsetRef}
        className="px-5 pt-4 pb-5"
        disabled={checked}
        aria-describedby={missing ? errorId : undefined}
      >
        <legend className="float-left mb-4 text-[15px] leading-6 font-medium text-fg">
          {QUESTION.prompt}
        </legend>
        <div className="clear-both flex flex-col gap-2">
          {QUESTION.options.map((option, index) => {
            const isChosen = choice === option.id;
            const showCorrect = checked && option.correct;
            const showWrong = checked && isChosen && !option.correct;
            return (
              <label
                key={option.id}
                className={cn(
                  'touch-target flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2.5 text-sm transition-ui',
                  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
                  isChosen && !checked
                    ? 'border-primary bg-primary/10 text-fg'
                    : 'border-line-strong text-fg-muted',
                  !checked && 'hover:border-control hover:text-fg',
                  showCorrect && 'border-success/50 bg-success/10 text-fg',
                  showWrong && 'border-danger/50 bg-danger/10 text-fg',
                  checked && 'cursor-default',
                )}
              >
                <input
                  type="radio"
                  name="sample-challenge"
                  value={option.id}
                  checked={isChosen}
                  onChange={() => {
                    setChoice(option.id);
                    setMissing(false);
                  }}
                  className="size-4 shrink-0 appearance-none rounded-full border border-control bg-well transition-ui checked:border-[5px] checked:border-primary focus-visible:outline-none disabled:opacity-100"
                />
                <span className="font-mono text-xs text-fg-subtle">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="flex-1 font-mono">{option.label}</span>
                {showCorrect ? (
                  <span className="flex items-center gap-1 text-xs text-success">
                    <CircleCheck aria-hidden="true" className="size-4" /> Correct answer
                  </span>
                ) : null}
                {showWrong ? (
                  <span className="flex items-center gap-1 text-xs text-danger">
                    <CircleAlert aria-hidden="true" className="size-4" /> Your answer
                  </span>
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
        {checked ? (
          <div className="border-t border-line px-5 py-4">
            <p
              ref={feedbackRef}
              tabIndex={-1}
              className={cn(
                'flex items-center gap-2 text-sm font-medium outline-none',
                correct ? 'text-success' : 'text-danger',
              )}
            >
              {correct ? (
                <CircleCheck aria-hidden="true" className="size-4" />
              ) : (
                <CircleAlert aria-hidden="true" className="size-4" />
              )}
              {correct ? 'Correct.' : 'Not quite.'}
            </p>
            {!correct && selected?.feedback ? (
              <p className="mt-1.5 text-sm text-fg-muted">{selected.feedback}</p>
            ) : null}
            <p className="mt-3 text-xs font-medium text-fg-subtle">Worked solution</p>
            <ol className="mt-1.5 flex flex-col gap-1">
              {QUESTION.solution.map((line) => (
                <li key={line} className="text-[13px] text-fg tabular-nums">
                  <MathText>{line}</MathText>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
        <p className="text-xs text-fg-subtle">
          Practice question. Points are earned in the challenge library.
        </p>
        {checked ? (
          <Button
            variant="secondary"
            size="sm"
            leadingIcon={<RotateCcw aria-hidden="true" />}
            onClick={retry}
          >
            Try again
          </Button>
        ) : (
          <Button type="submit" size="sm">
            Check answer
          </Button>
        )}
      </div>
    </form>
  );
}

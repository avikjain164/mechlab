import {
  Bookmark,
  BookmarkCheck,
  Calculator,
  CircleAlert,
  LogIn,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useMemo, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { fromCanonical, getUnit, QUANTITIES, toCanonical } from '@/calculations/units';
import { Tex } from '@/components/math/Tex';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { Panel, PanelBody, PanelHeader } from '@/components/ui/Panel';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { useToast } from '@/components/ui/toast-context';
import { useRepository } from '@/contexts/repository-context';
import { useActivity, useSaveCalculation } from '@/hooks/useData';
import { formatQuantity, formatSig } from '@/lib/format';
import { parseNumber } from '@/lib/parseNumber';
import { texQuantity } from '@/lib/tex';
import { cn } from '@/lib/cn';
import { QuantityField } from './QuantityField';
import type { AnyMode, CalculatorSpec, ResultSpec, Units, Values } from './types';

type FieldState = Record<string, { raw: string; unit: string }>;

interface Evaluation {
  parseErrors: Record<string, string>;
  issues: Record<string, string>;
  values: Values | null;
  units: Units;
  result: { warnings: string[] } | null;
}

interface Outcome {
  key: string;
  modeId: string;
  fields: FieldState;
  values: Values;
  units: Units;
  result: { warnings: string[] };
}

const canonicalUnitId = (quantity: AnyMode['fields'][number]['quantity']) =>
  QUANTITIES[quantity].units[0]?.id ?? '';

function defaultsFor(mode: AnyMode): FieldState {
  return Object.fromEntries(
    mode.fields.map((f) => [
      f.id,
      { raw: f.defaultValue, unit: f.defaultUnit ?? canonicalUnitId(f.quantity) },
    ]),
  );
}

function evaluate(mode: AnyMode, fields: FieldState): Evaluation {
  const parseErrors: Record<string, string> = {};
  const values: Values = {};
  const units: Units = {};
  for (const f of mode.fields) {
    const state = fields[f.id] ?? { raw: '', unit: canonicalUnitId(f.quantity) };
    units[f.id] = state.unit;
    const parsed = parseNumber(state.raw);
    if (!parsed.ok) {
      parseErrors[f.id] =
        parsed.reason === 'empty'
          ? `Enter the ${f.label.toLowerCase()}.`
          : `“${state.raw.trim()}” isn’t a number. Use digits such as 12.5, −3 or 2.4e3.`;
    } else {
      values[f.id] = toCanonical(parsed.value, f.quantity, state.unit);
    }
  }
  if (Object.keys(parseErrors).length)
    return { parseErrors, issues: {}, values: null, units, result: null };
  const solved = mode.solve(values);
  if (!solved.ok) {
    return {
      parseErrors,
      issues: Object.fromEntries(solved.issues.map((i) => [i.field, i.message])),
      values,
      units,
      result: null,
    };
  }
  return { parseErrors, issues: {}, values, units, result: solved.value };
}

const keyOf = (modeId: string, fields: FieldState) => JSON.stringify([modeId, fields]);

export function CalculatorWorkspace({ spec }: { spec: CalculatorSpec }) {
  const [params, setParams] = useSearchParams();
  const repo = useRepository();
  const activity = useActivity();
  const save = useSaveCalculation();
  const { notify } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const firstMode = spec.modes[0] as AnyMode;
  const urlMode = spec.modes.find((m) => m.id === params.get('mode'));

  // Initial state, including a deep-linked calculation (?mode=…&field=…&field.unit=…&calc=1).
  const [initial] = useState(() => {
    const mode = urlMode ?? firstMode;
    const fields = defaultsFor(mode);
    for (const f of mode.fields) {
      const raw = params.get(f.id);
      const unit = params.get(`${f.id}.unit`);
      const entry = fields[f.id];
      if (!entry) continue;
      if (raw !== null) entry.raw = raw;
      if (unit && QUANTITIES[f.quantity].units.some((u) => u.id === unit)) entry.unit = unit;
    }
    let outcome: Outcome | null = null;
    if (params.get('calc') === '1') {
      const ev = evaluate(mode, fields);
      if (ev.result && ev.values) {
        outcome = {
          key: keyOf(mode.id, fields),
          modeId: mode.id,
          fields,
          values: ev.values,
          units: ev.units,
          result: ev.result,
        };
      }
    }
    return { modeId: mode.id, fields, outcome };
  });

  const [modeId, setModeId] = useState(initial.modeId);
  const mode = spec.modes.find((m) => m.id === modeId) ?? firstMode;
  const [state, setState] = useState<Record<string, FieldState>>({
    [initial.modeId]: initial.fields,
  });
  const fields = state[mode.id] ?? defaultsFor(mode);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(initial.outcome);
  const [savedKey, setSavedKey] = useState<string | null>(null);

  const evaluation = useMemo(() => evaluate(mode, fields), [mode, fields]);
  const currentKey = keyOf(mode.id, fields);
  const shown = outcome && outcome.modeId === mode.id ? outcome : null;
  const stale = Boolean(shown && shown.key !== currentKey);

  const errorFor = (id: string): string | null => {
    if (submitted) return evaluation.parseErrors[id] ?? evaluation.issues[id] ?? null;
    return touched[id] ? (evaluation.parseErrors[id] ?? null) : null;
  };
  const errorList = mode.fields
    .map((f) => ({
      field: f,
      message: submitted ? (evaluation.parseErrors[f.id] ?? evaluation.issues[f.id]) : undefined,
    }))
    .filter((e): e is { field: AnyMode['fields'][number]; message: string } => Boolean(e.message));

  const setField = (id: string, patch: Partial<{ raw: string; unit: string }>) =>
    setState((prev) => {
      const current = prev[mode.id] ?? defaultsFor(mode);
      const entry = current[id] ?? { raw: '', unit: '' };
      return { ...prev, [mode.id]: { ...current, [id]: { ...entry, ...patch } } };
    });

  const commit = (nextFields: FieldState) => {
    const ev = evaluate(mode, nextFields);
    if (!ev.result || !ev.values) {
      setSubmitted(true);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    const key = keyOf(mode.id, nextFields);
    setOutcome({
      key,
      modeId: mode.id,
      fields: nextFields,
      values: ev.values,
      units: ev.units,
      result: ev.result,
    });
    setSubmitted(false);
    setTouched({});
    const next = new URLSearchParams({ mode: mode.id, calc: '1' });
    for (const [id, f] of Object.entries(nextFields)) {
      next.set(id, f.raw.trim());
      if (f.unit) next.set(`${id}.unit`, f.unit);
    }
    setParams(next, { replace: true, preventScrollReset: true });
    void activity.calculation(spec.slug);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    commit(fields);
  };

  const applyExample = (example: NonNullable<AnyMode['examples']>[number]) => {
    const next = defaultsFor(mode);
    for (const [id, raw] of Object.entries(example.values)) if (next[id]) next[id].raw = raw;
    for (const [id, unit] of Object.entries(example.units ?? {}))
      if (next[id]) next[id].unit = unit;
    setState((prev) => ({ ...prev, [mode.id]: next }));
    commit(next);
  };

  const reset = () => {
    setState((prev) => ({ ...prev, [mode.id]: defaultsFor(mode) }));
    setOutcome(null);
    setSubmitted(false);
    setTouched({});
    setParams(new URLSearchParams(), { replace: true, preventScrollReset: true });
    requestAnimationFrame(() =>
      formRef.current?.querySelector<HTMLInputElement>('input[data-field]')?.focus(),
    );
  };

  const changeMode = (id: string) => {
    setModeId(id);
    setSubmitted(false);
    setTouched({});
    const target = spec.modes.find((m) => m.id === id);
    if (target && !state[id]) setState((prev) => ({ ...prev, [id]: defaultsFor(target) }));
  };

  const resultSpecs = shown ? mode.results(shown.result, shown.values) : [];
  const primary = resultSpecs.filter((r) => r.primary);
  const secondary = resultSpecs.filter((r) => !r.primary);

  const onSave = () => {
    if (!shown) return;
    const lines = resultSpecs
      .filter((r) => r.value !== undefined && r.quantity)
      .map((r) => {
        const unitId = r.unit ?? canonicalUnitId(r.quantity!);
        return {
          label: r.label,
          value: fromCanonical(r.value!, r.quantity!, unitId),
          unit: getUnit(r.quantity!, unitId).symbol,
        };
      });
    const head = lines[0];
    const title = head
      ? `${spec.name} · ${head.label} ${formatQuantity(head.value, head.unit, 4)}`
      : spec.name;
    save.mutate(
      {
        calculatorSlug: spec.slug,
        modeId: mode.id,
        title,
        inputs: Object.fromEntries(
          Object.entries(shown.fields).map(([id, f]) => [id, { value: f.raw, unit: f.unit }]),
        ),
        results: lines,
      },
      {
        onSuccess: () => {
          setSavedKey(shown.key);
          notify({
            title: 'Calculation saved',
            description:
              repo.mode === 'local'
                ? 'Stored in this browser only. Find it in Saved work.'
                : 'Find it in Saved work.',
            variant: 'success',
          });
        },
        onError: (error) =>
          notify({
            title: 'Couldn’t save the calculation',
            description: error.message,
            variant: 'error',
          }),
      },
    );
  };

  const conversions = shown
    ? mode.fields
        .filter(
          (f) =>
            !['count', 'ratio'].includes(f.quantity) &&
            shown.units[f.id] !== canonicalUnitId(f.quantity),
        )
        .map((f) => {
          const unit = getUnit(f.quantity, shown.units[f.id] ?? '');
          const raw = parseNumber(shown.fields[f.id]?.raw ?? '');
          const shownRaw = raw.ok
            ? formatSig(raw.value, 6).replace(/−/g, '-').replace(/,/g, '{,}')
            : '';
          const unitTex = unit.tex.startsWith('^') ? unit.tex : `\\,${unit.tex}`;
          return `${shownRaw}${unitTex} = ${texQuantity(shown.values[f.id] ?? 0, f.quantity)}`;
        })
    : [];
  const steps = shown
    ? [
        ...(conversions.length
          ? [{ label: 'Convert the inputs to SI units', tex: conversions.join(',\\quad ') }]
          : []),
        ...mode.steps(shown.values, shown.result, shown.units),
      ]
    : [];
  const Visual = mode.Visual;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
      {/* ---------- Inputs ---------- */}
      <form
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        className="min-w-0 lg:sticky lg:top-20 lg:self-start"
        aria-label={`${spec.name} inputs`}
      >
        <Panel>
          <PanelHeader
            title="Inputs"
            description={mode.description}
            actions={
              <Button
                variant="ghost"
                size="sm"
                leadingIcon={<RotateCcw aria-hidden="true" />}
                onClick={reset}
              >
                Reset
              </Button>
            }
          />
          <PanelBody className="flex flex-col gap-5">
            {spec.modes.length > 1 ? (
              <SegmentedControl
                legend="Calculate"
                options={spec.modes.map((m) => ({ value: m.id, label: m.label }))}
                value={mode.id}
                onChange={changeMode}
              />
            ) : null}

            {errorList.length ? (
              <div
                ref={summaryRef}
                tabIndex={-1}
                role="alert"
                className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm outline-none focus-visible:outline-2 focus-visible:outline-focus"
              >
                <p className="flex items-center gap-2 font-medium text-fg">
                  <CircleAlert aria-hidden="true" className="size-4 text-danger" />
                  Fix {errorList.length === 1
                    ? 'this input'
                    : `these ${errorList.length} inputs`}{' '}
                  to calculate
                </p>
                <ul className="mt-2 flex flex-col gap-1">
                  {errorList.map(({ field, message }) => (
                    <li key={field.id}>
                      <a
                        href={`#${field.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          formRef.current
                            ?.querySelector<HTMLInputElement>(`input[data-field="${field.id}"]`)
                            ?.focus();
                        }}
                        className="text-danger underline decoration-danger/40 underline-offset-2 hover:decoration-danger"
                      >
                        {field.label}: {message}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {mode.fields.map((f) => {
              const entry = fields[f.id] ?? { raw: '', unit: canonicalUnitId(f.quantity) };
              return (
                <QuantityField
                  key={`${mode.id}-${f.id}`}
                  id={f.id}
                  label={f.label}
                  symbol={f.symbol}
                  quantity={f.quantity}
                  units={f.units}
                  hint={f.hint}
                  value={entry.raw}
                  unit={entry.unit}
                  error={errorFor(f.id)}
                  onChange={(raw) => setField(f.id, { raw })}
                  onUnitChange={(unit) => setField(f.id, { unit })}
                  onBlur={() => setTouched((t) => ({ ...t, [f.id]: true }))}
                />
              );
            })}

            <Button
              type="submit"
              size="lg"
              leadingIcon={<Calculator aria-hidden="true" />}
              className="w-full"
            >
              Calculate
            </Button>

            {mode.examples?.length ? (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-fg-subtle">
                  <Sparkles aria-hidden="true" className="size-3.5" /> Try an example
                </p>
                <div className="flex flex-wrap gap-2">
                  {mode.examples.map((ex) => (
                    <button
                      key={ex.label}
                      type="button"
                      onClick={() => applyExample(ex)}
                      className="touch-target rounded-md border border-line-strong bg-raised px-2.5 py-1.5 text-[13px] text-fg-muted transition-ui hover:border-control hover:text-fg"
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </PanelBody>
        </Panel>
      </form>

      {/* ---------- Results, visualization, working ---------- */}
      <div className="flex min-w-0 flex-col gap-6">
        <Panel aria-labelledby="results-heading">
          <PanelHeader
            id="results-heading"
            title="Results"
            actions={
              shown ? (
                repo.mode === 'guest' ? (
                  <ButtonLink
                    to="/login"
                    variant="secondary"
                    size="sm"
                    leadingIcon={<LogIn aria-hidden="true" />}
                  >
                    Sign in to save
                  </ButtonLink>
                ) : savedKey === shown.key ? (
                  <Badge variant="success" icon={<BookmarkCheck aria-hidden="true" />}>
                    Saved
                  </Badge>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    leadingIcon={<Bookmark aria-hidden="true" />}
                    onClick={onSave}
                    loading={save.isPending}
                    disabled={stale}
                    title={stale ? 'Recalculate before saving' : undefined}
                  >
                    Save
                  </Button>
                )
              ) : null
            }
          />
          <PanelBody className="pt-4">
            <div aria-live="polite" className="sr-only">
              {shown && !stale && primary[0]
                ? `${primary[0].label}: ${primary[0].value !== undefined && primary[0].quantity ? formatQuantity(fromCanonical(primary[0].value, primary[0].quantity, primary[0].unit ?? canonicalUnitId(primary[0].quantity)), getUnit(primary[0].quantity, primary[0].unit ?? canonicalUnitId(primary[0].quantity)).symbol) : primary[0].text}`
                : ''}
            </div>
            {!shown ? (
              <div className="flex flex-col items-center px-4 py-10 text-center">
                <span
                  aria-hidden="true"
                  className="mb-3 flex size-11 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary-fg"
                >
                  <Calculator className="size-5" />
                </span>
                <p className="text-sm font-medium text-fg">Ready when you are</p>
                <p className="mt-1 max-w-sm text-sm text-fg-muted">
                  Enter values and press Calculate. Results appear here with a diagram and the full
                  working.
                </p>
              </div>
            ) : (
              <div key={shown.key} className="flex animate-reveal flex-col gap-5">
                {stale ? (
                  <Callout variant="warning" title="Inputs changed">
                    These results are for the previous inputs. Press Calculate to update them.
                  </Callout>
                ) : null}
                <dl
                  className={cn(
                    'grid gap-4',
                    primary.length > 1 ? 'sm:grid-cols-2 xl:grid-cols-3' : '',
                  )}
                >
                  {primary.map((r) => (
                    <ResultReadout key={r.id} spec={r} size="lg" dim={stale} />
                  ))}
                </dl>
                {secondary.length ? (
                  <dl className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                    {secondary.map((r) => (
                      <ResultReadout key={r.id} spec={r} dim={stale} />
                    ))}
                  </dl>
                ) : null}
                {shown.result.warnings.map((w) => (
                  <Callout key={w} variant="warning">
                    {w}
                  </Callout>
                ))}
                {repo.mode === 'local' ? (
                  <p className="text-xs text-fg-subtle">
                    Local mode: saved results stay in this browser only.
                  </p>
                ) : null}
              </div>
            )}
          </PanelBody>
        </Panel>

        {shown && Visual ? (
          <Panel
            aria-labelledby="visual-heading"
            className={cn(stale && 'opacity-60 transition-opacity')}
          >
            <PanelHeader
              id="visual-heading"
              title="Visualization"
              description="Drawn from the calculated result."
            />
            <PanelBody key={shown.key} className="animate-reveal pt-4">
              <Visual values={shown.values} result={shown.result} units={shown.units} />
            </PanelBody>
          </Panel>
        ) : null}

        <Panel aria-labelledby="working-heading">
          <PanelHeader
            id="working-heading"
            title="Working"
            description={
              shown
                ? 'Formulas, then each step with your numbers.'
                : 'The formulas this calculator uses.'
            }
          />
          <PanelBody className="flex flex-col gap-5 pt-4">
            <div className="flex flex-col gap-3">
              {mode.formulas.map((f) => (
                <div key={f.tex} className="rounded-lg border border-line bg-well px-4 py-3">
                  {f.caption ? (
                    <p className="mb-1 text-xs font-medium text-fg-subtle">{f.caption}</p>
                  ) : null}
                  <Tex tex={f.tex} display className="text-fg" />
                </div>
              ))}
            </div>
            {steps.length ? (
              <ol
                className={cn(
                  'flex flex-col gap-4 border-t border-line pt-5',
                  stale && 'opacity-60',
                )}
              >
                {steps.map((step, i) => (
                  <li key={`${i}-${step.tex}`} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-line-strong bg-raised font-mono text-[11px] text-fg-muted',
                        !step.label && 'invisible',
                      )}
                    >
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      {step.label ? <p className="text-sm text-fg-muted">{step.label}</p> : null}
                      <Tex tex={step.tex} display className="text-fg" />
                    </div>
                  </li>
                ))}
              </ol>
            ) : null}
          </PanelBody>
        </Panel>
      </div>
    </div>
  );
}

function ResultReadout({
  spec,
  size = 'md',
  dim = false,
}: {
  spec: ResultSpec;
  size?: 'md' | 'lg';
  dim?: boolean;
}) {
  if (spec.text !== undefined || spec.value === undefined || !spec.quantity) {
    return (
      <div className={cn('min-w-0', dim && 'opacity-60')}>
        <dt className="flex items-baseline gap-1.5 text-xs font-medium text-fg-muted">
          {spec.label}
          {spec.symbol ? <Tex tex={spec.symbol} className="text-fg-subtle" /> : null}
        </dt>
        <dd
          className={cn(
            'mt-1 text-fg',
            size === 'lg' ? 'font-mono text-2xl font-semibold' : 'text-sm',
          )}
        >
          {spec.text}
        </dd>
      </div>
    );
  }
  const unitId = spec.unit ?? canonicalUnitId(spec.quantity);
  const unit = getUnit(spec.quantity, unitId);
  const display = fromCanonical(spec.value, spec.quantity, unitId);
  const sig = spec.sigFigs ?? 4;
  return (
    <div className={cn('relative min-w-0 pl-3', dim && 'opacity-60')}>
      <span
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-0 w-0.5 rounded-full bg-accent"
      />
      <dt className="flex items-baseline gap-1.5 text-xs font-medium text-fg-muted">
        {spec.label}
        {spec.symbol ? <Tex tex={spec.symbol} className="text-fg-subtle" /> : null}
      </dt>
      <dd
        className={cn(
          'mt-1 font-mono font-semibold text-fg tabular-nums',
          size === 'lg' ? 'text-[1.75rem] leading-9' : 'text-lg leading-7',
        )}
      >
        {formatSig(display, sig)}
        {unit.symbol ? (
          <span className="ml-1 font-sans text-sm font-normal text-fg-muted">
            {unit.symbol === '°' ? '°' : unit.symbol}
          </span>
        ) : null}
      </dd>
      {spec.also?.length ? (
        <dd className="mt-0.5 font-mono text-xs text-fg-subtle tabular-nums">
          {spec.also
            .map((u) =>
              formatQuantity(
                fromCanonical(spec.value!, spec.quantity!, u),
                getUnit(spec.quantity!, u).symbol,
                sig,
              ),
            )
            .join(' · ')}
        </dd>
      ) : null}
    </div>
  );
}

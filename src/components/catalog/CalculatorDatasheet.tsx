import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { CALCULATORS, type CalculatorEntry } from '@/content/catalog';
import { MathText } from '@/components/ui/MathText';
import { cn } from '@/lib/cn';

interface CalculatorDatasheetProps {
  /** Render each row as a link to its calculator page. */
  linked?: boolean;
  selectedSlug?: string | undefined;
  className?: string;
}

/**
 * Datasheet-style list of calculators: name, governing equation, outputs.
 * Shared by the landing page and the calculators module so they never disagree.
 */
export function CalculatorDatasheet({
  linked = false,
  selectedSlug,
  className,
}: CalculatorDatasheetProps) {
  return (
    <ul className={cn('divide-y divide-line', className)}>
      {CALCULATORS.map((calc) => (
        <li key={calc.slug} aria-current={calc.slug === selectedSlug ? 'true' : undefined}>
          {linked ? (
            <Link
              to={`/calculators/${calc.slug}`}
              className="group block transition-ui hover:bg-raised focus-visible:-outline-offset-2"
            >
              <Row calc={calc} linked />
            </Link>
          ) : (
            <div
              className={cn(
                calc.slug === selectedSlug &&
                  'bg-primary/8 shadow-[inset_2px_0_0_var(--color-primary)]',
              )}
            >
              <Row calc={calc} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function Row({ calc, linked = false }: { calc: CalculatorEntry; linked?: boolean }) {
  return (
    <div className="grid gap-2 px-4 py-3.5 sm:px-5 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-center md:gap-6">
      <div className="min-w-0">
        <p className="text-sm font-medium text-fg">{calc.name}</p>
        <p className="mt-0.5 text-sm text-fg-muted">{calc.summary}</p>
        <p className="mt-1 text-xs text-fg-subtle">Returns: {calc.outputs}</p>
      </div>
      <ul
        aria-label="Governing equations"
        className="flex min-w-0 flex-wrap gap-1.5 md:justify-end"
      >
        {calc.equations.map((eq) => (
          <li
            key={eq}
            className="rounded-md border border-line bg-well px-2.5 py-1 text-[13px] whitespace-nowrap text-fg tabular-nums"
          >
            <MathText>{eq}</MathText>
          </li>
        ))}
      </ul>
      {linked ? (
        <ChevronRight
          aria-hidden="true"
          className="hidden size-4 text-fg-subtle transition-ui group-hover:text-fg md:block"
        />
      ) : null}
    </div>
  );
}

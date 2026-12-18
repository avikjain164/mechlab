import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useMemo } from 'react';
import { cn } from '@/lib/cn';

interface TexProps {
  /** TeX source. Only ever built from our own templates and formatted numbers, never raw user text. */
  tex: string;
  display?: boolean;
  className?: string;
}

/**
 * Typeset math with KaTeX. Output includes MathML so screen readers read the equation.
 * Display equations scroll horizontally inside their own box on narrow screens instead of
 * overflowing the page.
 */
export function Tex({ tex, display = false, className }: TexProps) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        output: 'htmlAndMathml',
        strict: 'ignore',
        trust: false,
      }),
    [tex, display],
  );
  return (
    <span
      className={cn(
        display ? 'tex-display block max-w-full overflow-x-auto overflow-y-hidden' : 'tex-inline',
        className,
      )}
      // Safe: KaTeX escapes its input; sources are internal templates plus numbers we formatted.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

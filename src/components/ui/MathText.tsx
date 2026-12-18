import type { ReactNode } from 'react';
import { parseMathText } from '@/lib/mathText';

/**
 * Lightweight inline math: `N_{out}` → N<sub>out</sub>, `x^{2}` → x<sup>2</sup>.
 * For catalog and UI text; full equation typesetting arrives with the calculators.
 */
export function MathText({ children }: { children: string }): ReactNode {
  return parseMathText(children).map((part, i) => {
    if (part.kind === 'sub')
      return (
        <sub key={i} className="text-[0.75em]">
          {part.value}
        </sub>
      );
    if (part.kind === 'sup')
      return (
        <sup key={i} className="text-[0.75em]">
          {part.value}
        </sup>
      );
    return part.value;
  });
}

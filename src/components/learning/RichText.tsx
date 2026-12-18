import { Tex } from '@/components/math/Tex';
import { splitInlineMath } from '@/lib/inlineMath';

/** Paragraph-level text with inline math written as $…$ (escape a dollar sign as \$). */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {splitInlineMath(text).map((part, i) =>
        part.math ? <Tex key={i} tex={part.value} /> : <span key={i}>{part.value}</span>,
      )}
    </>
  );
}

/** Split text into plain and $math$ segments. "\$" is a literal dollar sign. */
export function splitInlineMath(text: string): { math: boolean; value: string }[] {
  const out: { math: boolean; value: string }[] = [];
  let buffer = '';
  let inMath = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '\\' && text[i + 1] === '$') {
      buffer += '$';
      i += 1;
      continue;
    }
    if (ch === '$') {
      if (buffer) out.push({ math: inMath, value: buffer });
      buffer = '';
      inMath = !inMath;
      continue;
    }
    buffer += ch;
  }
  // An unclosed $ is treated as literal text rather than swallowing the rest of the sentence.
  if (buffer)
    out.push(inMath ? { math: false, value: `$${buffer}` } : { math: false, value: buffer });
  return out;
}

/** Plain-text version for search indexing and summaries (math kept as its source). */
export const stripInlineMath = (text: string): string =>
  splitInlineMath(text)
    .map((p) => p.value)
    .join('');

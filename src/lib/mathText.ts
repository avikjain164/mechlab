const TOKEN = /([_^])\{([^}]*)\}|([_^])([A-Za-z0-9])/g;

/** Split `text` into plain strings and `_{sub}` / `^{sup}` segments (rendered by <MathText>). */
export function parseMathText(text: string): { kind: 'text' | 'sub' | 'sup'; value: string }[] {
  const out: { kind: 'text' | 'sub' | 'sup'; value: string }[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) out.push({ kind: 'text', value: text.slice(last, index) });
    const marker = match[1] ?? match[3];
    const value = match[2] ?? match[4] ?? '';
    out.push({ kind: marker === '_' ? 'sub' : 'sup', value });
    last = index + match[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', value: text.slice(last) });
  return out;
}

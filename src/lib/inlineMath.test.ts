import { describe, expect, it } from 'vitest';
import { splitInlineMath, stripInlineMath } from './inlineMath';

describe('splitInlineMath', () => {
  it('splits text and math', () => {
    expect(splitInlineMath('Force $F = ma$ applies.')).toEqual([
      { math: false, value: 'Force ' },
      { math: true, value: 'F = ma' },
      { math: false, value: ' applies.' },
    ]);
  });

  it('supports escaped dollars and unclosed math', () => {
    expect(splitInlineMath('Costs \\$5')).toEqual([{ math: false, value: 'Costs $5' }]);
    expect(splitInlineMath('Broken $x')).toEqual([
      { math: false, value: 'Broken ' },
      { math: false, value: '$x' },
    ]);
  });

  it('strips to searchable text', () => {
    expect(stripInlineMath('Use $v = d/t$ here')).toBe('Use v = d/t here');
  });
});

import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { parseMathText } from '@/lib/mathText';
import { MathText } from './MathText';

describe('parseMathText', () => {
  it('splits braced and single-character sub/superscripts', () => {
    expect(parseMathText('GR = N_{out} / N_{in}')).toEqual([
      { kind: 'text', value: 'GR = N' },
      { kind: 'sub', value: 'out' },
      { kind: 'text', value: ' / N' },
      { kind: 'sub', value: 'in' },
    ]);
    expect(parseMathText('x^2 + v_0')).toEqual([
      { kind: 'text', value: 'x' },
      { kind: 'sup', value: '2' },
      { kind: 'text', value: ' + v' },
      { kind: 'sub', value: '0' },
    ]);
  });

  it('leaves plain text untouched', () => {
    expect(parseMathText('τ = F · r · sin θ')).toEqual([
      { kind: 'text', value: 'τ = F · r · sin θ' },
    ]);
  });
});

describe('MathText', () => {
  it('renders real <sub> elements', () => {
    const { container } = render(
      <p>
        <MathText>{'MA = F_{out} / F_{in}'}</MathText>
      </p>,
    );
    expect(container.querySelectorAll('sub')).toHaveLength(2);
    expect(container.textContent).toBe('MA = Fout / Fin');
  });
});

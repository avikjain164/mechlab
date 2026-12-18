import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';

export interface NumberSpec {
  min: number;
  max: number;
  default: number;
  integer?: boolean;
}

/**
 * Numeric parameters mirrored to the URL query (debounced), so simulation setups can be
 * bookmarked, shared and reopened from Saved work. Out-of-range URL values are clamped.
 */
export function useUrlNumbers<K extends string>(specs: Record<K, NumberSpec>) {
  const [params, setParams] = useSearchParams();
  const [values, setValues] = useState<Record<K, number>>(() => {
    const out = {} as Record<K, number>;
    for (const key of Object.keys(specs) as K[]) {
      const spec = specs[key];
      const raw = params.get(key);
      const parsed = raw === null ? NaN : Number(raw);
      out[key] = Number.isFinite(parsed) ? clamp(parsed, spec) : spec.default;
    }
    return out;
  });

  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const next = new URLSearchParams();
      for (const [k, v] of Object.entries(values)) next.set(k, String(v));
      setParams(next, { replace: true, preventScrollReset: true });
    }, 350);
    return () => window.clearTimeout(timer.current);
  }, [values, setParams]);

  const set = useCallback(
    (key: K, value: number) => setValues((prev) => ({ ...prev, [key]: clamp(value, specs[key]) })),
    [specs],
  );
  const setMany = useCallback(
    (patch: Partial<Record<K, number>>) =>
      setValues((prev) => {
        const next = { ...prev };
        for (const [k, v] of Object.entries(patch) as [K, number][]) next[k] = clamp(v, specs[k]);
        return next;
      }),
    [specs],
  );
  const reset = useCallback(() => {
    const out = {} as Record<K, number>;
    for (const key of Object.keys(specs) as K[]) out[key] = specs[key].default;
    setValues(out);
  }, [specs]);

  return { values, set, setMany, reset };
}

function clamp(value: number, spec: NumberSpec): number {
  const v = Math.min(spec.max, Math.max(spec.min, value));
  return spec.integer ? Math.round(v) : v;
}

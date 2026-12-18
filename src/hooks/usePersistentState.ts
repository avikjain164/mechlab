import { useCallback, useState } from 'react';

/**
 * State mirrored to localStorage for per-device UI preferences only (e.g. sidebar collapsed).
 * Storage can be unavailable (private mode, blocked site data): every access is guarded and
 * the component falls back to in-memory state.
 */
export function usePersistentState<T>(key: string, initial: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored === null ? initial : (JSON.parse(stored) as T);
    } catch {
      return initial;
    }
  });

  const update = useCallback(
    (next: T) => {
      setValue(next);
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Preference simply won't persist; nothing else depends on it.
      }
    },
    [key],
  );

  return [value, update];
}

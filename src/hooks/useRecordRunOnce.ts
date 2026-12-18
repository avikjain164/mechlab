import { useCallback, useRef } from 'react';
import { useActivity } from './useData';

/** Records one simulation run per page visit, the first time the user starts it. */
export function useRecordRunOnce(slug: string) {
  const activity = useActivity();
  const recorded = useRef(false);
  return useCallback(() => {
    if (recorded.current) return;
    recorded.current = true;
    void activity.simulationRun(slug);
  }, [activity, slug]);
}

import { useCallback, useEffect, useRef, useState } from 'react';

interface ClockOptions {
  /** Simulated seconds per real second. */
  rate?: number;
  /** Stop automatically when simulated time reaches this value. */
  until?: number;
  /** Called with the simulated time step each frame (for integrators). */
  onTick?: (dt: number) => void;
}

/**
 * requestAnimationFrame clock for simulations. Real frame time is clamped to 100 ms so a
 * backgrounded tab (where rAF pauses) resumes smoothly instead of jumping ahead.
 */
export function useSimulationClock({ rate = 1, until, onTick }: ClockOptions = {}) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timeRef = useRef(0);
  const rateRef = useRef(rate);
  const untilRef = useRef(until);
  const tickRef = useRef(onTick);

  useEffect(() => {
    rateRef.current = rate;
    untilRef.current = until;
    tickRef.current = onTick;
  });

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last: number | null = null;
    const loop = (now: number) => {
      const realDt = last === null ? 0 : Math.min((now - last) / 1000, 0.1);
      last = now;
      let dt = realDt * rateRef.current;
      const limit = untilRef.current;
      if (limit !== undefined && timeRef.current + dt >= limit) {
        dt = Math.max(0, limit - timeRef.current);
        timeRef.current = limit;
        tickRef.current?.(dt);
        setTime(limit);
        setPlaying(false);
        return;
      }
      timeRef.current += dt;
      tickRef.current?.(dt);
      setTime(timeRef.current);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const reset = useCallback(() => {
    timeRef.current = 0;
    setTime(0);
    setPlaying(false);
  }, []);

  const seek = useCallback((t: number) => {
    timeRef.current = t;
    setTime(t);
  }, []);

  return { time, playing, setPlaying, reset, seek };
}

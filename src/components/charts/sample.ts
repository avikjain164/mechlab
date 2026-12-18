/** A type alias (not an interface) so it is assignable to the chart's generic row type. */
export type XY = { x: number; y: number };

/** Evenly sample y = f(x) over [a, b] (n + 1 points, inclusive). */
export function sample(f: (x: number) => number, a: number, b: number, n = 60): XY[] {
  const out: XY[] = [];
  for (let i = 0; i <= n; i += 1) {
    const x = a + ((b - a) * i) / n;
    out.push({ x, y: f(x) });
  }
  return out;
}

// Shared geometry for the guitar drawings. Units are roughly millimetres.

export type Pt = readonly [number, number];

/** Smooth open curve through points (Catmull–Rom converted to cubic Béziers). */
export function smooth(points: Pt[], tension = 1): string {
  if (points.length < 2) return '';
  const p = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))];
  let d = `M${f(p(0)[0])} ${f(p(0)[1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = p(i - 1), [x1, y1] = p(i), [x2, y2] = p(i + 1), [x3, y3] = p(i + 2);
    const c1x = x1 + ((x2 - x0) / 6) * tension, c1y = y1 + ((y2 - y0) / 6) * tension;
    const c2x = x2 - ((x3 - x1) / 6) * tension, c2y = y2 - ((y3 - y1) / 6) * tension;
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(x2)} ${f(y2)}`;
  }
  return d;
}

/** Smooth closed outline through points. */
export function smoothClosed(points: Pt[], tension = 1): string {
  const n = points.length;
  const p = (i: number) => points[((i % n) + n) % n];
  let d = `M${f(p(0)[0])} ${f(p(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = p(i - 1), [x1, y1] = p(i), [x2, y2] = p(i + 1), [x3, y3] = p(i + 2);
    const c1x = x1 + ((x2 - x0) / 6) * tension, c1y = y1 + ((y2 - y0) / 6) * tension;
    const c2x = x2 - ((x3 - x1) / 6) * tension, c2y = y2 - ((y3 - y1) / 6) * tension;
    d += ` C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(x2)} ${f(y2)}`;
  }
  return d + 'Z';
}

/** Mirror a list of points across x = 0 (and reverse, so the outline keeps its direction). */
export const mirror = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [-x, y] as const).reverse();

const f = (n: number) => Math.round(n * 10) / 10;

/** Distance from the nut to fret n for a given scale length (equal temperament). */
export const fretDist = (n: number, scale: number) => scale * (1 - Math.pow(2, -n / 12));

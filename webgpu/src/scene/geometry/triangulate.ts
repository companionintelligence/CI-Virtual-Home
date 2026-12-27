import type { Vec2 } from './MeshBuilder';

const turn = (a: Vec2, b: Vec2, c: Vec2): number => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const area = (r: readonly Vec2[]): number => r.reduce((sum, p, i) => { const q = r[(i + 1) % r.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const same = (a: Vec2, b: Vec2): boolean => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
const within = (p: Vec2, a: Vec2, b: Vec2, c: Vec2): boolean => turn(a, b, p) >= -1e-12 && turn(b, c, p) >= -1e-12 && turn(c, a, p) >= -1e-12;
const crosses = (a: Vec2, b: Vec2, c: Vec2, d: Vec2): boolean => turn(a, b, c) * turn(a, b, d) < -1e-18 && turn(c, d, a) * turn(c, d, b) < -1e-18;

/** Whether a point lies on the line between two others, short of its ends. */
const between = (p: Vec2, a: Vec2, b: Vec2): boolean => !same(p, a) && !same(p, b) && Math.abs(turn(a, b, p)) < 1e-9 && (p[0] - a[0]) * (p[0] - b[0]) + (p[1] - a[1]) * (p[1] - b[1]) < 0;

/** Triangles, counter-clockwise, over an outline with holes: ear clipping, for outlines of up to a few hundred points. Indices count the outline first, then each hole in turn. */
export function triangulate(outline: readonly Vec2[], holes: readonly (readonly Vec2[])[] = []): [number, number, number][] {
  const points = [...outline, ...holes.flat()], out: [number, number, number][] = [];
  let ring = outline.map((_, i) => i), start = outline.length;
  if (area(outline) < 0) ring.reverse();
  const loops = holes.map((h) => { const ids = h.map((_, i) => start + i); start += h.length; return area(h) > 0 ? ids.reverse() : ids; });
  // Each hole joins the outline through a cut to the nearest corner in sight; the rightmost hole goes first, so cuts never cross.
  loops.sort((a, b) => Math.max(...b.map((i) => points[i]![0])) - Math.max(...a.map((i) => points[i]![0])));
  loops.forEach((loop, k) => {
    const edges = [ring, ...loops.slice(k)].flatMap((r) => r.map((i, n) => [i, r[(n + 1) % r.length]!] as const));
    let best: [number, number] = [0, 0], nearest = Infinity;
    ring.forEach((i, n) => loop.forEach((j, m) => {
      const p = points[i]!, q = points[j]!, d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d >= nearest) return;
      const before = points[ring[(n - 1 + ring.length) % ring.length]!]!, after = points[ring[(n + 1) % ring.length]!]!, convex = turn(before, p, after) > 0;
      const opensTo = convex ? turn(before, p, q) >= -1e-12 && turn(p, after, q) >= -1e-12 : !(turn(before, p, q) < 0 && turn(p, after, q) < 0);
      // A cut along the edge of another hole, as where windows line up with a door, would close the way to that one.
      if (opensTo && !edges.some(([a, b]) => crosses(p, q, points[a]!, points[b]!) || between(points[a]!, p, q))) { nearest = d; best = [n, m]; }
    }));
    const [n, m] = best;
    ring = [...ring.slice(0, n + 1), ...loop.slice(m), ...loop.slice(0, m + 1), ...ring.slice(n)];
  });
  let guard = ring.length * 2;
  while (ring.length > 3 && guard-- > 0) {
    let ear = -1, thin = -1;
    for (let i = 0; i < ring.length; i++) {
      const a = points[ring[(i - 1 + ring.length) % ring.length]!]!, b = points[ring[i]!]!, c = points[ring[(i + 1) % ring.length]!]!, t = turn(a, b, c);
      if (Math.abs(t) <= 1e-12) { thin = i; continue; }
      if (t < 0 || ring.some((k) => { const p = points[k]!; return !same(p, a) && !same(p, b) && !same(p, c) && within(p, a, b, c); })) continue;
      ear = i;
      break;
    }
    const at = ear >= 0 ? ear : thin;
    if (at < 0) break;
    if (ear >= 0) out.push([ring[(at - 1 + ring.length) % ring.length]!, ring[at]!, ring[(at + 1) % ring.length]!]);
    ring.splice(at, 1);
  }
  if (ring.length === 3 && turn(points[ring[0]!]!, points[ring[1]!]!, points[ring[2]!]!) > 1e-12) out.push(ring as [number, number, number]);
  return out;
}

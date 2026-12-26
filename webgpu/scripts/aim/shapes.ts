import type { Aabb, Vec3 } from '../../src/scene/geometry/MeshBuilder';
import type { HomePlan } from '../../src/scene/plan';
import { Tracer, TRIANGLE } from '../light/tracer';
import { growTree } from '../light/tree';

/** What one looks through; a lampshade hides as much as a wall. */
const CLEAR: ReadonlySet<string> = new Set(['glass', 'mist', 'flame', 'pool']);

/** A home for casting rays: everything in it that hides what is behind it, but for its plants and for what is `gone`, SETUP or AFTER. */
export function shapesOf({ batches }: HomePlan, gone: number): Tracer {
  const solid: number[] = [], boxes: number[] = [];
  for (const { kind, ranges, positions: p, indices } of batches) if (!CLEAR.has(kind)) for (const { part, start, count } of ranges) if (part !== gone) for (let i = start; i < start + count; i += 3) {
    const [a, b, c] = [indices[i]! * 3, indices[i + 1]! * 3, indices[i + 2]! * 3] as const;
    solid.push(p[a]!, p[a + 1]!, p[a + 2]!, p[b]! - p[a]!, p[b + 1]! - p[a + 1]!, p[b + 2]! - p[a + 2]!, p[c]! - p[a]!, p[c + 1]! - p[a + 1]!, p[c + 2]! - p[a + 2]!);
    for (const pick of [Math.min, Math.max]) for (let k = 0; k < 3; k++) boxes.push(pick(p[a + k]!, p[b + k]!, p[c + k]!));
  }
  const tree = growTree(Float32Array.from(boxes)), none = growTree(new Float32Array(0)), packs = new Float32Array(tree.order.length * TRIANGLE);
  tree.order.forEach((from, to) => { if (from >= 0) for (let k = 0; k < TRIANGLE; k++) packs[((to >> 2) * TRIANGLE + k) * 4 + (to & 3)] = solid[from * TRIANGLE + k]!; });
  const count = tree.order.length, empty = new Float32Array(4 * TRIANGLE);
  return new Tracer({ solid: tree, packs, flags: new Uint8Array(count), loose: new Uint8Array(count), owner: new Int16Array(count).fill(-1), clear: none, panes: empty, through: new Float32Array(4), plants: none, crowns: empty });
}

/** A point on a thing: where it is, which way its surface faces, square metres it stands for, and whether both its faces are seen. */
export interface Dot { at: Vec3; n: Vec3; area: number; thin: boolean }
/** Metres that a triangle may reach out of the box of a thing and still belong to it, but for below, where the cushion is that it lies on. */
const LOOSE = 0.02, UNDER = 0.002;

/** Points spread evenly over the surface of what stands in a box; none where only plants grow. */
export function dotsOn({ batches }: HomePlan, { min, max }: Aabb, gone: number, count = 60): Dot[] {
  const found: { a: Vec3; u: Vec3; v: Vec3; n: Vec3; area: number; thin: boolean }[] = [], lies = (p: ArrayLike<number>, o: number): boolean => [0, 1, 2].every((k) => p[o + k]! > min[k]! - (k === 1 ? UNDER : LOOSE) && p[o + k]! < max[k]! + LOOSE);
  let all = 0;
  for (const { kind, ranges, positions: p, indices } of batches) for (const { part, start, count: many, bounds: b } of ranges) {
    if (part === gone || [0, 1, 2].some((k) => b.min[k]! > max[k]! || b.max[k]! < min[k]!)) continue;
    for (let i = start; i < start + many; i += 3) {
      const o = [indices[i]! * 3, indices[i + 1]! * 3, indices[i + 2]! * 3] as const;
      if (!o.every((v) => lies(p, v))) continue;
      const [a, u, v] = [0, 1, 2].map((j) => [0, 1, 2].map((k) => p[o[j]! + k]! - (j ? p[o[0] + k]! : 0))) as unknown as [Vec3, Vec3, Vec3], c: Vec3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], twice = Math.hypot(...c);
      if (twice < 1e-10) continue;
      found.push({ a, u, v, n: [c[0] / twice, c[1] / twice, c[2] / twice], area: twice / 2, thin: kind === 'thin' || kind === 'shade' });
      all += twice / 2;
    }
  }
  const dots: Dot[] = [];
  let passed = 0;
  for (const { a, u, v, n, area, thin } of found) {
    passed += area;
    // One for every so many square metres, wherever in the triangle that falls.
    while (dots.length < count && (dots.length + 0.5) * all / count < passed) {
      const i = dots.length + 1, r = Math.sqrt(i * 0.7548776662 % 1), s = i * 0.5698402909 % 1;
      dots.push({ at: [0, 1, 2].map((k) => a[k]! + (u[k]! * (1 - s) + v[k]! * s) * r) as unknown as Vec3, n, area: all / count, thin });
    }
  }
  return dots;
}

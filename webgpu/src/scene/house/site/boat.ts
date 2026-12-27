import type { MeshBuilder, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { insideOutline } from '../../landscape/outline';
import { blend, woodFinish } from '../surfaces';
import { outlineOf, type Entry, type Garden } from './garden';
import { area, centroid, clamp, mix, slab, turned, type Outline } from './shapes';
import type { Water } from './water';

/** A rowing boat. A spec draws one as low decks laid over one another on a pond: the largest is the middle of its hull, the bars across it are its seats. */
export interface Boat { parts: ReadonlySet<Entry>; i: number; at: Vec2; /** Degrees from the x axis to its bow. */ turn: number; length: number; beam: number; color: string; seats: readonly { at: number; color: string }[] }

const barred = (o: Outline): boolean => { const [a, b, c] = o as [Vec2, Vec2, Vec2]; return Math.min(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1])) < 0.2; };
const touching = (p: Outline, q: Outline): boolean => [...p, centroid(p)].some((a) => insideOutline(q, ...a)) || [...q, centroid(q)].some((a) => insideOutline(p, ...a));

export function boatsOn(g: Garden): Boat[] {
  const ponds = g.entries.filter(({ item }) => item.type === 'pond').map(({ item }) => outlineOf(item)), afloat = g.entries.filter(({ item: o }) => o.type === 'deck' && !o.poly && o.posts === false && (o.h ?? 0.12) < 0.4 && Math.max(o.w ?? 4, o.d ?? 3) < 3.2).map((entry) => ({ entry, outline: outlineOf(entry.item) })).filter(({ outline }) => ponds.some((p) => outline.every((c) => insideOutline(p, ...c)))), left = new Set(afloat), out: Boat[] = [];
  for (const first of afloat) {
    if (!left.delete(first)) continue;
    const parts = [first];
    for (const p of parts) for (const q of [...left]) if (touching(p.outline, q.outline)) { left.delete(q); parts.push(q); }
    const bars = parts.filter((p) => barred(p.outline)), [hull] = parts.filter((p) => !bars.includes(p)).sort((p, q) => Math.abs(area(q.outline)) - Math.abs(area(p.outline)));
    if (!hull || bars.length < 2) continue;
    const { item, i } = hull.entry, w = item.w ?? 4, d = item.d ?? 3, middle = centroid(hull.outline), way = (item.rot ?? 0) + (w < d ? 90 : 0), along = (p: Vec2): number => turned([p], -way, middle)[0]![0] - middle[0], reach = parts.flatMap((p) => p.outline.map(along)), lo = Math.min(...reach), hi = Math.max(...reach), bow = hi >= -lo ? 1 : -1;
    const length = clamp(hi - lo, 2.2, 4.4), center = (hi + lo) / 2, [at] = turned([[middle[0] + center, middle[1]]], way, middle) as [Vec2];
    out.push({ parts: new Set(parts.map((p) => p.entry)), i, at, turn: way + (bow > 0 ? 0 : 180), length, beam: clamp(Math.min(w, d) * 1.18, 0.95, 1.4), color: item.color ?? '#5a4030', seats: bars.map((p) => ({ at: (along(centroid(p.outline)) - center) * bow, color: p.entry.item.color ?? '#8a6d4a' })) });
  }
  return out;
}

const STRAKES = 4, SKIN = 0.014;
/** Builds the boats where they float: lapped planks on a flat bottom, seats, frames and a pair of oars. */
export function launch(g: Garden, boats: readonly Boat[], waters: readonly Water[]): void {
  for (const boat of boats) {
    const water = waters.find((w) => w.kind === 'pond' && insideOutline(w.outline, ...boat.at));
    if (water) float(g, boat, water.surface); else g.problem(`boat ${boat.i} lies on no water`);
  }
}
/** Builds one boat on water whose surface lies at a height. */
export function float(g: Garden, { at, turn, length, beam, color, seats, i }: Omit<Boat, 'parts'>, surface: number): void {
  g.b.place([at[0], surface, at[1]], turn, () => rowboat(g.b, g.house.yardAt(...at), { length, beam, color, seats }));
  g.take('object', slab(at, length, beam, turn), i);
}

/** Metres that the bottom of a rowing boat lies under the water it floats on. */
export const DRAUGHT = 0.07;
export interface Rowboat { length: number; beam: number; color: string; /** Of the planks inside; default that of the outside. */ inside?: string; seats: readonly { at: number; color: string }[]; /** They lie inboard on the seats; default true. */ oars?: boolean; /** Canvas over a hole in its side, nailed on and painted over once. */ patch?: string; /** Turned over it shows its bottom, and has nothing loose in it. */ bare?: boolean }
/** Heights on the board across the stern where its outline bends. */
const STERN = [0, 0.2, 0.45, 0.72, 1] as const;
/** Draws a rowing boat of lapped planks along the x axis, its bow toward +x and the water at y = 0. */
export function rowboat(b: MeshBuilder, zone: string, { length: long, beam, color, inside = color, seats, oars = true, patch, bare = false }: Rowboat): void {
  const plank = b.batch(zone, { finish: woodFinish(color), color }), dark = b.batch(zone, { finish: woodFinish(color), color: blend(color, '#0c0907', 0.25) }), pale = b.batch(zone, { finish: woodFinish(seats[0]!.color), color: seats[0]!.color }), iron = b.batch(zone, { finish: 'blackMetal', color: '#4b4a47' }), n = b.segments(18, 9), half = beam / 2;
  // Seen from above it is widest a little behind its middle; `t` runs from the stern to the bow.
  const wide = (t: number): number => half * (t < 0.42 ? mix(0.74, 1, Math.sin(t / 0.42 * Math.PI / 2)) : Math.cos(Math.pow((t - 0.42) / 0.58, 1.7) * Math.PI / 2) * 0.985 + 0.015), sheer = (t: number): number => 0.3 + 0.17 * (t > 0.4 ? Math.pow((t - 0.4) / 0.6, 2) : Math.pow((0.4 - t) / 0.4, 2) * 0.35), keel = (t: number): number => -DRAUGHT + 0.2 * Math.pow(Math.max(0, (t - 0.55) / 0.45), 2.2) + 0.05 * Math.pow(Math.max(0, (0.25 - t) / 0.25), 2);
  const chine = (t: number): number => wide(t) * mix(0.72, 0.2, Math.pow(Math.max(0, (t - 0.5) / 0.5), 1.6)), x = (t: number, up = 0): number => (t - 0.5) * long + 0.1 * up * Math.pow(t, 3) - 0.05 * up * Math.pow(1 - t, 3), side = (t: number, up: number, off: number): Vec2 => [mix(chine(t), wide(t), Math.pow(up, 0.72)) + off, mix(keel(t), sheer(t), up)];
  {
    const points: Vec3[] = [], outer: [number, number, number][] = [], inner: [number, number, number][] = inside === color ? outer : [], row = (s: number, up: number, off: number): number => { const from = points.length; for (let k = 0; k <= n; k++) { const t = k / n, [z, y] = side(t, up, off * Math.min(1, (1 - t) * 9)); points.push([x(t, up), y, z * s]); } return from; };
    // Where the planks run together at the bow a face has no area.
    const apart = (p: number, q: number): boolean => points[p]!.some((v, k) => Math.abs(v - points[q]![k]!) > 1e-5), face = (p: number, q: number, r: number): void => { if (apart(p, q) && apart(q, r) && apart(r, p)) triangles.push([p, q, r]); };
    let triangles = outer;
    const skin = (p: number, q: number, s: number): void => { for (let k = 0; k < n; k++) { const [a, c, e, f] = [p + k, p + k + 1, q + k + 1, q + k]; if (s > 0) { face(a, c, e); face(a, e, f); } else { face(a, e, c); face(a, f, e); } } };
    for (const s of [1, -1]) {
      for (let k = 0; k < STRAKES; k++) { const lip = row(s, k / STRAKES, 0), foot = row(s, k / STRAKES, 0.016), head = row(s, (k + 1) / STRAKES, 0.001); skin(lip, foot, s); skin(foot, head, s); }
      const head = row(s, 1, -SKIN), low = row(s, 0, -SKIN), middle = row(s, 0.5, -SKIN);
      triangles = inner; skin(head, middle, s); skin(middle, low, s); triangles = outer;
    }
    const left = row(1, 0, 0.006), right = row(-1, 0, 0.006), port = row(1, 0.04, -SKIN), starboard = row(-1, 0.04, -SKIN);
    skin(right, left, 1); triangles = inner; skin(port, starboard, 1);
    b.mesh(plank, points, outer, 32);
    if (inner !== outer) b.mesh(b.batch(zone, { finish: woodFinish(inside), color: inside }), points, inner, 32);
    // The flat board across the stern, and the post the planks run up to at the bow.
    const stern = (o: number, grow: number): Vec3[] => [...STERN.map((up) => [1, up]), ...[...STERN].reverse().map((up) => [-1, up])].map(([s, up]): Vec3 => { const [z, y] = side(0, up!, grow); return [x(0, up) + o, y + (up === 1 ? 0.03 : 0), z * s!]; });
    const out = stern(-0.014, 0.02), back = stern(0.016, 0.02);
    b.polygon(dark, [...out].reverse()); b.polygon(dark, back);
    out.forEach((p, k) => { const q = out[(k + 1) % out.length]!, r = back[(k + 1) % out.length]!, v = back[k]!; b.polygon(dark, [p, q, r, v], { bake: false }); });
    b.tube(dark, [0, 0.35, 0.7, 1].map((up): Vec3 => [x(1, up) + 0.012, mix(keel(1) - 0.02, sheer(1) + 0.05, up), 0]), 0.021, { segments: 6 });
    // A keel along its middle that deepens toward the stern, and a runner on each side for the shingle, both rubbed pale.
    b.sweep(dark, [[-0.014, -0.03], [0.014, -0.03], [0.018, 0.012], [-0.018, 0.012]], Array.from({ length: n + 1 }, (_, k): Vec3 => { const t = mix(0.004, 0.985, k / n); return [x(t), keel(t) - 0.024 * Math.max(0, 1 - t * 2.6), 0]; }), { up: [0, 1, 0] });
    for (const s of [1, -1]) b.sweep(pale, [[-0.013, -0.02], [0.013, -0.02], [0.016, 0.01], [-0.016, 0.01]], Array.from({ length: n + 1 }, (_, k): Vec3 => { const t = mix(0.14, 0.7, k / n); return [x(t), keel(t), s * chine(t) * 0.62]; }), { up: [0, 1, 0] });
    for (const s of [1, -1]) b.sweep(pale, s > 0 ? [[-0.022, -0.03], [0.02, -0.03], [0.02, 0.004], [-0.022, 0.004]] : [[-0.02, -0.03], [0.022, -0.03], [0.022, 0.004], [-0.02, 0.004]], Array.from({ length: n + 1 }, (_, k): Vec3 => { const t = k / n, [z, y] = side(t, 1, 0.002); return [x(t, 1), y, z * s]; }), { up: [0, 1, 0] });
    for (const t of [0.14, 0.32, 0.5, 0.68, 0.84]) for (const s of [1, -1]) b.tube(dark, [0.04, 0.4, 0.75, 0.97].map((up): Vec3 => { const [z, y] = side(t, up, -SKIN - 0.006); return [x(t, up), y, z * s]; }), 0.011, { segments: 5, caps: false });
    // Loose boards over the bottom, just above the water outside.
    const at0 = 0.04, at1 = 0.84, floor = 0.022, boards = 5;
    for (let k = 0; k < boards; k++) {
      const lane = (t: number, u: number): Vec2 => { const w = Math.max(0.02, side(t, clamp((floor - keel(t)) / (sheer(t) - keel(t)), 0, 1), -SKIN - 0.018)[0]); return [x(t), mix(-w, w, (k + u) / boards)]; }, ts = Array.from({ length: 6 }, (_, j) => mix(at0, at1, j / 5));
      b.prism(pale, [...ts.map((t) => lane(t, 0.03)), ...ts.reverse().map((t) => lane(t, 0.97))], floor - 0.014, floor, { bake: false });
    }
    const places = [...seats].sort((p, q) => p.at - q.at).map((s) => clamp(s.at / long + 0.5, 0.13, 0.82)), top = (t: number): number => sheer(t) - 0.085;
    for (const t of places) { const w = side(t, (top(t) - keel(t)) / (sheer(t) - keel(t)), -SKIN - 0.004)[0]; b.box(pale, [x(t) - 0.1, top(t) - 0.022, -w], [x(t) + 0.1, top(t), w], { bevel: 0.005 }); }
    const row0 = places[Math.floor((places.length - 1) / 2)]!, pin = clamp(row0 - 0.3 / long, 0.2, 0.7);
    if (!bare) for (const s of [1, -1]) {
      const [z, y] = side(pin, 1, 0), px = x(pin, 1);
      b.box(pale, [px - 0.09, y, z * s - 0.02], [px + 0.09, y + 0.02, z * s + 0.02], { bevel: 0.004 });
      b.tube(iron, [[-0.034, 0.1], [-0.036, 0.055], [-0.02, 0.028], [0.02, 0.028], [0.036, 0.055], [0.034, 0.1]].map(([dx, dy]): Vec3 => [px + dx!, y + dy!, z * s]), 0.0065, { segments: 5, smooth: 2 });
      if (!oars) continue;
      // The oars lie inboard on the seats, blades to the stern.
      const deck = Math.max(...places.map(top)) + 0.02, a: Vec3 = [-long * 0.27, deck + 0.012, s * half * 0.34], c: Vec3 = [long * 0.39, deck + 0.03, s * half * 0.16];
      b.tube(pale, [a, c], 0.017, { segments: 7 });
      b.along(a, [a[0] - 0.42, a[1] - 0.004, a[2] + s * 0.03], (l) => b.box(pale, [-0.06, -0.05, -0.006], [0.06, l, 0.006], { bevel: 0.004 }));
    }
    if (patch) {
      // A square of sailcloth over the sprung plank, tacks all around and paint that has cracked at its folds.
      const cloth = b.batch(zone, { finish: 'canvas', color: patch }), tack = b.batch(zone, { finish: 'copper', color: '#a8683f' }), spot = (u: number, v: number, off: number): Vec3 => { const t = mix(0.5, 0.5 + 0.44 / long, u), up = mix(0.3, 0.86, v), [z, y] = side(t, up, off); return [x(t, up), y, z]; };
      b.grid(cloth, 6, 8, (u, v) => spot(u + 0.012 * Math.sin(v * 9), v + 0.014 * Math.sin(u * 8), 0.021 + 0.003 * Math.sin(u * 11 + v * 7)));
      for (let k = 0; k < 20; k++) { const e = k % 5 / 5 + 0.1, q = Math.floor(k / 5), [u, v] = q === 0 ? [e, 0.05] : q === 1 ? [0.95, e] : q === 2 ? [1 - e, 0.95] : [0.05, 1 - e], [px, py, pz] = spot(u!, v!, 0.021); b.ellipsoid(tack, [px, py, pz + 0.002], [0.007, 0.007, 0.004], { segments: 6 }); }
    }
    b.collider([-long / 2, 0, -half], [long / 2, 0.4, half]);
  }
}

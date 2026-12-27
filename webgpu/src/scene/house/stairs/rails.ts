import type { Brush, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';

/** glass: panes in a floor channel or on studs. metal: slim bars. timber: square balusters. colonial: turned ones. slats: boards along the posts. parapet: a low wall. */
export type RailStyle = 'glass' | 'metal' | 'timber' | 'colonial' | 'slats' | 'parapet';
export interface RailLook { style: RailStyle; /** Posts and bars, or the low wall. */ body: Surface; /** The part held, or the coping. */ hand: Surface; h: number }

/** A stretch of railing over a line: a floor's edge, or the noses of a flight. */
export interface RailRun {
  from: Vec3; to: Vec3;
  /** Posts at its two ends. */
  posts?: readonly [boolean, boolean] | undefined;
  /** On a flight, whose noses the line passes: going and riser of its steps. */
  steps?: { going: number; riser: number } | undefined;
  /** Height of the underside of a floor it runs up against. */
  lid?: number | undefined;
  /** How much higher the railing is that each end meets; 0 where there is none. */
  meets?: readonly [number, number] | undefined;
  /** Out of doors, where posts need feet and rails shed water. */
  outdoors?: boolean | undefined;
}

/** Points of a section, in the order `MeshBuilder.sweep` wants, from its right half listed bottom to top. */
const section = (half: readonly Vec2[]): Vec2[] => [...half.map(([x, y]): Vec2 => [-x, y]), ...half.filter(([x]) => x > 1e-6).reverse()];
/** Handrails, resting on y = 0. */
const HAND: Record<Exclude<RailStyle, 'parapet'>, readonly Vec2[]> = {
  colonial: section([[0.019, 0], [0.019, 0.01], [0.027, 0.02], [0.033, 0.032], [0.031, 0.045], [0.018, 0.056], [0, 0.059]]),
  timber: section([[0.028, 0], [0.035, 0.007], [0.035, 0.032], [0.029, 0.041], [0.016, 0.044]]),
  metal: section([[0.022, 0], [0.025, 0.003], [0.025, 0.011], [0.022, 0.014]]),
  glass: section([[0.013, 0], [0.019, 0.007], [0.021, 0.017], [0.018, 0.03], [0.01, 0.038]]),
  slats: section([[0.041, 0], [0.045, 0.004], [0.045, 0.022], [0.04, 0.027]]),
};
const HEIGHT = { colonial: 0.059, timber: 0.044, metal: 0.014, glass: 0.038, slats: 0.027, parapet: 0 } as const;
const SMOOTH = { colonial: true, timber: true, metal: false, glass: true, slats: false } as const;
/** Dark, since a pane only shades what lies behind it. */
export const GLASS: Surface = { finish: 'gloss', color: '#131b18' };
const EDGE: Surface = { finish: 'gloss', color: '#7fa899' };

export const handrail = (b: MeshBuilder, brush: Brush, style: Exclude<RailStyle, 'parapet'>, path: readonly Vec3[]): void => b.sweep(brush, HAND[style], path, { smooth: SMOOTH[style] });

/** A handrail on brackets, for a wall at `out` metres toward local +X of the path (negative: toward -X), to which both its ends turn. The path is the rail's underside. */
export function wallRail(b: MeshBuilder, zone: Zone, look: RailLook, path: readonly Vec3[], out: number): void {
  const style = look.style === 'parapet' ? 'metal' : look.style === 'metal' ? 'glass' : look.style, metal = b.batch(zone, look.style === 'metal' || look.style === 'glass' ? look.body : { finish: 'blackMetal' });
  const a = path[0]!, e = path[path.length - 1]!, L = Math.hypot(e[0] - a[0], e[2] - a[2]), n = Math.max(2, Math.round(L / 0.95) + 1), sx = (e[2] - a[2]) / L * out, sz = -(e[0] - a[0]) / L * out;
  handrail(b, b.batch(zone, look.hand), style, [[a[0] + sx, a[1], a[2] + sz], ...path, [e[0] + sx, e[1], e[2] + sz]]);
  for (let i = 0; i < n; i++) {
    const t = (0.18 + (L - 0.36) * i / (n - 1)) / L, p: Vec3 = [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t, a[2] + (e[2] - a[2]) * t], q: Vec3 = [p[0] + sx, p[1] - 0.05, p[2] + sz];
    b.tube(metal, [p, [p[0], p[1] - 0.035, p[2]], [p[0] + sx * 0.4, p[1] - 0.05, p[2] + sz * 0.4], q], 0.006, { segments: 5, caps: false });
    b.cylinder(metal, [q[0] - sx * 0.12, q[1], q[2] - sz * 0.12], q, 0.026, { segments: 10, bevel: 0.002 });
  }
}

/** Railings with stout posts, of which two do not stand side by side. */
export const NEWELLED: ReadonlySet<RailStyle> = new Set(['timber', 'colonial', 'slats']);

/** A post at a corner or an end, standing on `at`; `stout` makes it that many times as wide. */
export function newel(b: MeshBuilder, zone: Zone, look: RailLook, at: Vec3, height = look.h, outdoors = false, stout = 1): void {
  const { style } = look, body = b.batch(zone, look.body), hand = b.batch(zone, look.hand), [x, y, z] = at;
  if (style === 'glass' || style === 'parapet') return;
  if (style === 'metal') {
    b.box(body, [x - 0.02, y, z - 0.02], [x + 0.02, y + height, z + 0.02], { skip: ['B'], bevel: 0.003, bake: false, occlude: false });
    b.box(body, [x - 0.045, y, z - 0.045], [x + 0.045, y + 0.008, z + 0.045], { skip: ['B'], bake: false, occlude: false });
    return;
  }
  const post = (brush: Brush, r: number, y0: number, y1: number, options: Parameters<MeshBuilder['box']>[3]): void => b.box(brush, [x - r * stout, y + y0, z - r * stout], [x + r * stout, y + y1, z + r * stout], { occlude: false, ...options });
  if (style === 'slats') {
    post(body, 0.034, 0, height - 0.026, { skip: ['B', 'T'], bevel: 0.004, upright: true });
    post(hand, 0.046, height - 0.028, height + 0.002, { bevel: 0.004, bake: false });
    return;
  }
  if (style === 'timber') {
    post(body, 0.045, 0, height + 0.07, { skip: ['B', 'T'], bevel: 0.005, upright: true });
    post(outdoors ? body : hand, 0.056, height + 0.068, height + 0.094, { bevel: 0.009, bake: false });
    return;
  }
  const s = 0.046, top = height + 0.1, waist = height - 0.2, turned = (points: readonly Vec2[]): Vec2[] => points.map(([r, h]) => [r * stout, h]);
  post(body, s, 0, 0.24, { skip: ['B'], bevel: 0.006 });
  b.lathe(body, [x, y, z], turned([[0.036, 0.236], [0.043, 0.25], [0.043, 0.262], [0.03, 0.276], [0.044, 0.33], [0.038, 0.42], [0.025, waist - 0.06], [0.036, waist - 0.036], [0.036, waist - 0.02], [0.03, waist]]), 10, 50);
  post(body, s, waist - 0.002, top, { bevel: 0.006 });
  post(hand, 0.06, top, top + 0.022, { bevel: 0.008, bake: false });
  b.lathe(hand, [x, y + top + 0.02, z], [[0.03, 0], [0.018, 0.01], [0.019, 0.017], [0.031, 0.029], [0.039, 0.045], [0.041, 0.059], [0.036, 0.075], [0.022, 0.089], [0, 0.095]], 16, 50);
}

function turnedBaluster(b: MeshBuilder, body: Brush, z: number, y0: number, y1: number): void {
  const h = y1 - y0, s = 0.0165, foot = Math.min(0.13, h * 0.2), head = Math.min(0.17, h * 0.22);
  const sides = (from: number, to: number): void => { b.box(body, [-s, from, z - s], [s, to, z + s], { skip: ['T', 'B'], bake: false, occlude: false }); };
  sides(y0, y0 + foot); sides(y1 - head, y1);
  const from = y0 + foot, span = h - foot - head;
  b.lathe(body, [0, from, z], [[0.012, 0], [0.018, span * 0.05], [0.011, span * 0.1], [0.021, span * 0.26], [0.0105, span * 0.84], [0.016, span * 0.9], [0.0125, span]], 6, 70);
}

/** Builds a railing and what keeps people behind it. */
export function buildRail(b: MeshBuilder, zone: Zone, look: RailLook, { from, to, posts = [true, true], steps, lid, meets = [0, 0], outdoors = false }: RailRun): void {
  const L = Math.hypot(to[0] - from[0], to[2] - from[2]), k = (to[1] - from[1]) / L;
  if (L < 0.04) return;
  const { style, h } = look, turn = Math.atan2(to[0] - from[0], to[2] - from[2]) * 180 / Math.PI;
  b.place(from, turn, () => {
    const roof = lid === undefined ? Infinity : lid - from[1], at = (z: number, y: number, x = 0): Vec3 => [x, k * z + y, z];
    /** Where something this far above the line meets the lid. */
    const until = (y: number): number => (k > 1e-6 && Number.isFinite(roof) ? Math.min(L, Math.max(0, (roof - y) / k)) : L);
    const body = b.batch(zone, look.body), hand = b.batch(zone, look.hand), ends = until(h);
    for (let z = 0, step = k === 0 ? L : 0.3; z < L - 1e-6; z += step) { const z1 = Math.min(L, z + step), top = Math.min(roof, k * z1 + h); if (top > k * z + 0.1) b.collider([-0.035, k * z - (steps ? 0.2 : 0), z], [0.035, top, z1]); }
    if (style === 'parapet') {
      // One of two walls that meet fills the corner, the other stops against it.
      const wall = 0.08, cope = 0.105, start = (d: number): number => (posts[0] ? -d : d), end = (d: number): number => (posts[1] ? L + d : L - d);
      b.box(body, [-wall, 0, start(wall)], [wall, h - 0.045, end(wall)], { skip: ['B', 'T'] });
      b.box(hand, [-cope, h - 0.045, start(cope)], [cope, h, end(cope)], { bevel: 0.008 });
      return;
    }
    if (style === 'glass') {
      const low = steps ? -0.14 : 0.03, panes = b.batch(zone, GLASS, 'glass', false), edge = b.batch(zone, EDGE, 'surface', false), studs = b.batch(zone, look.body), n = Math.max(1, Math.ceil(L / 1.3)), wide = L / n, top = h - 0.012;
      if (!steps) b.box(studs, [-0.028, 0, 0], [0.028, 0.05, L], { skip: ['B'], bevel: 0.003, occlude: false });
      for (let i = 0; i < n; i++) {
        const z0 = i * wide + 0.006, z1 = (i + 1) * wide - 0.006, meets = until(top), y0 = k * z0 + low, y1 = k * z1 + low;
        if (y0 > roof - 0.05) break;
        const outline: Vec3[] = y1 < roof ? [at(z0, low), at(z1, low)] : [at(z0, low), [0, roof, (roof - low) / k]];
        if (y1 < roof) outline.push([0, Math.min(roof, k * z1 + top), z1]);
        if (meets > z0 && meets < z1) outline.push([0, roof, meets]);
        outline.push([0, Math.min(roof, k * z0 + top), z0]);
        b.polygon(panes, outline, { bake: false });
        for (const z of [z0, z1]) { const bottom = k * z + low + (steps ? 0 : 0.02), up = Math.min(roof, k * z + top); if (up > bottom + 0.02) b.box(edge, [-0.006, bottom, z - 0.002], [0.006, up, z + 0.002], { skip: ['T', 'B'], bake: false, occlude: false }); }
        if (steps) for (const z of [z0 + 0.13, z1 - 0.13]) for (const y of [-0.085]) if (k * z + y < roof - 0.06) b.cylinder(studs, [-0.03, k * z + y, z], [0.012, k * z + y, z], 0.024, { segments: 9, bevel: 0.002 });
      }
      if (ends > 0.05) handrail(b, hand, 'glass', [at(0, h - 0.038), at(ends, h - 0.038)]);
      // Without a post the two handrails meet in a turned joint.
      for (const [i, z] of [0, L].entries()) if (meets[i] !== 0) { const top = k * z + h, next = top + meets[i]!; b.cylinder(hand, [0, Math.min(top, next) - 0.042, z], [0, Math.max(top, next) - 0.012, z], 0.024, { segments: 12, bevel: 0.004 }); }
      return;
    }
    if (ends > 0.05) handrail(b, hand, style, [at(0, h - HEIGHT[style]), at(ends, h - HEIGHT[style])]);
    const thick = style === 'metal' ? 0.02 : style === 'slats' ? 0.034 : 0.045, inner0 = posts[0] ? thick : 0, inner1 = L - (posts[1] ? thick : 0), under = h - HEIGHT[style] + 0.004;
    const bar = (z: number, size: number, y0: number, y1: number): void => { if (y1 - y0 > 0.06) b.box(body, [-size, y0, z - size], [size, y1, z + size], { skip: ['T', 'B'], bake: false, occlude: false }); };
    if (style === 'slats') {
      // Boards on the side people lean on, with less than a hand between them.
      const n = Math.max(3, Math.round((h - 0.12) / 0.18)), pitch = (h - HEIGHT.slats - 0.06) / n, board = pitch - 0.062, between = Math.ceil(L / 1.5);
      for (let i = 0; i < n; i++) { const y = 0.065 + i * pitch, stop = Math.min(inner1, until(y + board)); if (stop > inner0 + 0.05) b.sweep(body, [[-0.01, 0], [-0.011, board - 0.003], [-0.008, board], [0.008, board], [0.011, board - 0.003], [0.01, 0]], [at(inner0, y), at(stop, y)], { caps: false }); }
      for (let i = 1; i < between; i++) { const z = L * i / between, y1 = Math.min(roof, k * z + under); if (y1 - k * z > 0.1) b.box(body, [0.01, k * z - (steps ? 0.02 : 0), z - 0.03], [0.05, y1, z + 0.03], { skip: ['T', 'B'], bake: false, occlude: false, upright: true }); }
    } else if (style === 'colonial') {
      if (steps) for (let z = steps.going * 0.24; z < L - 0.05; z += steps.going / 2) { const y0 = Math.floor(z / steps.going + 1e-6) * steps.riser, y1 = Math.min(roof, k * z + under); if (y1 - y0 > 0.12) turnedBaluster(b, body, z, y0 - 0.003, y1); }
      else {
        // Along an open well one looks at its underside from the storeys below.
        b.box(body, [-0.024, 0, inner0], [0.024, 0.022, inner1], { bevel: 0.005, bake: false, occlude: false });
        const n = Math.max(1, Math.round((inner1 - inner0) / 0.115)), gap = (inner1 - inner0) / n;
        for (let i = 0; i < n; i++) turnedBaluster(b, body, inner0 + (i + 0.5) * gap, 0.018, under);
      }
    } else {
      const size = style === 'metal' ? 0.006 : 0.0155, foot = style === 'metal' ? 0.085 : 0.075, deep = style === 'metal' ? 0.01 : 0.032, half = style === 'metal' ? 0.014 : 0.022, n = Math.max(1, Math.round((inner1 - inner0) / (style === 'metal' ? 0.108 : 0.122))), gap = (inner1 - inner0) / n, stop = until(foot + deep);
      if (stop > inner0 + 0.05) b.sweep(body, [[-half, 0], [-half, deep], [half, deep], [half, 0]], [at(inner0, foot), at(Math.min(stop, inner1), foot)], { caps: false });
      if (style === 'timber') { const upper = until(under); if (upper > inner0 + 0.05) b.sweep(body, [[-half, -0.03], [-half, 0.004], [half, 0.004], [half, -0.03]], [at(inner0, under), at(Math.min(upper, inner1), under)], { caps: false }); }
      for (let i = 0; i < n; i++) {
        const z = inner0 + (i + 0.5) * gap;
        bar(z, size, k * z + foot + deep - 0.004, Math.min(roof, k * z + under));
      }
      // Posts between, so no stretch of rail is longer than it could carry.
      const spans = Math.ceil(L / (style === 'metal' ? 1.6 : 2.1));
      for (let i = 1; i < spans; i++) {
        const z = inner0 + (i * n / spans | 0) * gap, y = k * z - (steps ? 0.02 : 0);
        if (style === 'metal') { bar(z, 0.0175, y, Math.min(roof, k * z + under)); if (outdoors) b.box(body, [-0.04, y, z - 0.04], [0.04, y + 0.008, z + 0.04], { skip: ['B'], bake: false, occlude: false }); } else bar(z, 0.034, y, Math.min(roof, k * z + under));
      }
    }
    for (const [i, z] of [0, L].entries()) if (posts[i] && k * z < roof - 0.2) newel(b, zone, look, [0, k * z - (steps ? steps.riser * 0.6 : 0), z], Math.min(roof - k * z - 0.2, h + Math.max(0, meets[i]!)) + (steps ? steps.riser * 0.6 : 0), outdoors);
  });
}

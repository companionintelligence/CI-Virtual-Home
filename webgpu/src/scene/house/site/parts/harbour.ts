import type { Brush, MeshBuilder, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { digits } from '../../facade/entry';
import type { DockCrane, QuayEdge } from '../../parts';
import { blend, lightnessOf } from '../../surfaces';
import type { Entry, Garden } from '../garden';
import { gap, mix, segmentDistance, slab, toward } from '../shapes';
import { bar } from '../structures';
import { alongLine, LOOSE, mixed } from './kit';

/** Painted steel, whatever its color: rust red and brown are no timber here. */
const painted = (color: string): Surface => (lightnessOf(color) > 0.5 ? { finish: 'gloss', color } : { finish: 'blackMetal', color });
/** Metres between the two rails of a crane of 24 m. */
const GAUGE = 5.5;
type Section = readonly [t: number, w: number, h: number];

/** A mast or jib of four angles with lacing on every side. `sections` say how wide and how tall it is along its way, `side` which way its width goes. */
function lattice(b: MeshBuilder, brush: Brush, from: Vec3, to: Vec3, side: Vec3, sections: readonly Section[], bays: number, thick: number): void {
  const d: Vec3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]], l = Math.hypot(...d), n: Vec3 = [(d[1] * side[2] - d[2] * side[1]) / l, (d[2] * side[0] - d[0] * side[2]) / l, (d[0] * side[1] - d[1] * side[0]) / l];
  const size = (t: number): Vec2 => { const k = Math.max(1, sections.findIndex((s) => s[0] >= t - 1e-9)), [t0, w0, h0] = sections[k - 1]!, [t1, w1, h1] = sections[k]!, u = (t - t0) / (t1 - t0); return [mix(w0, w1, u) / 2, mix(h0, h1, u) / 2]; };
  const at = (t: number, x: number, y: number): Vec3 => { const [w, h] = size(t); return [0, 1, 2].map((c) => from[c]! + d[c]! * t + side[c]! * x * w + n[c]! * y * h) as unknown as Vec3; };
  const corners: readonly Vec2[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [x, y] of corners) for (let k = 0; k + 1 < sections.length; k++) bar(b, brush, at(sections[k]![0], x, y), at(sections[k + 1]![0], x, y), thick, thick, { up: n, ease: 0.004, caps: k === 0 || k + 2 === sections.length });
  for (let k = 0; k <= bays; k++) for (let c = 0; c < 4; c++) {
    const p = corners[c]!, q = corners[(c + 1) % 4]!, up = c % 2 ? side : n;
    bar(b, brush, at(k / bays, ...p), at(k / bays, ...q), thick * 0.55, thick * 0.55, { up: d.map((v) => v / l) as unknown as Vec3, ease: 0.002, caps: false });
    // The lacing goes to and fro, on opposite faces against each other.
    if (k < bays) { const [u, v] = (k + (c >> 1)) % 2 ? [p, q] : [q, p]; bar(b, brush, at(k / bays, ...u), at((k + 1) / bays, ...v), thick * 0.5, thick * 0.5, { up, ease: 0.002, caps: false }); }
  }
}

/** A box from its middle, for parts drawn around an axis. */
const block = (b: MeshBuilder, brush: Brush, x: number, y0: number, y1: number, z: number, w: number, d: number, bevel = 0.012): void => b.box(brush, [x - w / 2, y0, z - d / 2], [x + w / 2, y1, z + d / 2], { bevel });

export function buildDockCrane(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, h = 24, turn = 0, reach = 12.5, hook = 0.4, number, color = '#5f7f8a', cab = '#e4dcc4', door = true } = item as unknown as DockCrane, zone = house.yardAt(at[0], at[1]), y = g.standAt(at[0], at[1], item.y), k = h / 24;
  if (h < 14 || h > 40) { g.problem(`dock-crane ${i} is ${h} m high, one like this has 14 to 40`); return; }
  if (reach / k < 7 || reach / k > 17) { g.problem(`the jib of dock-crane ${i} cannot reach ${reach} m at this height, only ${(7 * k).toFixed(0)} to ${(17 * k).toFixed(0)}`); return; }
  const paint = b.batch(zone, painted(color)), dark = b.batch(zone, painted(blend(color, '#1c2224', 0.55))), iron = b.batch(zone, { finish: 'blackMetal', color: '#35332f' }), steel = b.batch(zone, { finish: 'brushedSteel', color: '#9a9a94' }), rope = b.batch(zone, { finish: 'blackMetal', color: '#2a2a29' }), white = b.batch(zone, painted('#efece2'));
  const house_ = b.batch(zone, { finish: 'corrugated', color: cab }), panel = b.batch(zone, { finish: 'gloss', color: cab }), glass = b.batch(zone, { finish: 'gloss', color: '#131b18' }, 'glass', false), ballast = b.batch(zone, { finish: 'concrete', color: '#8c8980' }), deck = b.batch(zone, { finish: 'brushedSteel', color: '#6d706e' });
  // On a quay with rails it runs on those.
  const railed = g.entries.some(({ item: q }) => q.type === 'quay' && (q as { rails?: unknown }).rails && Array.isArray(q.from) && Array.isArray(q.to) && segmentDistance(at[0], at[1], q.from as Vec2, q.to as Vec2) < 9);
  const X = 2.4, Z = GAUGE / 2, TOP = 7.1;
  b.place([at[0], y, at[1]], rot, () => {
    // Below: four legs on wheels, wide enough for a railway wagon to pass between them.
    for (const z of [-Z, Z]) {
      if (!railed) b.box(iron, [-9, 0, z - 0.035], [9, 0.05, z + 0.035], { ...LOOSE, skip: ['B'], bevel: 0.006 });
      block(b, paint, 0, 0.9, 1.3, z, 2 * X + 0.9, 0.34);
      for (const x of [-X, X]) {
        for (const d of [-0.42, 0.42]) { b.cylinder(steel, [x + d, 0.33, z - 0.06], [x + d, 0.33, z + 0.06], 0.28, { segments: b.segments(22, 12), bevel: 0.012 }); b.cylinder(dark, [x + d, 0.33, z - 0.2], [x + d, 0.33, z + 0.2], 0.07, { segments: 10 }); }
        for (const s of [-1, 1]) b.box(dark, [x - 0.68, 0.2, z + s * 0.15 - 0.03], [x + 0.68, 0.62, z + s * 0.15 + 0.03], { ...LOOSE, bevel: 0.012 });
        block(b, dark, x, 0.6, 0.91, z, 0.5, 0.36);
        bar(b, paint, [x, 1.28, z], [Math.sign(x) * 1.5, TOP, Math.sign(z) * 1.5], 0.4, 0.4, { up: [1, 0, 0], ease: 0.02 });
        b.collider([x - 0.72, 0, z - 0.3], [x + 0.72, 2.2, z + 0.3]);
      }
      // Two braces cross between the legs over each rail.
      const leg = (x: number, v: number): Vec3 => { const t = (v - 1.28) / (TOP - 1.28); return [mix(x, Math.sign(x) * 1.5, t), v, mix(z, Math.sign(z) * 1.5, t)]; };
      for (const s of [-1, 1]) bar(b, paint, leg(s * X, 1.5), leg(-s * X, 4.7), 0.11, 0.11, { up: [0, 0, 1], caps: false });
      bar(b, paint, leg(-X, 4.8), leg(X, 4.8), 0.18, 0.2, { caps: false });
      b.collider([-X, 0.9, z - 0.17], [X, 1.3, z + 0.17]);
    }
    for (const s of [-1, 1]) { block(b, paint, 0, TOP - 0.25, TOP + 0.25, s * 1.5, 3.5, 0.36); b.box(paint, [s * 1.5 - 0.18, TOP - 0.249, -1.33], [s * 1.5 + 0.18, TOP + 0.249, 1.33], { skip: ['N', 'S'], bevel: 0.012 }); }
    // A walkway of steel plate around the ring, and the ladder up to it along a leg.
    b.lathe(deck, [0, TOP + 0.25, 0], [[1.2, 0], [2.35, 0], [2.35, 0.05], [1.2, 0.05]], b.segments(40, 20), 20);
    const around = (r: number, v: number): Vec3[] => Array.from({ length: 33 }, (_, n): Vec3 => { const a = (n / 32 * 324 + 18) * Math.PI / 180; return [r * Math.cos(a), v, r * Math.sin(a)]; });
    for (const v of [0.55, 1.05]) b.tube(white, around(2.3, TOP + 0.3 + v), 0.022, { segments: 7 });
    around(2.3, TOP + 0.3).filter((_, n) => n % 4 === 0).forEach(([x, v, z]) => b.cylinder(white, [x, v, z], [x, v + 1.05, z], 0.022, { segments: 7 }));
    const foot: Vec3 = [X + 0.32, 1.1, 0.55], head: Vec3 = [2.36, TOP + 1.35, 0.25];
    b.along(foot, head, (l) => { for (const s of [-0.21, 0.21]) b.cylinder(white, [0, 0, s], [0, l, s], 0.024, { segments: 7 }); for (let v = 0.2; v < l - 0.9; v += 0.29) b.cylinder(white, [0, v, -0.21], [0, v, 0.21], 0.014, { segments: 6, caps: false }); });
    bar(b, paint, [X, 1.1, 0.34], [foot[0], 1.1, 0.34], 0.1, 0.1); bar(b, paint, [X, 1.1, 0.76], [foot[0], 1.1, 0.76], 0.1, 0.1);
    block(b, paint, X, 1.02, 1.18, 0, 0.16, 2 * Z - 0.3);
    b.lathe(dark, [0, TOP + 0.3, 0], [[1.35, 0], [1.35, 0.16], [1.5, 0.2], [1.5, 0.42], [0, 0.42]], b.segments(48, 24), 30);

    // Above: everything that turns.
    b.place([0, TOP + 0.72, 0], turn, () => {
      const J = -0.5, floor = 0.42, roof = floor + 2.5;
      for (const x of [-1.2, J, 1.35]) block(b, paint, x, 0, floor, -0.6, 0.26, x === J ? 5.6 : 5.2);
      block(b, paint, 0.08, 0.02, floor - 0.02, 2, 2.9, 0.24); block(b, paint, 0.08, 0.02, floor - 0.02, -3.1, 2.9, 0.24);
      b.box(deck, [-1.4, floor, -3.3], [1.95, floor + 0.05, 2.1], { bevel: 0.004 });
      // The house of the winches, with a roof that sheds the rain to its sides, and the weight that holds the jib up.
      b.box(house_, [-1.35, floor + 0.05, -3.2], [1.4, roof, 0.35], { skip: ['T', 'B'], upright: true });
      const crown: Vec2[] = Array.from({ length: 9 }, (_, n): Vec2 => { const t = n / 8 * 2 - 1; return [0.025 - t * 1.47, roof - 0.02 + 0.32 * (1 - t * t)]; });
      b.sweep(dark, [...crown, ...[...crown].reverse().map(([x, v]): Vec2 => [x, v - 0.04])].map(([x, v]): Vec2 => [x, v]).reverse(), [[0, 0, -3.3], [0, 0, 0.45]], { up: [0, 1, 0] });
      for (const z of [-3.2, 0.35]) { const face = [[-1.35, roof - 0.03], [1.4, roof - 0.03], ...crown.map(([x, v]): Vec2 => [Math.min(1.4, Math.max(-1.35, x)), v - 0.03])].map(([x, v]): Vec3 => [x!, v!, z]); b.polygon(panel, z > 0 ? face : face.reverse(), LOOSE); }
      block(b, ballast, 0.02, -0.15, floor + 1.25, -3.75, 2.7, 0.86, 0.03);
      for (const x of [-0.9, 0.95]) block(b, dark, x, -0.17, floor + 1.27, -3.75, 0.12, 0.9);
      for (const s of [-1, 1]) for (const z of [-2.35, -1.1]) b.place([s < 0 ? -1.35 : 1.4, floor + 1.55, z], s * 90, () => { b.quad(glass, [-0.3, -0.25, 0.012], [0.6, 0, 0], [0, 0.5, 0], LOOSE); for (const [p, q] of [[[-0.35, -0.3], [0.35, -0.25]], [[-0.35, 0.25], [0.35, 0.3]], [[-0.35, -0.25], [-0.3, 0.25]], [[0.3, -0.25], [0.35, 0.25]], [[-0.015, -0.25], [0.015, 0.25]]] as const) b.box(panel, [p[0], p[1], 0], [q[0], q[1], 0.035], { ...LOOSE, skip: ['N'], bevel: 0.004 }); });
      if (number !== undefined) for (const s of [-1, 1]) b.place([s < 0 ? -1.35 : 1.4, floor + 1.35, -0.32], s * 90, () => digits(b, dark, String(number), 0.95, 0.004, 0.006));

      // The cab hangs beside the jib: glass on three sides and in its floor's front, a seat and two levers.
      b.place([1.35, floor + 0.05, 1.4], 0, () => {
        const a = 0.62, e = 0.95, H = 2.1, post = (x: number, z: number): void => b.box(panel, [x - 0.035, 0, z - 0.035], [x + 0.035, H, z + 0.035], { ...LOOSE, bevel: 0.006 });
        b.box(panel, [-a - 0.03, -0.09, -e], [a + 0.03, 0, e + 0.03], { bevel: 0.008 });
        b.box(dark, [-a - 0.09, H, -e - 0.02], [a + 0.09, H + 0.07, e + 0.16], { bevel: 0.015 });
        for (const x of [-a, a]) for (const z of [e, -e + 0.04, 0.1]) post(x, z);
        const low = 0.72, side = (x: number, z0: number, z1: number): void => { b.box(panel, [x - 0.02, 0, z0], [x + 0.02, low, z1], { ...LOOSE, bevel: 0.004 }); b.quad(glass, x > 0 ? [x, low, z1] : [x, low, z0], [0, 0, x > 0 ? z0 - z1 : z1 - z0], [0, H - low, 0], LOOSE); };
        side(-a, -e + 0.07, 0.065); side(-a, 0.135, e - 0.035); side(a, 0.135, e - 0.035);
        b.box(panel, [-a + 0.035, 0, e - 0.02], [a - 0.035, 0.4, e + 0.02], { ...LOOSE, bevel: 0.004 });
        b.quad(glass, [-a + 0.035, 0.4, e], [2 * a - 0.07, 0, 0], [0, H - 0.4, 0], LOOSE); b.box(panel, [-0.015, 0.4, e - 0.02], [0.015, H, e + 0.02], { ...LOOSE, bevel: 0.003 });
        // Its door is on the outer side and stands open onto the deck when somebody is up there.
        const leaf = (): void => { b.box(panel, [0, 0.02, -0.02], [0.94, low, 0.02], { ...LOOSE, bevel: 0.004 }); for (const [p, q] of [[0, 0.05], [0.89, 0.94]] as const) b.box(panel, [p, low, -0.02], [q, H - 0.03, 0.02], { ...LOOSE, bevel: 0.004 }); b.box(panel, [0.05, H - 0.09, -0.02], [0.89, H - 0.03, 0.02], { ...LOOSE, bevel: 0.004 }); b.quad(glass, [0.05, low, 0], [0.84, 0, 0], [0, H - 0.09 - low, 0], LOOSE); };
        b.place([a + 0.022, 0, 0.065], door ? 5 : 90, leaf);
        b.cylinder(iron, [0, 0, 0.05], [0, 0.42, 0.05], 0.05, { segments: 10 }); b.box(iron, [-0.23, 0.42, -0.2], [0.23, 0.5, 0.26], { ...LOOSE, bevel: 0.02 }); b.box(iron, [-0.22, 0.52, -0.24], [0.22, 1.05, -0.17], { ...LOOSE, bevel: 0.02 });
        for (const s of [-1, 1]) { b.box(dark, [s * 0.36 - 0.09, 0, 0.1], [s * 0.36 + 0.09, 0.62, 0.45], { ...LOOSE, bevel: 0.012 }); b.cylinder(iron, [s * 0.36, 0.62, 0.28], [s * 0.36, 0.84, 0.31], 0.012, { segments: 6 }); b.ellipsoid(iron, [s * 0.36, 0.86, 0.312], [0.028, 0.028, 0.028], { segments: 10 }); }
      });

      // The frame over the roof that the jib hangs from.
      const apex = roof + 4.7, az = -0.9;
      for (const x of [J - 0.55, J + 0.55]) {
        bar(b, paint, [x, floor, 0.62], [x * 0.6 + J * 0.4, apex, az], 0.2, 0.2, { up: [1, 0, 0] }); bar(b, paint, [x, floor + 0.05, -3.34], [x * 0.6 + J * 0.4, apex, az - 0.1], 0.14, 0.14, { up: [1, 0, 0] });
      }
      for (const t of [0.52, 0.76]) bar(b, paint, [J - mix(0.55, 0.33, t), mix(floor, apex, t), mix(0.62, az, t)], [J + mix(0.55, 0.33, t), mix(floor, apex, t), mix(0.62, az, t)], 0.1, 0.1, { caps: false });
      const sheave = (v: number, z: number, r: number): void => { for (const x of [-0.2, 0.2]) b.cylinder(dark, [J + x - 0.045, v, z], [J + x + 0.045, v, z], r, { segments: b.segments(24, 14), bevel: 0.012 }); b.cylinder(steel, [J - 0.36, v, z], [J + 0.36, v, z], 0.045, { segments: 8 }); };
      sheave(apex + 0.05, az, 0.32);

      // The jib, and the ropes over its tip.
      const foot_: Vec3 = [J, floor + 0.4, 1.75], tipY = 24 - TOP - 0.72 - 0.3, tip: Vec3 = [J, tipY, reach / k], up = Math.hypot(tip[1] - foot_[1], tip[2] - foot_[2]);
      lattice(b, paint, foot_, tip, [1, 0, 0], [[0, 1.05, 0.3], [0.16, 1.05, 1], [0.7, 0.8, 0.8], [1, 0.5, 0.3]], Math.round(up / 1.05), 0.1);
      b.cylinder(dark, [J - 0.62, foot_[1], foot_[2]], [J + 0.62, foot_[1], foot_[2]], 0.09, { segments: 12 });
      for (const x of [J - 0.6, J + 0.6]) block(b, paint, x, floor, foot_[1] + 0.16, foot_[2], 0.1, 0.42);
      sheave(tip[1] + 0.05, tip[2] + 0.12, 0.27);
      const line = (p: Vec3, q: Vec3, sag = 0, r = 0.02): void => b.tube(rope, sag ? Array.from({ length: 9 }, (_, n): Vec3 => { const t = n / 8; return [mix(p[0], q[0], t), mix(p[1], q[1], t) - sag * 4 * t * (1 - t), mix(p[2], q[2], t)]; }) : [p, q], r, { segments: 5, caps: false });
      const low = mix(-TOP + 1.2, tip[1] - 2.5, hook);
      for (const x of [J - 0.2, J + 0.2]) {
        line([x, apex + 0.36, az], [x, tip[1] + 0.32, tip[2] + 0.1], 0.35); line([x, apex + 0.1, az + 0.3], [x, tip[1] - 0.1, tip[2] - 0.1], 0.5);
        line([x, roof + 0.2, -1.6], [x, apex + 0.05, az - 0.32]);
        line([x * 0.5 + J * 0.5, low + 0.75, tip[2] + 0.38], [x, tip[1] + 0.05, tip[2] + 0.38]);
      }
      // The hook under its block, heavy enough to pull the rope straight.
      b.place([J, low, tip[2] + 0.38], 0, () => {
        b.lathe(b.batch(zone, painted('#c9962f')), [0, 0.1, 0], [[0, 0], [0.16, 0.05], [0.2, 0.2], [0.2, 0.42], [0.11, 0.66], [0, 0.7]], 18, 30);
        b.tube(iron, [[0, 0.1, 0], [0, 0, 0], ...Array.from({ length: 9 }, (_, n): Vec3 => { const a = (90 - n * 30) * Math.PI / 180; return [0, -0.2 + 0.12 * Math.sin(a), 0.12 * Math.cos(a)]; })], 0.036, { segments: 8, taper: (t) => (t > 0.85 ? 0.7 : 1) });
      });
      b.occluder([-1.35, floor, -3.2], [1.4, roof, 0.35]);
    });
  }, { scale: k });
  g.take('object', slab(at, 6.4 * k, (GAUGE + 0.8) * k, rot), i);
}

export function buildQuay(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { from, to, drop = 2.8, wall = true, material = 'stone', color = material === 'stone' ? '#8f9189' : '#a19f97', bollards = 9, rings = true, ladders = [0.5], fenders = 4.5, rails = false } = item as unknown as QuayEdge, long = gap(from, to), mid = toward(from, to, 0.5), zone = house.yardAt(mid[0], mid[1]), y = item.y === undefined ? g.standAt(mid[0], mid[1]) : g.up(item.y), random = g.random(i, 'quay');
  if (long < 3) { g.problem(`quay ${i} is ${long.toFixed(1)} m long`); return; }
  if (drop < 0.5) { g.problem(`quay ${i} drops ${drop} m: use a path`); return; }
  const turn = alongLine(from, to), stone = mixed(b, zone, { finish: material === 'stone' ? 'honedStone' : 'concrete', color: blend(color, '#e6e2d6', 0.22) }, random, 0.07), iron = b.batch(zone, { finish: 'blackMetal', color: '#2c2b29' }), rust = b.batch(zone, { finish: 'blackMetal', color: '#4a3a30' }), wood = mixed(b, zone, { finish: 'oak', color: '#4d443a' }, random, 0.1);
  const COPE = 0.74, TALL = 0.36, PROUD = 0.06, steps = (Array.isArray(ladders) ? ladders : []).map((t) => t * long);
  b.place([from[0], y, from[1]], turn, () => {
    // Heavy stones along the edge, their nose rounded by a hundred years of ropes. The water is at +z.
    const n = Math.max(1, Math.round(long / 1.15));
    let x = 0;
    for (let k = 0; k < n; k++) {
      const end = k === n - 1 ? long : long * (k + 1) / n + (random() - 0.5) * 0.24, brush = stone();
      const nose: Vec2[] = [[COPE, -TALL], [COPE, 0.01], [COPE - 0.012, 0.022], [0.07, 0.022], [0.02, 0.004], [-0, -0.05], [-0, -TALL]];
      // The profile's x points back from the water.
      b.sweep(brush, nose.map(([v, u]): Vec2 => [-v, u]).reverse(), [[x + 0.004, 0, PROUD], [end - 0.004, 0, PROUD]], { occlude: false });
      x = end;
    }
    b.box(b.batch(zone, { finish: 'concrete', color: '#5c5a53' }), [0.01, -TALL + 0.02, PROUD - COPE + 0.015], [long - 0.01, 0.002, PROUD - 0.02], { ...LOOSE, skip: ['B'] });
    if (wall) {
      // Below, its face; dark and green where the water comes and goes.
      const face = b.batch(zone, { finish: material === 'stone' ? 'stoneWall' : 'concrete', color }), wet = b.batch(zone, { finish: material === 'stone' ? 'stoneWall' : 'concrete', color: blend(color, '#28331f', 0.62) }), tide = -drop + 0.42;
      b.box(face, [0, tide, -0.7], [long, -TALL + 0.001, 0], { skip: ['T', 'B', 'N'], occlude: false });
      b.box(wet, [0, -drop - 1.2, -0.7], [long, tide, 0.004], { skip: ['B', 'N'], occlude: false });
      b.occluder([0, -drop - 1.2, -0.7], [long, -0.02, 0]);
      if (fenders > 0) for (let k = 0, m = Math.max(1, Math.round(long / fenders)); k < m; k++) {
        const u = long * (k + 0.5) / m;
        if (steps.some((s) => Math.abs(s - u) < 0.6)) continue;
        b.box(wood(), [u - 0.14, -drop - 0.8, 0.005], [u + 0.14, -TALL - 0.06, 0.25], { skip: ['N', 'B'], bevel: 0.02, upright: true, occlude: false });
        for (const v of [-TALL - 0.4, -drop + 0.7]) if (v < -TALL - 0.2) b.box(rust, [u - 0.17, v - 0.04, 0.004], [u + 0.17, v + 0.04, 0.262], { ...LOOSE, skip: ['N'], bevel: 0.006 });
      }
      if (rings) for (let k = 0, m = Math.max(1, Math.round(long / 6)); k < m; k++) {
        const u = long * (k + 0.5) / m + 1.4, v = -TALL - 0.42;
        if (u > long - 0.4 || steps.some((s) => Math.abs(s - u) < 0.5)) continue;
        b.cylinder(iron, [u, v, 0], [u, v, 0.025], 0.1, { segments: 14 }); b.tube(iron, [[u - 0.035, v, 0.02], [u - 0.03, v, 0.075], [u + 0.03, v, 0.075], [u + 0.035, v, 0.02]], 0.014, { segments: 6, smooth: 2 });
        b.tube(iron, Array.from({ length: 20 }, (_, q): Vec3 => { const a = q / 20 * 2 * Math.PI; return [u + 0.12 * Math.sin(a), v - 0.115 + 0.12 * Math.cos(a), 0.05 - 0.02 * Math.cos(a)]; }), 0.013, { segments: 6, closed: true });
      }
    }
    for (const u of steps) {
      // Bolted before the wall, its rails bent back over the stones for a hand to find.
      for (const s of [-0.21, 0.21]) b.tube(iron, [[u + s, -drop - 0.7, 0.2], ...Array.from({ length: 13 }, (_, q): Vec3 => { const a = q / 12 * Math.PI; return [u + s, 0.16 + 0.31 * Math.sin(a), -0.11 + 0.31 * Math.cos(a)]; }), [u + s, 0.02, -0.42]], 0.021, { segments: 8 });
      for (let v = -0.06; v > -drop - 0.6; v -= 0.28) b.cylinder(iron, [u - 0.21, v, 0.2], [u + 0.21, v, 0.2], 0.014, { segments: 7, caps: false });
      for (let v = -0.55; v > -drop; v -= 1.1) for (const s of [-0.21, 0.21]) b.box(iron, [u + s - 0.03, v - 0.012, 0], [u + s + 0.03, v + 0.012, 0.2], LOOSE);
    }
    if (bollards > 0) for (let k = 0, m = Math.max(1, Math.round(long / bollards)); k < m; k++) {
      const u = long * (k + 0.5) / m + (steps.some((s) => Math.abs(s - long * (k + 0.5) / m) < 1.2) ? 1.6 : 0);
      // Cast in one piece, with a lip that keeps the rope from riding up.
      b.lathe(iron, [u, 0.02, -0.42], [[0.215, 0], [0.215, 0.035], [0.15, 0.06], [0.13, 0.14], [0.13, 0.3], [0.165, 0.36], [0.2, 0.41], [0.195, 0.46], [0.13, 0.5], [0, 0.515]], b.segments(22, 12), 38);
      for (let q = 0; q < 4; q++) { const a = (q + 0.5) * Math.PI / 2; b.cylinder(rust, [u + 0.18 * Math.cos(a), 0.05, -0.42 + 0.18 * Math.sin(a)], [u + 0.18 * Math.cos(a), 0.072, -0.42 + 0.18 * Math.sin(a)], 0.017, { segments: 6, bevel: 0.002 }); }
      b.collider([u - 0.2, 0, -0.62], [u + 0.2, 0.52, -0.22]);
    }
    if (rails) for (const z of [-1.7, -1.7 - (rails === true ? GAUGE : rails)]) {
      // Rails let into a strip of setts, the groove for the wheel's flange beside them.
      const setts = b.batch(zone, { finish: 'cobble', color: '#7f7c74' });
      b.box(setts, [0, -0.1, z - 0.42], [long, 0.012, z + 0.42], { skip: ['B'], bevel: 0.003, occlude: false });
      b.box(steel(b, zone), [0, 0.0125, z - 0.035], [long, 0.02, z + 0.035], { ...LOOSE, skip: ['B'], bevel: 0.002 });
      b.box(b.batch(zone, { finish: 'rubber', color: '#191816' }), [0, 0.0122, z + 0.035], [long, 0.0135, z + 0.085], { ...LOOSE, skip: ['B'] });
    }
  });
  const c = Math.cos(turn * Math.PI / 180), s = Math.sin(turn * Math.PI / 180), local = (u: number, v: number): Vec2 => [from[0] + u * c + v * s, from[1] - u * s + v * c];
  g.take('paving', [local(0, PROUD), local(long, PROUD), local(long, PROUD - COPE), local(0, PROUD - COPE)], i);
  if (rails) for (const z of [-1.7, -1.7 - (rails === true ? GAUGE : rails)]) g.take('paving', [local(0, z + 0.42), local(long, z + 0.42), local(long, z - 0.42), local(0, z - 0.42)], i);
}
const steel = (b: MeshBuilder, zone: string): Brush => b.batch(zone, { finish: 'brushedSteel', color: '#8d8c87' });

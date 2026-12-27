import type { Brush, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { SKY } from '../context';
import type { RidgeBall, RidgePlatform, RidgeVentilator } from '../parts';
import { framing, railLook } from '../stairs/looks';
import { buildRail } from '../stairs/rails';
import { blend } from '../surfaces';
import { lengthwise } from '../walls';
import { top, type RoofModel } from './model';
import { metalOf, roofingOf, type Kit } from './parts';
import { at } from './polygon';

const LOOSE = { bake: false, occlude: false } as const;
const GOLD = '#c9a24a';

/** The highest line of a roof: its middle, half its length, and the way it runs. Null where a roof has none. */
function crest(m: RoofModel): { x: number; z: number; half: number; along: 'x' | 'z'; y: number; tan: number } | null {
  if (m.type !== 'gable' && m.type !== 'hip') return null;
  const points = m.faces.flatMap((f) => f.whole.points.map((p) => ({ p, y: at(top(m, f), ...p) }))), y = Math.max(...points.map((q) => q.y)), high = points.filter((q) => q.y > y - 0.01).map((q) => q.p), xs = high.map((p) => p[0]), zs = high.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], along = x1 - x0 > z1 - z0 + 0.02 ? 'x' : z1 - z0 > 0.02 ? 'z' : m.ridge, beside = m.faces.filter((f) => f.side !== null && lengthwise(f.side) === along);
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, half: Math.max(x1 - x0, z1 - z0) / 2, along, y, tan: Math.max(...beside.map((f) => f.tan), 0.05) };
}
/** Clay takes flashings of lead, sheet its own. */
const leadOf = (m: RoofModel): Surface => (m.finish === 'tile' ? { finish: 'aluminium', color: '#6f7577' } : metalOf(m));
/** Other things on the roof keep off a place. */
const claim = (m: RoofModel, x: number, z: number, w: number, d: number): void => { (m.placed.panels ??= []).push({ x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2 }); };

export function buildCrowns(kit: Kit, m: RoofModel): void {
  for (const t of m.roof.tops ?? []) {
    if (t.kind === 'ladder') { ladder(kit, m, t.side, t.at, t.long ?? Infinity, t.color); continue; }
    const c = crest(m), wide = t.kind === 'ball' ? 0 : t.w ?? (t.kind === 'platform' ? 2 : 1), from = t.at ?? 0;
    if (!c) { kit.house.problem(`roof ${m.index}: a ${t.kind} stands on a ridge, and a ${m.type} roof has none`); continue; }
    if (Math.abs(from) + wide / 2 > c.half + (m.type === 'hip' ? wide / 2 + 0.02 : 0.02)) { kit.house.problem(`roof ${m.index}: its ${t.kind} at ${from} stands past the end of the ridge, which reaches ${c.half.toFixed(1)} to both sides`); continue; }
    const x = c.x + (c.along === 'x' ? from : 0), z = c.z + (c.along === 'z' ? from : 0), origin: Vec3 = [x, c.y, z], turn = c.along === 'x' ? 0 : 270;
    kit.b.place(origin, turn, () => { if (t.kind === 'ball') ball(kit, t); else if (t.kind === 'ventilator') ventilator(kit, m, t, c.tan); else platform(kit, m, t, c.tan, c.along); });
    if (t.kind === 'platform' && t.ladder) ladder(kit, m, t.ladder, lengthwise(t.ladder) === 'x' ? x : z, Infinity, t.frame);
    const deep = t.kind === 'ball' ? 0 : t.d ?? wide;
    if (wide > 0) claim(m, x, z, (c.along === 'x' ? wide : deep) + 0.3, (c.along === 'x' ? deep : wide) + 0.3);
  }
}

function ball({ b }: Kit, { h = 0.7, color = GOLD }: Pick<RidgeBall, 'h' | 'color'>): void {
  const metal: Surface = color.toLowerCase() === GOLD ? { finish: 'brass', color } : framing(color, true), r = Math.min(0.17, h * 0.22), y = h - r, brush = b.batch(SKY, metal), n = b.segments(16, 10);
  // A flared foot, a rod with a ring, and the ball.
  b.lathe(brush, [0, 0, 0], [[0.12, -0.03], [0.1, 0.03], [0.045, 0.07], [0.024, 0.12], [0.02, y - r - 0.07], [0.045, y - r - 0.055], [0.045, y - r - 0.035], [0.022, y - r - 0.01]], n);
  b.lathe(brush, [0, 0, 0], Array.from({ length: 9 }, (_, i): Vec2 => { const a = -Math.PI / 2 + Math.PI * i / 8; return [Math.max(0, r * Math.cos(a)), y + r * Math.sin(a)]; }), n);
}

/** In the ridge's own space: x along it, y up from it. */
function ventilator({ b, house }: Kit, m: RoofModel, { w = 1, d = w, h = 1.1, color = house.palette.trim, top: head = 'gable', pitch = 40, ball: gilt, clock }: RidgeVentilator, slope: number): void {
  const x = w / 2, z = d / 2, wood = framing(color, false), brush = b.batch(SKY, wood), dark = b.batch(SKY, { finish: 'paint', color: '#1b1c1d' }), lead = b.batch(SKY, leadOf(m)), roofing = b.batch(SKY, roofingOf(m)), foot = -z * slope, t = Math.tan(pitch * Math.PI / 180), over = Math.min(0.2, w * 0.14), post = Math.min(0.11, w * 0.1), base = 0.16;
  // Boards from the slopes up to its sill, cut along them, with metal turned up against their foot.
  for (const s of [-1, 1]) {
    const end: Vec3[] = [[s * x, foot - 0.02, z], [s * x, foot - 0.02, -z], [s * x, base, -z], [s * x, base, z]], side: Vec3[] = [[-x, foot - 0.02, s * z], [x, foot - 0.02, s * z], [x, base, s * z], [-x, base, s * z]];
    b.polygon(brush, s > 0 ? end : end.reverse(), { bake: false }); b.polygon(brush, s > 0 ? side : side.reverse(), { bake: false });
    const out = 0.14, apron: Vec3[] = [[-x - 0.1, foot - out * slope + 0.02, s * (z + out)], [x + 0.1, foot - out * slope + 0.02, s * (z + out)], [x + 0.1, foot + 0.02, s * z], [-x - 0.1, foot + 0.02, s * z]];
    b.polygon(lead, s > 0 ? apron : apron.reverse(), { bake: false });
    b.quad(lead, s > 0 ? [-x, foot, z + 0.004] : [x, foot, -z - 0.004], [s * w, 0, 0], [0, 0.12, 0], { bake: false });
    for (const k of [-1, 1]) {
      const lay: Vec3[] = [[s * x, 0.02, 0], [s * x, foot + 0.02, k * z], [s * (x + 0.12), foot + 0.02, k * z], [s * (x + 0.12), 0.02, 0]], up: Vec3[] = [[s * (x + 0.004), foot, k * z], [s * (x + 0.004), 0, 0], [s * (x + 0.004), 0.12, 0], [s * (x + 0.004), foot + 0.12, k * z]];
      b.polygon(lead, s * k > 0 ? lay : lay.reverse(), { bake: false }); b.polygon(lead, s * k > 0 ? up : up.reverse(), { bake: false });
    }
  }
  // A sill, four posts, a head, and blades that keep the rain out of the dark inside.
  b.box(brush, [-x - 0.03, base, -z - 0.03], [x + 0.03, base + 0.05, z + 0.03], { ...LOOSE, bevel: 0.006 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(brush, [sx > 0 ? x - post : -x, base + 0.05, sz > 0 ? z - post : -z], [sx > 0 ? x : -x + post, h, sz > 0 ? z : -z + post], { ...LOOSE, skip: ['T', 'B'], bevel: 0.004, upright: true });
  b.box(brush, [-x, h - 0.1, -z], [x, h, z], { ...LOOSE, bevel: 0.004 });
  b.box(dark, [-x + post, base + 0.04, -z + post], [x - post, h - 0.09, z - post], { ...LOOSE, skip: ['T', 'B'] });
  for (const [turn, long, out] of [[0, x, z], [90, z, x], [180, x, z], [270, z, x]] as const) b.place([0, 0, 0], turn, () => {
    if (clock) { b.box(brush, [-long + post - 0.004, base + 0.05, out - post * 0.8], [long - post + 0.004, h - 0.1, out - post * 0.3], { ...LOOSE, skip: ['N', 'T', 'B', 'E', 'W'] }); dial(b, clock, (base + h) / 2 - 0.03, out - post * 0.3, Math.min(long - post, (h - base - 0.15) / 2) * 0.92); return; }
    const n = Math.max(3, Math.round((h - 0.1 - base - 0.05) / 0.095)), step = (h - 0.15 - base) / n;
    for (let i = 0; i < n; i++) b.place([0, base + 0.05 + step * (i + 0.5), out - post * 0.45], 0, () => b.box(brush, [-long + post - 0.004, -0.008, -0.052], [long - post + 0.004, 0.008, 0.052], { ...LOOSE, skip: ['E', 'W'] }), { pitch: 42 });
  });
  b.occluder([-x, foot, -z], [x, h, z]);
  // Its own small roof.
  const eave = h - over * t + 0.02, X = x + over, Z = z + over, thick = 0.045, trim = brush, lid = (ring: Vec3[]): void => { b.polygon(roofing, ring, { bake: false }); b.polygon(trim, ring.map(([px, py, pz]): Vec3 => [px, py - thick, pz]).reverse(), { bake: false }); };
  const edge = (p: Vec3, q: Vec3): void => b.polygon(trim, [[p[0], p[1] - thick, p[2]], [q[0], q[1] - thick, q[2]], q, p], { bake: false });
  let peak: number;
  if (head === 'pyramid') {
    const tip: Vec3 = [0, peak = eave + Math.min(X, Z) * t, 0], ring: Vec3[] = [[-X, eave, Z], [X, eave, Z], [X, eave, -Z], [-X, eave, -Z]];
    ring.forEach((p, i) => { const q = ring[(i + 1) % 4]!; lid([p, q, tip]); edge(p, q); b.cylinder(lead, [p[0], p[1] + 0.004, p[2]], tip, 0.018, { segments: 6, bevel: 0 }); });
  } else {
    // Its gables look along the ridge.
    peak = eave + Z * t;
    for (const s of [-1, 1]) {
      const [p, q]: [Vec3, Vec3] = [[-s * X, eave, s * Z], [s * X, eave, s * Z]], [u, v]: [Vec3, Vec3] = [[s * X, peak, 0], [-s * X, peak, 0]];
      lid([p, q, u, v]); edge(p, q); edge(q, u); edge(v, p);
      const wall: Vec3[] = [[s * x, h - 0.01, z], [s * x, h - 0.01, -z], [s * x, peak - thick - 0.01, 0]];
      b.polygon(brush, s > 0 ? wall : wall.reverse(), { bake: false });
    }
    b.cylinder(lead, [-X, peak + 0.004, 0], [X, peak + 0.004, 0], 0.03, { segments: 8, bevel: 0 });
  }
  if (gilt) b.place([0, peak, 0], 0, () => ball({ b } as Kit, { h: 0.6, color: gilt }));
}

/** The white face of a clock with a stroke for each hour, `r` in radius, its middle at `y`, on a wall at `z`. */
function dial(b: Kit['b'], [hour, minute]: readonly [number, number], y: number, z: number, r: number): void {
  const iron = b.batch(SKY, { finish: 'paint', color: '#22282b' }), white = b.batch(SKY, { finish: 'gloss', color: '#f1eee4' }), n = b.segments(36, 18);
  b.cylinder(iron, [0, y, z], [0, y, z + 0.05], r, { segments: n, bevel: 0.008 }); b.cylinder(white, [0, y, z + 0.04], [0, y, z + 0.054], r * 0.91, { segments: n, bevel: 0.001 });
  const stroke = (turn: number, from: number, to: number, wide: number, up: number): void => { const c = Math.cos(turn), s = Math.sin(turn); b.quad(iron, [s * from - c * wide / 2, y + c * from + s * wide / 2, z + up], [c * wide, -s * wide, 0], [s * (to - from), c * (to - from), 0], { bake: false }); };
  for (let i = 0; i < 12; i++) stroke(i * Math.PI / 6, r * 0.7, r * 0.85, r * (i % 3 ? 0.045 : 0.085), 0.0555);
  stroke((hour % 12 + minute / 60) * Math.PI / 6, -r * 0.12, r * 0.5, r * 0.085, 0.057); stroke(minute * Math.PI / 30, -r * 0.15, r * 0.76, r * 0.055, 0.0585);
}

/** An open floor of boards over the ridge. Its posts stand on both slopes, on plates of metal. */
function platform({ b, house }: Kit, m: RoofModel, { w = 2, d = 2, y = 0.3, rail = 1.1, color = '#a08d72', frame = '#5b5f60', ladder: way }: RidgePlatform, slope: number, along: 'x' | 'z'): void {
  const x = w / 2, z = d / 2, boards = b.batch(SKY, framing(color, false)), steel = b.batch(SKY, framing(frame, true)), lead = b.batch(SKY, leadOf(m)), n = Math.max(3, Math.round(d / 0.125)), step = d / n, gap = 0.008, low = y - 0.028;
  for (let i = 0; i < n; i++) b.box(boards, [-x, low, -z + i * step + gap / 2], [x, y, -z + (i + 1) * step - gap / 2], { bevel: 0.003, occlude: false, bake: false });
  // Two joists along the ridge at the edges and one over it, on beams across.
  for (const v of [-z + 0.06, 0, z - 0.06]) b.box(steel, [-x + 0.02, low - 0.08, v - 0.03], [x - 0.02, low, v + 0.03], { ...LOOSE, bevel: 0.003 });
  for (const u of [-x + 0.12, x - 0.12]) {
    b.box(steel, [u - 0.035, low - 0.18, -z + 0.03], [u + 0.035, low - 0.08, z - 0.03], { ...LOOSE, bevel: 0.003 });
    for (const s of [-1, 1]) {
      const v = s * (z - 0.09), foot = -Math.abs(v) * slope;
      b.box(steel, [u - 0.035, foot - 0.02, v - 0.035], [u + 0.035, low - 0.1, v + 0.035], { ...LOOSE, skip: ['T', 'B'], upright: true });
      b.place([u, foot, v], s > 0 ? 0 : 180, () => b.box(lead, [-0.13, 0, -0.13], [0.13, 0.018, 0.13], { ...LOOSE, bevel: 0.004 }), { pitch: Math.atan(slope) * 180 / Math.PI });
      // A brace from the foot of each post to the middle of the beam.
      b.cylinder(steel, [u, foot + 0.12, v], [u, low - 0.16, v * 0.12], 0.016, { segments: 6, bevel: 0 });
    }
  }
  b.occluder([-x, low, -z], [x, y, z]);
  // A gap in the rail where the ladder arrives; without one a hatch in the boards.
  const local = way && (along === 'x' ? (way === 'S' ? 'front' : 'back') : way === 'W' ? 'front' : 'back'), look = { ...railLook(house, 'metal', frame), h: rail }, in_ = 0.035, corners: Vec3[] = [[-x + in_, y, z - in_], [x - in_, y, z - in_], [x - in_, y, -z + in_], [-x + in_, y, -z + in_]];
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % 4]!, broken = (i === 0 && local === 'front') || (i === 2 && local === 'back');
    if (!broken) { buildRail(b, SKY, look, { from: p, to: q, outdoors: true }); return; }
    const s = Math.sign(q[0] - p[0]);
    if (x > 0.5) { buildRail(b, SKY, look, { from: p, to: [-s * 0.3, y, p[2]], outdoors: true }); buildRail(b, SKY, look, { from: [s * 0.3, y, p[2]], to: q, outdoors: true }); }
  });
  if (!way) {
    const hx = x - 0.62, line: Brush = b.batch(SKY, { finish: 'rubber' });
    for (const [a, c] of [[[hx - 0.36, -0.36], [hx + 0.36, -0.36]], [[hx - 0.36, 0.36], [hx + 0.36, 0.36]], [[hx - 0.36, -0.36], [hx - 0.36, 0.36]], [[hx + 0.36, -0.36], [hx + 0.36, 0.36]]] as [Vec2, Vec2][]) b.box(line, [Math.min(a[0], c[0]) - 0.005, y - 0.01, Math.min(a[1], c[1]) - 0.005], [Math.max(a[0], c[0]) + 0.005, y + 0.0015, Math.max(a[1], c[1]) + 0.005], { ...LOOSE, skip: ['B'] });
    for (const v of [-0.22, 0.22]) b.box(steel, [hx + 0.26, y, v - 0.03], [hx + 0.42, y + 0.008, v + 0.03], { ...LOOSE, bevel: 0.002 });
    b.tube(steel, [[hx - 0.24, y, -0.06], [hx - 0.24, y + 0.035, -0.05], [hx - 0.24, y + 0.035, 0.05], [hx - 0.24, y, 0.06]], 0.007, { segments: 6 });
  }
}

/** Two rails and rungs on a slope, hooked over the ridge. */
function ladder({ b, house }: Kit, m: RoofModel, side: 'N' | 'E' | 'S' | 'W', u: number, long: number, color = '#a08d72'): void {
  const face = m.faces.find((f) => f.side === side), across = lengthwise(side) === 'x';
  if (!face) { house.problem(`roof ${m.index} has no slope to the ${side} for a ladder`); return; }
  // Where the line up the slope enters its face and leaves it.
  const pts = face.whole.points, height = top(m, face), hits = pts.flatMap((p, i): number[] => { const q = pts[(i + 1) % pts.length]!, [a, c] = across ? [p[0], q[0]] : [p[1], q[1]], [v, w] = across ? [p[1], q[1]] : [p[0], q[0]]; return (a - u) * (c - u) < 0 ? [v + (w - v) * (u - a) / (c - a)] : []; }), spot = (v: number): Vec3 => { const [x, z] = across ? [u, v] : [v, u]; return [x, at(height, x, z), z]; };
  if (hits.length < 2) { house.problem(`roof ${m.index}: its ladder at ${u} lies past the end of the slope to the ${side}`); return; }
  const [p, q] = [spot(Math.min(...hits)), spot(Math.max(...hits))], [foot, head] = p[1] < q[1] ? [p, q] : [q, p], size = Math.hypot(head[0] - foot[0], head[1] - foot[1], head[2] - foot[2]) - 0.12, lean = Math.atan(face.tan) * 180 / Math.PI, wood = b.batch(SKY, framing(color, false)), iron = b.batch(SKY, { finish: 'blackMetal' }), l = Math.min(size, long), n = Math.max(2, Math.round(l / 0.29));
  // Local +z runs down the slope from the ridge.
  b.place(head, { S: 0, E: 90, N: 180, W: 270 }[side], () => {
    for (const s of [-1, 1]) {
      b.box(wood, [s * 0.2 - 0.02, 0.05, 0.05], [s * 0.2 + 0.02, 0.115, l], { ...LOOSE, bevel: 0.004 });
      b.tube(iron, [[s * 0.2, 0.08, 0.3], [s * 0.2, 0.13, 0.02], [s * 0.2, 0.1, -0.1], [s * 0.2, -0.02, -0.14]], 0.011, { segments: 6 });
    }
    for (let i = 0; i < n; i++) b.cylinder(wood, [-0.2, 0.085, 0.2 + i * (l - 0.35) / (n - 1)], [0.2, 0.085, 0.2 + i * (l - 0.35) / (n - 1)], 0.014, { segments: 7, bevel: 0 });
    for (let v = 0.5; v < l - 0.1; v += 1.4) b.box(b.batch(SKY, { finish: 'rubber', color: blend(m.color, '#1c1c1c', 0.6) }), [-0.23, 0, v - 0.05], [0.23, 0.052, v + 0.05], LOOSE);
  }, { pitch: lean });
}

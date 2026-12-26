import { PART, type Brush, type Surface, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import { SKY } from '../context';
import { blend, claddingSurface } from '../surfaces';
import type { RoofModel } from './model';
import { metalOf, type Kit } from './parts';
import type { Stack } from './placed';

const POT: Surface = { finish: 'clay', color: '#9a5b43' }, CROWN: Surface = { finish: 'concrete', color: '#8d877f' }, LID: Surface = { finish: 'aluminium', color: '#34373a' };

/** Chimneys on a roof: masonry stacks with corbels and a crown, and metal flues. */
export function buildChimney(kit: Kit, m: RoofModel): void {
  const s = m.placed.stack;
  if (!s) return;
  const { b, house } = kit, { x, z, w, d, base, top, spec } = s, material = spec.material ?? 'stone';
  if (material === 'metal') { if (Math.max(w, d) < 1.2) flue(kit, m, s); else hood(kit, m, s); return; }
  const body = claddingSurface(material, spec.color ?? (material === 'stone' ? '#a39d92' : material === 'brick' ? '#8d5a44' : house.palette.wall)), stack = b.batch(SKY, body), corbelled = material !== 'stucco', hx = w / 2, hz = d / 2;
  const box = (brush: typeof stack, y0: number, y1: number, out: number, skip: 'B' | 'none' = 'none', bevel = 0.006): void => { b.box(brush, [x - hx - out, y0, z - hz - out], [x + hx + out, y1, z + hz + out], { skip: skip === 'B' ? ['B'] : [], bevel, bake: false }); };
  // Set back or corbelled near the top, as a mason lays it.
  if (corbelled) {
    shaft(kit, m, s, stack, hx, hz, top - 0.24);
    box(stack, top - 0.24, top - 0.165, 0.03); box(stack, top - 0.165, top - 0.08, 0.06);
  } else {
    shaft(kit, m, s, stack, hx, hz, top - 0.08);
    box(stack, top - 0.32, top - 0.26, 0.03, 'none', 0.012);
  }
  b.occluder([x - hx, base, z - hz], [x + hx, top, z + hz]);
  // The crown: a slab that sheds water away from the flues.
  const crown = b.batch(SKY, corbelled ? CROWN : { finish: 'stucco', color: blend(body.color ?? '#cccccc', '#8d877f', 0.25) }), o = (corbelled ? 0.06 : 0) + 0.045, y0 = top - 0.08, inner: Vec2 = [hx * 0.62, hz * 0.62], ring = (a: number, c: number, y: number): Vec3[] => [[x - a, y, z + c], [x + a, y, z + c], [x + a, y, z - c], [x - a, y, z - c]];
  const low = ring(hx + o, hz + o, y0), edge = ring(hx + o, hz + o, y0 + 0.045), peak = ring(inner[0], inner[1], top + 0.03);
  b.polygon(crown, [...low].reverse(), { bake: false });
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; b.polygon(crown, [low[i]!, low[k]!, edge[k]!, edge[i]!], { bake: false }); b.polygon(crown, [edge[i]!, edge[k]!, peak[k]!, peak[i]!], { bake: false }); }
  b.polygon(crown, peak, { bake: false });
  const long = w >= d, count = Math.max(1, Math.min(4, Math.round(Math.max(w, d) / 0.42)));
  if (spec.cap === 'metal' || (spec.cap === undefined && !corbelled)) {
    // A raised cap over the flues, on four legs.
    const metal = b.batch(SKY, LID), lx = hx + 0.05, lz = hz + 0.05, up = top + 0.25;
    for (const [i, k] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) b.box(metal, [x + i * (hx * 0.8) - 0.014, top - 0.02, z + k * (hz * 0.8) - 0.014], [x + i * (hx * 0.8) + 0.014, up, z + k * (hz * 0.8) + 0.014], { skip: ['T', 'B'], occlude: false, bake: false, upright: true });
    b.box(metal, [x - lx, up, z - lz], [x + lx, up + 0.035, z + lz], { bevel: 0.006, bake: false });
    b.box(b.batch(SKY, { finish: 'paint', color: '#1a1b1c' }), [x - inner[0] * 0.8, top + 0.02, z - inner[1] * 0.8], [x + inner[0] * 0.8, top + 0.14, z + inner[1] * 0.8], { skip: ['B'], occlude: false, bake: false });
  } else for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : (i / (count - 1) - 0.5) * (Math.max(w, d) - 0.34), px = long ? x + t : x, pz = long ? z : z + t, clay = b.batch(SKY, POT), rng = house.random(`pot ${m.index} ${i}`), tall = 0.28 + rng() * 0.1;
    b.lathe(clay, [px, top + 0.02, pz], [[0.098, 0], [0.098, 0.05], [0.088, 0.07], [0.08, tall - 0.05], [0.094, tall - 0.045], [0.094, tall], [0.072, tall], [0.07, tall - 0.12], [0, tall - 0.12]], 12);
    if (i === 0) b.mark('smoke', SKY, [px, top + 0.02 + tall, pz], 0.14);
  }
  collar(kit, m, s, metalOf(m));
}

/** The sides of a stack from just under the roofing up, so that nothing of it hangs into the room below. */
function shaft({ b }: Kit, m: RoofModel, { x, z, eaves }: Stack, brush: Brush, hx: number, hz: number, y1: number): void {
  const corners: Vec2[] = [[x - hx, z + hz], [x + hx, z + hz], [x + hx, z - hz], [x - hx, z - hz]], foot = ([px, pz]: Vec2): Vec3 => [px, m.top(px, pz) - 0.12, pz];
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % 4]!, line = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => foot([p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8])), low = line.filter((v, k) => k === 0 || k === 8 || Math.abs(line[k - 1]![1] + line[k + 1]![1] - 2 * v[1]) > 1e-4);
    if (eaves === undefined) { b.polygon(brush, [...low, [q[0], y1, q[1]], [p[0], y1, p[1]]], { bake: false }); return; }
    const part = b.part;
    b.part = PART.wall;
    b.polygon(brush, [...low, [q[0], eaves, q[1]], [p[0], eaves, p[1]]], { bake: false });
    b.part = part;
    b.polygon(brush, [[p[0], eaves, p[1]], [q[0], eaves, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], { bake: false });
  });
}

/** Sheet metal around the foot of a stack: an apron below it, a back pan above, and steps up the sides. */
function collar({ b }: Kit, m: RoofModel, { x, z, w, d }: Stack, surface: Surface): void {
  const metal = b.batch(SKY, surface), hx = w / 2 + 0.004, hz = d / 2 + 0.004, r = 0.12, lift = 0.007;
  if (m.type === 'flat') { for (const [px, pz, sx, sz] of [[x, z + hz, hx * 2, 0], [x, z - hz, -hx * 2, 0], [x + hx, z, 0, -hz * 2], [x - hx, z, 0, hz * 2]] as const) b.quad(metal, [px - sx / 2, m.top(x, z), pz - sz / 2], [sx, 0, sz], [0, 0.16, 0], { bake: false }); return; }
  const y = (px: number, pz: number): number => m.top(px, pz) + lift, strip = (a: Vec2, c: Vec2, e: Vec2, g: Vec2): void => {
    // Cut where the ridge crosses, so it lies on both slopes.
    const flat = [a, c, e, g], ridge = m.ridge === 'x' ? (m.walls.z0 + m.walls.z1) / 2 : (m.walls.x0 + m.walls.x1) / 2, axis = m.ridge === 'x' ? 1 : 0, lo = Math.min(...flat.map((p) => p[axis])), hi = Math.max(...flat.map((p) => p[axis]));
    const parts: Vec2[][] = m.type === 'gable' && lo < ridge - 0.01 && hi > ridge + 0.01 ? [clipped(flat, axis, ridge, 1), clipped(flat, axis, ridge, -1)] : [flat];
    for (const part of parts) if (part.length > 2) b.polygon(metal, part.map(([px, pz]): Vec3 => [px, y(px, pz), pz]), { bake: false });
  };
  strip([x - hx - r, z + hz + r], [x + hx + r, z + hz + r], [x + hx + r, z + hz], [x - hx - r, z + hz]); strip([x - hx - r, z - hz], [x + hx + r, z - hz], [x + hx + r, z - hz - r], [x - hx - r, z - hz - r]);
  strip([x + hx, z + hz], [x + hx + r, z + hz], [x + hx + r, z - hz], [x + hx, z - hz]); strip([x - hx - r, z + hz], [x - hx, z + hz], [x - hx, z - hz], [x - hx - r, z - hz]);
  // Turned up against the masonry.
  const wall = (p: Vec2, q: Vec2): void => { const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.2)); for (let i = 0; i < n; i++) { const a: Vec2 = [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n], c: Vec2 = [p[0] + (q[0] - p[0]) * (i + 1) / n, p[1] + (q[1] - p[1]) * (i + 1) / n], up = Math.max(y(...a), y(...c)) + 0.12; b.polygon(metal, [[a[0], y(...a) - 0.02, a[1]], [c[0], y(...c) - 0.02, c[1]], [c[0], up, c[1]], [a[0], up, a[1]]], { bake: false }); } };
  wall([x - hx, z + hz], [x + hx, z + hz]); wall([x + hx, z + hz], [x + hx, z - hz]); wall([x + hx, z - hz], [x - hx, z - hz]); wall([x - hx, z - hz], [x - hx, z + hz]);
}
function clipped(points: readonly Vec2[], axis: 0 | 1, line: number, sign: 1 | -1): Vec2[] {
  const out: Vec2[] = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length]!, v = (p[axis] - line) * sign, w = (q[axis] - line) * sign;
    if (v >= 0) out.push(p);
    if (v * w < 0) { const t = v / (v - w); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return out;
}

/** A round metal flue with a storm collar and a rain cap. */
function flue({ b }: Kit, m: RoofModel, { x, z, w, d, top }: Stack): void {
  const metal = b.batch(SKY, { finish: 'aluminium', color: '#8b9094' }), dark = b.batch(SKY, LID), r = Math.min(0.14, Math.max(0.085, Math.min(w, d) * 0.2)), foot = m.top(x, z);
  b.cylinder(metal, [x, foot - 0.12, z], [x, top, z], r, { segments: 16, bevel: 0 });
  b.lathe(dark, [x, foot, z], [[r + 0.22, -0.02 - (m.faces[0]?.tan ?? 0) * 0.2], [r + 0.02, 0.1], [r, 0.12]], 16);
  b.lathe(dark, [x, foot + 0.17, z], [[r + 0.07, 0], [r + 0.075, 0.006], [r, 0.05]], 16);
  for (const y of [foot + 0.75, foot + 1.5]) if (y < top - 0.3) b.cylinder(metal, [x, y, z], [x, y + 0.03, z], r + 0.006, { segments: 16, bevel: 0.002 });
  for (const k of [0, 1, 2]) { const a = k * 2.094 + 0.4; b.box(dark, [x + Math.cos(a) * r - 0.006, top - 0.02, z + Math.sin(a) * r - 0.006], [x + Math.cos(a) * r + 0.006, top + 0.1, z + Math.sin(a) * r + 0.006], { occlude: false, bake: false, upright: true }); }
  b.lathe(dark, [x, top + 0.09, z], [[0, 0], [r + 0.07, 0], [r + 0.075, 0.008], [0, 0.085]], 16);
  b.mark('smoke', SKY, [x, top + 0.1, z], r * 1.4);
}

/** A metal-clad box around the flues of a wide hearth, louvred at the top. */
function hood(kit: Kit, m: RoofModel, s: Stack): void {
  const { b, house } = kit, { x, z, w, d, base, top, spec } = s;
  const skin = b.batch(SKY, { finish: 'aluminium', color: spec.color ?? blend(house.palette.trim, '#1c1e20', 0.3) }), dark = b.batch(SKY, { finish: 'paint', color: '#151617' }), hx = w / 2, hz = d / 2, neck = top - 0.34;
  shaft(kit, m, s, skin, hx, hz, neck);
  b.occluder([x - hx, base, z - hz], [x + hx, top, z + hz]);
  // Upright seams.
  for (const s of [-1, 1]) { for (let u = -hx + 0.45; u < hx - 0.1; u += 0.45) b.box(skin, [x + u - 0.007, base, s > 0 ? z + hz : z - hz - 0.02], [x + u + 0.007, neck, s > 0 ? z + hz + 0.02 : z - hz], { skip: ['B'], occlude: false, bake: false }); for (let v = -hz + 0.45; v < hz - 0.1; v += 0.45) b.box(skin, [s > 0 ? x + hx : x - hx - 0.02, base, z + v - 0.007], [s > 0 ? x + hx + 0.02 : x - hx, neck, z + v + 0.007], { skip: ['B'], occlude: false, bake: false }); }
  b.box(dark, [x - hx + 0.06, neck - 0.12, z - hz + 0.06], [x + hx - 0.06, top - 0.06, z + hz - 0.06], { skip: ['B', 'T'], occlude: false, bake: false });
  for (let k = 0; k < 4; k++) { const y = neck + 0.02 + k * 0.066; b.box(skin, [x - hx + 0.012, y, z - hz + 0.012], [x + hx - 0.012, y + 0.022, z + hz - 0.012], { occlude: false, bake: false }); }
  b.box(skin, [x - hx - 0.05, top - 0.06, z - hz - 0.05], [x + hx + 0.05, top, z + hz + 0.05], { bevel: 0.006, bake: false });
  b.mark('smoke', SKY, [x, top, z], 0.18);
}

import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Footbridge, LoadingDock, SittingSteps } from '../../parts';
import { blend, woodFinish } from '../../surfaces';
import type { Entry, Garden } from '../garden';
import { stand } from '../paving';
import { facing } from '../raised';
import { gap, mix, slab, toward, wound, type Outline } from '../shapes';
import { bar } from '../structures';
import { alongLine, framed, LOOSE, mixed } from './kit';

/** A strip across a line between two shares of its length. */
const across = (from: Vec2, to: Vec2, a: number, b: number, w: number): Outline => { const p = toward(from, to, a), q = toward(from, to, b), l = gap(from, to), n: Vec2 = [-(to[1] - from[1]) / l * w / 2, (to[0] - from[0]) / l * w / 2]; return wound([[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]], [p[0] - n[0], p[1] - n[1]]]); };

export function buildFootbridge(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { from, to, w = 1.2, style = 'timber' } = item as unknown as Footbridge, long = gap(from, to), rise = (item as unknown as Footbridge).rise ?? (style === 'stone' ? long * 0.12 : style === 'timber' ? long * 0.035 : 0), rail = (item as unknown as Footbridge).rail ?? (style === 'glass' ? 'glass' : style === 'steel' ? 'metal' : style === 'timber' ? 'timber' : 'none');
  if (long < 1) { g.problem(`footbridge ${i} is ${long.toFixed(1)} m long`); return; }
  const mid = toward(from, to, 0.5), zone = house.yardAt(mid[0], mid[1]), random = g.random(i, 'bridge'), y0 = g.standAt(from[0], from[1], item.y) + 0.03, y1 = g.standAt(to[0], to[1], item.y) + 0.03, deck = (t: number): number => mix(y0, y1, t) + rise * 4 * t * (1 - t), n = Math.max(6, Math.round(long / 0.35)), curve = (z: number, drop: number, a = 0, c = 1, k = n): Vec3[] => Array.from({ length: k + 1 }, (_, j): Vec3 => { const t = mix(a, c, j / k); return [t * long, deck(t) - drop, z]; }), h = w / 2;
  const color = (item.color as string | undefined) ?? (style === 'timber' ? '#8a6c4c' : style === 'stone' ? '#a59c8b' : '#2b2f31'), steel = b.batch(zone, framed(style === 'timber' ? '#33302c' : color));
  b.place([from[0], 0, from[1]], alongLine(from, to), () => {
    if (style === 'stone') {
      // Two faces with an arch between them, a paved back and a low wall on either side.
      const face = b.batch(zone, facing('stone', color)), cap = b.batch(zone, { finish: 'honedStone', color: blend(color, '#efe6d2', 0.3) }), span = long * 0.66, top = Math.max(0.35, deck(0.5) - 0.3), low = Math.min(y0, y1) - 0.9, arch = Array.from({ length: 21 }, (_, k): Vec2 => { const a = Math.PI * (1 - k / 20); return [long / 2 + Math.cos(a) * span / 2, low + Math.sin(a) * (top - low)]; }), up = 0.42;
      const crown = curve(0, -up).map(([x, y]): Vec2 => [x, y]);
      for (const s of [-1, 1]) for (const z of [h + 0.24, h]) {
        const inner = z === h, foot = inner ? curve(0, 0.02).map(([x, y]): Vec2 => [x, y]) : [[0, low] as Vec2, ...arch, [long, low] as Vec2], line = [...foot, ...[...crown].reverse()].map(([x, y]): Vec3 => [x, y, s * z]);
        b.polygon(face, (s > 0) !== inner ? line : line.reverse(), {});
      }
      for (let k = 0; k + 1 < arch.length; k++) { const [x, y] = arch[k]!, [u, v] = arch[k + 1]!; b.quad(face, [x, y, h + 0.24], [u - x, v - y, 0], [0, 0, -w - 0.48], { bake: false }); }
      for (const s of [-1, 1]) {
        b.sweep(cap, [[-0.16, 0], [-0.16, 0.05], [0, 0.075], [0.16, 0.05], [0.16, 0]], curve(s * (h + 0.12), -up));
        for (const x of [0, long]) { const y = deck(x / long); b.box(face, [x - 0.2, low, s * (h + 0.12) - 0.2], [x + 0.2, y + up + 0.14, s * (h + 0.12) + 0.2], { bevel: 0.01, skip: ['B', 'T'], occlude: false }); b.box(cap, [x - 0.24, y + up + 0.14, s * (h + 0.12) - 0.24], [x + 0.24, y + up + 0.21, s * (h + 0.12) + 0.24], { ...LOOSE, bevel: 0.012 }); }
      }
      const paving = b.batch(zone, { finish: 'cobble', color: blend(color, '#77705f', 0.3) }), way = curve(0, 0);
      for (let k = 0; k + 1 < way.length; k++) { const [x, y] = way[k]!, [u, v] = way[k + 1]!; b.quad(paving, [x, y, h], [u - x, v - y, 0], [0, 0, -w], { bake: false }); }
    } else {
      // Two girders carry the boards, grating or glass.
      const wood = framed(color), girder = b.batch(zone, style === 'timber' ? { finish: woodFinish('#6d553c'), color: '#6d553c' } : framed(color)), deep = Math.min(0.32, 0.14 + long * 0.016);
      for (const s of [-1, 1]) b.sweep(girder, style === 'timber' ? [[-0.05, -deep], [-0.05, 0], [0.05, 0], [0.05, -deep]] : [[-0.05, -deep], [-0.05, -deep + 0.014], [-0.006, -deep + 0.014], [-0.006, -0.014], [-0.05, -0.014], [-0.05, 0], [0.05, 0], [0.05, -0.014], [0.006, -0.014], [0.006, -deep + 0.014], [0.05, -deep + 0.014], [0.05, -deep]], curve(s * (h - 0.12), 0.035));
      for (let k = 0, m = Math.max(2, Math.round(long / 1.5)); k <= m; k++) { const t = mix(0.03, 0.97, k / m); bar(b, girder, [t * long, deck(t) - 0.035 - deep * 0.6, -h + 0.1], [t * long, deck(t) - 0.035 - deep * 0.6, h - 0.1], 0.06, 0.09); }
      const place = (t0: number, t1: number, draw: (l: number) => void): void => { const p: Vec3 = [t0 * long, deck(t0), 0], l = Math.hypot((t1 - t0) * long, deck(t1) - deck(t0)); b.place(p, 0, () => draw(l), { roll: Math.atan2(deck(t1) - deck(t0), (t1 - t0) * long) * 180 / Math.PI }); };
      if (style === 'glass') {
        const pane = b.batch(zone, { finish: 'gloss', color: '#cfe3dc' }, 'glass', false), m = Math.max(2, Math.round(long / 1.2));
        for (let k = 0; k < m; k++) place(k / m, (k + 1) / m, (l) => { b.box(pane, [0.006, -0.03, -h], [l - 0.006, 0, h], LOOSE); for (let q = 0; q < 6; q++) b.box(steel, [l * (q + 0.5) / 6 - 0.012, 0.0004, -h + 0.06], [l * (q + 0.5) / 6 + 0.012, 0.0024, h - 0.06], { ...LOOSE, skip: ['B'] }); });
      } else {
        const m = Math.round(long / 0.145), tone = style === 'timber' ? mixed(b, zone, { ...wood, color }, random, 0.12) : ((): (() => Brush) => { const deckOf = mixed(b, zone, { finish: 'decking', color: '#8d7355' }, random, 0.1); return deckOf; })();
        for (let k = 0; k < m; k++) place(k / m, (k + 1) / m, (l) => b.box(tone(), [0.003, -0.036, -h], [l - 0.003, 0, h], { ...LOOSE, bevel: 0.004, upright: true }));
      }
      if (rail !== 'none') for (const s of [-1, 1]) {
        const z = s * (h - 0.045), tall = 1.0, posts = Math.max(1, Math.round(long / 1.5)), hand = b.batch(zone, style === 'timber' ? wood : rail === 'glass' ? framed(color) : { finish: 'whiteOak', color: '#a98559' }), frame = b.batch(zone, style === 'timber' ? wood : framed(color)), fine = b.batch(zone, framed(style === 'timber' ? '#33302c' : color), 'surface', false);
        for (let k = 0; k <= posts; k++) { const t = mix(0.008, 0.992, k / posts), side = style === 'timber' ? 0.075 : 0.04; b.box(frame, [t * long - side / 2, deck(t) - (style === 'timber' ? 0.24 : 0.12), z - side / 2], [t * long + side / 2, deck(t) + tall - 0.02, z + side / 2], { ...LOOSE, bevel: 0.005, upright: true }); }
        b.sweep(hand, [[-0.035, -0.02], [-0.035, 0.012], [-0.022, 0.022], [0.022, 0.022], [0.035, 0.012], [0.035, -0.02]], curve(z, -tall));
        if (rail === 'glass') { const pane = b.batch(zone, { finish: 'gloss', color: '#dbe9e4' }, 'glass', false); for (let k = 0; k < posts; k++) { const p = mix(0.008, 0.992, k / posts), q = mix(0.008, 0.992, (k + 1) / posts); b.polygon(pane, [[p * long + 0.03, deck(p) + 0.06, z], [q * long - 0.03, deck(q) + 0.06, z], [q * long - 0.03, deck(q) + tall - 0.05, z], [p * long + 0.03, deck(p) + tall - 0.05, z]], LOOSE); } }
        else if (rail === 'timber') for (const v of [0.34, 0.66]) b.sweep(frame, [[-0.018, -0.045], [-0.018, 0.045], [0.018, 0.045], [0.018, -0.045]], curve(z, -v));
        else for (let k = 0, m = Math.round(long / 0.11); k < m; k++) { const t = (k + 0.5) / m; b.cylinder(fine, [t * long, deck(t) + 0.02, z], [t * long, deck(t) + tall - 0.015, z], 0.006, { segments: 5, bevel: 0, caps: false }); }
      }
    }
    // The sides hold people on it, a stretch at a time, as it rises.
    if (rail !== 'none' || style === 'stone') for (let k = 0, m = Math.max(1, Math.round(long / 1.2)); k < m; k++) for (const s of [-1, 1]) { const y = deck((k + 0.5) / m); b.collider([long * k / m, y - 0.1, s * (h + (style === 'stone' ? 0.12 : -0.045)) - 0.05], [long * (k + 1) / m, y + 1, s * (h + (style === 'stone' ? 0.12 : -0.045)) + 0.05]); }
  });
  for (let k = 0, m = Math.max(1, Math.ceil(long / 0.5)); k < m; k++) stand(g, { outline: across(from, to, k / m, (k + 1) / m, w), holes: [] }, deck((k + 0.5) / m), 0.25);
  g.take('deck', across(from, to, 0, 1, w), i);
}

const SEATS: Readonly<Record<NonNullable<SittingSteps['material']>, Surface>> = { timber: { finish: 'whiteOak', color: '#b08d62' }, concrete: { finish: 'concrete', color: '#b3b0a8' }, stone: { finish: 'honedStone', color: '#c2b7a2' }, brick: { finish: 'brick', color: '#96604a' } };
export function buildSittingSteps(g: Garden, { item, i }: Entry): void {
  const { at, rot = 0 } = item as unknown as SittingSteps, y = g.standAt(at[0], at[1], item.y), zone = g.house.yardAt(at[0], at[1]), { w, d } = sizeOf(item as unknown as SittingSteps);
  layTiers(g.house, zone, item as unknown as SittingSteps, y, true);
  const [x, z] = shifted(at, rot, 0, -d / 2); g.take('steps', slab([x, z], w, d, rot), i);
}
const shifted = (at: readonly [number, number], rot: number, x: number, z: number): Vec2 => { const a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [at[0] + x * c + z * s, at[1] - x * s + z * c]; };
export const sizeOf = ({ w, tiers = 3, deep = 0.8 }: SittingSteps): { w: number; d: number } => ({ w, d: tiers * deep });

/** Seats rising from `y`, for a garden and for a hall alike. */
export function layTiers(house: Garden['house'], zone: string, { at, rot = 0, w, tiers = 3, rise = 0.42, deep = 0.8, material = 'timber', color, stair = 'right', stairWidth = 1, cushions }: SittingSteps, y: number, outdoors: boolean): void {
  const { b } = house, own: Surface & { color: string } = { ...SEATS[material], color: color ?? SEATS[material].color! }, seat = b.batch(zone, material === 'timber' ? { finish: woodFinish(own.color), color: own.color } : material === 'brick' ? { finish: 'honedStone', color: '#c4baa7' } : own), front = b.batch(zone, material === 'timber' ? { finish: woodFinish(own.color), color: blend(own.color, '#2a1c10', 0.12) } : own), dark = b.batch(zone, { finish: 'plastic', color: '#191715' }, 'surface', false);
  // Two steps for feet to every one to sit on.
  const flights: (readonly [number, number])[] = stair === 'none' ? [] : stair === 'middle' ? [[-stairWidth / 2, stairWidth / 2]] : [...(stair === 'left' || stair === 'both' ? [[-w / 2, -w / 2 + stairWidth] as const] : []), ...(stair === 'right' || stair === 'both' ? [[w / 2 - stairWidth, w / 2] as const] : [])], stops = [-w / 2, ...flights.flat(), w / 2].sort((p, q) => p - q), feet = Math.max(2, Math.round(rise / 0.2)), at2 = (x0: number, x1: number, z0: number, z1: number): Outline => wound([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => shifted(at, rot, x!, z!)));
  const level = (x0: number, x1: number, z0: number, z1: number, h: number): void => { for (const rect of rectsOf(at2(x0, x1, z0, z1))) house.walkable.push({ rect, y: y + h }); };
  b.place([at[0], y, at[1]], rot, () => {
    for (let k = 0; k < tiers; k++) {
      const top = (k + 1) * rise, z1 = -k * deep, back = -tiers * deep;
      for (let n = 0; n + 1 < stops.length; n++) {
        const x0 = stops[n]!, x1 = stops[n + 1]!;
        if (x1 - x0 < 0.05 || flights.some(([p, q]) => Math.abs(p - x0) < 1e-6 && Math.abs(q - x1) < 1e-6)) continue;
        // A shadow gap under each seat, whose edge reaches out over the front of the riser.
        b.box(front, [x0 + 0.004, k * rise - (outdoors && !k ? 0.15 : 0), back], [x1 - 0.004, top - 0.055, z1 - 0.045], { skip: ['B'], occlude: false });
        b.box(dark, [x0 + 0.01, top - 0.056, back], [x1 - 0.01, top - 0.044, z1 - 0.055], { ...LOOSE, skip: ['T', 'B'] });
        b.box(seat, [x0, top - 0.045, k === tiers - 1 ? back : z1 - deep - 0.05], [x1, top, z1], { bevel: 0.007, occlude: false });
        b.occluder([x0, 0, back], [x1, top - 0.01, z1 - 0.03]);
        level(x0, x1, k === tiers - 1 ? back : z1 - deep, z1, top);
        if (cushions && x1 - x0 > 0.9) for (let c = 0, m = Math.max(1, Math.floor((x1 - x0) / 1.3)); c < m; c++) { const x = mix(x0, x1, (c + 0.5) / m) + ((k + c) % 2 ? 0.14 : -0.12); b.roundedBox(b.batch(zone, { finish: 'wool', color: (k + c) % 3 === 0 ? blend(cushions, '#e9dcc3', 0.55) : cushions }), [x - 0.27, top + 0.002, z1 - 0.56], [x + 0.27, top + 0.075, z1 - 0.08], 0.035, { segments: 3, puff: 0.012 }); }
      }
      for (const [x0, x1] of flights) for (let f = 0; f < feet; f++) {
        const h = k * rise + (f + 1) * rise / feet, a = z1 - f * deep / feet, c = a - deep / feet;
        b.box(front, [x0 + 0.004, outdoors && k + f === 0 ? -0.15 : 0, c], [x1 - 0.004, h - 0.045, a - 0.03], { ...LOOSE, skip: ['B'] });
        b.box(seat, [x0, h - 0.045, c - 0.03], [x1, h, a], { ...LOOSE, bevel: 0.006 });
        level(x0, x1, c, a, h);
      }
    }
    for (const [x0, x1] of flights) b.occluder([x0, 0, -tiers * deep], [x1, tiers * rise * 0.5, -deep * 0.5]);
  });
}
/** A rectangle's outline as plan rectangles; one that is turned is cut into narrow ones. */
export function rectsOf(outline: Outline): { x: number; z: number; w: number; d: number }[] {
  const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]), x = Math.min(...xs), z = Math.min(...zs), w = Math.max(...xs) - x, d = Math.max(...zs) - z;
  if (outline.every(([p, q]) => (Math.abs(p - x) < 1e-3 || Math.abs(p - x - w) < 1e-3) && (Math.abs(q - z) < 1e-3 || Math.abs(q - z - d) < 1e-3))) return [{ x, z, w, d }];
  const n = Math.max(2, Math.ceil(d / 0.2)), out: { x: number; z: number; w: number; d: number }[] = [];
  for (let k = 0; k < n; k++) {
    const v = z + d * (k + 0.5) / n, cuts = outline.flatMap(([p, q], j) => { const [r, s] = outline[(j + 1) % outline.length]!; return (q > v) !== (s > v) ? [p + (r - p) * (v - q) / (s - q)] : []; }).sort((p, q) => p - q);
    if (cuts.length > 1) out.push({ x: cuts[0]!, z: z + d * k / n, w: cuts.at(-1)! - cuts[0]!, d: d / n });
  }
  return out;
}

export function buildLoadingDock(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, w = 4, d = 2.2, h = 1.05, steps = 'right', color = '#a9a7a0' } = item as unknown as LoadingDock, y = g.standAt(at[0], at[1], item.y), zone = house.yardAt(at[0], at[1]), s = steps === 'right' ? 1 : -1, cast = b.batch(zone, { finish: 'concrete', color }), steel = b.batch(zone, framed('#4a4d4c')), rubber = b.batch(zone, { finish: 'rubber', color: '#1d1d1c' }), n = Math.max(2, Math.round(h / 0.175)), going = 0.27, wide = Math.min(1, d - 0.2), hazard = b.batch(zone, { finish: 'gloss', color: '#e2b12f' }, 'surface', false);
  const world = (x: number, z: number): Vec2 => shifted(at, rot, x, z), tread = (x0: number, x1: number, z0: number, z1: number, v: number): void => { for (const rect of rectsOf(wound([world(x0, z0), world(x1, z0), world(x1, z1), world(x0, z1)]))) house.walkable.push({ rect, y: y + v }); };
  b.place([at[0], y, at[1]], rot, () => {
    b.box(cast, [-w / 2, -0.2, -d / 2], [w / 2, h, d / 2], { skip: ['B'], bevel: 0.01 });
    // A steel angle guards the edge the pallets cross, and rubber blocks stop the lorry.
    b.box(steel, [-w / 2 - 0.004, h - 0.09, d / 2 - 0.06], [w / 2 + 0.004, h + 0.004, d / 2 + 0.006], { ...LOOSE, bevel: 0.003 });
    for (const x of [-w * 0.32, w * 0.32]) { b.box(rubber, [x - 0.11, h - 0.55, d / 2], [x + 0.11, h - 0.12, d / 2 + 0.11], { ...LOOSE, bevel: 0.012 }); for (const v of [-0.46, -0.21]) b.cylinder(steel, [x, h + v, d / 2 + 0.11], [x, h + v, d / 2 + 0.116], 0.022, { segments: 8, bevel: 0 }); }
    for (let k = 0, m = Math.round(w / 0.3); k < m; k += 2) b.quad(hazard, [-w / 2 + w * k / m, h + 0.0025, d / 2 - 0.065], [w / m, 0, 0], [0, 0, -0.07], LOOSE);
    b.collider([-w / 2, 0, -d / 2], [w / 2, h, d / 2]); b.occluder([-w / 2, 0, -d / 2], [w / 2, h, d / 2]);
    const z1 = -d / 2 + 0.05 + wide, z0 = -d / 2 + 0.05;
    for (let k = 0; k < n - 1; k++) { const v = h * (n - 1 - k) / n, x = s * (w / 2 + k * going), u = s * (w / 2 + (k + 1) * going); b.box(cast, [Math.min(x, u), -0.2, z0], [Math.max(x, u), v, z1], { skip: ['B'], bevel: 0.006, occlude: false }); b.box(hazard, [Math.min(u, u - s * 0.05), v - 0.001, z0 + 0.02], [Math.max(u, u - s * 0.05), v + 0.0025, z1 - 0.02], LOOSE); }
    // A tube rail along the open end and down the steps.
    const end = s * (w / 2 + (n - 1) * going - 0.1), rail = (path: Vec3[]): void => b.tube(steel, path, 0.021, { segments: 8 });
    for (const lift of [0.55, 1]) { rail([[s * (w / 2 - 0.06), h + lift, d / 2 - 0.12], [s * (w / 2 - 0.06), h + lift, z1 + 0.04], [end, h / n + lift, z1 + 0.04]]); }
    for (const [x, v, z] of [[s * (w / 2 - 0.06), h, d / 2 - 0.12], [s * (w / 2 - 0.06), h, z1 + 0.04], [end, h / n, z1 + 0.04]] as const) b.cylinder(steel, [x, v - 0.05, z], [x, v + 1, z], 0.021, { segments: 8 });
    b.collider([s * (w / 2 - 0.06) - 0.03, h, z1], [s * (w / 2 - 0.06) + 0.03, h + 1, d / 2 - 0.1]);
  });
  tread(-w / 2, w / 2, -d / 2, d / 2, h);
  for (let k = 0; k < n - 1; k++) { const x = s * (w / 2 + k * going), u = s * (w / 2 + (k + 1) * going); tread(Math.min(x, u), Math.max(x, u), -d / 2 + 0.05, -d / 2 + 0.05 + wide, h * (n - 1 - k) / n); }
  g.take('object', slab(shifted(at, rot, s * (n - 1) * going / 2, 0), w + (n - 1) * going, d + 0.1, rot), i);
}

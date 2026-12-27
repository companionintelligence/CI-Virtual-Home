import type { Brush, Surface, Vec3, Zone } from '../../geometry/MeshBuilder';
import type { House } from '../context';
import { METRIC } from '../../../core/units';
import { blend, lightnessOf, woodFinish } from '../surfaces';
import type { WallHole } from '../walls';
import { fitted } from '../../furniture/fittings';
import { DEEP, casing, inFrame, lineHole, sillInside, sillOutside, traditional, type Fit } from './holes';
import { TRIMS, groove, headOf, hinges, knob, leaf, lever, lock, padding, part, pull, rim, worn, slopes, loopUnder, type Box2, type Field, type Grid, type LeafLook, type TrimStyle } from './joinery';
import type { Outside } from './outside';
import { GLASS, division, frameHole, sash } from './windows';

export type LeafKind = 'single' | 'double' | 'french' | 'glazed' | 'none';
/** What hangs in a door opening of an outside wall. */
export function leafOf({ kind, opening, beyond }: Pick<WallHole, 'kind' | 'opening' | 'beyond'>): LeafKind {
  if (kind !== 'door' || !opening) return 'none';
  return opening.leaf ?? (beyond ? 'none' : opening.w <= 1.1 ? 'single' : opening.w <= 1.8 ? 'double' : 'none');
}

const SLEEK: ReadonlySet<string> = new Set(['modern', 'scandi', 'mid-century', 'industrial']);
/** Whether boards run around a hole on its inner side. */
export const cased = ({ palette: { style: { key } } }: House, hole: WallHole): boolean => (hole.kind === 'door' ? leafOf(hole) !== 'none' || !SLEEK.has(key) : hole.kind !== 'bay' && hole.kind !== 'garage' && TRIMS[key].windows);

/** Paint, or wood where the color is one a wood could have. */
export function doorSurface(color: string): Surface {
  const n = Number.parseInt(color.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, l = n & 255;
  return r - l > 9 && r - l < 110 && r > g && g - l >= (r - l) * 0.25 && lightnessOf(color) < 0.68 ? { finish: woodFinish(color), color } : { finish: 'paintedWood', color };
}

/** How a solid leaf is made up in each style. Leaves to the street get lights and stronger lines. */
export function solidLook(kind: TrimStyle['doors'], w: number, h: number, wood: Surface, entry: boolean, roll: number): LeafLook {
  const s = Math.min(0.115, w * 0.17), foot = 0.22, top = h - s, middle = w / 2, m = 0.05, pane = (box: Box2, grid: Grid = 'none'): Field => ({ box, glass: { grid } });
  const pairOf = (y0: number, y1: number, glazed = false): Field[] => ([[s, middle - m], [middle + m, w - s]] as const).map(([a, z]): Field => (glazed ? pane([a, y0, z, y1]) : { box: [a, y0, z, y1], raised: true }));
  // A low one, as into a cupboard under a stair, has two rows of panels and no more.
  if (!entry && h < 1.86 && !['plank', 'grooved', 'flush'].includes(kind)) return { wood, fields: kind === 'six' ? [...pairOf(0.14, h * 0.5 - 0.05), ...pairOf(h * 0.5 + 0.05, top)] : [{ box: [s, 0.14, w - s, h * 0.5 - 0.05] }, { box: [s, h * 0.5 + 0.05, w - s, top] }] };
  switch (kind) {
    case 'six': return { wood, fields: [...pairOf(foot, 0.9), ...pairOf(1.04, 1.74), ...pairOf(1.86, top, entry)] };
    case 'two': return entry
      ? { wood, fields: [...pairOf(foot, 1.36).map((f): Field => ({ box: f.box })), ...[0, 1, 2].map((i): Field => { const each = (w - 2 * s - 0.08) / 3, x = s + i * (each + 0.04); return pane([x, 1.54, x + each, top]); })] }
      : { wood, fields: [{ box: [s, foot, w - s, 1.36] }, { box: [s, 1.49, w - s, top] }] };
    case 'shaker': return entry ? { wood, fields: [{ box: [s, foot, w - s, 1.02], boards: true }, pane([s, 1.17, w - s, top], '2x2')] } : { wood, fields: [{ box: [s, foot, w - s, 1.02] }, { box: [s, 1.15, w - s, top] }] };
    case 'plank': return { wood, fields: entry ? [pane([middle - 0.11, 1.52, middle + 0.11, 1.84], '2x2')] : [], lines: { upright: true, every: w / Math.round(w / 0.14) } };
    case 'grooved': return { wood, fields: entry ? [pane([middle - 0.08, 1.25, middle + 0.08, top - 0.05])] : [], lines: { upright: true, every: w / Math.round(w / 0.1) } };
    case 'steel': return entry ? { wood, fields: [{ box: [s, foot, w - s, 0.86] }, pane([s, 1.0, w - s, top], 'vertical')] } : { wood, fields: [{ box: [s, foot, w - s, 1.0] }, { box: [s, 1.13, w - s, top] }] };
    case 'flush': return !entry ? { wood, fields: [] } : roll < 0.45 ? { wood, fields: [], lines: { upright: false, every: h / 5 } } : roll < 0.75 ? { wood, fields: [pane([s + 0.02, 0.3, s + 0.15, h - 0.3])] } : { wood, fields: [], lines: { upright: true, every: w / Math.round(w / 0.12) } };
  }
}
/** A leaf that is mostly glass. */
export const glazedLook = (w: number, h: number, wood: Surface, grid: Grid, sleek: boolean): LeafLook => { const s = Math.min(sleek ? 0.075 : 0.1, w * 0.17); return { wood, fields: [{ box: [s, sleek ? 0.12 : 0.24, w - s, h - s], glass: { grid } }] }; };

/** A plain leaf with one round light, `d` across and its middle at `y`. */
export const roundLook = (w: number, wood: Surface, { d = 0.3, y = 1.52 }: { d?: number; y?: number }): LeafLook => ({ wood, fields: [{ box: [(w - d) / 2, y - d / 2, (w + d) / 2, y + d / 2], glass: { grid: 'none' }, round: true }] });

/** What a leaf is opened by: the range of the home, or what its style has. */
export const handleOf = ({ palette }: House, style: TrimStyle): 'lever' | 'knob' => (palette.fittings ? fitted(palette.fittings).handle : style.handle);

/** Brushes for the two faces of a leaf and what is mounted on them. */
export interface LeafPaint { front: Zone; back: Zone; pane: Zone }
/** Hangs a leaf with its hinge at the origin and its lock at +X, front to +Z. `grip` says what its front is opened by. */
export function hang({ b, palette }: House, { front, back, pane }: LeafPaint, w: number, h: number, look: LeafLook, grip: { front: 'lever' | 'knob' | 'bar' | 'none'; back: 'lever' | 'knob' | 'none'; locked: boolean; /** Depth of the hinges' pins, in front of the leaf's middle or behind it. */ pin: number }): void {
  const at = w - Math.min(0.062, w * 0.1), y = 1.02, t = look.padded ? 0.048 : 0.022, metal = (zone: Zone): Brush => b.batch(zone, palette.metal);
  leaf(b, b.batch(front, look.wood), b.batch(back, look.wood), b.batch(pane, GLASS, 'glass', false), b.batch(pane, GLASS, 'frosted', false), w, h, look);
  if (look.padded) for (const [zone, x, turn] of [[front, 0, 0], [back, w, 180]] as const) b.place([x, 0, 0], turn, () => { padding(b, b.batch(zone, { finish: 'wool', color: look.padded! }), b.batch(zone, { finish: 'brass' }), w, h, 0.022); const u = turn ? w - at : at; part(b, b.batch(zone, { finish: 'brass' }), [u - 0.045, y - 0.13, 0.03], [u + 0.045, y + 0.13, t], { skip: ['N'], bevel: 0.002 }); });
  const fit = (kind: 'lever' | 'knob' | 'bar' | 'none', zone: Zone, way: 1 | -1): void => {
    if (kind === 'none') return;
    if (kind === 'bar') pull(b, metal(zone), 0.62, Math.min(1.9, h - 0.3)); else if (kind === 'knob') { if (palette.fittings) worn(b, b.batch(zone, fitted(palette.fittings).rose), b.batch(zone, fitted(palette.fittings).knob)); else knob(b, metal(zone)); } else b.place([0, y, 0], 0, () => lever(b, metal(zone), way));
  };
  b.place([at, 0, t], 0, () => { if (grip.front === 'knob') b.place([0, y, 0], 0, () => fit('knob', front, -1)); else fit(grip.front, front, -1); if (grip.locked) b.place([0, 1.18, 0], 0, () => lock(b, metal(front))); });
  b.place([at, 0, -t], 180, () => { if (grip.back === 'knob') b.place([0, y, 0], 0, () => fit('knob', back, 1)); else fit(grip.back, back, 1); if (grip.locked) b.place([0, 1.18, 0], 0, () => lock(b, metal(back))); });
  hinges(b, metal(grip.pin > 0 ? front : back), h, grip.pin);
}

/** Fills a door opening of an outside wall, or lines it as an archway. The leaves are shut, unless a single one is left `ajar`. */
export function hangDoor(fit: Fit, outside: Outside): void {
  const { house, b, hole, w, h, head, mid, yard, zone, style, frame } = fit, { opening, beyond, entry } = hole, kind = leafOf(hole), framed = kind !== 'none', sleek = SLEEK.has(house.palette.style.key);
  lineHole(fit, outside, framed); sillOutside(fit); sillInside(fit, framed);
  if (cased(house, hole)) { casing(fit, 'in', 0); if (beyond) casing(fit, 'out'); }
  if (!framed) return;
  const f = 0.045, x0 = -w / 2 + f, x1 = w / 2 - f, transom = opening?.transom ?? 0, round = opening?.roundTop === true && head.rise > 0, high = round ? h : transom > 0.12 ? h - transom : head.rise > 0 ? head.at(w / 2) : h, over = high < h - 0.05, top = round ? head.inset(f).at(x1) : over ? high - 0.03 : h - f, grid = opening?.grid ?? 'none';
  const pair = kind === 'double' || kind === 'french', glassy = kind === 'french' || kind === 'glazed', count = pair ? 2 : 1, gap = 0.003, y0 = 0.024, wide = (x1 - x0) / count - gap * (pair ? 1.5 : 2), tall = top - y0 - gap;
  const own = opening?.color ?? house.spec.palette.door ?? (!traditional(house) && lightnessOf(house.palette.trim) < 0.35 ? house.palette.trim : house.palette.style.wood[0]!), wood = glassy && opening?.color === undefined ? frame : doorSurface(own);
  const out = opening?.swing === 'out', z = mid + (out ? DEEP - 0.025 : 0.025 - DEEP), roll = house.random(`door:${hole.run.level.id}:${hole.run.side}:${hole.at}`)(), hatch = kind === 'single' && opening?.porthole, boarded = { upright: true, every: wide / Math.round(wide / 0.14) };
  const look: LeafLook = glassy ? glazedLook(wide, tall, wood, grid, sleek) : hatch ? { ...roundLook(wide, wood, hatch === true ? {} : hatch), ...(round && { lines: boarded }) } : round ? { wood, lines: boarded, fields: [] } : solidLook(style.doors, wide, tall, wood, true, roll);
  inFrame(fit, () => {
    frameHole(fit, f, { open: true });
    if (over) {
      division(fit, x0, x1, top, high + 0.02, false);
      const lights = pair && grid === 'none' ? 2 : 1, each = (x1 - x0 - 0.03 * (lights - 1)) / lights;
      for (let i = 0; i < lights; i++) {
        const a = x0 + i * (each + 0.03);
        if (i > 0) division(fit, a - 0.03, a, high + 0.02, head.inset(f).at(0) - 0.001, true, 0.03);
        sash(fit, a, a + each, high + 0.02, head.inset(f), { width: 0.014, z: mid, deep: 0.028, grid: grid === '2x2' ? 'vertical' : grid });
      }
    }
    // A stop all around closes the gap beside the leaf.
    const stop = loopUnder(b, round ? head.inset(f) : headOf(w, top, 0), x0, x1, 0);
    if (out) rim(b, b.batch(zone, frame), stop, 0.013, mid - DEEP + 0.004, z - 0.0235, 'back', { open: true }); else rim(b, b.batch(yard, frame), stop, 0.013, z + 0.0235, mid + DEEP - 0.004, 'front', { open: true });
    const bar = entry && sleek && !glassy && !round && !hatch, grip = { front: bar ? 'bar' as const : handleOf(house, style), back: handleOf(house, style), locked: entry || !pair, pin: out ? 0.026 : -0.026 };
    for (let i = 0; i < count; i++) {
      const last = i === 1;
      // The second leaf of a pair is bolted, and only the first has a handle inside.
      if (!last) { const turn = pair || out ? 0 : Math.min(110, Math.max(0, opening?.ajar ?? 0)), face = turn > 30 ? zone : yard; b.place([x0 + gap, y0, z], turn, () => hang(house, { front: face, back: zone, pane: beyond ? zone : face }, wide, tall, look, grip)); }
      else b.place([x1 - gap, y0, z], 180, () => hang(house, { front: zone, back: yard, pane: beyond ? zone : yard }, wide, tall, look, { front: 'none', back: bar ? 'none' : handleOf(house, style), locked: false, pin: out ? -0.026 : 0.026 }));
    }
    // Over the square part of a leaf with a round top: the same boards, on under the arch.
    if (round) {
      const under = head.inset(f + gap), foot = y0 + tall, cap = loopUnder(b, under, x0 + gap, x1 - gap, foot), each = wide / Math.round(wide / 0.14);
      for (const [zoned, turn] of [[yard, 0], [zone, 180]] as const) b.place([0, 0, z], turn, () => { const skin = b.batch(zoned, wood); b.polygon(skin, cap.map(([x, y]): Vec3 => [x, y, 0.022]), { upright: true }); for (let i = 1; i < count * Math.round(wide / 0.14); i++) { const x = x0 + gap + i * each; groove(b, skin, turn ? -x : x, foot, under.at(x), 0.022, true); } });
    }
    if (pair) part(b, b.batch(out ? zone : yard, wood), [-0.022, y0, out ? z - 0.031 : z + 0.022], [0.022, y0 + tall, out ? z - 0.022 : z + 0.031], { skip: [out ? 'S' : 'N'], bevel: 0.002, upright: true });
    if (bar && pair) b.place([0.06, 0, z + 0.022], 0, () => pull(b, b.batch(yard, house.palette.metal), 0.64, Math.min(1.92, tall - 0.28)));
    if (style.doors === 'plank' && !glassy) for (let i = 0; i < count; i++) for (const y of [0.42, tall - 0.38]) part(b, b.batch(yard, { finish: 'blackMetal', color: '#26221f' }), [i === 0 ? x0 + 0.02 : x1 - 0.02 - wide * 0.62, y, z + 0.022], [i === 0 ? x0 + 0.02 + wide * 0.62 : x1 - 0.02, y + 0.045, z + 0.028], { skip: ['N'], bevel: 0.002 });
  });
}

/** A sectional door, shut: its sections stand in tracks and carry pressed panels or plain ribs. */
export function hangGarage(fit: Fit): void {
  const { house, b, w, h, mid, yard, zone, hole: { opening } } = fit, f = 0.05, x0 = -w / 2 + f, x1 = w / 2 - f, high = h > METRIC.doorHeight + 0.24 ? h - (opening?.transom ?? 0.4) : h, top = high - (high < h ? 0.03 : f), color = opening?.color ?? house.palette.trim;
  const count = Math.max(3, Math.round(top / 0.56)), tall = top / count, z = mid - 0.02, skin = b.batch(yard, doorSurface(color)), back = b.batch(zone, { finish: 'paintedWood', color: blend(color, '#e9e7e2', 0.75) }), steel = b.batch(zone, { finish: 'aluminium', color: '#a9abad' }), dark = b.batch(yard, { finish: 'rubber' });
  const pressed = traditional(house), columns = Math.max(2, Math.round((x1 - x0) / 0.62)), each = (x1 - x0) / columns;
  frameHole(fit, f, { open: true });
  if (high < h - 0.05) { division(fit, x0, x1, top, high + 0.02, false); sash(fit, x0, x1, high + 0.02, fit.head.inset(f), { width: 0.014, z: mid, deep: 0.028, grid: 'vertical' }); }
  // Rubber in the joints, seen from either side.
  for (const [brush, from, along, at] of [[dark, x0, x1 - x0, z - 0.004], [b.batch(zone, { finish: 'rubber' }), x1, x0 - x1, z - 0.005]] as const) b.quad(brush, [from, 0.004, at], [along, 0, 0], [0, top - 0.004, 0], { bake: false });
  for (let i = 0; i < count; i++) {
    const y0 = 0.012 + i * tall, y1 = 0.012 + (i + 1) * tall - 0.007 - (i === count - 1 ? 0.012 : 0), face = z + 0.022;
    part(b, skin, [x0 + 0.002, y0, z - 0.003], [x1 - 0.002, y1, face], { skip: ['N', 'E', 'W', ...(pressed ? ['S'] as const : [])], bevel: pressed ? 0 : 0.003 });
    if (pressed) {
      const fields = Array.from({ length: columns }, (_, c): Box2 => [x0 + c * each + 0.055, y0 + 0.07, x0 + (c + 1) * each - 0.055, y1 - 0.07]), rect = ([a, c, d, e]: Box2, depth: number): Vec3[] => [[a, c, depth], [d, c, depth], [d, e, depth], [a, e, depth]];
      b.polygon(skin, rect([x0 + 0.002, y0, x1 - 0.002, y1], face), { bake: false, holes: fields.map((q) => rect(q, face)) });
      for (const q of fields) { slopes(b, skin, q, face, 0.014, face - 0.012); const inner: Box2 = [q[0] + 0.014, q[1] + 0.014, q[2] - 0.014, q[3] - 0.014]; slopes(b, skin, inner, face - 0.012, 0.03, face - 0.003); b.polygon(skin, rect([inner[0] + 0.03, inner[1] + 0.03, inner[2] - 0.03, inner[3] - 0.03], face - 0.003), { bake: false }); }
    } else for (const y of [1 / 3, 2 / 3]) groove(b, skin, y0 + (y1 - y0) * y, x0 + 0.004, x1 - 0.004, face, false);
    part(b, back, [x0 + 0.002, y0, z - 0.03], [x1 - 0.002, y1, z - 0.006], { skip: ['S', 'E', 'W', 'T', 'B'] });
    for (let c = 1; c < columns; c++) part(b, back, [x0 + c * each - 0.02, y0 + 0.004, z - 0.036], [x0 + c * each + 0.02, y1 - 0.004, z - 0.03], { skip: ['S', 'T', 'B'] });
  }
  for (const s of [-1, 1]) part(b, steel, [s < 0 ? x0 - 0.02 : x1 - 0.025, 0, z - 0.09], [s < 0 ? x0 + 0.025 : x1 + 0.02, top, z - 0.045], { skip: ['B'] });
  b.cylinder(steel, [x0, top + 0.02, z - 0.16], [x1, top + 0.02, z - 0.16], 0.026, { segments: 10, bevel: 0.002 });
  part(b, b.batch(yard, house.palette.metal), [-0.09, 0.86, z + 0.034], [0.09, 0.885, z + 0.05], { bevel: 0.004 });
  for (const x of [-0.08, 0.06]) part(b, b.batch(yard, house.palette.metal), [x, 0.863, z + 0.02], [x + 0.02, 0.882, z + 0.036], { skip: ['N', 'S'] });
}

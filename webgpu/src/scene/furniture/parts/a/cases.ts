import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { lightnessOf } from '../../../house/surfaces';
import type { Piece, PieceSet } from '../../kit';
import { joinerySurface } from '../b/joinery';
import { drape } from '../b/shapes';
import { television } from '../c/television';
import { basket, books, furnishShelf, keeps, linens, ornament, pick, pile, pot, shoe, VASES, type Mood } from './fillers';
import { wardrobeRail } from './garments';
import { cabinet, front, pull, pullFor, spun, squareLeg, timber, type CaseOptions, type FrontOptions, type Opening, type Pull } from './joinery';
import { made, spread, type Shop } from './shape';
import { corners, cushion, number } from './upholstery';

const SHADOW: Surface = { finish: 'paintedWood', color: '#1b1714' };
type Style = Piece['palette']['style'];
const TRADITIONAL = new Set<Style>(['farmhouse', 'cottage', 'craftsman', 'mediterranean']);
export const lookFor = (style: Style): FrontOptions['look'] => ({ farmhouse: 'shaker', cottage: 'shaker', craftsman: 'shaker', mediterranean: 'raised', tropical: 'slats', modern: 'plain', 'mid-century': 'plain', industrial: 'plain', scandi: 'plain' } as const)[style];
/** A case in the piece's own color or the room's cabinet color: paint, or veneer where that is the color of a stained wood. */
export function finished(p: Piece): Surface { const color = p.item.color ?? p.palette.cabinet.color ?? '#e8e4da'; return lightnessOf(color) < 0.5 ? joinerySurface(color) : { finish: 'paintedWood', color }; }
/** The brushes of a case: in the room's cabinet color, or in wood. */
export function casework(k: Shop, p: Piece, painted: boolean): Pick<CaseOptions, 'body' | 'shadow' | 'metal' | 'leather' | 'pull' | 'look'> {
  const { palette } = p;
  return { body: k.paint(painted ? finished(p) : timber(p)), shadow: k.paint(SHADOW), metal: k.paint(palette.metal), leather: k.paint({ finish: 'leather', color: '#9a6a43' }), pull: pullFor(palette.style), look: lookFor(palette.style) };
}

/** A molding around the front and sides of a case, from `profile` points of [reach, height]. The back stays flat at `zb`. */
function molding(k: Shop, brush: Brush, w: number, zb: number, zf: number, profile: readonly Vec2[], closed = true): void {
  const rings = profile.map(([out, y]) => { const e = 0.002, x = w / 2 + out, z = zf + out; return ([[x, z - e], [x, zb], [-x, zb], [-x, z - e], [-x + e, z], [x - e, z]] as const).map(([a, c]): Vec3 => [a, y, c]); });
  k.loft(brush, rings, closed ? { last: 'hard' } : {});
}
/** A board facing +Z with a shaped outline of [x, y] points, counter-clockwise, its back at `z`. */
function shaped(k: Shop, brush: Brush, outline: readonly Vec2[], z: number, t: number, upright = false): void {
  k.b.polygon(brush, outline.map(([x, y]): Vec3 => [x, y, z + t]), { bake: false, upright });
  const at: Vec3[] = [], uv: Vec2[] = [], faces: number[] = []; let run = 0;
  outline.forEach(([x, y], i) => { const [a, c] = outline[(i + 1) % outline.length]!, l = Math.hypot(a - x, c - y), n = at.length; at.push([x, y, z + t], [x, y, z], [a, c, z], [a, c, z + t]); uv.push([run, 0], [run, t], [run + l, t], [run + l, 0]); faces.push(n, n + 1, n + 2, n, n + 2, n + 3); run += l; });
  k.mesh(brush, at, uv, at.map((_, i) => i), faces, at.map(() => 0.8));
}
/** An apron whose lower edge rises between its two feet. */
function apron(k: Shop, brush: Brush, x: number, y0: number, y1: number, z: number, t: number, foot = 0.1): void {
  const rise = (y1 - y0) * 0.62, arch = spread(k.b.segments(8, 4) + 1, 0, 1).map((v): Vec2 => { const a = v * Math.PI, c = x - foot; return [c * Math.cos(a) * (1 - 0.06 * Math.sin(a)), y0 + rise * Math.pow(Math.min(1, Math.sin(a) * 1.7), 0.7)]; }).reverse();
  shaped(k, brush, [[-x, y0], ...arch, [x, y0], [x, y1], [-x, y1]], z, t);
}
type Base = 'taper' | 'hairpin' | 'bracket' | 'plinth' | 'square' | 'metal';
/** What a case stands on, up to height `h`. */
function base(k: Shop, p: Piece, kind: Base, w: number, d: number, h: number, body: Brush): void {
  const metal = k.paint(p.palette.metal);
  if (kind === 'plinth') { k.board(k.paint(SHADOW), [-w / 2 + 0.03, 0, -d / 2 + 0.01], [w / 2 - 0.03, h + 0.002, d / 2 - 0.05], { skip: ['T', 'B', 'N'], room: true }); return; }
  if (kind === 'bracket') { apron(k, body, w / 2, 0, h + 0.002, d / 2 - 0.02, 0.018); for (const s of [-1, 1]) k.brick(body, [Math.min(s * w / 2, s * (w / 2 - 0.018)), 0, -d / 2 + 0.005], [Math.max(s * w / 2, s * (w / 2 - 0.018)), h + 0.002, d / 2 - 0.02], { skip: 'S' }); return; }
  for (const [x, z] of corners(w, d, kind === 'hairpin' ? 0.09 : 0.055)) {
    const sx = Math.sign(x), sz = Math.sign(z);
    if (kind === 'hairpin') { k.rod(metal, [[x - sx * 0.05, h, z + sz * 0.02], [x + sx * 0.03, 0.008, z + sz * 0.035], [x + sx * 0.045, 0.008, z + sz * 0.025], [x + sx * 0.02, h, z - sz * 0.05]], 0.0055, { segments: 6, ends: null }); k.brick(metal, [x - 0.055, h - 0.003, z - 0.055], [x + 0.055, h, z + 0.055], { bevel: 0 }); }
    else if (kind === 'taper') spun(k, body, [x + sx * 0.03, 0, z + sz * 0.026], [x, h + 0.003, z], [[0.0105, 0], [0.012, 0.05], [0.021, 1]], 10);
    else if (kind === 'metal') k.brick(metal, [x - 0.014, 0, z - 0.014], [x + 0.014, h + 0.002, z + 0.014], { bevel: 0.002, skip: 'TB' });
    else squareLeg(k, body, x, z, h + 0.003, 0.042, 0.012);
  }
}
const baseFor = (style: Style): Base => ({ modern: 'plinth', farmhouse: 'bracket', cottage: 'bracket', mediterranean: 'bracket', 'mid-century': 'taper', industrial: 'metal', scandi: 'taper', tropical: 'square', craftsman: 'square' } as const)[style];

const drawers = (h: number, cells = 1) => ({ h, cells, kind: 'drawer' as const }), doors = (h: number, cells: number) => ({ h, cells, kind: 'door' as const }), open = (h: number, cells: number) => ({ h, cells, kind: 'open' as const });
/** Fills open bays until the piece weighs enough; what is left holds one plain thing. */
/** Triangles a well filled bay takes. */
const BAY = 260;
function fill(k: Shop, p: Piece, bays: readonly Opening[], mood: (i: number) => Mood | 'empty', limit = 4600): void {
  bays.forEach((bay, i) => { const m = mood(i); if (m === 'empty' || k.weight > limit) return; furnishShelf(k, p, bay, m, (limit - k.weight) / (bays.length - i) < BAY); });
}

const cubes = made((k, p) => {
  const { w, h, d, item, random } = p, cols = number(item.cols) ?? Math.max(1, Math.round(w / 0.39)), rows = number(item.rows) ?? Math.max(1, Math.round(h / 0.39)), set = casework(k, p, true), foot = item.y === undefined ? 0.012 : 0;
  const bays = cabinet(k, { w: w - 0.012, d: d - 0.006 }, foot, h, { ...set, inset: true, top: { t: 0.024, over: 0.006 }, rows: Array.from({ length: rows }, () => open(1, cols)) });
  if (foot > 0) for (const [x, z] of corners(w, d, 0.04)) k.brick(set.shadow, [x - 0.02, 0, z - 0.02], [x + 0.02, foot + 0.002, z + 0.02], { bevel: 0, skip: 'TB' });
  const kid = keeps(p, 'mixed') === 'toys', n = bays.length, start = Math.floor(random() * 3);
  bays.forEach((bay, i) => {
    if (k.weight > 5600) return;
    const low = i >= n - cols, roll = random();
    if (low && (i + start) % 2 === 0) { basket(k, p, [bay.x0 + 0.012, bay.y0, bay.z0 + 0.012], [bay.x1 - 0.012, bay.y0 + Math.min(bay.y1 - bay.y0 - 0.06, 0.27), bay.z1 - 0.014], { full: kid || roll < 0.6 }); return; }
    // Here and there a bay is closed with a plain front.
    if (n > 5 && roll < 0.1) { front(k, set.body, bay.x0 + 0.002, bay.y0 + 0.002, bay.x1 - 0.002, bay.y1 - 0.002, bay.z1 - 0.022, { look: 'plain' }); pull(k, set.metal, 'knob', (bay.x0 + bay.x1) / 2, bay.y1 - 0.06, bay.z1 - 0.003); return; }
    furnishShelf(k, p, bay, roll < 0.55 ? 'books' : 'mixed', (5200 - k.weight) / (n - i) < BAY);
  });
});

const bookshelf = made((k, p) => {
  const { w, h, d, palette } = p, style = palette.style, set = casework(k, p, false), fancy = TRADITIONAL.has(style), foot = 0.07, rows = Math.max(1, Math.round((h - foot) / 0.36)), crown = fancy ? 0.045 : 0;
  const bays = cabinet(k, { w: w - 2 * (fancy ? 0.02 : 0), d: d - (fancy ? 0.02 : 0) }, foot, h - crown, { ...set, inset: true, rows: Array.from({ length: rows }, (_, i) => open(i === rows - 1 ? 1.12 : 1, 1)) });
  base(k, p, fancy ? 'bracket' : 'plinth', w - (fancy ? 0.04 : 0), d - 0.02, foot, set.body);
  if (fancy) { const zf = d / 2 - 0.02; molding(k, set.body, w - 0.04, -d / 2 + 0.01, zf, [[0, h - crown - 0.002], [0.003, h - crown + 0.004], [0.006, h - 0.026], [0.014, h - 0.014], [0.018, h - 0.012], [0.018, h - 0.001], [0.017, h]]); }
  // `clear`: how many of the lowest boards stay empty, for homes where somebody climbs.
  const clear = number(p.item.clear) ?? 0;
  fill(k, p, bays, (i) => (i >= rows - clear ? 'empty' : i === rows - 1 ? 'baskets' : (i * 7 + Math.round(w * 10)) % 4 === 0 ? 'mixed' : 'books'), 4200);
});
const lowBookshelf = made((k, p) => {
  const { w, d, random } = p, h = Math.min(p.h, 0.77), set = casework(k, p, true);
  const bays = cabinet(k, { w, d: d - 0.012 }, 0.06, h, { ...set, inset: true, top: { t: 0.022, over: 0.008 }, rows: [open(1, 2), open(1.06, 2)] });
  base(k, p, 'plinth', w, d - 0.012, 0.06, set.body); fill(k, p, bays, (i) => (i === 3 ? 'baskets' : i === 1 ? 'mixed' : 'books'), 2300);
  pot(k, k.paint({ finish: 'ceramic', color: pick(['#d9a27a', '#e4ddcf', '#7d9a92'], random) }), [w * 0.3, h, 0], VASES[2]!.map(([r, y]): Vec2 => [r * 0.6, y * 0.72]), 14);
});

/** Shelves growing deeper toward the floor between two rails that lean on the wall. */
const ladder = made((k, p) => {
  const { w, h, d, random } = p, wood = k.paint(timber(p)), x = w / 2 - 0.016, zf = (y: number): number => d / 2 - 0.02 - (d - 0.07) * y / h;
  for (const s of [-1, 1]) k.bar(wood, [[s * x, 0, d / 2 - 0.02], [s * x, h, zf(h)]], 0.03, 0.045, { up: [0, 0, 1], bevel: 0.004 });
  const shelves = [0.22, 0.6, 0.98, 1.36, 1.68].filter((y) => y < h - 0.08);
  shelves.forEach((y, i) => {
    const front0 = zf(y) + 0.012, back = -d / 2 + 0.006, sw = x - 0.016, bay = { x0: -sw + 0.012, x1: sw - 0.012, y0: y + 0.012, y1: (shelves[i + 1] ?? h + 0.12) - 0.012, z0: back, z1: front0 - 0.012 };
    k.board(wood, [-sw, y - 0.01, back], [sw, y + 0.01, front0], { bevel: 0.003, room: i === 0 }); for (const s of [-1, 1]) k.brick(wood, [Math.min(s * sw, s * (sw - 0.012)), y - 0.01, back], [Math.max(s * sw, s * (sw - 0.012)), y + 0.034, front0], { bevel: 0.002, skip: 'B' });
    k.brick(wood, [-sw + 0.012, y - 0.01, back], [sw - 0.012, y + 0.034, back + 0.01], { bevel: 0.002, skip: 'B' });
    if (i === 0) basket(k, p, [-0.19, bay.y0, back + 0.03], [0.19, bay.y0 + 0.23, front0 - 0.03], { round: 0.1 });
    else if (i === 1) furnishShelf(k, p, bay, 'books');
    else if (i === 3) { pile(k, p, -sw * 0.4, bay.y0, (back + front0) / 2, 2, Math.min(0.17, (front0 - back) * 0.72)); pot(k, k.paint({ finish: 'clay', color: '#b8714c' }), [sw * 0.42, bay.y0, (back + front0) / 2], [[0.036, 0], [0.048, 0.07], [0.055, 0.074], [0.056, 0.092]], 14); }
    else ornament(k, p, sw * (random() - 0.5) * 0.5, bay.y0, (back + front0) / 2, Math.min(0.24, front0 - back));
  });
});

const shelving = made((k, p) => {
  const { w, h, d } = p, wood = k.paint(timber(p)), metal = k.paint(p.palette.metal.finish === 'blackMetal' ? p.palette.metal : { finish: 'blackMetal' }), x = w / 2 - 0.012, z = d / 2 - 0.012, n = Math.max(3, Math.round(h / 0.42)), ys = spread(n, 0.12, h - 0.03);
  for (const sx of [-1, 1]) { for (const sz of [-1, 1]) k.brick(metal, [sx * x - 0.012, 0, sz * z - 0.012], [sx * x + 0.012, h, sz * z + 0.012], { bevel: 0.002, skip: 'B' }); for (const y of ys) k.brick(metal, [sx * x - 0.01, y - 0.03, -z + 0.01], [sx * x + 0.01, y - 0.01, z - 0.01], { bevel: 0.001, skip: 'NS' }); }
  k.bar(metal, [[-x, ys[0]!, -z], [x, ys[n - 1]!, -z]], 0.016, 0.004, { up: [0, 0, 1] }); k.bar(metal, [[x, ys[0]!, -z - 0.004], [-x, ys[n - 1]!, -z - 0.004]], 0.016, 0.004, { up: [0, 0, 1] });
  const bays = ys.map((y, i): Opening => { k.board(wood, [-x - 0.01, y - 0.01, -z - 0.01], [x + 0.01, y + 0.016, z + 0.012], { bevel: 0.003, room: i === 0 }); return { x0: -x + 0.03, x1: x - 0.03, y0: y + 0.016, y1: (ys[i + 1] ?? h + 0.3) - 0.02, z0: -z, z1: z }; });
  fill(k, p, bays.slice().reverse(), (i) => (['mixed', 'books', 'linen', 'mixed', 'baskets'] as const)[i % 5]!, 4200);
});

const armoire = made((k, p) => {
  const { w, h, d, palette } = p, set = casework(k, p, false), foot = 0.11, crown = 0.12, cw = w - 0.07, zb = -d / 2, zf = d / 2 - 0.035, plain = !TRADITIONAL.has(palette.style) && palette.style !== 'tropical', look = plain ? 'shaker' : palette.style === 'mediterranean' || palette.style === 'cottage' ? 'raised' : set.look ?? 'shaker', y1 = h - crown;
  k.at([0, 0, -0.0175], () => { cabinet(k, { w: cw, d: d - 0.035 }, foot, y1, { ...set, look, pull: 'none', inset: true, rows: [doors(5.6, 2), drawers(1, 1)] }); });
  apron(k, set.body, cw / 2 + 0.012, 0, foot + 0.012, zf - 0.006, 0.02, 0.12); for (const s of [-1, 1]) k.brick(set.body, [Math.min(s * (cw / 2 + 0.012), s * (cw / 2 - 0.008)), 0, zb], [Math.max(s * (cw / 2 + 0.012), s * (cw / 2 - 0.008)), foot + 0.012, zf - 0.004], { skip: 'S' });
  molding(k, set.body, cw, zb, zf, plain ? [[0, y1 - 0.002], [0.006, y1], [0.006, y1 + 0.05], [0.02, y1 + 0.056], [0.02, h - 0.003], [0.018, h]] : [[0, y1 - 0.004], [0.005, y1], [0.005, y1 + 0.012], [0.002, y1 + 0.016], [0.002, y1 + 0.05], [0.007, y1 + 0.056], [0.012, y1 + 0.074], [0.024, y1 + 0.092], [0.029, y1 + 0.095], [0.03, h - 0.004], [0.028, h]]);
  const mid = foot + (y1 - foot) * 0.52, z = zf - 0.004; for (const s of [-1, 1]) { pull(k, set.metal, set.pull === 'edge' || set.pull === 'tab' ? 'bar' : set.pull === 'cup' ? 'knob' : set.pull ?? 'knob', s * 0.034, mid, z, { upright: true, width: 0.16 }); pull(k, set.metal, set.pull === 'edge' || set.pull === 'tab' ? 'bar' : set.pull ?? 'knob', s * cw * 0.26, foot + 0.02 + (y1 - foot - 0.04) / 6.6 * 0.5, z); }
  for (const s of [-1, 1]) for (const y of [mid - 0.55, mid + 0.6]) k.rod(set.metal, [[s * (cw / 2 - 0.0185), y - 0.03, z + 0.002], [s * (cw / 2 - 0.0185), y + 0.03, z + 0.002]], 0.004, { segments: 6 });
});

/** Tall doors in one plane, and at one end an open bay with a rail of clothes. */
const wardrobe = made((k, p) => {
  const { w, h, d, palette } = p, set = casework(k, p, false), n = Math.max(2, Math.round(w / 0.52)), each = w / n, foot = 0.07, t = 0.022, x = w / 2, zf = d / 2 - 0.021, bay = n >= 3 ? n - 1 : -1, shut = bay < 0 ? n : n - 1, bodyLook = palette.style === 'tropical' ? 'slats' : TRADITIONAL.has(palette.style) ? 'shaker' : 'plain';
  k.at([-(bay < 0 ? 0 : each / 2), 0, 0], () => { cabinet(k, { w: each * shut, d }, foot, h, { ...set, look: bodyLook, pull: bodyLook === 'plain' ? 'none' : 'bar', rows: [doors(1, shut)] }); if (bodyLook === 'plain') for (let i = 0; i < shut; i++) { const side = i % 2 === 0 && i < shut - 1 ? 1 : i % 2 === 1 ? -1 : 1, hx = -each * shut / 2 + each * (i + 0.5) + side * (each / 2 - 0.03); k.brick(set.metal, [hx - 0.006, h * 0.36, zf + 0.018], [hx + 0.006, h * 0.36 + 0.62, zf + 0.036], { bevel: 0.002, skip: 'N' }); } });
  base(k, p, 'plinth', w, d, foot, set.body); if (bay < 0) return;
  const x0 = x - each, inside = { x0: x0 + 0.001, x1: x - t, z0: -d / 2 + 0.008, z1: zf + 0.018 };
  k.board(set.body, [x - t, foot, -d / 2], [x, h, zf + 0.02], { upright: true, room: true }); k.b.box(set.body, [x0, foot, -d / 2], [x - t, h, -d / 2 + 0.008], { skip: ['T', 'B', 'E', 'W'], upright: true });
  for (const y of [foot, h * 0.2, h - 0.34, h - t]) k.board(set.body, [x0, y, -d / 2 + 0.006], [x - t, y + t, zf + 0.018], { skip: ['N', 'E', 'W'], bevel: 0.0015 });
  basket(k, p, [inside.x0 + 0.03, foot + t, inside.z0 + 0.05], [inside.x1 - 0.03, foot + t + 0.24, inside.z1 - 0.04]); linens(k, p, inside.x0 + 0.04, inside.x1 - 0.05, h - 0.34 + t, inside.z0 + 0.1, inside.z1 - 0.05, 4); wardrobeRail(k, p, inside.x0, inside.x1, h - 0.41, -0.01, d - 0.14);
});

/** Chests of drawers: how many rows, how many drawers in each, and what they stand on. */
const chestOf = (rows: (p: Piece) => CaseOptions['rows'], { wood = false, foot = 0.1, legs, handle }: { wood?: boolean; foot?: number; legs?: (style: Style) => Base; handle?: Pull }) => made((k, p) => {
  const { w, h, d, palette } = p, set = casework(k, p, !wood), kind = (legs ?? baseFor)(palette.style), top = wood || palette.style === 'modern' ? {} : { brush: k.paint(palette.wood) }, tall = kind === 'plinth' ? 0.06 : foot;
  cabinet(k, { w: w - 0.02, d: d - 0.01 }, tall, h, { ...set, pull: handle ?? set.pull ?? 'knob', top: { ...top, t: 0.024, over: 0.01 }, rows: rows(p) }); base(k, p, kind, w - 0.02, d - 0.01, tall, set.body);
});

const chest = made((k, p) => {
  const { w, d, palette, random } = p, h = Math.min(p.h, 0.5), wood = k.paint(timber(p)), iron = k.paint({ finish: 'blackMetal' }), lid = h * 0.72, x = w / 2 - 0.02, z = d / 2 - 0.02;
  k.board(wood, [-x - 0.012, 0, -z - 0.012], [x + 0.012, 0.07, z + 0.012], { bevel: 0.006, room: true });
  for (const [i, y] of [0.07, 0.07 + (lid - 0.07) / 2].entries()) { const c = y + (lid - 0.07) / 2; k.brick(wood, [-x, y, -z], [x, c, z], { bevel: 0.003, shift: i, skip: 'TB' }); }
  // The lid is a shallow arch of staves.
  const bow = (v: number): Vec2 => { const a = Math.PI * v; return [Math.cos(a), 0.018 + (h - lid - 0.018) * Math.pow(Math.sin(a), 0.62)]; }, n = k.b.segments(8, 5), outline: Vec2[] = [[1, 0], ...spread(n + 1, 0, 1).map(bow), [-1, 0]];
  for (let i = 0; i <= n + 1; i++) { const [a, ya] = outline[i]!, [c, yc] = outline[i + 1]!; k.sheet(wood, 1, 1, (u, v) => [-x - 0.008 + (2 * x + 0.016) * u, lid + 0.003 + (v ? yc : ya), (z + 0.008) * (v ? c : a)], { uv: (u, v) => [u * w, i * 0.4 + v * 0.07] }); }
  for (const s of [-1, 1]) k.mesh(wood, [[s * (x + 0.008), lid + 0.003, 0], ...outline.map(([a, y]): Vec3 => [s * (x + 0.008), lid + 0.003 + y, (z + 0.008) * a])], [[0, 0], ...outline.map(([a, y]): Vec2 => [a * z, y])], Array.from({ length: n + 4 }, () => 0), Array.from({ length: n + 2 }, (_, i) => (s < 0 ? [0, i + 1, i + 2] : [0, i + 2, i + 1])).flat());
  k.b.quad(k.paint(SHADOW), [-x, lid - 0.001, z + 0.0004], [2 * x, 0, 0], [0, 0.005, 0], { bake: false }); k.block([-x, lid, -z], [x, h - 0.02, z]);
  for (const s of [-1, 1]) {
    const c = s * w * 0.27, arc = spread(n + 1, 0, 1).map((v): Vec3 => { const [a, y] = bow(v); return [c, lid + 0.005 + y, (z + 0.0095) * a]; }); k.bar(iron, arc, 0.045, 0.004, { up: [0, 1, 0], bevel: 0.001, ends: null });
    k.brick(iron, [c - 0.0225, 0.05, z], [c + 0.0225, lid - 0.004, z + 0.004], { bevel: 0.001, skip: 'N' }); for (const y of [0.1, 0.18, lid - 0.05]) k.at([c, y, z + 0.004], () => k.turned(iron, [0, 0, 0], [[0.006, 0], [0.005, 0.003], [0.001, 0.0042]], { segments: 6, last: null }), { pitch: 90 });
    k.rod(iron, [[s * (x + 0.004), lid * 0.62, -0.055], [s * (x + 0.028), lid * 0.58, -0.05], [s * (x + 0.028), lid * 0.58, 0.05], [s * (x + 0.004), lid * 0.62, 0.055]], 0.006, { segments: 6 });
  }
  k.brick(iron, [-0.035, lid - 0.075, z], [0.035, lid + 0.03, z + 0.006], { bevel: 0.002, skip: 'N' }); k.rod(iron, [[-0.016, lid - 0.04, z + 0.007], [-0.016, lid - 0.066, z + 0.018], [0.016, lid - 0.066, z + 0.018], [0.016, lid - 0.04, z + 0.007]], 0.0035, { segments: 5 });
  // A throw laid over the arch, its hem hanging down the front.
  if (p.h > 0.52 && random() < 0.7) {
    const t = 0.016, over = spread(7, 0.02, 0.86).map((v): Vec2 => { const [a, y] = bow(v), [c, e] = bow(v + 0.01), [ny, nz] = [(a - c) * z, e - y], l = Math.hypot(ny, nz), out = 0.006 + t / 2 + 0.004; return [lid + 0.003 + y + ny / l * out, (z + 0.008) * a + nz / l * out]; });
    k.b.place([w * 0.2, 0, 0], 0, () => drape(k.b, k.paint({ finish: 'knit', color: pick(['#c9b79a', '#8d9a8c', '#b9826a', palette.fabric2.color ?? '#a9a294'], random) }), { path: [[lid - 0.085, z + 0.016 + t / 2], [lid + 0.004, z + 0.017 + t / 2], ...over], width: Math.min(0.42, w * 0.44), thickness: t, folds: 0.004, waves: 1.2, phase: random() * 6, columns: 12 }));
  }
});

const bench = made((k, p) => {
  const { w, d, h, palette, random } = p, wood = k.paint(p.item.color ? timber(p) : palette.wood), t = 0.026, seat = h - 0.055, x = w / 2, n = Math.max(2, Math.round(w / 0.45)), cloth = k.paint({ finish: 'linen', color: palette.fabric.color ?? '#a9a294' });
  for (const s of [-1, 1]) k.board(wood, [s > 0 ? x - t : -x, 0, -d / 2], [s > 0 ? x : -x + t, seat, d / 2 - 0.004], { upright: true, room: true, bevel: 0.003 }); k.board(wood, [-x + t, seat - t, -d / 2], [x - t, seat, d / 2 - 0.006], { skip: ['E', 'W'], bevel: 0.003 }); k.board(wood, [-x + t, 0.05, -d / 2], [x - t, 0.05 + t, d / 2 - 0.006], { skip: ['E', 'W'], bevel: 0.003, room: true });
  k.b.box(wood, [-x + t, 0.05 + t, -d / 2], [x - t, seat - t, -d / 2 + 0.008], { skip: ['T', 'B', 'E', 'W'] }); k.board(wood, [-x + t, 0, d / 2 - 0.045], [x - t, 0.05, d / 2 - 0.03], { skip: ['E', 'W', 'N', 'T', 'B'] });
  const each = (w - 2 * t) / n, shoes: readonly (readonly ['sneaker' | 'loafer' | 'boot', string])[] = [['loafer', '#7a4a2c'], ['sneaker', '#d8d2c4'], ['boot', '#5a3d2a'], ['sneaker', palette.accent]], first = Math.floor(random() * 4);
  for (let i = 0; i < n; i++) {
    const a = -x + t + each * i, c = a + each; if (i > 0) k.board(wood, [a - 0.01, 0.05 + t, -d / 2 + 0.006], [a + 0.01, seat - t, d / 2 - 0.012], { upright: true, skip: ['N', 'T', 'B'] });
    if (i % 2 === 0) basket(k, p, [a + 0.03, 0.05 + t, -d / 2 + 0.03], [c - 0.03, seat - t - 0.075, d / 2 - 0.03]);
    else { const [kind, color] = shoes[(first + i) % 4]!; for (const s of [-1, 1]) shoe(k, [(a + c) / 2 + s * 0.055, 0.05 + t, 0.01], (random() - 0.5) * 8, kind, color, 0.265, s as 1 | -1); }
  }
  k.at([0, seat, 0], () => cushion(k, cloth, w - 0.03, d - 0.03, 0.046, { r: 0.02, crown: 0.01, random, welt: cloth }));
});

const sideboard = made((k, p) => {
  const { w, d, palette, item } = p, h = item.h === undefined ? 0.82 : p.h, set = casework(k, p, false), built = w > 3, n = Math.max(2, number(item.doors) ?? Math.round(w / 0.46)), foot = built ? 0.08 : palette.style === 'mid-century' || palette.style === 'scandi' ? 0.17 : 0.13, kind: Base = built ? 'plinth' : palette.style === 'modern' || palette.style === 'industrial' ? 'metal' : baseFor(palette.style), pulls = Math.max(1, Math.round(n / 2)), look = palette.style === 'mid-century' && n < 8 ? 'slats' : set.look ?? 'plain';
  cabinet(k, { w: w - 0.02, d: d - 0.012 }, foot, h, { ...set, look, top: { t: built ? 0.034 : 0.024, over: 0.01, ...(built ? { brush: k.paint(palette.counter) } : {}) }, rows: n === 2 || look === 'slats' ? [doors(1, n)] : [drawers(0.27, pulls), doors(0.73, n)] });
  base(k, p, kind, w - 0.02, d - 0.012, foot, set.body);
});

/** A record player with a disc on its platter, standing at (x, y, z). */
function turntable(k: Shop, p: Piece, x: number, y: number, z: number): void {
  const plinth = k.paint(p.palette.wood), dark = k.paint({ finish: 'plastic', color: '#1d1c1c' }), steel = k.paint({ finish: 'brushedSteel' }), n = k.b.segments(32, 18), t = y + 0.082;
  k.at([x, 0, z], () => {
    for (const [a, c] of corners(0.42, 0.34, 0.045)) k.turned(dark, [a, y, c], [[0.02, 0], [0.022, 0.014]], { segments: 10, last: null });
    k.board(plinth, [-0.21, y + 0.012, -0.17], [0.21, y + 0.07, 0.17], { bevel: 0.004, room: false }); k.brick(dark, [-0.206, y + 0.07, -0.166], [0.206, y + 0.074, 0.166], { bevel: 0.001, skip: 'B' });
    k.turned(steel, [-0.035, y + 0.074, 0], [[0.15, 0], [0.152, 0.002], [0.152, 0.007], [0.148, 0.008]], { segments: n, along: false, last: 'hard' });
    k.turned(k.paint({ finish: 'gloss', color: '#121212' }), [-0.035, t, 0], [[0.148, 0], [0.149, 0.0015], [0.147, 0.0025], [0.052, 0.0025]], { segments: n, along: false, last: null }); k.turned(k.paint({ finish: 'paper', color: p.palette.accent }), [-0.035, t, 0], [[0.052, 0.0024], [0.05, 0.0028]], { segments: 20, along: false, last: 'hard' }); k.rod(steel, [[-0.035, t, 0], [-0.035, t + 0.012, 0]], 0.003, { segments: 6 });
    k.turned(steel, [0.162, y + 0.074, -0.115], [[0.026, 0], [0.026, 0.008], [0.014, 0.012], [0.012, 0.03], [0.004, 0.034]], { segments: 14 }); k.rod(steel, [[0.172, y + 0.101, -0.155], [0.16, y + 0.1, -0.1], [0.146, y + 0.097, 0.03], [0.1, y + 0.092, 0.085]], 0.004, { segments: 6, smooth: 2 }); k.brick(dark, [0.082, y + 0.087, 0.076], [0.106, y + 0.095, 0.1], { bevel: 0.002 }); k.at([0.174, y + 0.102, -0.158], () => k.turned(steel, [0, -0.012, 0], [[0.011, 0], [0.011, 0.024]], { segments: 10, first: 'soft' }), { pitch: 90, turn: 12 });
    for (const [a, r] of [[-0.18, 0.011], [-0.15, 0.007]] as const) k.turned(steel, [a, y + 0.074, 0.14], [[r, 0], [r, 0.006], [r * 0.8, 0.008]], { segments: 10 });
  });
}
const credenza = made((k, p) => {
  const { w, d, item, palette } = p, top = 0.605, foot = 0.155, wood = k.paint(item.color ? timber(p) : { finish: 'walnut', color: palette.wood.finish === 'walnut' ? palette.wood.color ?? '#6b4a33' : '#6b4a33' }), set = casework(k, p, false);
  const bays = cabinet(k, { w, d }, foot, top, { ...set, body: wood, fronts: wood, look: 'slats', pull: 'none', inset: true, rows: [{ h: 1, cells: 4, kind: 'open' }] });
  bays.forEach((bay, i) => { if (i === 0 || i === 3) { front(k, wood, bay.x0 + 0.002, bay.y0 + 0.002, bay.x1 - 0.002, bay.y1 - 0.002, bay.z1 - 0.024, { look: 'slats' }); return; } const mid = (bay.y0 + bay.y1) / 2; if (i === 1) books(k, p, bay.x0 + 0.004, bay.x1 - 0.03, bay.y0, bay.y1 - bay.y0, bay.z1 - 0.03, 0.31); else { k.board(wood, [bay.x0, mid - 0.008, bay.z0], [bay.x1, mid + 0.008, bay.z1 - 0.02], { skip: ['E', 'W', 'N'] }); player(k, (bay.x0 + bay.x1) / 2, bay.y0, bay.z1 - 0.19, Math.min(0.36, bay.x1 - bay.x0 - 0.05)); } });
  base(k, p, 'hairpin', w, d, foot, wood); if (item.turntable !== false) turntable(k, p, -w * 0.27, top, 0);
});
/** A flat black box that plays films or games. */
function player(k: Shop, x: number, y: number, z: number, w: number): void { const shell = k.paint({ finish: 'plastic', color: '#1b1c1e' }); k.brick(shell, [x - w / 2, y + 0.006, z - 0.11], [x + w / 2, y + 0.056, z + 0.11], { bevel: 0.004 }); for (const s of [-1, 1]) k.brick(shell, [x + s * w * 0.36 - 0.02, y, z - 0.09], [x + s * w * 0.36 + 0.02, y + 0.007, z + 0.09], { bevel: 0, skip: 'TB' }); k.b.quad(k.paint({ finish: 'plastic', color: '#d8f1ff' }, 'led'), [x + w * 0.38, y + 0.028, z + 0.1103], [0.006, 0, 0], [0, 0.003, 0], { bake: false }); }

const tvStand = made((k, p) => {
  const { w, d, palette, item, random } = p, wood = k.paint(timber(p)), set = casework(k, p, false), foot = 0.12, top = 0.505, cw = w * 0.3, style = palette.style, look = style === 'mid-century' || style === 'scandi' || style === 'tropical' ? 'slats' : set.look ?? 'plain', depth = d - 0.03;
  const [mid] = cabinet(k, { w, d: depth }, foot, top, { ...set, body: wood, inset: true, top: { t: 0.024, over: 0.004 }, rows: [{ h: 1, cells: 1, kind: 'open' }] });
  if (mid) {
    for (const s of [-1, 1]) { const a = s < 0 ? mid.x0 : w / 2 - cw, c = s < 0 ? -w / 2 + cw : mid.x1; k.board(wood, [s < 0 ? c - 0.02 : a, mid.y0, mid.z0], [s < 0 ? c : a + 0.02, mid.y1, mid.z1], { upright: true, skip: ['N', 'T', 'B'] }); front(k, wood, (s < 0 ? a : a + 0.02) + 0.002, mid.y0 + 0.002, (s < 0 ? c - 0.02 : c) - 0.002, mid.y1 - 0.002, mid.z1 - 0.022, { look }); k.b.quad(set.shadow, [s < 0 ? a : a + 0.02, mid.y0, mid.z1 - 0.024], [c - a - 0.02, 0, 0], [0, mid.y1 - mid.y0, 0], { bake: false }); if (look !== 'slats') pull(k, set.metal, 'bar', s < 0 ? c - 0.055 : a + 0.055, (mid.y0 + mid.y1) / 2, mid.z1 - 0.003, { upright: true, width: 0.11 }); }
    const a = -w / 2 + cw, c = w / 2 - cw, h = (mid.y0 + mid.y1) / 2 + 0.02; k.board(wood, [a, h - 0.009, mid.z0], [c, h + 0.009, mid.z1 - 0.03], { skip: ['N', 'E', 'W'] }); player(k, a + (c - a) * 0.36, mid.y0, mid.z1 - 0.2, Math.min(0.36, (c - a) * 0.6)); books(k, p, a + 0.03, a + (c - a) * 0.42, h + 0.009, mid.y1 - h - 0.009, mid.z1 - 0.06, 0.2); pile(k, p, c - (c - a) * 0.22, h + 0.009, mid.z1 - 0.16, 2, Math.min(0.18, (c - a) * 0.34));
  }
  base(k, p, style === 'modern' || style === 'industrial' ? 'metal' : 'taper', w, depth, foot, wood);
  if (item.tv !== false && item.tv !== 'false') { const tw = Math.min(0.96, w - 0.36), th = tw * 0.5625, black = k.paint({ finish: 'plastic', color: '#17181a' }); for (const s of [-1, 1]) k.bar(black, [[s * tw * 0.36, top + 0.004, -0.11], [s * tw * 0.36, top + 0.03, -0.02], [s * tw * 0.36, top + 0.004, 0.09]], 0.022, 0.007, { up: [0, 1, 0] }); p.b.place([0, top + 0.026, 0], 0, () => television({ ...p, w: tw, h: th, d: 0.05, item: { type: 'wall-tv', picture: item.picture } })); } else if (random() < 0.5) ornament(k, p, -w * 0.32, top, 0, 0.24);
});

export const cases: PieceSet = {
  'cube-storage': { size: [0.76, 0.76, 0.39], build: cubes },
  bookshelf: { size: [1.18, 2, 0.35], build: bookshelf },
  'low-bookshelf': { size: [0.9, 0.87, 0.3], build: lowBookshelf },
  'ladder-shelf': { size: [0.6, 1.8, 0.5], build: ladder },
  'open-shelving': { size: [1, 1.8, 0.35], build: shelving },
  armoire: { size: [1.16, 2.1, 0.64], build: armoire },
  wardrobe: { size: [2.2, 2.5, 0.64], build: wardrobe },
  dresser: { size: [1.23, 0.85, 0.54], build: chestOf(() => [drawers(0.8, 2), drawers(1, 2), drawers(1, 2)], {}) },
  'lowboy-dresser': { size: [1.6, 0.72, 0.49], build: chestOf(({ w }) => [drawers(1, w > 1.4 ? 3 : 2), drawers(1.1, w > 1.4 ? 3 : 2)], { wood: true, foot: 0.2, legs: (style) => (style === 'industrial' ? 'metal' : 'taper'), handle: 'knob' }) },
  'chest-of-drawers': { size: [0.83, 1.15, 0.52], build: chestOf(() => [drawers(0.72), drawers(0.9), drawers(1), drawers(1.05), drawers(1.1)], { foot: 0.1, legs: (style) => (style === 'modern' || style === 'industrial' ? 'plinth' : style === 'scandi' || style === 'mid-century' ? 'taper' : 'bracket') }) },
  chest: { size: [1.03, 0.56, 0.48], build: chest },
  'storage-bench': { size: [1, 0.5, 0.4], build: bench },
  sideboard: { size: [1.82, 0.95, 0.5], build: sideboard },
  'media-credenza': { size: [1.8, 0.72, 0.45], build: credenza },
  'tv-stand': { size: [1.62, 1.06, 0.47], build: tvStand },
};

import type { Brush, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { blend, lightnessOf, woodFinish } from '../../../house/surfaces';
import type { Piece } from '../../kit';
import { bend, loft, outline, outward, slab, type Ring } from './shapes';

/** Worktop height, plinth height, how far the plinth stands back from the fronts, how far a worktop reaches past them, a front's thickness, and the gap between fronts. */
export const TOP = 0.9, TOE = 0.1, TOE_BACK = 0.055, OVERHANG = 0.022, FRONT = 0.02, GAP = 0.003;
/** How far behind its face a unit is solid to the light: behind the panels of its fronts, before the dark board in their gaps. */
export const RECESS = 0.014;
/** Where a fitted piece ends in front. Usual depths all reach equally far from their wall, so neighbors line up. */
export const edgeOf = (d: number): number => (d > 0.59 && d < 0.68 ? 0.62 - d / 2 : d / 2);

export type FrontLook = 'shaker' | 'bead' | 'raised' | 'slab' | 'slats';
type Grip = 'none' | 'bar' | 'knob' | 'cup' | 'bail' | 'lip';
const LOOKS: Record<Piece['palette']['style'], { painted: FrontLook; wooden: FrontLook; door: Grip; drawer: Grip }> = {
  modern: { painted: 'slab', wooden: 'slats', door: 'none', drawer: 'none' }, scandi: { painted: 'slab', wooden: 'slats', door: 'lip', drawer: 'lip' }, 'mid-century': { painted: 'slab', wooden: 'slab', door: 'knob', drawer: 'knob' },
  industrial: { painted: 'slab', wooden: 'slab', door: 'bar', drawer: 'bar' }, tropical: { painted: 'shaker', wooden: 'slats', door: 'bar', drawer: 'bar' }, farmhouse: { painted: 'shaker', wooden: 'shaker', door: 'knob', drawer: 'cup' },
  cottage: { painted: 'bead', wooden: 'shaker', door: 'knob', drawer: 'knob' }, craftsman: { painted: 'shaker', wooden: 'shaker', door: 'bar', drawer: 'bar' }, mediterranean: { painted: 'raised', wooden: 'raised', door: 'knob', drawer: 'bail' },
};

/** Whether a color reads as bare wood rather than paint. */
export function isWood(color: string): boolean {
  const n = Number.parseInt(color.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, light = lightnessOf(color);
  return r > 0 && (r - b) / r > 0.3 && (g - b) / Math.max(1, r - b) > 0.2 && (g - b) / Math.max(1, r - b) < 0.8 && light < 0.8;
}
/** Paint or veneer, whichever a furniture color stands for. */
export const joinerySurface = (color: string): Surface => (isWood(color) ? { finish: woodFinish(color), color } : { finish: 'paintedWood', color });

const TOPS: Record<string, Surface> = { marble: { finish: 'marble' }, butcher: { finish: 'oak', color: '#a9794c' }, concrete: { finish: 'concrete', color: '#9c9b97' }, quartz: { finish: 'terrazzo', color: '#4a4a4c' }, terrazzo: { finish: 'terrazzo' }, stone: { finish: 'honedStone' } };
export function counterSurface({ item, palette: { counter } }: Pick<Piece, 'item' | 'palette'>): Surface { const own = TOPS[String(item.top)] ?? (counter.finish === 'oak' ? TOPS.butcher! : counter); return own.finish === 'terrazzo' && own.color ? { ...own, finish: 'honedStone' } : own; }
/** Stone is thin, timber and concrete are thick. */
export const counterThickness = (surface: Surface): number => (surface.finish === 'oak' || surface.finish === 'concrete' ? 0.04 : surface.finish === 'marble' || surface.finish === 'honedStone' ? 0.03 : 0.02);

/** A rectangle on a front: left, bottom, right, top. */
export type Rect4 = readonly [number, number, number, number];
/** The fronts, handles and carcasses of one piece of fitted furniture. */
export interface Joinery { p: Piece; look: FrontLook; door: Grip; drawer: Grip; color: string; surface: Surface; face: Brush; /** Behind gaps, and under toes. */ dark: Brush; metal: Brush }

export function joinery(p: Piece, color = p.item.color ?? p.palette.cabinet.color ?? '#e6e3dc'): Joinery {
  const style = LOOKS[p.palette.style], surface = joinerySurface(color), wooden = surface.finish !== 'paintedWood';
  return { p, look: wooden ? style.wooden : style.painted, door: style.door, drawer: style.drawer, color, surface, face: p.paint(surface), dark: p.paint({ finish: 'paintedWood', color: blend(color, '#0c0b0a', 0.78) }), metal: p.paint(p.palette.metal) };
}

/** One door or drawer front with its face at `z`, inside `r` less half a gap all round. A tall framed one gets a rail across at height `across`. */
export function front(j: Joinery, r: Rect4, z: number, look = j.look, across?: number): void {
  const { p: { b }, face } = j, [x0, y0, x1, y1] = [r[0] + GAP / 2, r[1] + GAP / 2, r[2] - GAP / 2, r[3] - GAP / 2], w = x1 - x0, h = y1 - y0, back = z - FRONT;
  if (look === 'slats') { slats(j, [x0, y0, x1, y1], z); return; }
  const rail = Math.min(0.065, w * 0.2, h * 0.3);
  if (look === 'slab' || h < 0.12 || w < 0.16) { b.box(face, [x0, y0, back], [x1, y1, z], { bevel: 0.002, skip: ['N'], upright: h > w, occlude: false }); return; }
  const lip = look === 'raised' ? 0.008 : 0.004, deep = look === 'raised' ? 0.009 : 0.007, path: Vec3[] = [[x0, y0, back], [x1, y0, back], [x1, y1, back], [x0, y1, back]];
  b.sweep(face, [[-rail - lip, FRONT - deep], [-rail, FRONT], [-0.002, FRONT], [0, FRONT - 0.002], [0, 0]], path, { closed: true, up: [0, 0, 1] });
  if (across !== undefined) b.sweep(face, [[-rail / 2 - lip, -deep], [-rail / 2, 0], [rail / 2, 0], [rail / 2 + lip, -deep]], [[x0 + rail, across, z], [x1 - rail, across, z]], { up: [0, 0, 1], caps: false });
  const m = rail + lip - 0.001, at = z - deep;
  if (look === 'bead' && h > 0.3) {
    // Tongue-and-groove boards: each a flat with a chamfer down both sides.
    const n = Math.max(2, Math.round((w - 2 * m) / 0.07)), pitch = (w - 2 * m) / n;
    for (let i = 0; i < n; i++) b.sweep(face, [[0, -0.003], [0.003, 0], [pitch - 0.003, 0], [pitch, -0.003]], [[x0 + m + i * pitch, y0 + m, at], [x0 + m + i * pitch, y1 - m, at]], { up: [0, 0, 1], caps: false });
    return;
  }
  b.quad(face, [x0 + m, y0 + m, at], [w - 2 * m, 0, 0], [0, h - 2 * m, 0], { upright: true });
  if (look !== 'raised' || h < 0.3 || across !== undefined) return;
  const f = rail + lip + 0.02, inner: Vec3[] = [[x0 + f, y0 + f, at], [x1 - f, y0 + f, at], [x1 - f, y1 - f, at], [x0 + f, y1 - f, at]];
  if (w > 2 * f + 0.09) { b.sweep(face, [[-0.026, 0.007], [0, 0.0005]], inner, { closed: true, up: [0, 0, 1] }); b.quad(face, [x0 + f + 0.026, y0 + f + 0.026, at + 0.007], [w - 2 * f - 0.052, 0, 0], [0, h - 2 * f - 0.052, 0], { upright: true }); }
}

/** Upright battens over a dark board. */
export function slats({ p: { b }, face, dark }: Pick<Joinery, 'p' | 'face' | 'dark'>, [x0, y0, x1, y1]: Rect4, z: number, wide = 0.021, open = 0.009): void {
  const n = Math.max(1, Math.round((x1 - x0 + open) / (wide + open))), pitch = (x1 - x0 + open) / n, w = pitch - open;
  b.box(dark, [x0, y0, z - FRONT], [x1, y1, z - 0.011], { skip: ['N'], bake: false, occlude: false });
  for (let i = 0; i < n; i++) { const x = x0 + i * pitch; b.sweep(face, [[0, -0.011], [0, -0.002], [0.002, 0], [w - 0.002, 0], [w, -0.002], [w, -0.011]], [[x, y0, z], [x, y1, z]], { up: [0, 0, 1], caps: false }); }
  b.box(face, [x0, y1 - 0.004, z - FRONT], [x1, y1, z - 0.001], { skip: ['N', 'B'], bake: false, occlude: false });
}

/** A handle on a front whose face is at `z`. `long` is its usual length; `x`, `y` its middle. */
export function grip({ p: { b }, metal }: Pick<Joinery, 'p' | 'metal'>, kind: Grip, x: number, y: number, z: number, along: 'x' | 'y', long = 0.16): void {
  const reach = 0.03, at = (s: number, out: number): Vec3 => (along === 'x' ? [x + s, y, z + out] : [x, y + s, z + out]);
  if (kind === 'bar') b.tube(metal, bend([at(-long / 2, 0), at(-long / 2, reach), at(long / 2, reach), at(long / 2, 0)], 0.012, long > 0.3 ? 2 : 1), 0.0055, { segments: 6, caps: false });
  else if (kind === 'knob') outward(b, [x, y, z], () => b.lathe(metal, [0, 0, 0], [[0.0075, 0], [0.006, 0.012], [0.0155, 0.02], [0.0145, 0.027], [0, 0.03]], 10));
  else if (kind === 'cup') {
    // A bin pull: a quarter dome open below.
    b.grid(metal, 10, 4, (u, v) => { const a = Math.PI * u, c = v * Math.PI / 2; return [x + 0.045 * Math.cos(a) * (0.35 + 0.65 * Math.cos(c * 0.6)), y - 0.012 + 0.034 * Math.sin(a) * Math.cos(c * 0.55), z + 0.026 * Math.sin(c) * Math.pow(Math.sin(a), 0.5)]; });
    b.box(metal, [x - 0.047, y - 0.014, z], [x + 0.047, y + 0.026, z + 0.002], { skip: ['N'], bake: false, occlude: false });
  } else if (kind === 'bail') {
    for (const s of [-1, 1]) outward(b, [x + s * 0.04, y, z], () => b.lathe(metal, [0, 0, 0], [[0.013, 0], [0.012, 0.003], [0.006, 0.006], [0.005, 0.016], [0, 0.018]], 10));
    b.tube(metal, [[x - 0.04, y, z + 0.012], [x - 0.038, y - 0.02, z + 0.016], [x - 0.02, y - 0.033, z + 0.018], [x + 0.02, y - 0.033, z + 0.018], [x + 0.038, y - 0.02, z + 0.016], [x + 0.04, y, z + 0.012]], 0.0032, { segments: 5, caps: false });
  } else if (kind === 'lip') {
    if (along === 'x') b.box(metal, [x - 0.05, y - 0.008, z - 0.001], [x + 0.05, y + 0.003, z + 0.012], { skip: ['N'], bevel: 0.002, bake: false, occlude: false });
    else b.box(metal, [x - 0.005, y - 0.05, z - 0.001], [x + 0.006, y + 0.05, z + 0.012], { skip: ['N'], bevel: 0.002, bake: false, occlude: false });
  }
}

/** A drawer front with its handle. */
export function drawer(j: Joinery, r: Rect4, z: number): void {
  front(j, r, z, j.look === 'bead' ? 'shaker' : j.look);
  const w = r[2] - r[0], h = r[3] - r[1], x = (r[0] + r[2]) / 2, y = j.drawer === 'lip' ? r[3] - GAP / 2 : j.drawer === 'cup' ? r[3] - Math.min(0.075, h * 0.5) : h > 0.24 ? r[3] - 0.07 : (r[1] + r[3]) / 2, long = Math.min(0.32, w * 0.42);
  if (j.drawer === 'knob' && w > 0.62) for (const s of [-0.27, 0.27]) grip(j, 'knob', x + s * w, y, z, 'x'); else grip(j, j.drawer, x, y, z, 'x', long);
}
/** Where a door's handle goes: near its top on a base unit, near its bottom on a wall unit, at hand height on a tall one. */
type Reach = 'low' | 'high' | 'tall';
/** A door hung on its left or right, its handle on the other side. */
export function door(j: Joinery, r: Rect4, z: number, hinge: 'left' | 'right', reach: Reach = 'low'): void {
  if (reach === 'tall') { tallDoor(j, r, z, hinge); return; }
  front(j, r, z);
  const high = reach === 'high', h = r[3] - r[1], long = Math.min(0.26, h * 0.4), inset = j.look === 'slab' || j.look === 'slats' ? 0.035 : 0.034, x = hinge === 'left' ? r[2] - inset : r[0] + inset, off = j.door === 'bar' ? long / 2 + 0.05 : j.look === 'slab' ? 0.05 : 0.075;
  if (j.door === 'lip') grip(j, 'lip', (r[0] + r[2]) / 2, high ? r[1] + GAP : r[3] - GAP / 2, z, 'x'); else grip(j, j.door, x, high ? r[1] + off : r[3] - off, z, 'y', long);
}

function tallDoor(j: Joinery, r: Rect4, z: number, hinge: 'left' | 'right'): void {
  const split = r[1] + (r[3] - r[1]) * 0.42, x = hinge === 'left' ? r[2] - 0.036 : r[0] + 0.036, kind = j.door === 'lip' || j.door === 'none' ? 'bar' : j.door, y = Math.min(r[3] - 0.3, Math.max(r[1] + 0.3, 1.05));
  front(j, r, z, j.look, j.look === 'slab' || j.look === 'slats' ? undefined : split);
  grip(j, kind, x, y, z, 'y', Math.min(0.5, (r[3] - r[1]) * 0.35));
}

type Bay = 'drawers' | 'door' | 'drawer-door' | 'sink' | 'apron' | /** A plain upright. */ 'post';
export interface CabinetRun { x0: number; x1: number; /** Face of the fronts, and the wall behind. */ front: number; back: number; /** Underside of the worktop. */ y1: number; /** Seen from behind too. */ free?: boolean; bays: readonly { w: number; kind: Bay; hinge?: 'left' | 'right' }[] }
/** Height of a butler's sink. */
export const APRON = 0.25;

/** Base cabinets: plinth, carcass and fronts. Their heights are the same in every piece of a style, so neighbors line up. */
export function baseCabinets(j: Joinery, { x0, x1, front: z, back, y1, free = false, bays }: CabinetRun): void {
  const { p: { b }, face, dark } = j, channel = j.drawer === 'none' ? 0.028 : 0.004, top = y1 - channel, body = z - FRONT - 0.001;
  b.box(dark, [x0 + 0.002, 0, back + 0.02], [x1 - 0.002, TOE + 0.01, body - TOE_BACK], { skip: free ? ['T', 'B'] : ['N', 'T', 'B'], occlude: false });
  b.box(face, [x0, TOE, back], [x1, y1, body], { skip: ['S', 'T'], occlude: false });
  b.occluder([x0, TOE, back], [x1, y1, z - RECESS]);
  // Fronts without handles leave a channel to pull them by.
  const total = bays.reduce((sum, bay) => sum + bay.w, 0), first = 0.145, pull = j.drawer === 'none' ? 0.017 : 0;
  let x = x0;
  for (const { w, kind, hinge = 'left' } of bays) {
    const r = x + w / total * (x1 - x0), low = TOE + 0.002, step = top - first, half = (x + r) / 2;
    if (kind === 'post') { b.box(face, [x, low, body], [r, y1, z - 0.002], { skip: ['N', 'T'], upright: true, occlude: false }); x = r; continue; }
    b.quad(dark, [x, TOE, body], [r - x, 0, 0], [0, (kind === 'apron' ? y1 - APRON : y1) - TOE, 0]);
    const pair = (from: number, to: number): void => { if (r - x > 0.56) { door(j, [x, from, half, to], z, 'left'); door(j, [half, from, r, to], z, 'right'); } else door(j, [x, from, r, to], z, hinge); };
    if (kind === 'drawers') { const mid = low + (step - low) * 0.52; drawer(j, [x, step, r, top], z); drawer(j, [x, mid, r, step - pull], z); drawer(j, [x, low, r, mid - pull], z); }
    else if (kind === 'drawer-door') { drawer(j, [x, step, r, top], z); pair(low, step - pull); }
    else if (kind === 'sink') { front(j, [x, step, r, top], z, j.look === 'bead' ? 'shaker' : j.look); pair(low, step - pull); }
    else pair(low, kind === 'apron' ? y1 - APRON - 0.004 : top);
    x = r;
  }
}

/** Divides a run into bays that suit its style: narrow doors with a drawer over them, or wide drawers. */
export function bayPlan(j: Joinery, w: number): CabinetRun['bays'] {
  const { random, palette } = j.p, classic = ['farmhouse', 'cottage', 'craftsman', 'mediterranean', 'tropical'].includes(palette.style), n = Math.max(1, Math.round(w / (classic ? 0.48 : 0.64))), bank = Math.floor(random() * n);
  return Array.from({ length: n }, (_, i) => ({ w: 1, kind: i === bank && (n > 1 || random() < 0.5) ? 'drawers' : classic ? 'drawer-door' : random() < 0.35 && n > 2 ? 'drawers' : 'door', hinge: i < n / 2 ? 'left' : 'right' }));
}

/** A worktop over [x0, x1] by [z0, z1], its back against a wall unless `free`, with an opening for a sink. */
export function worktop(p: Piece, surface: Surface, [x0, z0, x1, z1]: Rect4, y1: number, { hole, thick = counterThickness(surface), free = false, columns = 32 }: { hole?: Ring; thick?: number; free?: boolean; columns?: number } = {}): void {
  const { b } = p, brush = p.paint(surface), y0 = y1 - thick;
  if (hole) {
    const corners: Vec2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    slab(b, brush, corners, y0, y1, { holes: [outline(b, hole, columns)] });
    loft(b, brush, [{ ...hole, y: y1, light: 0.95 }, { ...hole, y: y0, light: 0.8 }], columns);
    b.occluder([x0, y0, (hole.cz ?? 0) + hole.z], [x1, y1, z1]);
  } else b.box(brush, [x0, y0, z0], [x1, y1, z1], { bevel: 0.003, skip: free ? [] : ['N'] });
}

/** A sink in a worktop, `at` metres to the right of its middle and half as wide as `half`: under a hole with its middle `back` metres from the rear edge, or in a notch that begins there and leaves the sink's front in view. */
export interface SinkCut { at: number; half: number; back: number; notch: boolean }
/** How the sink of a unit `w` wide lies in it. */
export function sinkIn(w: number, style: Piece['palette']['style']): SinkCut & { middle: number } {
  const notch = (style === 'farmhouse' || style === 'cottage') && w >= 0.95, middle = Math.min(w, notch ? 0.84 : 0.9);
  return notch ? { at: 0, half: middle / 2 - GAP - 0.012, back: 0.112, notch, middle } : { at: 0, half: Math.min(0.29, middle * 0.5 - 0.07), back: 0.335, notch, middle };
}
/** The opening under a worktop's hole. */
export const holeOf = ({ at, half, back }: SinkCut, z0: number, y: number): Ring => ({ y, x: half, z: 0.2, n: 9, cx: at, cz: z0 + back });
/** One worktop over a unit or a whole row of them, cut out for its sinks. */
export function rowTop(p: Piece, surface: Surface, rect: Rect4, y1: number, cuts: readonly SinkCut[] = [], free = false): void {
  if (!cuts.length) { worktop(p, surface, rect, y1, { free }); return; }
  const { b } = p, [x0, z0, x1, z1] = rect, brush = p.paint(surface), y0 = y1 - counterThickness(surface), edge: Vec2[] = [], holes: Ring[] = [];
  let from = x0;
  for (const cut of [...cuts].sort((q, r) => q.at - r.at)) {
    const l = cut.at - cut.half, r = cut.at + cut.half, z = z0 + cut.back;
    if (l - from > 0.01) b.occluder([from, y0, z0], [l, y1, z1]);
    if (cut.notch) edge.push([l, z1], [l, z], [r, z], [r, z1]); else { holes.push(holeOf(cut, z0, y1)); b.occluder([l, y0, z + 0.2], [r, y1, z1]); }
    from = r;
  }
  if (x1 - from > 0.01) b.occluder([from, y0, z0], [x1, y1, z1]);
  slab(b, brush, [[x0, z0], [x0, z1], ...edge, [x1, z1], [x1, z0]], y0, y1, { holes: holes.map((h) => outline(b, h, 32)) });
  for (const h of holes) loft(b, brush, [{ ...h, light: 0.95 }, { ...h, y: y0, light: 0.8 }], 32);
}
/** The worktop of a single unit; in a home, one is laid over its whole row instead. */
export function unitTop(p: Piece, surface: Surface, cuts: readonly SinkCut[] = []): void {
  if (p.item.bare !== true) rowTop(p, surface, [-p.w / 2, -p.d / 2, p.w / 2, edgeOf(p.d)], TOP, cuts);
}

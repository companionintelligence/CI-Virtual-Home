import type { MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { bar, hinges, leaf, lever, part, pull, rim } from '../../house/shell/joinery';
import type { OpeningSpec, Side } from '../../schema/HomeSpec';
import { fine, OUTWARD, SHADOW, type Build } from './kit';
import type { Wall } from './walls';

/** The hole for an opening: its ends along the wall, its bottom and top, and half the wall's thickness. */
export interface Hole { a: number; b: number; low: number; high: number; half: number }
/** An opening seen from outdoors, or from the room on the wall's lower side. Local +Z points to the viewer; `yard` is the zone in front, `zone` the one behind. */
interface Fit { h: Build; b: MeshBuilder; yard: Zone; zone: Zone; metal: Surface; glass: Surface; w: number; half: number }
type Box2 = readonly [x0: number, y0: number, x1: number, y1: number];

const GASKET: Surface = { finish: 'rubber', color: '#1c1e1f' }, RAIL: Surface = { finish: 'aluminium', color: '#a3a5a6' };
const loopOf = ([x0, y0, x1, y1]: Box2): Vec2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const shrink = ([x0, y0, x1, y1]: Box2, by: number, foot = by): Box2 => [x0 + by, y0 + foot, x1 - by, y1 - by];

/** A frame `width` wide around a rectangle, `deep` metres to either side of `z`. */
function ring({ b, yard, zone, metal }: Fit, box: Box2, width: number, z: number, deep: number, open = false): void {
  rim(b, b.batch(yard, metal), loopOf(box), width, z, z + deep, 'front', { open }); rim(b, b.batch(zone, metal), loopOf(box), width, z - deep, z, 'back', { open });
}
/** A post or rail across a frame. */
function division({ b, yard, zone, metal }: Fit, [x0, y0, x1, y1]: Box2, z: number, deep: number, upright: boolean): void {
  bar(b, b.batch(yard, metal), [x0, y0, z], [x1, y1, z + deep], 'front', upright); bar(b, b.batch(zone, metal), [x0, y0, z - deep], [x1, y1, z], 'back', upright);
}
/** Glass between two gaskets. */
function pane({ b, yard, zone, glass }: Fit, [x0, y0, x1, y1]: Box2, z: number): void {
  b.quad(b.batch(yard, glass, 'glass', false), [x0, y0, z], [x1 - x0, 0, 0], [0, y1 - y0, 0], { bake: false });
  const flat = ([a, c, d, e]: Box2, at: number, back: boolean): Vec3[] => { const out = loopOf([a, c, d, e]).map(([x, y]): Vec3 => [x, y, at]); return back ? out.reverse() : out; };
  fine(b, () => { for (const [side, back] of [[yard, false], [zone, true]] as const) { const at = z + (back ? -0.004 : 0.004); b.polygon(b.batch(side, GASKET, 'surface', false), flat([x0, y0, x1, y1], at, back), { bake: false, holes: [flat(shrink([x0, y0, x1, y1], 0.007), at, back)] }); } });
}
/** A framed pane. */
function sash(fit: Fit, box: Box2, z: number, width: number, deep: number, foot = width): void {
  ring(fit, box, width, z, deep);
  if (foot > width) division(fit, [box[0] + width, box[1] + width - 0.002, box[2] - width, box[1] + foot], z, deep, false);
  pane(fit, shrink(box, width, foot), z);
}

export function fillOpening(h: Build, wall: Wall, o: OpeningSpec, { a, b: end, low, high, half }: Hole): void {
  const { spec, b } = h, [lowRoom, highRoom] = wall.sides, outdoors = !lowRoom || !highRoom, room = (lowRoom ?? highRoom)!, center = (a + end) / 2, w = end - a, alongX = wall.axis === 'x';
  const side: Side = alongX ? (highRoom ? 'N' : 'S') : highRoom ? 'W' : 'E', { turn, normal } = OUTWARD[side], origin: Vec3 = alongX ? [center, 0, wall.line] : [wall.line, 0, center];
  const yard = outdoors ? h.outdoorZone(origin[0] + normal[0] * 0.6, origin[2] + normal[2] * 0.6) : lowRoom.id, fit: Fit = { h, b, yard, zone: highRoom?.id ?? room.id, metal: spec.steel, glass: { finish: 'gloss', color: spec.glassTint }, w, half };
  if (o.kind !== 'window') {
    const other = outdoors ? (o.kind === 'slider' && o.open > 0 && yard === 'exterior' ? yard : null) : highRoom!.id;
    if (other) h.openings.push({ rooms: [outdoors ? room.id : lowRoom.id, other], center: [origin[0], o.height / 2, origin[2]], normal: outdoors ? normal : [-normal[0], 0, -normal[2]], halfWidth: w / 2 * (o.kind === 'slider' ? Math.max(0.2, o.open) : 1) });
  }
  if (outdoors && o.kind !== 'door') h.glazing.push({ center: [origin[0], (low + high) / 2, origin[2]], width: w, height: high - low, outward: normal, zone: room.id });
  b.place(origin, turn, () => {
    if (o.kind === 'door') { door(fit, o.height, o.leaf, outdoors); return; }
    if (o.kind === 'window') { window(fit, low, high, o.panels); return; }
    slider(fit, o, high);
  });
}

/** A lining around a doorway, and its leaf standing open. */
function door(fit: Fit, height: number, wood: Surface | null, outdoors: boolean): void {
  const { h, b, yard, zone, w, half } = fit, lining = wood ?? h.spec.palette.wood, t = 0.028, proud = outdoors ? 0.004 : 0.007;
  for (const [side, z0, z1, hidden] of [[yard, 0, half + proud, 'N'], [zone, -half - proud, 0, 'S']] as const) {
    const brush = b.batch(side, lining);
    for (const s of [-1, 1]) b.box(brush, [s < 0 ? -w / 2 : w / 2 - t, 0, z0], [s < 0 ? -w / 2 + t : w / 2, height - t, z1], { skip: [hidden, 'T', 'B'], bevel: 0.002, upright: true, occlude: false });
    b.box(brush, [-w / 2, height - t, z0], [w / 2, height, z1], { skip: [hidden, 'T'], bevel: 0.002, occlude: false });
  }
  if (outdoors) b.box(b.batch(yard, h.spec.steel), [-w / 2, -0.004, -half], [w / 2, 0.012, half + 0.02], { skip: ['B', 'E', 'W'], bevel: 0.003, occlude: false });
  if (!wood) return;
  const wide = w - 2 * t - 0.008, tall = height - t - 0.012, front = b.batch(outdoors ? zone : yard, wood), back = b.batch(zone, wood), none = b.batch(zone, fit.glass, 'glass', false), metal = b.batch(zone, h.spec.palette.metal), thick = outdoors ? 0.062 : 0.044;
  b.place([-w / 2 + t + 0.004, 0.008, -half + thick / 2], outdoors ? 84 : 88, () => {
    leaf(b, front, back, none, none, wide, tall, { fields: [], wood, ...(outdoors ? { lines: { upright: true, every: 0.13 } } : {}) }, thick);
    b.place([wide - (outdoors ? 0.11 : 0.06), 0, thick / 2], 0, () => { if (outdoors) pull(b, metal, 0.42, 2.02, 0.016, 0.07); else b.place([0, 1, 0], 0, () => lever(b, metal, -1)); });
    b.place([wide - (outdoors ? 0.11 : 0.06), 0, -thick / 2], 180, () => { if (outdoors) pull(b, metal, 0.42, 2.02, 0.016, 0.07); else b.place([0, 1, 0], 0, () => lever(b, metal, 1)); });
    if (!outdoors) hinges(b, metal, tall, thick / 2);
    b.collider([0, 0, -0.04], [wide, tall, 0.04]);
  });
}

function window(fit: Fit, low: number, high: number, panels: number): void {
  const { h, b, yard, zone, w, half, metal } = fit, f = 0.045, z = half - 0.085, post = 0.05, lights = (w - 2 * f - post * (panels - 1)) / panels, frame: Box2 = [-w / 2, low, w / 2, high];
  ring(fit, frame, f, z, 0.052);
  for (let i = 0; i < panels; i++) {
    const x0 = -w / 2 + f + i * (lights + post);
    if (i > 0) division(fit, [x0 - post, low + f, x0, high - f], z, 0.049, true);
    sash(fit, [x0, low + f, x0 + lights, high - f], z, 0.014, 0.03);
  }
  // Folded metal carries the water off outside; indoors a stone board lies on the sill.
  part(b, b.batch(yard, metal), [-w / 2, low - 0.004, z + 0.05], [w / 2, low + 0.012, half + 0.035], { skip: ['B', 'N', 'E', 'W'], bevel: 0.003 });
  if (low > 0.3) part(b, b.batch(zone, h.spec.palette.counter), [-w / 2, low, -half - 0.025], [w / 2, low + 0.03, z - 0.05], { skip: ['S', 'E', 'W'], bevel: 0.003 });
  if (low < 1) b.collider([-w / 2, low, -0.05], [w / 2, high, 0.05]);
}

/** Tall panels on tracks set into the floor. Those slid away stand behind the fixed ones at each end. */
function slider(fit: Fit, { height, panels: n, open }: Extract<OpeningSpec, { kind: 'slider' }>, high: number): void {
  const { b, yard, zone, w, half, metal } = fit, f = 0.055, deep = 0.088, x0 = -w / 2 + f, step = (w - 2 * f) / n, opened = Math.round(open * n), first = Math.floor((n - opened) / 2);
  ring(fit, [-w / 2, 0, w / 2, high], f, 0, deep, true);
  if (high > height + 0.3) {
    division(fit, [x0, height, -x0, height + 0.085], 0, deep - 0.004, false);
    for (let i = 0; i < n; i++) { if (i > 0) division(fit, [x0 + i * step - 0.02, height + 0.085, x0 + i * step + 0.02, high - f], 0, 0.05, true); pane(fit, [x0 + i * step + (i > 0 ? 0.02 : 0), height + 0.085, x0 + (i + 1) * step - (i < n - 1 ? 0.02 : 0), high - f], 0); }
  }
  const order = (i: number): number => (i < first || i >= first + opened ? 0 : toLeft(i) ? i - first + 1 : first + opened - i), toLeft = (i: number): boolean => first > 0 && (i < n / 2 || first + opened >= n);
  const most = Math.max(...Array.from({ length: n }, (_, i) => order(i))), pitch = Math.min(0.05, 0.1 / Math.max(1, most)), track = (k: number): number => 0.05 - k * pitch, lay = b.batch(yard, SHADOW, 'surface', false), rail = b.batch(yard, RAIL, 'surface', false);
  // Tracks, and a slot drain before them.
  b.quad(lay, [-w / 2, 0.002, deep], [w, 0, 0], [0, 0, -2 * deep], { bake: false });
  for (let k = 0; k <= most; k++) part(b, rail, [x0, 0.002, track(k) - 0.003], [-x0, 0.007, track(k) + 0.003], { skip: ['B', 'E', 'W'] });
  if (yard === 'exterior') {
    b.quad(lay, [-w / 2, 0.0015, half + 0.1], [w, 0, 0], [0, 0, -0.075], { bake: false });
    for (const z of [0.03, 0.054, 0.078]) part(b, b.batch(yard, { finish: 'brushedSteel' }, 'surface', false), [-w / 2, 0.001, half + z], [w / 2, 0.004, half + z + 0.017], { skip: ['B', 'E', 'W'] });
  }
  const grip = b.batch(zone, metal), outer = b.batch(yard, metal);
  for (let i = 0; i < n; i++) {
    const k = order(i), left = toLeft(i), home = k === 0 ? i : left ? 0 : n - 1, shift = k === 0 ? 0 : (left ? 1 : -1) * k * 0.052, a = x0 + home * step + shift, z = track(k);
    sash(fit, [a, 0.009, a + step, height - 0.003], z, 0.05, 0.019, 0.088);
    b.collider([a, 0, z - 0.03], [a + step, height, z + 0.03]);
    if (k !== most || most === 0) continue;
    const x = left ? a + step - 0.025 : a + 0.025;
    part(b, grip, [x - 0.011, 0.88, z - 0.055], [x + 0.011, 1.24, z - 0.038], { bevel: 0.004 }); for (const y of [0.92, 1.18]) part(b, grip, [x - 0.007, y, z - 0.04], [x + 0.007, y + 0.02, z - 0.018], { skip: ['S', 'N'] });
    part(b, outer, [x - 0.012, 0.96, z + 0.018], [x + 0.012, 1.16, z + 0.024], { skip: ['N'] });
  }
}

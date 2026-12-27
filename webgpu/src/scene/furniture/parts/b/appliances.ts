import type { Brush, Surface, Vec3 } from '../../../geometry/MeshBuilder';
import { blend, lightnessOf } from '../../../house/surfaces';
import type { Piece, PieceSet } from '../../kit';
import { counterSurface, counterThickness, edgeOf, front, grip, joinery, joinerySurface, OVERHANG, RECESS, TOE, TOE_BACK, TOP, unitTop, type Rect4 } from './joinery';
import { classic } from './metalwork';
import { between, outward } from './shapes';
import { mug } from './tableware';

const STEEL: Surface = { finish: 'brushedSteel' };
/** The face of an appliance: what its item asks for, or steel. */
function faceOf(p: Piece): Surface {
  const { finish, color } = p.item;
  if (finish === 'matte' || finish === 'black') return { finish: 'plastic', color: color ?? '#232426' };
  if (finish === 'cabinet') return { finish: 'paintedWood', color: color ?? p.palette.cabinet.color ?? '#e6e3dc' };
  return finish === undefined && color ? { finish: 'gloss', color } : STEEL;
}
const isDark = (s: Surface): boolean => s.color !== undefined && lightnessOf(s.color) < 0.3;
const black = (p: Piece): Brush => p.paint({ finish: 'gloss', color: '#0f1012' });

/** A flat door with softened edges, `z` its face. */
const panel = (p: Piece, brush: Brush, [x0, y0, x1, y1]: Rect4, z: number, thick = 0.03, bevel = 0.004): void =>
  p.b.box(brush, [x0, y0, z - thick], [x1, y1, z], { bevel, skip: ['N'], upright: true, occlude: false, bake: false });
/** What shows between doors: a dark sheet inside them, so the gaps read as deep without cutting anything. */
const seams = (p: Piece, dark: Brush, [x0, y0, x1, y1]: Rect4, z: number, deep = 0.0165): void => p.b.quad(dark, [x0, y0, z - deep], [x1 - x0, 0, 0], [0, y1 - y0, 0], { bake: false });
/** A bar handle standing off a face at `z` on two posts. */
export function handle(p: Piece, metal: Brush, from: readonly [number, number], to: readonly [number, number], z: number, r = 0.009, off = 0.042): void {
  const { b } = p, [dx, dy] = [to[0] - from[0], to[1] - from[1]], l = Math.hypot(dx, dy), at = (k: number, out: number): Vec3 => [from[0] + dx * k, from[1] + dy * k, z + out], inset = Math.min(0.2, 0.045 / l);
  b.cylinder(metal, at(0, off), at(1, off), r, { segments: 10, bevel: 0.002 });
  for (const k of [inset, 1 - inset]) b.cylinder(metal, at(k, -0.002), at(k, off), r * 0.8, { segments: 8, caps: false });
}
/** A round control: skirt, grip and a pointer, turned to `angle`. */
function dial(p: Piece, metal: Brush, at: Vec3, r: number, angle: number, pointer: Brush): void {
  outward(p.b, at, () => p.b.place([0, 0, 0], angle, () => {
    p.b.lathe(metal, [0, 0, 0], [[r * 1.18, 0], [r, 0.005], [r * 0.94, 0.02], [r * 0.86, 0.023], [0, 0.023]], 14);
    p.b.box(pointer, [-0.0012, 0.0228, -r * 0.8], [0.0012, 0.0242, -r * 0.15], { bake: false, occlude: false, skip: ['B'] });
  }));
}
/** A lit read-out behind black glass. */
function display(p: Piece, [x0, y0, x1, y1]: Rect4, z: number, lit = '#9fd4e6'): void {
  const { b } = p, h = y1 - y0, figure = p.paint({ finish: 'plastic', color: lit }, 'led');
  b.box(black(p), [x0, y0, z - 0.004], [x1, y1, z + 0.0015], { bevel: 0.001, skip: ['N'], bake: false, occlude: false });
  // 10:42 in plain strokes, so it reads as digits from arm's length.
  const s = h * 0.5, gap = s * 0.72, x = (x0 + x1) / 2 - gap * 1.65, y = (y0 + y1) / 2 - s / 2, seg = Math.max(0.0012, s * 0.11), digit = (i: number, on: string): void => {
    const u = x + i * gap + (i > 1 ? gap * 0.35 : 0), w = s * 0.46;
    const strokes: Record<string, Rect4> = { a: [0, s - seg, w, s], b: [w - seg, s / 2, w, s], c: [w - seg, 0, w, s / 2], d: [0, 0, w, seg], e: [0, 0, seg, s / 2], f: [0, s / 2, seg, s], g: [0, s / 2 - seg / 2, w, s / 2 + seg / 2] };
    for (const k of on) { const [a, c, e, f] = strokes[k]!; b.quad(figure, [u + a, y + c, z + 0.002], [e - a, 0, 0], [0, f - c, 0], { bake: false }); }
  };
  digit(0, 'bc'); digit(1, 'abcdef'); digit(2, 'bcfg'); digit(3, 'abged');
}

function range(p: Piece): void {
  const { b, w, d, random } = p, face = faceOf(p), skin = p.paint(face), trim = p.paint(classic(p) && p.item.color ? p.palette.metal : STEEL), dark = p.paint({ finish: 'plastic', color: '#17181a' }), glass = black(p), iron = p.paint({ finish: 'plastic', color: '#1b1c1e' });
  const z = edgeOf(d) - 0.012, back = -d / 2 + 0.01, body = z - 0.032, x = w / 2 - 0.002, deck = 0.9, toe = 0.085;
  b.box(dark, [-x + 0.03, 0, back + 0.03], [x - 0.03, toe, body - 0.05], { skip: ['T', 'B', 'N'], occlude: false });
  b.box(skin, [-x, toe, back], [x, deck - 0.012, body], { skip: ['S', 'B'] });
  panel(p, skin, [-x + 0.002, toe + 0.004, x - 0.002, 0.225], z); handle(p, trim, [-x * 0.62, 0.185], [x * 0.62, 0.185], z, 0.007, 0.034);
  // The oven door: a frame round a dark window, its handle along the top.
  const [y0, y1] = [0.231, 0.742], wx = x - Math.min(0.09, w * 0.13);
  seams(p, dark, [-x + 0.004, toe, x - 0.004, y1 + 0.02], z);
  panel(p, skin, [-x + 0.002, y0, x - 0.002, y1], z);
  b.box(glass, [-wx, y0 + 0.075, z - 0.004], [wx, y1 - 0.13, z + 0.0025], { bevel: 0.0015, skip: ['N'], occlude: false, bake: false });
  b.box(p.paint({ finish: 'gloss', color: '#26231f' }), [-wx + 0.045, y0 + 0.115, z + 0.002], [wx - 0.045, y1 - 0.17, z + 0.0032], { skip: ['N'], bake: false, occlude: false });
  handle(p, trim, [-x + 0.035, y1 - 0.055], [x - 0.035, y1 - 0.055], z, 0.0115, 0.052);
  // Controls on a fascia that leans back a little.
  b.place([0, y1 + 0.006, z], 0, () => {
    b.box(skin, [-x, 0, -0.05], [x, deck - y1 - 0.018, 0], { bevel: 0.004, skip: ['N'], occlude: false, bake: false });
    const y = (deck - y1 - 0.018) / 2, n = w > 0.72 ? 6 : 4, light = p.paint({ finish: 'gloss', color: isDark(face) ? '#d8d8d4' : '#1c1d1f' });
    for (let i = 0; i < n; i++) { const side = i < n / 2 ? -1 : 1, k = i < n / 2 ? i : n - 1 - i; dial(p, trim, [side * (x - 0.055 - k * 0.078), y, 0], 0.0205, random() < 0.75 ? 0 : between(p, -120, -30), light); }
    display(p, [-0.062, y - 0.022, 0.062, y + 0.022], 0, '#e8a04a');
  }, { pitch: -7 });
  // The hob: a shallow tray, five burners and cast-iron grates over them.
  const f = z - 0.004, hz = (back + 0.05 + f) / 2, gate = 0.918;
  b.box(isDark(face) ? skin : trim, [-w / 2, deck - 0.014, back], [w / 2, deck, f], { bevel: 0.004, skip: ['N'], bake: false });
  b.box(p.paint({ finish: 'gloss', color: '#1a1b1d' }), [-w / 2 + 0.018, deck - 0.004, back + 0.05], [w / 2 - 0.018, deck + 0.0015, f - 0.03], { skip: ['B'], occlude: false });
  b.box(trim, [-w / 2, deck, back], [w / 2, Math.max(deck + 0.012, p.h), back + 0.022], { bevel: 0.003, skip: ['N', 'B'] });
  for (const [u, v, r] of [[-0.31, -0.23, 0.036], [-0.31, 0.2, 0.046], [0.31, -0.23, 0.046], [0.31, 0.2, 0.036], [0, -0.02, 0.052]] as const) {
    const at: Vec3 = [u * w, deck + 0.001, hz + v * d];
    b.lathe(trim, at, [[r * 1.05, 0], [r, 0.006], [r * 0.7, 0.008]], 16); b.lathe(iron, at, [[r * 0.82, 0.006], [r * 0.84, 0.012], [r * 0.74, 0.0155], [0, 0.016]], 16);
  }
  const third = (w - 0.05) / 3, z0 = back + 0.062, z1 = f - 0.042, bar = 0.0045, top = gate, low = gate - 0.0095;
  for (let i = 0; i < 3; i++) {
    const a = -w / 2 + 0.025 + i * third + 0.003, c = a + third - 0.006, m = (a + c) / 2, plain = { bake: false, occlude: false, bevel: 0.002 };
    for (const v of [z0, z1]) b.box(iron, [a, low, v - bar], [c, top, v + bar], plain);
    for (const u of [a, c]) b.box(iron, [u - bar, low, z0], [u + bar, top, z1], plain);
    b.box(iron, [m - bar, low, z0], [m + bar, top, z1], plain);
    for (const k of [0.27, 0.5, 0.75]) b.box(iron, [a, low, z0 + (z1 - z0) * k - bar], [c, top, z0 + (z1 - z0) * k + bar], plain);
    for (const u of [a, c]) for (const v of [z0, z1]) b.box(iron, [u - 0.006, deck, v - 0.006], [u + 0.006, low + 0.001, v + 0.006], { bake: false, occlude: false, skip: ['T', 'B'] });
  }
}

function hood(p: Piece): void {
  const { b, w, d, palette } = p, back = -d / 2, own = p.item.color !== undefined && p.item.finish === undefined, plaster = own || (classic(p) && p.item.finish === undefined), top = typeof p.item.flue === 'number' ? p.item.flue : Math.max(p.h, p.ceiling), dark = p.paint({ finish: 'steel', color: '#3b3d40' });
  const under = (y: number, x: number, z0: number, z1: number, metal: Brush): void => {
    const n = 2, wide = (2 * x - 0.09) / n;
    b.quad(metal, [-x, y, z0], [2 * x, 0, 0], [0, 0, z1 - z0]);
    for (let i = 0; i < n; i++) { const u = -x + 0.045 + i * wide; for (let k = 0; k < 7; k++) { const v = z0 + 0.05 + (z1 - z0 - 0.16) * k / 7; b.box(dark, [u + 0.01, y - 0.004, v], [u + wide - 0.01, y - 0.0005, v + (z1 - z0 - 0.16) / 7 * 0.72], { bake: false, occlude: false, skip: ['T'] }); } }
    for (const s of [-1, 1]) p.lamp([s * x * 0.62, -0.036, z1 - 0.055], 130, 'dome');
    for (const s of [-1, 1]) b.place([s * x * 0.62, y - 0.0005, z1 - 0.055], 0, () => { b.lathe(metal, [0, 0, 0], [[0.024, 0], [0.032, 0.0035]].map(([r, h]) => [r!, -0.0035 + h!] as const), 16); b.lathe(p.paint({ finish: 'gloss', color: '#fff6e6' }, 'shade'), [0, -0.0025, 0], [[0, 0], [0.024, 0.0002]], 14); });
  };
  if (plaster) {
    // A plastered or paneled canopy on a timber mantel, tapering to the ceiling.
    const shell = p.paint(own ? { finish: 'paintedWood', color: p.item.color } : { finish: 'plaster', color: blend(palette.wall, '#ffffff', 0.25) }), wood = p.paint(own ? { finish: 'paintedWood', color: p.item.color } : palette.wood), beam = 0.13, z = d / 2, x = w / 2, neck = Math.max(0.17, w * 0.27), nz = back + 0.27, rows = 9;
    b.box(wood, [-x, 0, back], [x, beam, z], { bevel: 0.006, skip: ['N', 'B'] });
    under(0.02, x - 0.03, back + 0.01, z - 0.03, p.paint(STEEL)); b.box(wood, [-x + 0.004, 0, z - 0.03], [x - 0.004, 0.02, z - 0.003], { skip: ['T'], occlude: false }); for (const s of [-1, 1]) b.box(wood, [s < 0 ? -x : x - 0.03, 0, back], [s < 0 ? -x + 0.03 : x, 0.02, z - 0.03], { skip: ['T', 'N', 'S'], occlude: false });
    const flare = (v: number): readonly [number, number] => { const k = Math.min(1, v * (top - beam) / 0.62), c = 1 - Math.pow(1 - k, 2.2); return [(x - 0.02) + (neck - x + 0.02) * c, (z - 0.02) + (nz - z + 0.02) * c]; }, y = (v: number): number => beam + (top - beam) * Math.pow(v, 1.7);
    const at = (v: number): readonly [number, number] => flare(Math.pow(v, 1.7));
    b.grid(shell, 1, rows, (u, v) => [(u * 2 - 1) * at(v)[0], y(v), at(v)[1]]);
    for (const s of [-1, 1]) b.grid(shell, 1, rows, (u, v) => { const [hx, hz] = at(v), t = s > 0 ? 1 - u : u; return [s * hx, y(v), back + (hz - back) * t]; });
    // Off the wall and within the plaster, or the wall beside it would be black.
    b.occluder([-neck + 0.05, 0.4, back + 0.08], [neck - 0.05, top, nz - 0.03]); b.occluder([-x + 0.08, 0.04, back + 0.08], [x - 0.08, 0.2, z - 0.06]);
    if (!own) for (const s of [-1, 1]) b.box(wood, [s * (x - 0.05) - 0.03, -0.12, back], [s * (x - 0.05) + 0.03, 0, back + 0.13], { bevel: 0.008, skip: ['N', 'T'] });
    return;
  }
  // A shallow steel tray under a pyramid, with a two-part chimney to the ceiling.
  const steel = p.paint(p.item.color ? { finish: 'paintedWood', color: p.item.color } : palette.style === 'industrial' ? { finish: 'plastic', color: '#232426' } : STEEL), x = w / 2, z = d / 2, lip = 0.055, neck = 0.15, nz = back + 0.27, peak = Math.min(0.34, p.h * 0.55);
  b.box(steel, [-x, 0.012, back], [x, lip, z], { bevel: 0.003, skip: ['N', 'B', 'T'] }); under(0.012, x - 0.001, back + 0.002, z - 0.002, steel);
  const ring = (hx: number, z1: number, y: number): Vec3[] => [[-hx, y, back], [-hx, y, z1], [hx, y, z1], [hx, y, back]], low = ring(x, z, lip), high = ring(neck, nz, peak);
  for (let i = 0; i < 3; i++) b.polygon(steel, [low[i]!, low[i + 1]!, high[i + 1]!, high[i]!]);
  b.box(steel, [-neck, peak, back], [neck, peak + (top - peak) * 0.55, nz], { bevel: 0.002, skip: ['N', 'T', 'B'], upright: true });
  b.box(steel, [-neck + 0.006, peak + (top - peak) * 0.55 - 0.02, back], [neck - 0.006, top, nz - 0.006], { bevel: 0.002, skip: ['N', 'T', 'B'], upright: true });
  b.occluder([-neck, lip, back + 0.08], [neck, top, nz - 0.03]); b.occluder([-x + 0.08, 0.02, back + 0.08], [x - 0.08, lip, z - 0.05]);
  for (let i = 0; i < 4; i++) outward(b, [x * 0.55 + i * 0.026, 0.034, z], () => b.lathe(dark, [0, 0, 0], [[0.007, 0], [0.0065, 0.003], [0, 0.0035]], 10));
}

function fridge(p: Piece): void {
  const { b, w, h, d, palette } = p, face = faceOf(p), fitted = p.item.finish === 'cabinet', skin = p.paint(face), metal = p.paint(classic(p) && fitted ? palette.metal : STEEL), side = p.paint(fitted ? face : face.finish === 'brushedSteel' ? { finish: 'plastic', color: '#8f9294' } : face), seal = p.paint({ finish: 'rubber', color: '#2b2c2e' });
  const z = d / 2 - 0.045, thick = 0.055, body = z - thick - 0.009, x = w / 2 - 0.003, foot = 0.055, split = h * 0.36, gap = 0.004, two = w > 0.72;
  b.box(side, [-x, foot, -d / 2], [x, h - 0.012, body], { bevel: 0.004, skip: ['B'], upright: true });
  b.box(seal, [-x + 0.01, foot, body], [x - 0.01, h - 0.02, z - thick], { skip: ['N', 'S'], occlude: false }); b.box(seal, [-x + 0.02, 0, -d / 2 + 0.05], [x - 0.02, foot, body - 0.005], { skip: ['T', 'B', 'N'], occlude: false });
  for (let i = 0; i < 9; i++) b.box(p.paint({ finish: 'plastic', color: '#3f4143' }), [-x * 0.86 + i * x * 0.193, 0.016, body - 0.005], [-x * 0.86 + i * x * 0.193 + x * 0.14, 0.042, body - 0.001], { skip: ['N'], bake: false, occlude: false });
  const doors: { r: Rect4; hinge: 'left' | 'right' }[] = two ? [{ r: [-x, split + gap, -gap / 2, h - 0.012], hinge: 'left' }, { r: [gap / 2, split + gap, x, h - 0.012], hinge: 'right' }] : [{ r: [-x, split + gap, x, h - 0.012], hinge: 'right' }], tray: Rect4 = [-x, foot + 0.012, x, split];
  seams(p, seal, [-x + 0.004, foot + 0.02, x - 0.004, h - 0.02], z);
  if (fitted) {
    const j = joinery(p, face.color);
    for (const { r, hinge } of doors) { front(j, r, z, j.look, j.look === 'slab' || j.look === 'slats' ? undefined : r[1] + (r[3] - r[1]) * 0.45); handle(p, metal, [hinge === 'left' ? r[2] - 0.045 : r[0] + 0.045, r[1] + 0.12], [hinge === 'left' ? r[2] - 0.045 : r[0] + 0.045, r[1] + 0.72], z, 0.009); }
    front(j, tray, z); handle(p, metal, [-0.24, split - 0.09], [0.24, split - 0.09], z, 0.009);
  } else {
    for (const { r, hinge } of doors) { panel(p, skin, r, z, thick, 0.009); const u = hinge === 'left' ? r[2] - 0.04 : r[0] + 0.04; handle(p, metal, [u, r[1] + 0.08], [u, r[3] - Math.max(0.12, (r[3] - r[1]) * 0.22)], z, 0.0115, 0.05); }
    panel(p, skin, tray, z, thick, 0.009); handle(p, metal, [-x + 0.08, split - 0.065], [x - 0.08, split - 0.065], z, 0.0115, 0.05);
  }
  for (const s of [-1, 1]) if (two || s > 0) b.box(side, [s * (x - 0.05) - 0.03, h - 0.013, z - 0.1], [s * (x - 0.05) + 0.03, h, z - 0.012], { bevel: 0.003, skip: ['B'], bake: false, occlude: false });
  if (two && !fitted && w > 0.85) {
    // A water point let into the left door.
    const u = -x * 0.55, y = split + (h - split) * 0.36, dark = black(p);
    b.box(dark, [u - 0.085, y, z - 0.002], [u + 0.085, y + 0.3, z + 0.003], { bevel: 0.002, skip: ['N'], occlude: false, bake: false });
    b.box(p.paint({ finish: 'plastic', color: '#191a1c' }), [u - 0.068, y + 0.02, z + 0.003], [u + 0.068, y + 0.2, z + 0.004], { skip: ['N'], bake: false, occlude: false });
    b.box(metal, [u - 0.068, y + 0.018, z + 0.001], [u + 0.068, y + 0.026, z + 0.02], { bevel: 0.002, skip: ['N'], bake: false, occlude: false }); b.cylinder(metal, [u, y + 0.205, z + 0.012], [u, y + 0.17, z + 0.012], 0.007, { segments: 8 });
    for (let i = 0; i < 3; i++) b.lathe(p.paint({ finish: 'plastic', color: '#9fc6d4' }, 'led'), [u + (i - 1) * 0.035, y + 0.25, z + 0.0035], [[0.0001, 0], [0.004, 0]], 8);
  }
}

function dishwasher(p: Piece): void {
  const { b, w, d } = p, top = counterSurface(p), edge = edgeOf(d), z = edge - OVERHANG, back = -d / 2, y1 = TOP - counterThickness(top), x = w / 2, hidden = p.item.finish === undefined && p.item.color !== undefined, face = hidden ? { finish: 'paintedWood' as const, color: p.item.color } : faceOf(p), skin = p.paint(face), dark = p.paint({ finish: 'plastic', color: '#1a1b1d' });
  b.box(dark, [-x + 0.002, 0, back + 0.02], [x - 0.002, TOE + 0.01, z - 0.021 - TOE_BACK], { skip: ['N', 'T', 'B'], occlude: false });
  b.box(dark, [-x, TOE, back], [x, y1, z - 0.0205], { skip: ['T', 'B', 'E', 'W'], occlude: false }); b.box(p.paint(joinerySurface(hidden ? p.item.color! : p.palette.cabinet.color ?? '#e6e3dc')), [-x, TOE, back], [x, y1, z - 0.0205], { skip: ['N', 'S', 'T', 'B'], occlude: false }); b.occluder([-x, TOE, back], [x, y1, z - RECESS]);
  if (hidden) { const j = joinery(p, p.item.color); front(j, [-x, TOE + 0.002, x, y1 - 0.004], z); grip(j, j.drawer === 'none' || j.drawer === 'lip' ? 'bar' : j.drawer === 'knob' ? 'bar' : j.drawer, 0, y1 - 0.075, z, 'x', 0.3); }
  else {
    panel(p, skin, [-x + 0.003, TOE + 0.004, x - 0.003, y1 - 0.098], z, 0.028); panel(p, skin, [-x + 0.003, y1 - 0.092, x - 0.003, y1 - 0.006], z - 0.004, 0.024);
    handle(p, p.paint(STEEL), [-x + 0.05, y1 - 0.14], [x - 0.05, y1 - 0.14], z, 0.0095, 0.042);
    display(p, [x - 0.2, y1 - 0.066, x - 0.11, y1 - 0.032], z - 0.004); for (let i = 0; i < 5; i++) outward(b, [-x + 0.06 + i * 0.028, y1 - 0.049, z - 0.004], () => b.lathe(dark, [0, 0, 0], [[0.0065, 0], [0.006, 0.002], [0, 0.0025]], 10));
  }
  unitTop(p, top);
}

function microwave(p: Piece): void {
  const { b, w, h, d } = p, face = p.item.finish === undefined && p.item.color === undefined ? STEEL : faceOf(p), skin = p.paint(face), glass = black(p), z = d / 2 - 0.03, x = w / 2, strip = x - 0.115, y0 = 0.012;
  for (const s of [-1, 1]) for (const v of [-d / 2 + 0.05, z - 0.05]) b.cylinder(p.paint({ finish: 'rubber', color: '#1c1d1f' }), [s * (x - 0.04), 0, v], [s * (x - 0.04), y0 + 0.001, v], 0.012, { segments: 8, caps: false });
  b.box(p.paint({ finish: 'plastic', color: isDark(face) ? '#1d1e20' : '#9a9c9d' }), [-x, y0, -d / 2], [x, h, z - 0.02], { bevel: 0.006, skip: ['B'] });
  panel(p, skin, [-x, y0, strip - 0.0015, h], z, 0.024, 0.005); panel(p, skin, [strip + 0.0015, y0, x, h], z, 0.024, 0.005);
  b.box(glass, [-x + 0.03, y0 + 0.035, z - 0.002], [strip - 0.055, h - 0.035, z + 0.002], { bevel: 0.0015, skip: ['N'], occlude: false, bake: false });
  handle(p, p.paint(STEEL), [strip - 0.026, y0 + 0.035], [strip - 0.026, h - 0.035], z, 0.007, 0.03);
  const mid = (strip + x) / 2, dark = p.paint({ finish: 'plastic', color: '#26282a' });
  seams(p, dark, [strip - 0.006, y0 + 0.004, strip + 0.006, h - 0.004], z, 0.012);
  display(p, [mid - 0.044, h - 0.07, mid + 0.044, h - 0.032], z); dial(p, p.paint(STEEL), [mid, y0 + 0.068, z], 0.021, 40, dark);
  for (let i = 0; i < 6; i++) b.box(dark, [mid - 0.038 + (i % 3) * 0.028, h * 0.5 - Math.floor(i / 3) * 0.024, z], [mid - 0.018 + (i % 3) * 0.028, h * 0.5 + 0.014 - Math.floor(i / 3) * 0.024, z + 0.002], { bake: false, occlude: false, skip: ['N'] });
}

/** A front-loading machine: casing, control fascia, porthole. The dryer's door is solid and vented below. */
function laundryMachine(p: Piece, dryer: boolean): void {
  const { b, w, h, d } = p, color = p.item.color ?? '#f1f1ef', dark = lightnessOf(color) < 0.3, white = p.paint({ finish: 'gloss', color }), grey = p.paint({ finish: 'plastic', color: dark ? '#0f1012' : '#3a3d40' }), chrome = p.paint({ finish: 'chrome' }), z = d / 2 - 0.045, x = w / 2 - 0.003, foot = 0.018, plinth = 0.095, fascia = h - 0.125, cy = plinth + (fascia - plinth) / 2 - 0.004, r = Math.min(0.205, w * 0.345);
  for (const s of [-1, 1]) for (const v of [-d / 2 + 0.06, z - 0.06]) b.cylinder(grey, [s * (x - 0.05), 0, v], [s * (x - 0.05), foot + 0.001, v], 0.022, { segments: 10, caps: false });
  b.box(white, [-x, foot, -d / 2 + 0.02], [x, h - 0.026, z], { bevel: 0.007, skip: ['B', 'S'] });
  // The front has a round opening, so the drum sits behind it.
  const sides = b.segments(32, 12), ring = Array.from({ length: sides }, (_, i): Vec3 => { const a = i / sides * 2 * Math.PI; return [r * Math.cos(a), cy + r * Math.sin(a), z]; });
  b.polygon(white, [[-x + 0.007, plinth, z], [x - 0.007, plinth, z], [x - 0.007, fascia, z], [-x + 0.007, fascia, z]], { holes: [ring] });
  for (const s of [-1, 1]) b.polygon(white, (s > 0 ? [[x - 0.007, plinth, z], [x, plinth, z - 0.007], [x, fascia, z - 0.007], [x - 0.007, fascia, z]] : [[-x, plinth, z - 0.007], [-x + 0.007, plinth, z], [-x + 0.007, fascia, z], [-x, fascia, z - 0.007]]) as Vec3[], { bake: false });
  b.box(white, [-x + 0.004, foot, z - 0.02], [x - 0.004, plinth - 0.004, z - 0.004], { bevel: 0.002, skip: ['N'], occlude: false, bake: false });
  b.box(white, [-x, fascia + 0.003, z - 0.03], [x, h - 0.028, z + 0.006], { bevel: 0.005, skip: ['N'], occlude: false, bake: false });
  b.box(white, [-x - 0.002, h - 0.025, -d / 2 + 0.005], [x + 0.002, h, z + 0.01], { bevel: 0.006, bake: false });
  for (const v of [plinth - 0.01, fascia - 0.006, h - 0.034]) seams(p, grey, [-x + 0.008, v, x - 0.008, v + 0.016], z, 0.011);
  const y = (fascia + h - 0.025) / 2;
  dial(p, chrome, [dryer ? 0 : x - 0.1, y, z + 0.006], 0.027, 35, grey);
  display(p, dryer ? [x - 0.17, y - 0.02, x - 0.06, y + 0.02] : [0.0, y - 0.02, 0.1, y + 0.02], z + 0.006);
  if (!dryer) { b.box(white, [-x + 0.022, y - 0.034, z + 0.004], [-x + 0.19, y + 0.034, z + 0.009], { bevel: 0.0025, skip: ['N'], occlude: false, bake: false }); b.box(grey, [-x + 0.06, y - 0.028, z + 0.0085], [-x + 0.15, y - 0.018, z + 0.0095], { skip: ['N'], bake: false, occlude: false }); }
  else for (let i = 0; i < 5; i++) outward(b, [-x + 0.05 + i * 0.03, y, z + 0.006], () => b.lathe(grey, [0, 0, 0], [[0.007, 0], [0.0065, 0.002], [0, 0.0025]], 10));
  outward(b, [0, cy, z], () => {
    if (dryer) { b.lathe(white, [0, 0, 0], [[r + 0.022, 0], [r + 0.021, 0.02], [r + 0.012, 0.03], [r * 0.84, 0.032], [r * 0.8, 0.027], [r * 0.4, 0.023], [0, 0.022]], 36, 30); b.lathe(chrome, [0, 0, 0], [[r + 0.0135, 0.0295], [r + 0.008, 0.0325], [r + 0.001, 0.0325]], 36); }
    else {
      b.lathe(chrome, [0, 0, 0], [[r + 0.024, 0], [r + 0.022, 0.018], [r + 0.012, 0.028], [r * 0.86, 0.03], [r * 0.82, 0.022]], 36, 30);
      b.lathe(p.paint({ finish: 'steel', color: '#4c5456' }, 'glass'), [0, 0, 0], [[r * 0.83, 0.02], [r * 0.7, 0.036], [r * 0.4, 0.047], [0, 0.05]], 28);
      b.lathe(p.paint({ finish: 'rubber', color: '#55585a' }), [0, 0, 0], [[r * 0.84, 0.018], [r * 0.76, -0.03], [r * 0.8, -0.06]], 28);
      b.lathe(p.paint({ finish: 'brushedSteel' }), [0, 0, 0], [[r * 0.99, -0.055], [r * 0.95, -0.28], [0, -0.3]], 28);
    }
  });
  b.box(chrome, [-r - 0.018, cy - 0.045, z + 0.02], [-r + 0.006, cy + 0.045, z + 0.043], { bevel: 0.005, occlude: false, bake: false });
  if (dryer) for (let i = 0; i < 8; i++) b.box(grey, [x - 0.19 + i * 0.02, foot + 0.02, z - 0.005], [x - 0.18 + i * 0.02, plinth - 0.02, z - 0.003], { skip: ['N'], bake: false, occlude: false });
}

export const appliances: PieceSet = {
  range: { size: [0.6, 0.93, 0.65], build: range },
  'range-hood': { size: [0.6, 0.6, 0.51], mount: 'wall', mountY: 1.5, build: hood },
  fridge: { size: [0.9, 1.8, 0.74], build: fridge },
  dishwasher: { size: [0.6, 0.9, 0.62], build: dishwasher },
  microwave: { size: [0.5, 0.3, 0.38], mount: 'top', build: microwave },
  'coffee-maker': { size: [0.24, 0.36, 0.36], mount: 'top', build(p) {
    const { b, w, h, d } = p, face = p.item.finish === 'steel' ? STEEL : { finish: 'plastic' as const, color: p.item.color ?? '#26272a' }, body = p.paint(face), steel = p.paint({ finish: 'chrome' }), dark = p.paint({ finish: 'plastic', color: '#17181a' }), x = w / 2, back = -d / 2;
    b.box(body, [-x, 0.006, back], [x, 0.05, d / 2 - 0.02], { bevel: 0.006 }); b.box(steel, [-x + 0.02, 0.05, 0.02], [x - 0.02, 0.055, d / 2 - 0.03], { bevel: 0.002, skip: ['B'] });
    for (let i = 0; i < 7; i++) b.box(dark, [-x + 0.032 + i * (w - 0.076) / 6, 0.0545, 0.03], [-x + 0.04 + i * (w - 0.076) / 6, 0.0562, d / 2 - 0.04], { bake: false, occlude: false, skip: ['B'] });
    b.box(body, [-x, 0.05, back], [x, h - 0.075, -0.01], { bevel: 0.008, skip: ['B'] }); b.box(body, [-x, h - 0.155, -0.02], [x, h - 0.075, d / 2 - 0.05], { bevel: 0.008 });
    // Bean hopper, group head, spouts, a steam pipe and the cup below.
    b.lathe(p.paint({ finish: 'steel', color: '#3a2d22' }, 'glass'), [0, h - 0.075, back + 0.1], [[0.062, 0], [0.075, 0.055], [0.075, 0.062]], 18); b.lathe(p.paint({ finish: 'soil', color: '#2c1a10' }), [0, h - 0.074, back + 0.1], [[0.06, 0], [0.069, 0.036], [0, 0.042]], 14); b.lathe(dark, [0, h - 0.013, back + 0.1], [[0.077, 0], [0.078, 0.008], [0.07, 0.013], [0, 0.013]], 18);
    b.lathe(steel, [0, h - 0.186, 0.055], [[0, 0], [0.026, 0], [0.03, 0.005], [0.03, 0.032]], 16); for (const s of [-1, 1]) b.tube(steel, [[s * 0.012, h - 0.186, 0.055], [s * 0.014, h - 0.212, 0.055]], 0.0055, { segments: 6 });
    b.tube(steel, [[x - 0.025, h - 0.152, 0.04], [x - 0.02, h - 0.19, 0.06], [x - 0.012, h - 0.27, 0.085]], 0.0042, { segments: 6, smooth: 2 });
    display(p, [-0.045, h - 0.13, 0.03, h - 0.1], d / 2 - 0.05, '#dfe6e8'); outward(b, [0.075, h - 0.115, d / 2 - 0.05], () => b.lathe(steel, [0, 0, 0], [[0.016, 0], [0.015, 0.012], [0, 0.013]], 14));
    b.roughly(0.8, () => mug(b, p.paint({ finish: 'ceramic', color: '#f0ece3' }), [0, 0.056, 0.055], 0.031, 0.058, 60, p.paint({ finish: 'gloss', color: '#2a160c' })));
  } },
  toaster: { size: [0.3, 0.2, 0.18], mount: 'top', build(p) {
    const { b, w, h, d } = p, skin = p.paint(p.item.color ? { finish: 'gloss', color: p.item.color } : STEEL), dark = p.paint({ finish: 'plastic', color: '#1b1c1e' }), chrome = p.paint({ finish: 'chrome' });
    b.box(dark, [-w / 2 + 0.012, 0, -d / 2 + 0.012], [w / 2 - 0.012, 0.018, d / 2 - 0.012], { bevel: 0.003, skip: ['B'] }); b.roundedBox(skin, [-w / 2, 0.016, -d / 2], [w / 2, h, d / 2], 0.036, { segments: 2 });
    for (const s of [-1, 1]) b.box(dark, [-w / 2 + 0.045, h - 0.004, s * 0.036 - 0.014], [w / 2 - 0.045, h + 0.0012, s * 0.036 + 0.014], { bevel: 0.001, skip: ['B'], occlude: false, bake: false });
    b.box(dark, [w / 2 - 0.002, 0.05, -0.005], [w / 2 + 0.001, h - 0.045, 0.005], { bake: false, occlude: false }); b.box(chrome, [w / 2, h - 0.075, -0.024], [w / 2 + 0.026, h - 0.058, 0.024], { bevel: 0.005, bake: false, occlude: false });
    b.place([w / 2 - 0.001, 0.055, 0.045], 90, () => dial(p, chrome, [0, 0, 0], 0.012, 30, dark));
    // `label`: the color of a round sticker on its side, as somebody leaves it who has tested the thing.
    if (typeof p.item.label === 'string') { const seal = p.paint({ finish: 'paper', color: p.item.label }), pale = p.paint({ finish: 'paper', color: '#eceadf' }); outward(b, [-w * 0.2, h * 0.54, d / 2 - 0.0004], () => { b.lathe(seal, [0, 0, 0], [[0.027, 0], [0.027, 0.0009], [0, 0.0009]], 22); for (const [z, half] of [[-0.008, 0.013], [0, 0.017], [0.008, 0.01]] as const) b.box(pale, [-half, 0.0008, z - 0.0014], [half, 0.0013, z + 0.0014], { bake: false, occlude: false }); }); }
  } },
  'washing-machine': { size: [0.6, 0.85, 0.62], build: (p) => laundryMachine(p, false) },
  dryer: { size: [0.6, 0.85, 0.62], build: (p) => laundryMachine(p, true) },
};

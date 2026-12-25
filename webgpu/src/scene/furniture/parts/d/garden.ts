import type { Brush, Surface, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { LOOSE, TAU, around, bar, blend, cushion, leg, mirror, pillow, ring, spread } from './shapes';

/** Oiled teak, or the item's own color. */
export const teak = (p: Piece): Surface => ({ finish: 'whiteOak', color: p.item.color ?? blend(p.palette.wood.color ?? '#9c6b43', '#b8895a', 0.6) });
/** Cloth that stays out in the rain. */
export const weatherproof = (p: Piece, color?: string): Brush => p.paint({ finish: 'canvas', color: color ?? blend(p.palette.fabric.color ?? '#d9d0c0', '#ece6da', 0.35) });

/** Boards laid side by side along X or Z, with an even gap. */
export function slats(p: Piece, brush: Brush, min: Vec3, max: Vec3, along: 'x' | 'z', width: number, gap: number, bevel = 0.003): void {
  const across = along === 'x' ? max[2] - min[2] : max[0] - min[0], n = Math.max(1, Math.round((across + gap) / (width + gap))), board = (across - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const at = i * (board + gap), drop = 0.0012 * p.random();
    if (along === 'x') p.b.box(brush, [min[0], min[1], min[2] + at], [max[0], max[1] - drop, min[2] + at + board], { bevel, occlude: false }); else p.b.box(brush, [min[0] + at, min[1], min[2]], [min[0] + at + board, max[1] - drop, max[2]], { bevel, occlude: false });
  }
  p.b.occluder(min, max);
}

/** A slatted garden chair with a tied-on cushion, facing +Z. */
export function gardenChair(p: Piece, wood: Brush, cloth: Brush | null): void {
  const { b } = p, y = 0.41, top = 0.86, back = (h: number): number => -0.2 - (h - y) * 0.2;
  mirror((s) => {
    const x = s * 0.225;
    leg(b, wood, [x, 0, -0.235], [x, y, -0.2], 0.032, 0.036); leg(b, wood, [x, y - 0.002, -0.2], [x, top, back(top)], 0.032, 0.03); leg(b, wood, [x, 0, 0.2], [x, 0.63, 0.19], 0.032, 0.036);
    b.box(wood, [x - 0.012, y - 0.055, -0.2], [x + 0.012, y - 0.004, 0.195], LOOSE); bar(b, wood, [x, 0.17, -0.22], [x, 0.17, 0.195], 0.02, 0.03, { bevel: 0 });
    bar(b, wood, [x, 0.636, back(0.636) - 0.012], [x, 0.642, 0.235], 0.05, 0.02, { bevel: 0.005 });
  });
  for (const z of [-0.18, 0.18]) b.box(wood, [-0.21, y - 0.05, z - 0.011], [0.21, y - 0.004, z + 0.011], LOOSE);
  slats(p, wood, [-0.235, y - 0.004, -0.19], [0.235, y + 0.013, 0.215], 'x', 0.05, 0.012, cloth ? 0 : 0.003);
  bar(b, wood, [-0.238, top - 0.03, back(top - 0.03)], [0.238, top - 0.03, back(top - 0.03)], 0.026, 0.07, { bevel: 0.006 }); bar(b, wood, [-0.21, y + 0.09, back(y + 0.09)], [0.21, y + 0.09, back(y + 0.09)], 0.022, 0.04);
  for (const x of spread(-0.16, 0.16, 6)) bar(b, wood, [x, y + 0.1, back(y + 0.1)], [x, top - 0.05, back(top - 0.05)], 0.036, 0.011, { bevel: 0 });
  if (cloth) cushion(b, cloth, [-0.21, y + 0.013, -0.185], [0.21, y + 0.056, 0.205], { radius: 0.02, corner: 0.03, crown: 0.012 });
}

/** A round table of boards inside a ring, on splayed legs. */
export function roundTable(p: Piece, wood: Brush, r: number, y: number): void {
  const { b } = p, rim = 0.06, inner = r - rim, n = Math.max(5, Math.round(inner * 2 / 0.085)), board = inner * 2 / n;
  b.sweep(wood, [[rim / 2, -0.015], [-rim / 2, -0.015], [-rim / 2, 0.011], [-rim / 2 + 0.004, 0.015], [rim / 2 - 0.004, 0.015], [rim / 2, 0.011]], ring([0, y - 0.015, 0], r - rim / 2, [1, 0, 0], [0, 0, 1], r > 0.3 ? 40 : 24), { closed: true });
  for (let i = 0; i < n; i++) { const x0 = -inner + i * board, x = Math.min(Math.abs(x0), Math.abs(x0 + board)), long = Math.sqrt(Math.max(0, Math.pow(inner + 0.012, 2) - x * x)); b.box(wood, [x0 + 0.003, y - 0.026, -long], [x0 + board - 0.003, y - 0.001, long], { occlude: false }); }
  b.occluder([-r * 0.7, y - 0.03, -r * 0.7], [r * 0.7, y, r * 0.7]);
  for (const a of [Math.PI / 4, -Math.PI / 4]) b.along(around(a + Math.PI, r * 0.86, y - 0.048), around(a, r * 0.86, y - 0.048), (l) => b.box(wood, [-0.016, 0, -0.022], [0.016, l, 0.022], { bevel: 0.003, ...LOOSE }));
  for (let i = 0; i < 4; i++) { const a = (i + 0.5) * TAU / 4; b.place([0, 0, 0], a * 180 / Math.PI, () => leg(b, wood, [0, 0, r * 0.8], [0, y - 0.03, r * 0.62], 0.055, 0.045)); }
  b.lathe(p.paint({ finish: 'brass' }), [0, y - 0.001, 0], [[0.022, 0], [0.022, 0.003], [0.014, 0.0035]], 16, 40);
}

export interface Lounger { w?: number; l?: number; /** Height of the frame. */ seat?: number; /** Radians the back is raised. */ rise?: number; cloth: Brush; accent?: Brush | null; wheels?: boolean }
/** A sun lounger, its head toward -Z. */
export function lounger(p: Piece, wood: Brush, { w = 0.68, l = 1.9, seat = 0.27, rise = 0.6, cloth, accent = null, wheels = false }: Lounger): void {
  const { b } = p, a = w / 2, c = l / 2, hinge = -c + 0.74, thick = 0.07, metal = p.paint({ finish: 'brushedSteel' });
  mirror((s) => {
    b.box(wood, [s * a - (s > 0 ? 0.034 : 0), seat - 0.075, -c], [s * a + (s > 0 ? 0 : 0.034), seat, c], { bevel: 0.004, bake: false });
    for (const z of [-c + 0.2, c - 0.16]) if (!(wheels && z < 0)) b.box(wood, [s * (a - 0.034) - 0.022, 0, z - 0.03], [s * (a - 0.034) + 0.022, seat - 0.02, z + 0.03], { bevel: 0.004, upright: true, ...LOOSE });
    if (wheels) b.place([s * (a - 0.002), 0.1, -c + 0.2], 0, () => { b.lathe(p.paint({ finish: 'rubber', color: '#2a2a2a' }), [0, -0.014, 0], [[0.078, 0.002], [0.096, 0], [0.1, 0.006], [0.1, 0.022], [0.096, 0.028], [0.078, 0.026]], 20, 45); b.lathe(wood, [0, -0.01, 0], [[0, 0], [0.08, 0], [0.08, 0.02], [0, 0.02]], 20, 30); }, { roll: 90 });
  });
  if (wheels) bar(b, metal, [-a, 0.1, -c + 0.2], [a, 0.1, -c + 0.2], 0.012, 0.012);
  for (const z of [-c + 0.017, c - 0.017]) b.box(wood, [-a + 0.034, seat - 0.075, z - 0.017], [a - 0.034, seat, z + 0.017], { bevel: 0.004, ...LOOSE });
  slats(p, wood, [-a + 0.036, seat - 0.02, hinge + 0.02], [a - 0.036, seat - 0.002, c - 0.036], 'x', 0.062, 0.014, 0);
  // Pads in channels, the back one leaning on its prop.
  const padFor = (from: number, to: number, n: number): void => { const each = (to - from) / n; for (let i = 0; i < n; i++) cushion(b, cloth, [-a + 0.03, 0, from + i * each], [a - 0.03, thick, from + (i + 1) * each], { radius: 0.024, corner: 0.03, crown: 0.012 }); };
  b.place([0, seat, 0], 0, () => padFor(hinge + 0.012, c - 0.03, 3));
  b.place([0, seat, hinge], 0, () => {
    const long = 0.72; mirror((s) => b.box(wood, [s * (a - 0.055) - 0.014, -0.03, -long], [s * (a - 0.055) + 0.014, -0.002, 0], { bevel: 0.003, ...LOOSE }));
    slats(p, wood, [-a + 0.04, -0.004, -long], [a - 0.04, 0.008, 0], 'x', 0.07, 0.03, 0); b.place([0, 0.008, 0], 0, () => padFor(-long - 0.01, -0.006, 2));
    if (accent) b.place([0, thick + 0.012, -long + 0.13], 0, () => cushion(b, accent, [-a * 0.72, 0, -0.1], [a * 0.72, 0.07, 0.1], { radius: 0.034, corner: 0.05, crown: 0.025, whole: true }));
  }, { pitch: rise * 180 / Math.PI });
  // The prop swings from the back, and its foot sits in a notched rack along the rails.
  const high = seat + Math.sin(rise) * 0.46 - 0.018, swing = hinge - Math.cos(rise) * 0.46, foot = swing - 0.11;
  b.cylinder(metal, [-a + 0.045, high, swing], [a - 0.045, high, swing], 0.005, { segments: 6, caps: false }); b.box(wood, [-a + 0.036, seat - 0.03, foot - 0.011], [a - 0.036, seat - 0.008, foot + 0.011], { bevel: 0.003, ...LOOSE });
  mirror((s) => {
    const x = s * (a - 0.045), rack = (y0: number, y1: number, z0: number, z1: number): void => b.box(wood, [x - 0.009, seat + y0, foot + z0], [x + 0.009, seat + y1, foot + z1], LOOSE);
    bar(b, wood, [s * (a - 0.085), high, swing], [s * (a - 0.085), seat - 0.019, foot], 0.02, 0.028, { bevel: 0.003 });
    rack(-0.05, -0.03, -0.1, 0.1); for (const z of [-0.069, -0.023, 0.023, 0.069]) rack(-0.03, -0.012, z - 0.01, z + 0.01);
  });
}

export interface Sofa { w: number; d: number; cloth: Brush; accents: readonly Brush[] }
/** A deep garden sofa: a timber frame with loose cushions. */
export function gardenSofa(p: Piece, wood: Brush, { w, d, cloth, accents }: Sofa): void {
  const { b } = p, a = w / 2, c = d / 2, arm = Math.min(0.09, w * 0.08), seat = 0.25, armTop = 0.57, backTop = 0.68, n = Math.max(1, Math.round((w - 2 * arm) / 0.72)), t = 0.045, lean = 0.12;
  mirror((s) => {
    const x = s * (a - arm / 2);
    for (const z of [-c + t / 2, c - t / 2]) b.box(wood, [x - t / 2, 0, z - t / 2], [x + t / 2, armTop - 0.028, z + t / 2], { bevel: 0.004, upright: true, bake: false });
    b.box(wood, [x - arm / 2, armTop - 0.028, -c], [x + arm / 2, armTop, c + 0.01], { bevel: 0.006, bake: false });
    for (const y of [0.14, 0.3, 0.42]) b.box(wood, [x - 0.011, y, -c + t], [x + 0.011, y + (y < 0.2 ? 0.09 : 0.055), c - t], { bevel: 0.003, ...LOOSE });
    bar(b, wood, [x, armTop - 0.05, -c + t / 2], [x, backTop, -c + t / 2 - 0.02], t, t * 0.8);
  });
  b.box(wood, [-a + arm, 0.13, c - 0.05], [a - arm, 0.23, c - 0.022], { bevel: 0.004, bake: false }); b.box(wood, [-a + arm, 0.13, -c + 0.012], [a - arm, 0.23, -c + 0.04], { bevel: 0.003, bake: false });
  slats(p, wood, [-a + arm, seat - 0.022, -c + 0.045], [a - arm, seat - 0.002, c - 0.02], 'x', 0.07, 0.02, 0);
  for (const y of [0.3, 0.41, 0.52, 0.625]) b.box(wood, [-a + arm * 0.7, y, -c + 0.006], [a - arm * 0.7, y + 0.055, -c + 0.026], { bevel: 0.003, ...LOOSE });
  const inner = w - 2 * arm - 0.01, each = inner / n, thick = 0.15;
  for (let i = 0; i < n; i++) {
    const x0 = -inner / 2 + i * each;
    cushion(b, cloth, [x0 + 0.004, seat, -c + 0.05], [x0 + each - 0.004, seat + thick, c - 0.004], { radius: 0.036, corner: 0.05, crown: 0.022, piping: cloth });
    b.place([x0 + each / 2, seat + thick - 0.01, -c + 0.115], 0, () => b.place([0, 0, 0], 0, () => cushion(b, cloth, [-each / 2 + 0.008, -0.06, -0.4], [each / 2 - 0.008, 0.075, 0], { radius: 0.045, corner: 0.07, crown: 0.03, whole: true }), { pitch: 90 }), { pitch: -lean * 180 / Math.PI });
  }
  accents.forEach((brush, i) => { const s = i % 2 ? 1 : -1; b.place([s * (inner / 2 - 0.25 - 0.2 * (i >> 1)), seat + thick + 0.012, -c + 0.285 + 0.05 * (i >> 1)], s * -14, () => pillow(b, brush, 0.43, 0.4, 0.15), { pitch: -20 }); });
}

/** A parasol over the origin: ribs, a cloth canopy that sags between them, a hanging edge. */
export function parasol(p: Piece, cloth: Brush, { r, rim, apex, foot = 0 }: { r: number; rim: number; apex: number; foot?: number }): void {
  const { b } = p, wood = p.paint({ finish: 'whiteOak', color: '#a87b4e' }), n = 8, brass = p.paint({ finish: 'brass' }), high = apex - rim;
  b.cylinder(wood, [0, foot, 0], [0, apex - 0.02, 0], 0.021, { segments: 12 }); b.lathe(wood, [0, apex - 0.012, 0], [[0.028, 0], [0.03, 0.012], [0.014, 0.026], [0.02, 0.044], [0.012, 0.062], [0, 0.068]], 12, 50);
  const at = (heading: number, q: number, drop = 0): Vec3 => around(heading, r * q, apex - 0.012 - high * Math.pow(q, 1.12) - drop), edge = (k: number): number => Math.cos(Math.PI / n) / Math.cos(k * TAU / n - Math.PI / n);
  for (let i = 0; i < n; i++) {
    const a0 = i / n * TAU;
    // u runs clockwise from above and v inward, so the sheet's upper side faces up.
    b.grid(cloth, 4, 6, (u, v) => { const k = 1 - u, q = 1 - v * 0.985, a = a0 + k * TAU / n; return at(a, q * edge(k), 0.03 * Math.sin(k * Math.PI) * Math.sin(q * Math.PI * 0.8)); }, { shade: () => 0.9 });
    b.grid(cloth, 4, 2, (u, v) => { const k = u, a = a0 + k * TAU / n, o = at(a, edge(k)), scallop = 0.075 + 0.028 * Math.sin(k * Math.PI); return [o[0] * (1 + 0.004 * (1 - v)), o[1] - scallop * (1 - v), o[2] * (1 + 0.004 * (1 - v))]; }, { shade: () => 0.9 });
    b.along(at(a0, 0.04, 0.012), at(a0, 0.99, 0.012), (l) => b.box(wood, [-0.008, 0, -0.006], [0.008, l, 0.006], LOOSE)); b.along([Math.sin(a0) * 0.03, rim - 0.12, Math.cos(a0) * 0.03], at(a0, 0.52, 0.02), (l) => b.box(wood, [-0.007, 0, -0.005], [0.007, l, 0.005], LOOSE));
  }
  b.lathe(wood, [0, rim - 0.16, 0], [[0.021, 0], [0.036, 0.006], [0.036, 0.05], [0.021, 0.056]], 12, 40); b.lathe(wood, [0, apex - 0.075, 0], [[0.021, 0], [0.034, 0.006], [0.034, 0.045], [0.021, 0.05]], 12, 40);
  b.cylinder(brass, [-0.03, rim - 0.3, 0], [0.03, rim - 0.3, 0], 0.005, { segments: 6 });
}
/** A heavy round foot that holds a pole. */
export function parasolFoot(p: Piece, r = 0.24): void {
  const { b } = p; b.lathe(p.paint({ finish: 'concrete', color: '#9b9890' }), [0, 0, 0], [[r - 0.004, 0], [r, 0.006], [r, 0.045], [r - 0.012, 0.058], [0.05, 0.068], [0.034, 0.072]], 26, 50); b.lathe(p.paint({ finish: 'brushedSteel' }), [0, 0.07, 0], [[0.03, 0], [0.028, 0.004], [0.026, 0.2], [0.022, 0.204]], 14, 40);
  b.cylinder(p.paint({ finish: 'plastic', color: '#2a2a2a' }), [0.024, 0.2, 0], [0.056, 0.2, 0], 0.014, { segments: 8 });
}


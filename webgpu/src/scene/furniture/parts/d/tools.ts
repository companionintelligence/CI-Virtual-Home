import { type Brush, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { LOOSE, TAU, limb, pick, rod } from './shapes';

/** Hand tools hang from `at`, flat against a board that faces +Z. */
export interface Hung { at: Vec3; /** Degrees, counter-clockwise as seen from the front. */ turn?: number }
const hang = (p: Piece, { at, turn = 0 }: Hung, build: () => void): void => p.b.place(at, 0, build, { roll: turn });
/** A flat shape cut from sheet, `thick` deep, its outline given in the board's plane. */
const plate = (p: Piece, brush: Brush, outline: readonly Vec2[], z: number, thick: number, holes?: readonly (readonly Vec2[])[]): void => p.b.place([0, 0, z], 0, () => p.b.prism(brush, outline.map(([x, y]): Vec2 => [x, -y]), 0, thick, { bake: false, ...(holes ? { holes: holes.map((h) => h.map(([x, y]): Vec2 => [x, -y])) } : {}) }), { pitch: 90 });
const steel = (p: Piece): Brush => p.paint({ finish: 'brushedSteel' });
const ash = (p: Piece): Brush => p.paint({ finish: 'pine', color: '#c79a5e' });
const GRIPS = ['#b8402f', '#d08a2a', '#2f5d7c', '#3a3d3f'] as const;
const grip = (p: Piece): Brush => p.paint({ finish: 'plastic', color: pick(p, GRIPS) });

export const hammer = (p: Piece, on: Hung): void => hang(p, on, () => {
  const { b } = p;
  limb(b, ash(p), [{ at: [0, -0.29, 0.02], wide: 0.013, deep: 0.0095 }, { at: [0, -0.2, 0.02], wide: 0.0145, deep: 0.01 }, { at: [0, -0.1, 0.02], wide: 0.0095, deep: 0.008 }, { at: [0, 0.015, 0.02], wide: 0.0095, deep: 0.008 }], { segments: 8, dome: 0.3 });
  b.cylinder(steel(p), [0.015, 0, 0.02], [0.062, 0, 0.02], 0.0125, { segments: 10 }); b.cylinder(steel(p), [-0.018, 0, 0.02], [0.016, 0, 0.02], 0.01, { segments: 8 });
  plate(p, steel(p), [[-0.016, 0.011], [-0.05, 0.004], [-0.078, -0.016], [-0.072, -0.02], [-0.045, -0.008], [-0.016, -0.01]], 0.009, 0.022);
});
export const saw = (p: Piece, on: Hung): void => hang(p, on, () => {
  const { b } = p;
  plate(p, steel(p), [[0.045, 0.055], [0.045, -0.055], [0.5, -0.055], [0.51, -0.015]], 0.013, 0.0016);
  plate(p, ash(p), [[0.07, 0.068], [0.03, 0.074], [-0.02, 0.06], [-0.052, 0.075], [-0.062, 0.058], [-0.05, 0.03], [-0.06, -0.03], [-0.076, -0.056], [-0.05, -0.07], [0.0, -0.055], [0.06, -0.062], [0.085, 0]], 0.003, 0.022, [Array.from({ length: 9 }, (_, i): Vec2 => { const a = i / 9 * TAU; return [-0.01 + Math.cos(a) * 0.026 - Math.sin(a) * 0.008, Math.sin(a) * 0.036]; })]);
  for (const y of [0.032, -0.03]) rod(b, p.paint({ finish: 'brass' }), [0.057, y, 0.024], [0.057, y, 0.028], 0.0065, 8);
});
export const screwdriver = (p: Piece, on: Hung, long = 0.2): void => hang(p, on, () => {
  p.b.lathe(grip(p), [0, 0, 0.02], [[0, -0.095], [0.0135, -0.086], [0.0135, -0.03], [0.009, -0.016], [0.011, -0.003], [0, 0]], 8, 45);
  rod(p.b, steel(p), [0, 0, 0.02], [0, long - 0.095, 0.02], 0.003, 5);
});
export const chisel = (p: Piece, on: Hung, wide = 0.02): void => hang(p, on, () => {
  p.b.lathe(ash(p), [0, 0, 0.02], [[0.011, 0], [0.0155, 0.07], [0.0145, 0.1], [0, 0.109]], 8, 50);
  p.b.box(steel(p), [-wide / 2, -0.12, 0.017], [wide / 2, 0, 0.022], LOOSE);
});
export const spanner = (p: Piece, on: Hung, long: number): void => hang(p, on, () => {
  const r = long * 0.085, jaw = (y: number, s: number): Vec2[] => [[-r, y - s * r * 0.4], [-r * 1.05, y + s * r * 0.5], [-r * 0.5, y + s * r * 1.25], [-r * 0.42, y + s * r * 0.1], [r * 0.42, y + s * r * 0.1], [r * 0.5, y + s * r * 1.25], [r * 1.05, y + s * r * 0.5], [r, y - s * r * 0.4]];
  const low = jaw(-long, -1).reverse(), top = jaw(0, 1);
  plate(p, p.paint({ finish: 'chrome' }), [...top.slice().reverse(), [-r * 0.42, -long * 0.16], [-r * 0.42, -long * 0.84], ...low.map(([x, y]): Vec2 => [x, y]).reverse(), [r * 0.42, -long * 0.84], [r * 0.42, -long * 0.16]], 0.012, 0.006);
});
export const pliers = (p: Piece, on: Hung): void => hang(p, on, () => {
  const handle = grip(p);
  for (const s of [1, -1]) p.b.tube(handle, [[s * 0.004, -0.03, 0.018], [s * 0.024, -0.07, 0.018], [s * 0.026, -0.12, 0.018], [s * 0.018, -0.165, 0.018]], 0.0065, { segments: 5, smooth: 2 });
  plate(p, steel(p), [[-0.012, -0.03], [0.012, -0.03], [0.018, -0.008], [0.013, 0.02], [0.005, 0.05], [-0.005, 0.05], [-0.013, 0.02], [-0.018, -0.008]], 0.011, 0.012);
  rod(p.b, steel(p), [0, -0.008, 0.02], [0, -0.008, 0.026], 0.007, 8);
});
export const square = (p: Piece, on: Hung): void => hang(p, on, () => { p.b.box(ash(p), [-0.018, -0.12, 0.006], [0.018, 0.018, 0.026], { bevel: 0.003, ...LOOSE }); p.b.box(steel(p), [0.018, -0.018, 0.015], [0.22, 0.018, 0.0168], LOOSE); });
export const level = (p: Piece, on: Hung): void => hang(p, on, () => {
  const { b } = p; b.box(p.paint({ finish: 'gloss', color: '#d9a21f' }), [-0.3, -0.028, 0.005], [0.3, 0.028, 0.029], { bevel: 0.003, ...LOOSE });
  for (const x of [-0.22, 0, 0.22]) rod(b, p.paint({ finish: 'gloss', color: '#b7d948' }), [x - 0.022, 0.006, 0.0295], [x + 0.022, 0.006, 0.0295], 0.006);
  for (const x of [-0.297, 0.285]) b.box(p.paint({ finish: 'rubber', color: '#2a2a2a' }), [x - 0.006, -0.03, 0.0035], [x + 0.018, 0.03, 0.031], { bevel: 0.002, ...LOOSE });
});
/** Coiled rope or hose on a peg. */
export const coil = (p: Piece, on: Hung, r: number, color: string, finish: 'cotton' | 'rubber' | 'plastic' = 'cotton', thick = 0.006): void => hang(p, on, () => {
  p.b.tube(p.paint({ finish, color }), Array.from({ length: 25 }, (_, i): Vec3 => { const a = i / 8 * TAU, k = r * (1 + 0.05 * Math.sin(i * 1.7)); return [Math.sin(a) * k * 0.72, -r + Math.cos(a) * k, 0.014 + (i / 24) * thick * 3]; }), thick, { segments: 5 });
});
/** A bench plane, its toe toward +X. */
export function plane(p: Piece, at: Vec3, turn: number): void {
  const { b } = p;
  b.place(at, turn, () => {
    b.box(p.paint({ finish: 'gloss', color: '#2f3b41' }), [-0.12, 0, -0.03], [0.12, 0.012, 0.03], { bevel: 0.002, ...LOOSE }); for (const z of [-0.03, 0.026]) b.box(p.paint({ finish: 'gloss', color: '#2f3b41' }), [-0.07, 0.012, z], [0.07, 0.034, z + 0.004], { ...LOOSE });
    b.place([0, 0.012, 0], 0, () => b.box(steel(p), [-0.004, 0, -0.024], [0.004, 0.085, 0.024], { bevel: 0.001, ...LOOSE }), { roll: 42 });
    const walnut = p.paint({ finish: 'walnut' });
    limb(b, walnut, [{ at: [-0.065, 0.012, 0], wide: 0.011, deep: 0.015 }, { at: [-0.075, 0.05, 0], wide: 0.01, deep: 0.013 }, { at: [-0.066, 0.09, 0], wide: 0.011, deep: 0.017 }], { side: [0, 0, 1], segments: 8, spans: 2 });
    b.lathe(walnut, [0.085, 0.012, 0], [[0.009, 0], [0.008, 0.014], [0.018, 0.03], [0.016, 0.042], [0, 0.047]], 10, 50);
  });
}
/** Pots, jars and tins: a straight-sided can with a lid. */
export function tin(p: Piece, at: Vec3, r: number, h: number, color: string, label = '#efe8d8'): void {
  const { b } = p;
  const n = r > 0.06 ? 18 : 12;
  b.lathe(steel(p), at, [[r, 0], [r, h], [r - 0.004, h - 0.004], [0, h - 0.004]], n, 40);
  b.lathe(p.paint({ finish: 'paper', color: label }), at, [[r + 0.0007, h * 0.14], [r + 0.0007, h * 0.86]], n); b.lathe(p.paint({ finish: 'paper', color }), at, [[r + 0.0012, h * 0.3], [r + 0.0012, h * 0.66]], n);
}
/** A spade leaning on something, the tip of its blade at `at` and the end of its handle at `to`. */
export function spade(p: Piece, at: Vec3, to: Vec3): void {
  const { b } = p;
  b.along(at, to, (l) => {
    b.cylinder(ash(p), [0, 0.2, 0], [0, l, 0], 0.0145, { segments: 8 }); b.cylinder(steel(p), [0, 0.2, 0.006], [0, 0.36, 0.002], 0.019, { top: 0.0165, segments: 8 });
    b.grid(p.paint({ finish: 'brushedSteel', color: '#8d918f' }, 'thin'), 6, 5, (u, t) => { const s = u * 2 - 1; return [s * 0.085 * (t < 0.3 ? 0.35 + 0.65 * Math.sin(t / 0.3 * Math.PI / 2) : 1), t * 0.27, 0.022 * (1 - s * s) * (0.4 + t)]; });
  });
}

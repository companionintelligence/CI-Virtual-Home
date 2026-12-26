import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Piece } from '../../kit';
import { LOOSE, TAU, times } from '../c/common';
import { loft, roundedRect } from '../d/shapes';
import { LEVEL, block, both, inMillimetres, wire } from './toys2';

const glass = (p: Piece): Brush => p.paint({ finish: 'gloss', color: '#2c363a' });
/** A flat shape with round corners that stands at `z` and faces +z. */
const pane = ({ b }: Piece, brush: Brush, x0: number, y0: number, x1: number, y1: number, z: number, r = b.quality > 0.7 ? 3 : 0): void => b.polygon(brush, r ? [[x0 + r, y0, z], [x1 - r, y0, z], [x1, y0 + r, z], [x1, y1 - r, z], [x1 - r, y1, z], [x0 + r, y1, z], [x0, y1 - r, z], [x0, y0 + r, z]] : [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], { bake: false });

/** Bow toward +x, on a stand. */
function sailboat(p: Piece): void {
  const { b } = p, wood = (color: string): Brush => p.paint({ finish: 'paintedWood', color }), pine = p.paint({ finish: 'pine', color: '#c99f68' }), walnut = p.paint({ finish: 'walnut' }), cloth = p.paint({ finish: 'canvas', color: '#e8dfca' }, 'thin'), cord = p.paint({ finish: 'linen', color: '#b7a684' });
  const beam = (t: number): number => 28 * Math.pow(1 - Math.pow(t, 3.2), 0.9) * (0.72 + 0.28 * Math.sin(Math.min(1, t / 0.45) * Math.PI / 2)), keel = (t: number): number => 20 + 38 * Math.pow(t, 6) + 12 * Math.pow(1 - t, 5), sheer = (t: number): number => 52 + 28 * Math.pow(t - 0.4, 2), station = (u: number): number => 1 - Math.pow(1 - u, 1.25);
  /** `g` runs from -1 at the port rail under the keel to 1 at the starboard rail. */
  const hull = (t: number, g: number): Vec3 => { const a = (1 - Math.abs(g)) * Math.PI / 2; return [-92 + 188 * t, sheer(t) - (sheer(t) - keel(t)) * Math.pow(Math.sin(a), 0.9), Math.sign(g) * beam(t) * Math.pow(Math.cos(a), 0.7)]; };
  const planks = (color: string, from: number, to: number, rows: number): void => b.grid(wood(color), 10, rows, (u, v) => hull(station(u), from + (to - from) * v));
  b.place([-2, 0, 0], -16, () => {
    planks('#ebe6da', -0.66, 0.66, 6); planks('#3f6791', 0.66, 0.84, 1); planks('#3f6791', -0.84, -0.66, 1); planks('#ebe6da', 0.84, 1, 1); planks('#ebe6da', -1, -0.84, 1);
    b.polygon(wood('#ebe6da'), [1, -1, -0.84, -0.66, -0.44, -0.22, 0, 0.22, 0.44, 0.66, 0.84].map((g) => hull(0, g)), { bake: false });
    b.grid(pine, 10, 1, (u, v) => { const t = station(u); return [-92 + 188 * t, sheer(t) - 4, (1 - 2 * v) * Math.max(0, beam(t) - 1)]; });
    both((s) => b.grid(walnut, 10, 2, (u, v) => { const t = station(u), k = s > 0 ? v : 1 - v, [out, up] = ([[1.4, -3], [-0.4, 2.2], [-2.4, -4]] as const)[Math.round(k * 2)]!; return [-92 + 189 * t, sheer(t) + up, s * (beam(t) + out)]; }));
    block(b, wood('#ebe6da'), [-34, 46, -13], [6, 63, 13], 1.5, ['B', 'T']); block(b, pine, [-36, 62, -14.5], [8, 65, 14.5], 1);
    both((s) => { for (const x of [-24, -6]) b.place([x, 56, s * 13.1], s > 0 ? 0 : 180, () => b.lathe(glass(p), [0, 0, 0], [[3.6, 0], [0, 0.4]], 7), { pitch: 90 }); });
    b.lathe(pine, [16, 48, 0], [[2.8, 0], [1.8, 157], [0, 159]], 7); wire(b, pine, [[16, 75, 0], [-68, 72, 5]], 2.4, { ...LEVEL, sides: 5 });
    // Each sail is sewn of panels that darken toward their seams.
    const sail = (rows: number, columns: number, at: (u: number, v: number) => Vec3): void => { for (let i = 0; i < rows; i++) b.grid(cloth, columns, 1, (u, v) => at(u, (i + v) / rows), { shade: (_, v) => 0.86 + 0.14 * v }); };
    sail(6, 4, (u, v) => { const wide = 82 * Math.pow(1 - v, 0.92) + 3; return [14 - wide * u, 78 + 119 * v - 5 * u * (1 - v), 5 * u * (1 - v) + 11 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * Math.pow(1 - v, 0.7)]; });
    sail(5, 3, (u, v) => { const x = 86 - 67 * v, wide = 62 * (1 - v) + 2; return [x - wide * u, 67 + 103 * v + 4 * u * (1 - v), 5 * u * (1 - v) + 10 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * Math.pow(1 - v, 0.7)]; });
    wire(b, cord, [[91, 62, 0], [16, 176, 0]], 1.1); wire(b, cord, [[16, 202, 0], [-88, 58, 0]], 1.1); both((s) => wire(b, cord, [[8, 53, s * 26], [16, 172, 0]], 1.1));
    b.grid(p.paint({ finish: 'cotton', color: '#3f6791' }, 'thin'), 2, 1, (u, v) => [16 - 20 * u, 203 - (8 - 5 * u) * v - 2 * u, 2 * Math.sin(u * 4)]);
    b.box(walnut, [-99, 26, -1.5], [-91, 60, 1.5], LOOSE); wire(b, walnut, [[-95, 60, 0], [-70, 65, 3]], 1.8, LEVEL);
    block(b, walnut, [-46, 0, -21], [46, 7, 21], 1.6);
    for (const x of [-30, 26]) b.place([x, 0, 0], 0, () => b.prism(walnut, ([[6, 17], [35, 26], [31, 21], [23.5, 13], [20.5, 0], [23.5, -13], [31, -21], [35, -26], [6, -17]] as const).map(([y, z]): Vec2 => [-y, z]), 0, 5, { bottom: true, bake: false }), { roll: -90 });
  });
}

/** Tires with a steel rim, and three wires across. */
function wheel(p: Piece, x: number, r: number): void {
  const { b } = p, steel = p.paint({ finish: 'steel' });
  b.place([x, r, 0], 0, () => { b.lathe(p.paint({ finish: 'rubber', color: '#26272a' }), [0, 0, 0], [[r - 4, -2.1], [r, 0], [r - 4, 2.1]], 14, 120); b.lathe(steel, [0, 0, 0], [[r - 4, 2.1], [r - 4, -2.1]], 14); }, { pitch: 90 });
  for (let i = 0; i < (b.quality > 0.7 ? 3 : 2); i++) { const a = 0.4 + i * TAU / (b.quality > 0.7 ? 6 : 4), u = (r - 4) * Math.cos(a), v = (r - 4) * Math.sin(a); wire(b, steel, [[x - u, r - v, 0], [x + u, r + v, 0]], 1, { sides: 2 }); }
}
/** Bent from wire, with its front wheel toward +x; the longer one carries a wooden box low before its handlebar. */
function bike(p: Piece, cargo: boolean): void {
  const { b } = p, enamel = p.paint(p.own('gloss', '#2f62ad')), black = p.paint({ finish: 'rubber', color: '#26272a' }), line = (path: readonly Vec3[]): void => wire(b, enamel, path, 2);
  const back = cargo ? -58 : -36, front = cargo ? 66 : 36, small = cargo ? 19 : 25, foot = back + 27, head = cargo ? -4 : 22, seat = back + 17;
  wheel(p, back, 25); wheel(p, front, small);
  both((s) => { line([[seat, 58, s * 1.5], [back, 25, s * 5], [foot, 21, s * 2]]); line([[cargo ? 52 : head + 2, 48, s * 3], [front, small, s * 5]]); });
  line([[foot, 21, 0], [seat - 1, 66, 0]]); line([[seat, 58, 0], [head, 60, 0], [head + 3, 46, 0], [foot, 21, 0]]); if (cargo) line([[foot, 21, 0], [8, 17, 0], [44, 17, 0], [52, 49, 0]]);
  line([[head, 58, 0], [head - 4, 74, 0]]); wire(b, enamel, [[head - 11, 71, -20], [head - 4, 75, -8], [head - 4, 75, 8], [head - 11, 71, 20]], 2, { up: [1, 0, 0] });
  if (b.quality > 0.7) both((s) => { wire(b, black, [[head - 10, 72, s * 18], [head - 17, 69.5, s * 27]], 2.9, LEVEL); wire(b, p.paint({ finish: 'steel' }), [[foot, 21, s * 2], [foot + s * 9, 21 - s * 5, s * 6]], 1.5, { sides: 2 }); });
  b.ellipsoid(black, [seat - 3, 67, 0], [10, 3.4, 5.5], { segments: 5 }); if (b.quality > 0.7) wire(b, enamel, [[foot - 6, 20, 2], [foot - 12, 1, 13]], 1.6);
  if (!cargo) return;
  const pine = p.paint({ finish: 'pine', color: '#cfa872' }), tub = (y: number, k: number): Vec3[] => ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as const).map(([x, z]): Vec3 => [25 + x * (22 + k), y, z * (16 + k)]);
  loft(b, pine, [tub(19, -2), tub(47, 1), tub(47, -1.4), tub(22, -4)], { start: true, end: true, crease: 20 });
}
function bikes(p: Piece): void { const { b } = p; b.place([-12, 0, -36], 7, () => bike(p, false), { pitch: 3 }); b.place([4, 0, 24], -8, () => bike(p, true), { pitch: 3 }); }

/** Pressed tin, its front toward +x. */
function bus(p: Piece): void {
  const { b } = p, near = b.quality > 0.7, red = p.paint(p.own('gloss', '#c0392b')), cream = p.paint({ finish: 'gloss', color: '#e6dabd' }), chrome = p.paint({ finish: 'chrome' }), black = p.paint({ finish: 'rubber', color: '#2a2a2c' }), dark = glass(p);
  const at = (y: number, inset: number, r = 15): Vec3[] => roundedRect(190 - 2 * inset, 76 - 2 * inset, r, near ? 2 : 1).map(([x, z]) => [x, y, z]);
  b.place([0, 0, 0], -22, () => {
    loft(b, red, [at(13, 5), at(17, 0.6), at(50, 0)], { start: true }); loft(b, cream, [at(50, 1.4), at(80, 2.6)]); loft(b, red, [at(79, 0.2), at(83, 0), at(91, 6), at(96, 17, 12)], { end: [0, 98, 0] });
    both((s) => {
      b.place([0, 0, 0], s > 0 ? 0 : 180, () => {
        for (let i = 0; i < 5; i++) pane(p, dark, -73 + i * 30, 54, -47 + i * 30, 76, 37.2);
        b.quad(cream, [-78, 42, 38.3], [156, 0, 0], [0, 2.5, 0], { bake: false });
        for (const x of [-56, 56]) {
          if (near) b.polygon(black, times(8, (_, t): Vec3 => [x + 18 * Math.cos(t * Math.PI), 13 + 18 * Math.sin(t * Math.PI), 38.3]), { bake: false });
          b.place([x, 14, 34], 0, () => { b.lathe(black, [0, 0, 0], [[14, 0], [14, 8], [8.5, 9]], near ? 10 : 14); b.lathe(cream, [0, 0, 0], near ? [[8.5, 9], [3, 9.4], [0, 11]] : [[8.5, 9], [0, 10]], 9, 20); }, { pitch: 90 });
        }
      });
      b.place([95, 28, s * 24], 90, () => { if (near) b.lathe(chrome, [0, 0, 0], [[7, -1], [7, 2]], 9); b.lathe(cream, [0, 0, 0], [[6.8, 2], [0, 4]], 9); }, { pitch: 90 }); b.box(chrome, [s > 0 ? 92 : -98, 15, -34], [s > 0 ? 98 : -92, 21, 34], { ...LOOSE });
    });
    b.place([0, 0, 0], 90, () => { pane(p, dark, -30, 54, -1.5, 76, 93.8); pane(p, dark, 1.5, 54, 30, 76, 93.8); pane(p, dark, -13, 24, 13, 42, 95.4); if (near) for (const y of [28, 33, 38]) b.quad(chrome, [-11, y - 1, 95.9], [22, 0, 0], [0, 2, 0], { bake: false }); pane(p, cream, -20, 82, 20, 90, 95.4, near ? 2 : 0); });
    b.place([0, 0, 0], -90, () => pane(p, dark, -24, 55, 24, 75, 93.8));
  });
}

/** Tin wheels on their axles; phones get flat ones. */
function wheels(p: Piece, axles: readonly number[], r: number, wide: number): void {
  const { b } = p, black = p.paint({ finish: 'gloss', color: '#2b2a2a' });
  for (const x of axles) if (b.quality > 0.7) b.cylinder(black, [x, r, -wide], [x, r, wide], r, { segments: 8, bevel: 0 }); else both((s) => b.polygon(black, times(6, (i): Vec3 => [x + r * Math.sin(i * TAU / 6) * -s, r + r * Math.cos(i * TAU / 6), s * wide]), { bake: false }));
}
/** An arched roof along x. */
const vault = (p: Piece, x0: number, x1: number, y: number, half: number): void => p.b.sweep(p.paint({ finish: 'gloss', color: '#2f2e2f' }), [[half, 0], [-half, 0], [-half, 2], [-half * 0.5, 6], [half * 0.5, 6], [half, 2]], [[x0, y, 0], [x1, y, 0]]);
function train(p: Piece): void {
  const { b } = p, near = b.quality > 0.7, red = p.paint(p.own('gloss', '#b8322a')), cream = p.paint({ finish: 'gloss', color: '#e4d5ac' }), black = p.paint({ finish: 'gloss', color: '#2b2a2a' }), brass = p.paint({ finish: 'brass', color: '#c39a4a' }), card = p.paint({ finish: 'paper', color: '#a98d69' }, 'thin'), edge = p.paint({ finish: 'paper', color: '#c4a881' }), brown = p.paint({ finish: 'paper', color: '#654833' });
  b.place([104, 0, 40], -9, () => {
    b.box(black, [-52, 11, -13], [50, 18, 13], { ...LOOSE, skip: ['B'] }); wheels(p, near ? [-36, -8, 20, 42] : [-36, -4, 36], 9, 16); both((s) => wire(b, brass, [[-36, 9, s * 17], [20, 9, s * 17]], 1.8));
    b.along([-14, 34, 0], [50, 34, 0], () => { b.lathe(red, [0, 0, 0], [[15, 0], [15, 48]], 12); b.lathe(black, [0, 0, 0], [[15.8, 48], [15.8, 61], [0, 64.5]], 12); });
    block(b, red, [-50, 18, -17], [-14, 60, 17], 1.5, ['B', 'T']); vault(p, -54, -10, 59.5, 20); both((s) => b.place([0, 0, 0], s > 0 ? 0 : 180, () => pane(p, cream, s * -32 - 11, 36, s * -32 + 11, 54, 17.3)));
    b.lathe(black, [39, 46, 0], [[5, 0], [4.4, 15], [7.5, 23], [7.5, 26], [0, 24]], 7); b.lathe(brass, [12, 47, 0], [[7, 0], [6.5, 7], [0, 11]], 7, 60); if (near) b.place([51, 34, 0], 90, () => b.lathe(brass, [0, 0, 0], [[4.5, 0], [4.5, 1], [0, 2]], 7), { pitch: 90 });
    b.mesh(red, [[50, 17, -14], [50, 17, 14], [50, 4, 14], [50, 4, -14], [62, 4, 0], [54, 17, 0]], [[1, 2, 4], [1, 4, 5], [5, 4, 0], [4, 3, 0], [1, 5, 0]], 20);
  });
  for (const [i, [x, z, turn]] of ([[-1, 30, -3], [-94, 31, 4]] as const).entries()) b.place([x, 0, z], turn, () => {
    b.box(black, [-41, 11, -13], [41, 16, 13], { ...LOOSE, skip: ['B', 'T'] }); wheels(p, [-24, 24], 9, 15); block(b, i ? cream : red, [-39, 16, -16], [39, 51, 16], 1.5, ['B', 'T']); vault(p, -42, 42, 50.5, 18.5); wire(b, black, [[40, 13, 0], [54, 13, 0]], 1.6, LEVEL);
    both((s) => b.place([0, 0, 0], s > 0 ? 0 : 180, () => { for (const u of near ? [-26, -8.6, 8.6, 26] : [-19, 19]) b.quad(glass(p), [u - (near ? 6 : 15), 29, 16.3], [near ? 12 : 30, 0, 0], [0, 14, 0], { bake: false }); }));
  });
  // The station is cut from a box: a gable between two wings, its ends folded back.
  b.place([0, 0, -34], 3, () => {
    const arch = (x: number, y: number, half: number, high: number): Vec3[] => [[x - half, y, 0], [x + half, y, 0], ...times(5, (_, t): Vec3 => [x + half * Math.cos(t * Math.PI), high + half * Math.sin(t * Math.PI), 0])], front: Vec3[] = [[-140, 0, 0], [140, 0, 0], [140, 84, 0], [50, 84, 0], [50, 104, 0], [0, 146, 0], [-50, 104, 0], [-50, 84, 0], [-140, 84, 0]], holes = [arch(0, 3, 20, 44), arch(-95, 30, 15, 50), arch(95, 30, 15, 50)];
    b.polygon(card, front, { bake: false, holes }); if (near) for (let i = 1; i < 9; i++) { const [x0, y0] = front[i]!, [x1, y1] = front[(i + 1) % 9]!; b.quad(edge, [x0, y0, 1], [x1 - x0, y1 - y0, 0], [0, 0, -3], { bake: false }); }
    both((s) => b.polygon(card, [[s * 140, 0, 0], [s * 146, 0, -36], [s * 146, 16, -36], [s * 140, 72, 0]], { bake: false })); for (const x of [-138, 52]) b.quad(brown, [x, 73, 0.6], [86, 0, 0], [0, 8, 0], { bake: false });
    b.place([0, 98, 0.8], 0, () => { b.lathe(brown, [0, 0, 0], [[15, 0], [0, 0.1]], 12); b.lathe(p.paint({ finish: 'paper', color: '#ece3cb' }), [0, 0.6, 0], [[12.5, 0], [0, 0.1]], 12); b.quad(brown, [-1, 1.2, 1], [2, 0, 0], [0, 0, -10], { bake: false }); b.quad(brown, [-0.6, 1.3, 1.2], [8, 0, 3.4], [0.9, 0, -2.1], { bake: false }); }, { pitch: 90 });
  });
}

const VEHICLES = [sailboat, bikes, bus, train];
export const toyVehicle = (p: Piece): void => { const i = (Number(p.item.n) || 1) - 1; inMillimetres(p, () => VEHICLES[i]!(p), 4); };

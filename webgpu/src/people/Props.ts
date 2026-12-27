import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, FrontSide, InstancedBufferAttribute, LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion, TorusGeometry, Vector2, Vector3, type LightsNode, type Material } from 'three/webgpu';
import type { Like } from '../acts/act';
import type { TierFeatures } from '../core/features';
import { ResourceScope, type Disposable } from '../core/ResourceScope';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomeMaterials } from '../scene/HomeMaterials';
import { modelMaterial } from '../scene/models/modelMaterial';
import { inAtlas, type PlacedPrint } from '../scene/prints/places';
import type { Figure } from './Figure';
import { ARMS, cross, minus, plus, turned, unit } from './rig';

type Rgb = readonly [number, number, number];
interface Piece { geometry: BufferGeometry; color: Rgb; at?: Matrix4 }

/** Joins pieces into one drawing, each in its own color. */
function joined(pieces: readonly Piece[]): BufferGeometry {
  const parts = pieces.map(({ geometry, color, at }) => { const g = geometry.index ? geometry.toNonIndexed() : geometry; if (at) g.applyMatrix4(at); return { g, color, n: g.getAttribute('position').count }; }), n = parts.reduce((sum, p) => sum + p.n, 0), out = new BufferGeometry(), place = new Float32Array(n * 3), normal = new Int16Array(n * 4), color = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let first = 0;
  for (const { g, color: c, n: count } of parts) {
    place.set(g.getAttribute('position').array, first * 3);
    const own = g.getAttribute('normal');
    for (let i = 0; i < count; i++) { normal.set([own.getX(i), own.getY(i), own.getZ(i)].map((v) => Math.round(v * 32767)), (first + i) * 4); color.set(c, (first + i) * 3); }
    first += count; g.dispose();
  }
  for (const { geometry } of pieces) geometry.dispose();
  out.setAttribute('position', new BufferAttribute(place, 3)); out.setAttribute('normal', new BufferAttribute(normal, 4, true)); out.setAttribute('uv', new BufferAttribute(uv, 2)); out.setAttribute('color', new BufferAttribute(color, 3));
  return out;
}
const moved = (x: number, y: number, z: number, turn: 'x' | 'z' | null = null, angle = 0): Matrix4 => { const m = turn === 'x' ? new Matrix4().makeRotationX(angle) : turn === 'z' ? new Matrix4().makeRotationZ(angle) : new Matrix4(); return m.setPosition(x, y, z); };
const lathe = (points: readonly (readonly [number, number])[]): BufferGeometry => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), 20);

/** How hands hold a thing: around it, by its edges like a page, between both, or in a fist. */
export type Grip = 'cup' | 'sheet' | 'box' | 'stick';
/** A thing for hands. `size`: metres to the side, up and to the front, as it is drawn: upright, or facing south, with its middle where a hand holds it. */
interface Drawn { grip: Grip; gloss: number; size: Vec3; /** Lies on its back. */ flat?: true; /** Metres from where it is held down to what it stands on. */ stands?: number; draw(tint: Rgb): BufferGeometry }
const INK: Rgb = [0.12, 0.13, 0.15], PAGE: Rgb = [0.83, 0.8, 0.72], METAL: Rgb = [0.42, 0.44, 0.45];
const box = (w: number, h: number, d: number, color: Rgb, x = 0, y = 0, z = 0): Piece => ({ geometry: new BoxGeometry(w, h, d), color, at: moved(x, y, z) });
const darker = ([r, g, b]: Rgb, k = 0.6): Rgb => [r * k, g * k, b * k];
/** Lines of writing on a page: a heading and rows that end where words do. */
const written = (w: number, h: number, rows: number, z: number): Piece[] => [box(w * 0.42, h * 0.028, 0.0006, INK, -w * 0.2, h * 0.38, z), ...Array.from({ length: rows }, (_, i) => { const long = w * (0.5 + 0.28 * Math.abs(Math.sin(i * 2.7 + 1))); return box(long, h * 0.011, 0.0006, [0.3, 0.31, 0.34], (long - w * 0.8) / 2, h * (0.28 - i * 0.66 / rows), z); })];
const page = (w: number, h: number, rows: number) => (tint: Rgb): BufferGeometry => joined([box(w, h, 0.0012, tint), ...written(w, h, rows, 0.0009)]);
const bound = (w: number, h: number, d: number) => (tint: Rgb): BufferGeometry => joined([box(w, h, 0.003, tint, 0, 0, d / 2), box(w, h, 0.003, tint, 0, 0, -d / 2), box(w * 0.96, h * 0.95, d - 0.003, PAGE, w * 0.012, 0, 0), box(0.004, h, d + 0.003, darker(tint), -w / 2, 0, 0), box(w * 0.5, h * 0.13, 0.0006, PAGE, 0, h * 0.2, d / 2 + 0.0018)]);
const turnedOn = (points: readonly (readonly [number, number])[], stands: number, more: (tint: Rgb) => Piece[] = () => []) => (tint: Rgb): BufferGeometry => joined([{ geometry: lathe(points.map(([r, y]) => [r, y - stands] as const)), color: tint }, ...more(tint)]);
const DRAWN: Record<Like, Drawn & { tint: Rgb }> = {
  mug: { grip: 'cup', gloss: 0.32, size: [0.08, 0.094, 0.08], stands: 0.045, tint: [0.1, 0.2, 0.33], draw: (tint) => joined([
    { geometry: lathe([[0, -0.045], [0.034, -0.045], [0.038, -0.04], [0.04, 0.046], [0.0385, 0.049], [0.036, 0.046], [0.034, -0.036], [0, -0.038]]), color: tint }, { geometry: lathe([[0.035, 0.03], [0, 0.03]]), color: [0.07, 0.035, 0.018] },
    { geometry: new TorusGeometry(0.024, 0.0052, 8, 16, Math.PI), color: tint, at: moved(0.038, 0.003, 0, 'z', -Math.PI / 2) },
  ]) },
  // Open, with its two halves a little raised.
  book: { grip: 'sheet', gloss: 0.85, size: [0.28, 0.206, 0.02], flat: true, tint: [0.09, 0.2, 0.22], draw: (tint) => joined([-1, 1].flatMap((s): Piece[] => [
    { geometry: new BoxGeometry(0.142, 0.206, 0.003), color: tint, at: new Matrix4().makeRotationY(-s * 0.16).setPosition(s * 0.07, 0, 0.004) }, { geometry: new BoxGeometry(0.134, 0.196, 0.011), color: [0.8, 0.76, 0.67], at: new Matrix4().makeRotationY(-s * 0.16).setPosition(s * 0.067, 0, 0.0115) },
  ])) },
  phone: { grip: 'sheet', gloss: 0.18, size: [0.071, 0.147, 0.008], flat: true, tint: [0.045, 0.05, 0.055], draw: (tint) => joined([box(0.071, 0.147, 0.0075, tint), box(0.066, 0.141, 0.0006, [0.09, 0.12, 0.15], 0, 0, 0.004)]) },
  can: { grip: 'stick', gloss: 0.5, size: [0.17, 0.3, 0.45], stands: 0.29, tint: [0.24, 0.34, 0.29], draw: (tint) => joined([
    { geometry: lathe([[0, -0.29], [0.082, -0.29], [0.086, -0.285], [0.078, -0.12], [0.07, -0.11], [0.055, -0.112], [0, -0.13]]), color: tint }, { geometry: new TorusGeometry(0.07, 0.007, 8, 20, Math.PI), color: tint, at: new Matrix4().makeRotationY(Math.PI / 2).multiply(moved(0, -0.112, 0)).multiply(new Matrix4().makeScale(1, 1.55, 1)) },
    { geometry: new CylinderGeometry(0.009, 0.016, 0.26, 10), color: tint, at: moved(0, -0.17, 0.165, 'x', 0.92) }, { geometry: new CylinderGeometry(0.024, 0.011, 0.03, 12), color: [0.5, 0.42, 0.22], at: moved(0, -0.087, 0.273, 'x', 0.92) },
  ]) },
  paper: { grip: 'sheet', gloss: 0.9, size: [0.21, 0.29, 0.002], flat: true, tint: PAGE, draw: page(0.21, 0.29, 13) },
  letter: { grip: 'sheet', gloss: 0.9, size: [0.2, 0.26, 0.002], flat: true, tint: [0.8, 0.76, 0.64], draw: page(0.2, 0.26, 9) },
  card: { grip: 'sheet', gloss: 0.8, size: [0.148, 0.105, 0.002], flat: true, tint: [0.83, 0.79, 0.68], draw: page(0.148, 0.105, 4) },
  photo: { grip: 'sheet', gloss: 0.3, size: [0.15, 0.105, 0.002], flat: true, tint: [0.85, 0.83, 0.78], draw: (tint) => joined([box(0.15, 0.105, 0.0012, tint), box(0.136, 0.091, 0.0006, [0.3, 0.42, 0.46], 0, 0, 0.0009), box(0.136, 0.034, 0.0006, [0.33, 0.35, 0.2], 0, -0.0285, 0.0012), box(0.03, 0.042, 0.0006, [0.55, 0.3, 0.2], -0.02, -0.008, 0.0015), box(0.017, 0.032, 0.0006, [0.16, 0.18, 0.25], 0.03, -0.011, 0.0015)]) },
  notebook: { grip: 'sheet', gloss: 0.7, size: [0.15, 0.21, 0.014], flat: true, tint: [0.42, 0.13, 0.1], draw: bound(0.15, 0.21, 0.014) },
  folder: { grip: 'sheet', gloss: 0.75, size: [0.23, 0.31, 0.01], flat: true, tint: [0.62, 0.47, 0.26], draw: bound(0.23, 0.31, 0.01) },
  tablet: { grip: 'sheet', gloss: 0.2, size: [0.25, 0.175, 0.008], flat: true, tint: [0.06, 0.065, 0.07], draw: (tint) => joined([box(0.25, 0.175, 0.0075, tint), box(0.234, 0.159, 0.0006, [0.52, 0.58, 0.6], 0, 0, 0.004), box(0.09, 0.012, 0.0006, INK, -0.055, 0.055, 0.0045), ...[0, 1, 2, 3].flatMap((i) => [box(0.014, 0.014, 0.0006, i < 2 ? [0.1, 0.42, 0.36] : [0.75, 0.78, 0.78], -0.094, 0.028 - i * 0.026, 0.0045), box(0.11 + 0.03 * (i % 2), 0.006, 0.0006, [0.2, 0.23, 0.26], -0.02 + 0.015 * (i % 2), 0.028 - i * 0.026, 0.0045)])]) },
  glass: { grip: 'cup', gloss: 0.06, size: [0.07, 0.11, 0.07], stands: 0.055, tint: [0.55, 0.63, 0.62], draw: turnedOn([[0, 0], [0.03, 0], [0.036, 0.11], [0.034, 0.11], [0.029, 0.006], [0, 0.006]], 0.055) },
  jar: { grip: 'cup', gloss: 0.12, size: [0.085, 0.13, 0.085], stands: 0.06, tint: [0.62, 0.42, 0.16], draw: turnedOn([[0, 0], [0.04, 0], [0.0425, 0.006], [0.0425, 0.092], [0.034, 0.106], [0, 0.107]], 0.06, () => [{ geometry: new CylinderGeometry(0.037, 0.037, 0.022, 20), color: [0.55, 0.52, 0.42], at: moved(0, 0.056, 0) }, box(0.05, 0.036, 0.002, PAGE, 0, -0.01, 0.0425)]) },
  tin: { grip: 'cup', gloss: 0.3, size: [0.09, 0.1, 0.09], stands: 0.048, tint: [0.2, 0.32, 0.36], draw: turnedOn([[0, 0], [0.043, 0], [0.045, 0.003], [0.045, 0.078], [0.047, 0.079], [0.047, 0.098], [0, 0.1]], 0.048, () => [box(0.05, 0.03, 0.002, [0.75, 0.62, 0.35], 0, -0.01, 0.045)]) },
  bowl: { grip: 'cup', gloss: 0.28, size: [0.17, 0.075, 0.17], stands: 0.05, tint: [0.62, 0.56, 0.45], draw: turnedOn([[0, 0], [0.035, 0], [0.04, 0.008], [0.075, 0.045], [0.085, 0.075], [0.081, 0.075], [0.07, 0.048], [0.03, 0.014], [0, 0.012]], 0.05, () => [{ geometry: lathe([[0.071, 0.002], [0, 0.006]]), color: [0.5, 0.3, 0.12] }]) },
  plate: { grip: 'cup', gloss: 0.25, size: [0.24, 0.022, 0.24], stands: 0.014, tint: [0.74, 0.73, 0.68], draw: turnedOn([[0, 0], [0.07, 0], [0.12, 0.018], [0.12, 0.022], [0.07, 0.006], [0, 0.006]], 0.014, () => [{ geometry: lathe([[0.05, 0.006], [0.046, 0.025], [0, 0.034]]), color: [0.56, 0.36, 0.16] }]) },
  pot: { grip: 'cup', gloss: 0.6, size: [0.13, 0.24, 0.13], stands: 0.05, tint: [0.52, 0.25, 0.15], draw: turnedOn([[0, 0], [0.043, 0], [0.058, 0.09], [0.063, 0.09], [0.063, 0.108], [0.055, 0.108], [0.053, 0.095], [0, 0.095]], 0.05, () => Array.from({ length: 9 }, (_, i): Piece => ({ geometry: new BoxGeometry(0.018, 0.11 + 0.012 * (i % 3), 0.003), color: [0.12 + 0.02 * (i % 3), 0.3 + 0.03 * (i % 2), 0.11], at: new Matrix4().makeRotationY(i * 2.4).multiply(new Matrix4().makeRotationX(0.32 + 0.1 * (i % 3))).multiply(new Matrix4().makeTranslation(0, 0.1, 0)).premultiply(new Matrix4().makeTranslation(0, 0.045, 0)) }))) },
  casserole: { grip: 'box', gloss: 0.3, size: [0.3, 0.16, 0.24], stands: 0.07, tint: [0.42, 0.07, 0.05], draw: turnedOn([[0, 0], [0.1, 0], [0.112, 0.012], [0.118, 0.1], [0.123, 0.102], [0.12, 0.11], [0.07, 0.13], [0, 0.136]], 0.07, () => [{ geometry: new CylinderGeometry(0.017, 0.013, 0.02, 14), color: METAL, at: moved(0, 0.076, 0) }, ...[-1, 1].map((s): Piece => ({ geometry: new TorusGeometry(0.024, 0.006, 8, 14, Math.PI), color: [0.3, 0.05, 0.04], at: moved(s * 0.116, 0.02, 0, 'z', -s * Math.PI / 2).multiply(new Matrix4().makeRotationY(Math.PI / 2)) }))]) },
  box: { grip: 'box', gloss: 0.85, size: [0.36, 0.24, 0.28], stands: 0.12, tint: [0.5, 0.36, 0.21], draw: (tint) => joined([box(0.36, 0.24, 0.28, tint), box(0.052, 0.002, 0.281, darker(tint, 0.72), 0, 0.12, 0), box(0.12, 0.07, 0.002, PAGE, 0.08, 0.02, 0.141)]) },
  parcel: { grip: 'box', gloss: 0.8, size: [0.3, 0.12, 0.22], stands: 0.06, tint: [0.47, 0.35, 0.22], draw: (tint) => joined([box(0.3, 0.12, 0.22, tint), box(0.301, 0.121, 0.012, [0.72, 0.68, 0.56]), box(0.012, 0.121, 0.221, [0.72, 0.68, 0.56]), box(0.09, 0.002, 0.06, PAGE, 0.07, 0.0605, 0.055)]) },
  basket: { grip: 'box', gloss: 0.9, size: [0.34, 0.2, 0.26], stands: 0.1, tint: [0.44, 0.29, 0.15], draw: (tint) => joined([box(0.34, 0.012, 0.26, darker(tint), 0, -0.094, 0), ...[0, 1, 2, 3, 4].flatMap((i): Piece[] => { const y = -0.07 + i * 0.038, c = i % 2 ? tint : darker(tint, 0.8); return [box(0.34, 0.034, 0.01, c, 0, y, 0.125), box(0.34, 0.034, 0.01, c, 0, y, -0.125), box(0.01, 0.034, 0.24, c, 0.165, y, 0), box(0.01, 0.034, 0.24, c, -0.165, y, 0)]; }), box(0.3, 0.05, 0.22, [0.66, 0.62, 0.54], 0, 0.06, 0)]) },
  cloth: { grip: 'cup', gloss: 0.95, size: [0.2, 0.05, 0.15], stands: 0.025, tint: [0.36, 0.46, 0.5], draw: (tint) => joined([0, 1, 2].map((i) => box(0.2 - i * 0.006, 0.0155, 0.15 - i * 0.006, i % 2 ? darker(tint, 0.85) : tint, i * 0.002, -0.017 + i * 0.0165, 0))) },
  tool: { grip: 'stick', gloss: 0.35, size: [0.035, 0.24, 0.035], flat: true, tint: [0.55, 0.14, 0.09], draw: (tint) => joined([{ geometry: new CylinderGeometry(0.014, 0.016, 0.1, 12), color: tint, at: moved(0, -0.03, 0) }, { geometry: new CylinderGeometry(0.0035, 0.0035, 0.12, 8), color: METAL, at: moved(0, 0.08, 0) }, box(0.011, 0.012, 0.002, METAL, 0, 0.143, 0)]) },
  key: { grip: 'stick', gloss: 0.3, size: [0.05, 0.09, 0.008], flat: true, tint: [0.55, 0.42, 0.18], draw: (tint) => joined([{ geometry: new TorusGeometry(0.016, 0.0032, 8, 18), color: METAL, at: moved(0, -0.012, 0) }, box(0.007, 0.052, 0.0025, tint, 0.006, 0.036, 0), box(0.014, 0.008, 0.0025, tint, 0.011, 0.056, 0), box(0.026, 0.04, 0.004, [0.5, 0.16, 0.1], -0.012, -0.048, 0)]) },
  cable: { grip: 'stick', gloss: 0.6, size: [0.12, 0.12, 0.02], flat: true, tint: [0.08, 0.085, 0.09], draw: (tint) => joined([0, 1, 2].map((i): Piece => ({ geometry: new TorusGeometry(0.052 - i * 0.004, 0.0035, 6, 26), color: tint, at: moved(i * 0.003, 0.03, (i - 1) * 0.006) })).concat([box(0.014, 0.024, 0.008, [0.6, 0.6, 0.58], 0.05, -0.012, 0)])) },
  device: { grip: 'cup', gloss: 0.4, size: [0.12, 0.034, 0.09], stands: 0.017, tint: [0.09, 0.095, 0.1], draw: (tint) => joined([box(0.12, 0.034, 0.09, tint), box(0.006, 0.006, 0.002, [0.1, 0.62, 0.5], -0.045, 0, 0.0455), ...[0, 1, 2].map((i) => box(0.013, 0.01, 0.002, [0.02, 0.02, 0.02], 0.01 + i * 0.019, -0.002, 0.0455))]) },
  toy: { grip: 'cup', gloss: 0.7, size: [0.1, 0.09, 0.07], stands: 0.04, tint: [0.56, 0.4, 0.18], draw: (tint) => joined([box(0.09, 0.034, 0.05, tint, 0, -0.008, 0), box(0.044, 0.03, 0.046, [0.6, 0.2, 0.13], -0.014, 0.023, 0), ...[-1, 1].flatMap((x) => [-1, 1].map((z): Piece => ({ geometry: new CylinderGeometry(0.015, 0.015, 0.009, 16), color: INK, at: moved(x * 0.027, -0.025, z * 0.028, 'x', Math.PI / 2) })))]) },
  fruit: { grip: 'cup', gloss: 0.45, size: [0.075, 0.08, 0.075], stands: 0.035, tint: [0.6, 0.25, 0.08], draw: turnedOn([[0, 0.004], [0.016, 0], [0.033, 0.018], [0.037, 0.038], [0.031, 0.058], [0.014, 0.068], [0, 0.063]], 0.035, () => [{ geometry: new CylinderGeometry(0.0018, 0.0022, 0.018, 6), color: [0.2, 0.13, 0.06], at: moved(0.002, 0.035, 0, 'z', -0.2) }]) },
};
export const gripOf = (like: Like): Grip => DRAWN[like].grip;
export const sizeOf = (like: Like): Vec3 => DRAWN[like].size;
/** Where the middle of a thing is that lies or stands on a top. */
export const restOf = (like: Like, [x, y, z]: Readonly<Vec3>): Vec3 => { const { flat, stands = 0, size } = DRAWN[like]; return [x, y + (flat ? size[2] / 2 + 0.002 : stands), z]; };
const linear = (hex: string): Rgb => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 2.2) as unknown as Rgb; };

/** What the figures of a home have in their hands. */
export class Props implements Disposable {
  private readonly scope = new ResourceScope();
  private readonly drawings = new Map<string, BufferGeometry>();
  private readonly made = new Map<string, readonly [Material, Material]>();
  constructor(private readonly materials: HomeMaterials, private readonly features: TierFeatures, private readonly lights: readonly [LightsNode, LightsNode]) {}

  /** A thing for one pair of hands, in its own color or another, or with one of the home's pictures on it. */
  make(like: Like, color?: string, print?: PlacedPrint | null): Prop {
    const { gloss, draw, tint, size } = DRAWN[like], name = `${like}${color ?? ''}`;
    let drawing = this.drawings.get(name);
    if (print) {
      const high = 0.3 / Math.max(1, print.aspect), sheet = new PlaneGeometry(high * print.aspect, high), uv = sheet.getAttribute('uv');
      for (let i = 0; i < uv.count; i++) uv.setXY(i, ...inAtlas(print, uv.getX(i), uv.getY(i)));
      sheet.setAttribute('color', new BufferAttribute(new Float32Array(uv.count * 3).fill(1), 3));
      drawing = this.scope.own(sheet);
    } else if (!drawing) { drawing = this.scope.own(draw(color ? linear(color) : tint)); this.drawings.set(name, drawing); }
    return new Prop(like, drawing, this.materialOf(print ? 'print' : 'plain', print ? 0.85 : gloss), print ? [drawing.boundingBox?.max.x ?? 0.15, 0.15, 0] : size);
  }
  private materialOf(kind: 'plain' | 'print', roughness: number): readonly [Material, Material] {
    const key = `${kind}${roughness}`;
    let made = this.made.get(key);
    if (made) return made;
    const source = new MeshStandardMaterial({ vertexColors: kind === 'plain', roughness, side: kind === 'print' ? DoubleSide : FrontSide });
    source.name = `held:${kind}`;
    made = [false, true].map((open, i) => { const m = this.scope.own(modelMaterial(source, this.materials, this.features, this.lights[i as 0 | 1], open)); if (kind === 'print') m.colorNode = this.materials.picture() as unknown as typeof m.colorNode; return m; }) as unknown as [Material, Material];
    source.dispose(); this.made.set(key, made);
    return made;
  }
  dispose(): void { this.scope.dispose(); }
}

/** Seconds in which a thing comes from where it lay into a hand, or out of it. */
const PASSES = 0.28;
export class Prop implements Disposable {
  readonly mesh: Mesh;
  readonly grip: Grip;
  private readonly paint = new InstancedBufferAttribute(new Uint8Array([128, 128, 128, 0]), 4, true);
  private readonly axes = [new Vector3(), new Vector3(), new Vector3()] as const;
  /** Where it was when it changed hands, and how far it has come from there. */
  private readonly from = { at: new Vector3(), turn: new Quaternion() };
  private readonly now = { at: new Vector3(), turn: new Quaternion() };
  private passed = 1;

  constructor(readonly like: Like, drawing: BufferGeometry, readonly materials: readonly [Material, Material], readonly size: Readonly<Vec3>) {
    const geometry = new BufferGeometry();
    for (const [name, attribute] of Object.entries(drawing.attributes)) geometry.setAttribute(name, attribute);
    if (drawing.index) geometry.setIndex(drawing.index);
    geometry.setAttribute('paint', this.paint);
    geometry.boundingSphere = (drawing.computeBoundingSphere(), drawing.boundingSphere!.clone());
    this.grip = DRAWN[like].grip;
    this.mesh = new Mesh(geometry, materials[0]);
    this.mesh.name = `held:${like}`; this.mesh.receiveShadow = true; this.mesh.matrixAutoUpdate = false;
  }

  light(zone: number): void { this.paint.setW(0, (64 + zone) / 255); this.paint.needsUpdate = true; }
  get at(): Vec3 { return this.now.at.toArray() as Vec3; }
  /** From now on it is somewhere else: it goes there from where it is. */
  pass(): void { this.from.at.copy(this.now.at); this.from.turn.copy(this.now.turn); this.passed = 0; }

  /** Lies on a top, turned to whoever reads it. */
  rest(at: Readonly<Vec3>, yaw: number, lift: number, seconds: number): void {
    const s = Math.sin(yaw), c = Math.cos(yaw);
    if (DRAWN[this.like].flat) this.put(at, [c, 0, -s], [-s, 0, -c], [0, 1, 0], lift, seconds); else this.put(at, [c, 0, -s], [0, 1, 0], [s, 0, c], lift, seconds);
  }

  /** Puts it where the hands are. `lift`: metres that the storey stands above its place. */
  follow(figure: Figure, lift: number, seconds = 1): void {
    const { rig, walker } = figure, { like, grip } = this, right = ARMS[1].end, along = turned(rig.turn(right), [1, 0, 0]), inside = turned(rig.turn(right), [0, 1, 0]), s = Math.sin(walker.yaw), c = Math.cos(walker.yaw);
    let at: Vec3, x: Vec3, y: Vec3, z: Vec3;
    if (grip === 'box') {
      at = plus(plus(rig.point(ARMS[0].end, [0.07, 0.02, 0]), rig.point(right, [0.07, 0.02, 0])), [0, 0, 0]); at = [at[0] / 2, at[1] / 2, at[2] / 2];
      x = [c, 0, -s]; y = [0, 1, 0]; z = [s, 0, c];
    } else if (like === 'phone' && !figure.bears) { at = rig.point(right, [0.088, 0.028, 0]); y = along; z = inside; x = cross(y, z); }
    else if (like === 'paper' && !figure.bears) {
      // By its lower edge in the left hand, with its lines to whoever holds it.
      const left = rig.point(ARMS[0].end, [0.105, 0.012, 0]);
      const to = minus(figure.eye, left); z = unit([to[0], to[1] * 0.55, to[2]]); y = unit(minus([0, 1, 0], [z[0] * z[1], z[1] * z[1], z[2] * z[1]])); x = cross(y, z); at = plus(plus(left, y, 0.1), [-c * 0.055, 0, s * 0.055]);
    } else if (grip === 'sheet') {
      const eye = figure.eye, both = !figure.bears || figure.shows;
      if (both) { const a = rig.point(ARMS[0].end, [0.1, 0.03, 0]), b = rig.point(right, [0.1, 0.03, 0]); at = plus(plus(b, minus(a, b), 0.5), [0, 0.035, 0]); x = unit(minus(b, a)); z = unit(plus(unit(minus(eye, at)), figure.shows && figure.meets ? unit(minus(figure.meets, at)) : [0, 0, 0], 1.6)); }
      // In one hand it is held by its lower edge, the thumb on it.
      else { at = plus(plus(rig.point(right, [0.105, 0.03, 0]), [c, 0, -s], this.size[0] * 0.18), [0, 1, 0], this.size[1] * 0.26); z = unit(plus(unit(minus(eye, at)), [0, 1, 0], 0.35)); x = [-c, 0, s]; }
      // Looked at from its reader, left is left.
      y = unit(cross(z, x)); x = cross(y, z);
    } else if (grip === 'stick' && like !== 'can') { at = rig.point(right, [0.078, 0.03, 0]); y = unit(plus(turned(rig.turn(right), [0, 0, 1]), [0, 1, 0], 0.4)); if (y[1] < 0) y = [-y[0], -y[1], -y[2]]; x = unit(cross(y, inside)); z = cross(x, y); }
    else {
      const face = rig.place(5), cup = like !== 'can', tip = like === 'mug' && figure.act === 'drink' ? Math.max(0, rig.place(right)[1] - face[1] + 0.13) * 5 : figure.act === 'water' ? 0.75 : 0, tilt = Math.min(0.9, tip);
      at = rig.point(right, like === 'mug' ? [0.075, 0.048, 0.01] : cup ? [0.075, 0.03 + this.size[0] * (this.size[0] > 0.12 ? 0.3 : 0.5), 0.01] : [0.075, 0.03, 0]);
      const ahead: Vec3 = cup ? [-s, 0, -c] : [s, 0, c], up: Vec3 = [ahead[0] * Math.sin(tilt), Math.cos(tilt), ahead[2] * Math.sin(tilt)];
      z = cup ? [s, 0, c] : ahead; z = unit(minus(z, plus([0, 0, 0], up, z[0] * up[0] + z[1] * up[1] + z[2] * up[2]))); y = up; x = cross(y, z);
    }
    this.put(at, x, y, z, lift, seconds);
  }
  private put(at: Readonly<Vec3>, x: Readonly<Vec3>, y: Readonly<Vec3>, z: Readonly<Vec3>, lift: number, seconds: number): void {
    const [ax, ay, az] = this.axes, { matrix } = this.mesh, { now, from } = this;
    now.turn.setFromRotationMatrix(matrix.makeBasis(ax.set(...x), ay.set(...y), az.set(...z))); now.at.set(...at);
    if (this.passed < 1) { this.passed = Math.min(1, this.passed + seconds / PASSES); const k = this.passed * this.passed * (3 - 2 * this.passed); now.at.lerpVectors(from.at, now.at, k); now.turn.slerpQuaternions(from.turn, now.turn, k); }
    matrix.makeRotationFromQuaternion(now.turn).setPosition(now.at.x, now.at.y + lift, now.at.z);
    this.mesh.matrixWorldNeedsUpdate = true;
  }
  dispose(): void { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); }
}

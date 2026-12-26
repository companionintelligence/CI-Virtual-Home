import type { Brush, MeshBuilder, Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { blend } from '../../../house/surfaces';
import type { Piece } from '../../kit';
import { between, pickOf, skin } from './shapes';

export const glaze = (color: string): Surface => ({ finish: 'ceramic', color });

/** `turned` shows its underside too. */
export const plate = (b: MeshBuilder, brush: Brush, at: Vec3, r: number, segments = 22, turned = false): void =>
  b.lathe(brush, at, [...(turned ? [[0, 0.002], [r * 0.56, 0]] as const : [[r * 0.56, 0]] as const), [r, 0.0175], [r * 0.965, 0.0195], [r * 0.64, 0.0078], [0, 0.0065]], segments, 50);
export const bowl = (b: MeshBuilder, brush: Brush, at: Vec3, r: number, h: number, segments = r < 0.08 ? 16 : 28): void =>
  b.lathe(brush, at, [[r * 0.42, 0], [r * 0.74, h * 0.3], [r * 0.94, h * 0.68], [r, h * 0.98], [r - 0.003, h], [r * 0.76, h * 0.42], [0, h * 0.13]], segments, 55);
/** A mug or cup with its handle toward `turn` degrees. */
export function mug(b: MeshBuilder, brush: Brush, at: Vec3, r: number, h: number, turn = 0, drink?: Brush): void {
  b.place(at, turn, () => {
    b.lathe(brush, [0, 0, 0], [[r * 0.84, 0], [r, 0.007], [r, h - 0.001], [r - 0.002, h], [r - 0.004, h * (drink ? 0.5 : 0.1)]], 14, 50);
    b.lathe(drink ?? brush, [0, 0, 0], [[r - 0.003, h * (drink ? 0.8 : 0.1)], [0, h * (drink ? 0.8 : 0.08)]], 14);
    b.tube(brush, [[r - 0.002, h * 0.82, 0], [r + h * 0.24, h * 0.8, 0], [r + h * 0.31, h * 0.5, 0], [r + h * 0.2, h * 0.24, 0], [r - 0.002, h * 0.2, 0]], 0.0045, { segments: 5, smooth: 2, caps: false });
    if (drink) b.mark('cup', drink.batch.zone, [0, h * 0.82, 0], r * 2);
  });
}
/** A tumbler of clear glass with a thick base. */
export function tumbler(p: Piece, at: Vec3, r = 0.036, h = 0.095, tint = '#dfe9e6'): void {
  p.b.lathe(p.paint({ finish: 'steel', color: tint }, 'glass'), at, [[0, 0.001], [r * 0.84, 0.001], [r, h], [r - 0.002, h], [r * 0.83, 0.011], [0, 0.01]], 19, 40);
}
/** Crockery behind glass or at the back of a shelf, told by its outline alone. */
export function farMug(b: MeshBuilder, brush: Brush, at: Vec3, r: number, h: number, turn: number): void {
  b.place(at, turn, () => {
    b.lathe(brush, [0, 0, 0], [[r * 0.88, 0], [r, 0.008], [r, h], [r - 0.004, h * 0.99], [r - 0.005, h * 0.55]], 10, 50);
    b.tube(brush, [[r - 0.002, h * 0.8, 0], [r + h * 0.28, h * 0.7, 0], [r + h * 0.25, h * 0.32, 0], [r - 0.002, h * 0.2, 0]], 0.0045, { segments: 5, caps: false });
  });
}
export const farTumbler = (p: Piece, at: Vec3, r: number, h: number): void => p.b.lathe(p.paint({ finish: 'steel', color: '#dfe9e6' }, 'glass'), at, [[0, 0.003], [r * 0.84, 0.002], [r, h]], 10, 40);
/** `count` of them, one in another. */
export function farBowl(b: MeshBuilder, brush: Brush, [x, y, z]: Vec3, r: number, h: number, count = 1): void {
  for (let i = 0; i < count; i++) b.lathe(brush, [x, y + i * h * 0.36, z], [...(i === 0 ? [[r * 0.42, 0]] as const : []), [r * 0.8, h * 0.4], [r, h], ...(i === count - 1 ? [[r - 0.004, h * 0.98], [r * 0.7, h * 0.4]] as const : [])], 12, 50);
}
/** A round bottle: body, shoulder, neck and lip. */
export function bottle(b: MeshBuilder, brush: Brush, at: Vec3, r: number, h: number, neck = 0.4, segments = 14): void {
  const s = h * (1 - neck), n = Math.min(0.015, r * 0.42);
  b.lathe(brush, at, [[r * 0.9, 0], [r, r * 0.12], [r, s * 0.94], [r * 0.86, s + r * 0.3], [n * 1.1, s + r * 1.05], [n, h - 0.014], [n * 1.18, h - 0.012], [n * 1.18, h], [0, h]], segments, 50);
}
/** A jar with a band under its lid. */
export function jar(b: MeshBuilder, body: Brush, lid: Brush, at: Vec3, r: number, h: number, segments = 17): void {
  const [x, y, z] = at;
  b.lathe(body, at, [[r * 0.92, 0], [r, 0.01], [r, h - 0.027], [r * 0.95, h - 0.017]], segments, 50);
  b.lathe(lid, [x, y + h - 0.017, z], [[r * 1.02, 0], [r * 1.02, 0.015], [r * 0.98, 0.019], [0, 0.02]], segments, 50);
  b.lathe(lid, [x, y + h + 0.002, z], [[0.006, 0], [0.0125, 0.012], [0.0115, 0.02], [0, 0.023]], segments / 2, 60);
}

/** A thin tool seen from above: stations along -Z of [distance, half width, height], a couple of millimetres thick. */
function tool(b: MeshBuilder, brush: Brush, stations: readonly Vec3[], thick = 0.0024): void {
  const n = 6;
  skin(b, brush, n / b.quality, stations.length + 2, (u, j) => {
    const end = j === 0 || j === stations.length + 1, [z, half, y] = stations[Math.min(stations.length - 1, Math.max(0, j - 1))]!, a = -(Math.round(u * n) % n) / n * 2 * Math.PI;
    return [half * Math.cos(a) * (end ? 0 : 1) * (Math.abs(Math.cos(a)) < 0.9 ? 1.16 : 1), y + thick / 2 + Math.sin(a) * thick / 2 * (end ? 0 : 1), -z];
  });
}
/** Cutlery lies on y = 0 with its handle toward +Z and its middle on z = 0. */
export function cutlery(b: MeshBuilder, brush: Brush, kind: 'knife' | 'fork' | 'spoon', [x, y, z]: Vec3, turn = 0, long = 0.21): void {
  b.place([x, y, z], turn, () => b.place([0, 0, long / 2], 0, () => {
    if (kind === 'knife') tool(b, brush, [[0, 0.0045, 0], [0.0025, 0.008, 0], [0.008, 0.0095, 0], [long * 0.4, 0.0062, 0.001], [long * 0.45, 0.0088, 0.001], [long * 0.8, 0.0098, 0], [long * 0.92, 0.0088, 0], [long * 0.975, 0.0058, 0], [long, 0.0015, 0]], 0.003);
    else {
      tool(b, brush, kind === 'spoon'
        ? [[0, 0.005, 0], [0.0025, 0.0088, 0.0003], [0.008, 0.0105, 0.0005], [long * 0.35, 0.0045, 0.003], [long * 0.64, 0.0034, 0.0075], [long * 0.7, 0.0055, 0.0066]]
        : [[0, 0.007, 0], [0.004, 0.0105, 0.0005], [long * 0.35, 0.0045, 0.003], [long * 0.64, 0.0035, 0.007], [long * 0.7, 0.011, 0.004], [long * 0.77, 0.0125, 0.0015]]);
      // The bowl of a spoon: an egg whose rim stands a little over the table and whose middle lies on it.
      if (kind === 'spoon') b.grid(brush, 18, 4, (u, v) => { const a = u * 2 * Math.PI, r = 1 - v, c = Math.cos(a), s = Math.sin(a), half = 0.0208 * (1 + 0.13 * s); return [c * half * r, 0.0012 + 0.0066 * Math.pow(r, 2.2), -long * 0.84 - s * long * 0.16 * r]; });
      if (kind === 'fork') for (const s of [-1.5, -0.5, 0.5, 1.5]) b.tube(brush, [[s * 0.0068, 0.0028, -long * 0.76], [s * 0.0066, 0.0025, -long * 0.88], [s * 0.0062, 0.006, -long]], 0.0015, { segments: 5, caps: false, taper: (t) => 1 - 0.45 * t });
    }
  }));
}
/** A napkin folded in half lengthways. */
export function napkin(b: MeshBuilder, brush: Brush, [x, y, z]: Vec3, w: number, d: number, turn = 0): void {
  b.place([x, y, z], turn, () => { for (const [i, k] of [1, 0.965].entries()) b.box(brush, [-w / 2, i * 0.0035, -d / 2 + (1 - k) * 0.12], [w / 2 * k, i * 0.0035 + 0.003, d / 2 * k], { bevel: 0.0014, bake: false, occlude: false, skip: ['B'] }); });
}

const FRUIT: readonly { color: string; r: number; squash: number; finish: 'wax' | 'leather' }[] = [
  { color: '#b3372b', r: 0.037, squash: 0.92, finish: 'wax' }, { color: '#d08a2a', r: 0.036, squash: 0.96, finish: 'leather' }, { color: '#8a9a3a', r: 0.036, squash: 0.92, finish: 'wax' }, { color: '#d3b233', r: 0.029, squash: 1.12, finish: 'wax' }, { color: '#cf6a26', r: 0.035, squash: 0.97, finish: 'leather' },
];
/** Half the outline of an apple from below its widest to the dimple of its stalk, as shares of its size. */
const ROUND: readonly Vec2[] = [[0.7, -0.7], [0.88, -0.46], [0.985, -0.1], [0.97, 0.24], [0.86, 0.56], [0.67, 0.81], [0.44, 0.93], [0.24, 0.92], [0.08, 0.82], [0, 0.76]];
/** Fruit heaped into a `bowl` standing at `at`, `r` being a little less than its radius and `h` its height: a ring that rests on its sloping side, and some on top. */
export function fruits(p: Piece, [x, y, z]: Vec3, r: number, count = 6, h = r * 0.5): void {
  const { b } = p, stalk = p.paint({ finish: 'oak', color: '#4a3524' }), around = Math.min(count - 1, 5), first = between(p, 0, 6), mix = [pickOf(FRUIT, p.random()), pickOf(FRUIT, p.random()), pickOf(FRUIT, p.random())];
  for (let i = 0; i < count; i++) {
    const kind = mix[i % 3]!, upper = i >= around, a = first + i / around * 2 * Math.PI, slope = h * 0.36 / r, ring = Math.max(0, r * 0.95 - kind.r * 1.22), far = upper ? r * 0.12 * (i - around) : ring, size = kind.r * between(p, 0.93, 1.05), at: Vec3 = [x + Math.cos(a) * far, y + h * 0.13 + slope * ring + size * (upper ? 2.25 : 1.03), z + Math.sin(a) * far];
    const skinned = p.paint({ finish: kind.finish, color: blend(kind.color, '#6d6a20', p.random() * 0.12) });
    b.place(at, between(p, 0, 360), () => { if (b.quality < 0.75 || kind.squash > 1) b.ellipsoid(skinned, [0, 0, 0], [size, size * kind.squash, size], { segments: 16, from: upper ? 0 : 0.2 }); else b.lathe(skinned, [0, 0, 0], ROUND.map(([q, h]): Vec2 => [q * size, h * size * kind.squash]), 18, 75); if (kind.squash < 1 && (upper || i === 0)) b.tube(stalk, [[0, size * kind.squash * 0.72, 0], [0.003, size * kind.squash + 0.012, 0.002]], 0.0015, { segments: 5, caps: false }); }, { pitch: between(p, -35, 35), roll: between(p, -35, 35) });
  }
}

/** A wooden spoon from `foot` to its bowl at `head`. */
export function woodenSpoon(b: MeshBuilder, brush: Brush, foot: Vec3, head: Vec3, wide = 0.022, turn = 0): void {
  b.along(foot, head, (l) => b.place([0, 0, 0], turn, () => {
    b.tube(brush, [[0, 0, 0], [0, l - wide * 2, 0]], 0.0052, { segments: 6, taper: (t) => 1.1 - 0.2 * t });
    b.ellipsoid(brush, [0, l - wide * 1.25, 0], [wide, wide * 1.35, 0.0055], { segments: 8 });
  }));
}

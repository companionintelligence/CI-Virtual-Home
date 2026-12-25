import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { hedgeAlong, plantOf, SPECIES, type SpeciesName } from '../../foliage/species';
import { distance, type Way } from '../../coast/shape';
import { PlaneNoise } from '../../noise';
import type { HomeSpec, Rect } from '../../schema/HomeSpec';
import type { Build } from './kit';

type Growing = HomeSpec['planting'][number];
type InBed = HomeSpec['beds'][number]['plants'][number];
/** Usual height of what is not a species. */
const HEIGHTS = { hedge: 1.6, grass: 0.55, boulder: 0.8 } as const;
/** Clumps of grass to a square metre that hide the soil. */
const CLOSED = 12;
/** How far the edges of a boulder have weathered back, as a share of its size. */
const WORN = 0.055;
const spacing = (kind: string, height: number): number => (kind === 'boulder' ? height * 1.3 : kind in SPECIES ? SPECIES[kind as SpeciesName].spread * height / SPECIES[kind as SpeciesName].height * 0.8 : 0.5);

/** What stands where, found by the square of 3 m it is in. */
class Taken {
  private readonly cells = new Map<number, Vec2[]>();
  add(p: Vec2): void { const key = Math.floor(p[0] / 3) * 4096 + Math.floor(p[1] / 3), cell = this.cells.get(key); if (cell) cell.push(p); else this.cells.set(key, [p]); }
  /** Metres to the next plant; anything over 3 m is Infinity. */
  room([x, z]: Vec2): number {
    let least = Infinity;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of this.cells.get((Math.floor(x / 3) + i) * 4096 + Math.floor(z / 3) + j) ?? []) least = Math.min(least, Math.hypot(x - q[0], z - q[1]));
    return least;
  }
}

/** Places spread evenly but not in rows: each is the farthest of a few tries from those before it. */
function scatter(random: () => number, count: number, spot: () => Vec2 | null, taken: Taken, apart: number): Vec2[] {
  const out: Vec2[] = [];
  for (let i = 0; i < count; i++) {
    let best: Vec2 | null = null, far = apart * 0.55;
    for (let k = 0; k < 10; k++) {
      const p = spot();
      if (!p) continue;
      const near = taken.room(p) * (0.75 + random() * 0.5);
      if (near > far) { best = p; far = near > apart * 1.6 ? apart * (1 + random() * 0.6) : near; }
    }
    if (best) { out.push(best); taken.add(best); }
  }
  return out;
}

/** Trees, drifts of plants, hedges, fields of blades and boulders on the open ground. Fields leave out the `bare` places. */
export function plantOut(h: Build, list: readonly Growing[], covers: (x: number, z: number) => boolean, bare: Vec2[][], view: (x: number, z: number) => boolean): void {
  const taken = new Taken();
  list.forEach((item, i) => {
    const { kind, at, spread, count } = item, random = h.random(`planting:${i}`), height = item.height ?? usual(kind);
    if (kind === 'hedge') { const s = Math.sin((item.turn ?? 0) * Math.PI / 180), c = Math.cos((item.turn ?? 0) * Math.PI / 180); h.plants.push(...hedgeAlong([[at[0] - c * spread / 2, at[1] + s * spread / 2], [at[0] + c * spread / 2, at[1] - s * spread / 2]], { height, width: Math.min(1, height * 0.55), seed: h.spec.seed + i })); return; }
    if (kind === 'grass') { h.grass.push({ outline: ringOf(random, at, spread), holes: bare, height, density: Math.min(1, count / (Math.PI * spread * spread) / CLOSED), kind: 'ornamental' }); return; }
    if (count === 1) { put(h, kind, at, undefined, height, random, item.wide); taken.add(at); return; }
    const spot = (): Vec2 | null => { const a = random() * 2 * Math.PI, r = Math.sqrt(random()) * spread * (0.8 + 0.2 * Math.sin(a * 3 + i)), x = at[0] + Math.cos(a) * r, z = at[1] + Math.sin(a) * r * 0.72; return covers(x, z) || view(x, z) ? null : [x, z]; };
    for (const p of scatter(random, count, spot, taken, spacing(kind, height))) put(h, kind, p, undefined, height * (0.8 + random() * 0.38), random);
  });
}

/** Fills a bed, tall plants before short ones. */
export function plantBed(h: Build, rect: Rect, y: number, plants: readonly InBed[]): void {
  const taken = new Taken(), random = h.random(`bed:${rect.x}:${rect.z}`), clumps = new PlaneNoise(h.spec.seed + Math.round(rect.x * 7 + rect.z * 13)), order = [...plants].sort((p, q) => (q.height ?? usual(q.kind)) - (p.height ?? usual(p.kind)));
  order.forEach(({ kind, count, height = usual(kind) }, i) => {
    if (kind === 'grass') { h.grass.push({ outline: outline({ x: rect.x + 0.3, z: rect.z + 0.3, w: rect.w - 0.6, d: rect.d - 0.6 }), holes: [], y, height, density: Math.min(1, count / (rect.w * rect.d) / CLOSED), kind: 'ornamental' }); return; }
    // Each kind gathers where its own slow noise is high, so the bed reads in drifts.
    const inset = Math.min(kind === 'rosemary' ? 0.3 : 0.42, rect.d * 0.28, rect.w * 0.28), spot = (): Vec2 | null => { const x = rect.x + inset + random() * (rect.w - 2 * inset), z = rect.z + inset + random() * (rect.d - 2 * inset); return clumps.fbm(x / 2.6 + i * 9.1, z / 2.6 + i * 5.3, 2) < 0.3 + random() * 0.3 ? null : [x, z]; };
    for (const p of scatter(random, count, spot, taken, spacing(kind, height))) put(h, kind, p, y, height * (0.82 + random() * 0.34), random);
  });
}
const usual = (kind: Growing['kind']): number => (kind in HEIGHTS ? HEIGHTS[kind as keyof typeof HEIGHTS] : SPECIES[kind as SpeciesName].height);
export const outline = (r: Rect): Vec2[] => [[r.x, r.z], [r.x + r.w, r.z], [r.x + r.w, r.z + r.d], [r.x, r.z + r.d]];
/** The outline of a way. */
export function ribbon({ line, width }: Way): Vec2[] {
  const side = (s: number): Vec2[] => line.map(([x, z], i) => { const [ax, az] = line[Math.max(0, i - 1)]!, [bx, bz] = line[Math.min(line.length - 1, i + 1)]!, l = Math.hypot(bx - ax, bz - az); return [x - (bz - az) / l * s, z + (bx - ax) / l * s]; });
  return [...side(width / 2), ...side(-width / 2).reverse()];
}
const ringOf = (random: () => number, at: Vec2, spread: number): Vec2[] => Array.from({ length: 16 }, (_, i): Vec2 => { const a = i / 16 * 2 * Math.PI, r = spread * (0.78 + random() * 0.4); return [at[0] + Math.cos(a) * r, at[1] + Math.sin(a) * r]; });

function put(h: Build, kind: Growing['kind'], [x, z]: Vec2, y: number | undefined, height: number, random: () => number, wide?: number): void {
  if (kind === 'boulder') { boulder(h, [x, y ?? h.ground(x, z), z], height, random); return; }
  h.plants.push(plantOf(kind as SpeciesName, { x, z, ...(y === undefined ? {} : { y }) }, random, { height, ...(wide ? { radius: wide / 2 } : { radius: SPECIES[kind as SpeciesName].spread / 2 * height / SPECIES[kind as SpeciesName].height }) }));
}

/** A weathered stone, near half of it in the ground: a ball cut by planes at random, their edges worn round. */
function boulder({ b, outdoorZone, spec }: Build, [x, y, z]: Vec3, size: number, random: () => number): void {
  // Only from the terraces does anyone come close.
  const far = spec.terraces.every(({ rect }) => distance(rect, x, z) > 6), around = b.segments(far ? (size > 0.9 ? 12 : 9) : size > 0.7 ? 16 : 12, 7), rings = Math.round(around * 0.62), noise = new PlaneNoise(Math.floor(random() * 1e6)), planes = Array.from({ length: 12 }, () => { const a = random() * 6.283, up = random() * 1.8 - 0.7, l = Math.hypot(1, up); return [Math.cos(a) / l, up / l, Math.sin(a) / l, 0.64 + random() * 0.3] as const; });
  const [rx, ry, rz] = [size * (0.85 + random() * 0.45), size * (0.6 + random() * 0.3), size * (0.7 + random() * 0.35)], points: Vec3[] = [], faces: [number, number, number][] = [];
  for (let j = 0; j <= rings; j++) for (let i = 0; i < around; i++) {
    const a = i / around * 2 * Math.PI, e = (0.5 - j / rings * 0.78) * Math.PI, cx = Math.cos(e) * Math.cos(a), cy = Math.sin(e), cz = Math.cos(e) * Math.sin(a);
    let sum = Math.exp(-1 / WORN);
    for (const [px, py, pz, d] of planes) { const toward = cx * px + cy * py + cz * pz; if (toward > 0.3) sum += Math.exp(-d / toward / WORN); }
    const r = -WORN * Math.log(sum) * (1 + (noise.fbm(cx * 2.1 + cz + 9, cy * 2.1 + cz * 1.7 + 4, 3) - 0.5) * 0.42);
    points.push([cx * r * rx, cy * r * ry, cz * r * rz]);
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < around; i++) { const p = j * around + i, q = j * around + (i + 1) % around, s = p + around, t = q + around; if (j > 0) faces.push([p, q, s]); faces.push([q, t, s]); }
  const low = ry * 0.04, warm = ['#8d8474', '#7f786a', '#978b78'][Math.floor(random() * 3)]!;
  b.place([x, y + low, z], random() * 360, () => { b.mesh(b.batch(outdoorZone(x, z), { finish: 'rock', color: warm }), points, faces, 52); b.collider([-rx * 0.7, -0.2, -rz * 0.7], [rx * 0.7, ry * 0.7, rz * 0.7]); });
}

/** Whether a place lies between the opening viewpoint and what it looks at. */
export function between({ eye, target }: HomeSpec['viewpoint']): (x: number, z: number) => boolean {
  const dx = target[0] - eye[0], dz = target[2] - eye[2], l = Math.hypot(dx, dz) || 1;
  return (x, z) => { const t = ((x - eye[0]) * dx + (z - eye[2]) * dz) / l, off = Math.abs((x - eye[0]) * dz - (z - eye[2]) * dx) / l; return t > -1.2 && t < Math.min(5, l) && off < 0.8 + t * 0.12; };
}

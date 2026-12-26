import type { Vec2 } from '../geometry/MeshBuilder';
import { PlaneNoise } from '../noise';
import { ease } from './land';

/**
 * Table mountains and towers of rock on a plateau. Each has a wall of hard rock over an apron of rubble, a bench where a softer bed lies back, and a cap over that. Its outline is a
 * distance from its middle for every bearing, with headlands, bays and the buttresses between its joints. The grid of the far land carries the aprons; walls and tops are a mesh of
 * their own, since no grid a few dozen metres wide can hold an edge.
 */
export interface Mesa {
  x: number; z: number; /** Height of the land under its middle. */ foot: number;
  /** Heights over that: where the wall begins, where it ends, where the cap begins, and the top. */ apron: number; lip: number; bench: number; top: number;
  /** Metres from the middle to the foot of the wall, for `TURNS` bearings, and how far the apron reaches from there. */ edge: Float32Array; skirt: Float32Array;
  /** The farthest any of it reaches from its middle. */ reach: number;
}

/** Bearings of an outline. */
const TURNS = 1024;
/** Where they stand in the frame of the view: metres along it and across, half their size, how much longer than wide, and how high against the others. The first stand alone, the last close the horizon. */
const PLACES: readonly (readonly [along: number, across: number, size: number, long: number, tall: number])[] = [
  [1220, -610, 235, 1.35, 1], [1750, 700, 58, 1.1, 0.92], [2450, 300, 128, 1.25, 1.05], [2950, -420, 190, 1.5, 1.12], [1650, 2150, 300, 1.4, 1.05], [900, -2500, 380, 1.5, 1.1],
  [3900, 1500, 470, 1.7, 1.22], [4350, -1950, 600, 1.6, 1.18], [6500, -350, 880, 2, 1.36], [6700, 3200, 1250, 1.8, 1.42], [6500, -4200, 1180, 1.7, 1.46],
  [-1450, 860, 230, 1.3, 1], [-2350, -1350, 400, 1.6, 1.12], [-3400, 1900, 520, 1.5, 1.2], [-5900, 300, 1350, 1.9, 1.4], [-700, 4300, 700, 1.6, 1.25], [-1200, -5200, 900, 1.7, 1.35],
];
/** Up to which size it is a tower: all wall, without a bench. */
const TOWER = 90;
/** Shares of the height at which wall, bench and cap begin and end, and the same for a tower. */
const SHARES = { apron: 0.33, lip: 0.77, bench: 0.85 }, TOWERS = { apron: 0.36, lip: 0.93, bench: 0.95 };
/** How far headlands and bays reach, as a share of the size, and the metres between two buttresses and by how many they stand out. */
const LOBES = 0.3, CAPES = 0.17, BUTTRESS = 46, STANDS = 9;
/** Metres that the apron reaches for each of its height, at least and at most: rubble lies at about thirty degrees and flattens out. */
const SKIRT = [1.7, 2.9] as const;

/** Lays out the table mountains of a plateau before a view `to` one side. `land` is its height and `open` says whether one may stand on it there: none stands in a gorge. */
export function mesasOf(seed: number, rise: number, to: Vec2, land: (x: number, z: number) => number, open: (x: number, z: number) => boolean): Mesa[] {
  const noise = new PlaneNoise(seed + 47), at = (k: number, n: number): number => noise.value(k * 7.3 + n * 31.7 + 0.5, n * 3.1 + 0.37), side = seed % 2 === 0 ? 1 : -1, made: Mesa[] = [];
  PLACES.forEach(([along, across, size, long, tall], k) => {
    const half = size * (0.88 + 0.24 * at(k, 1));
    for (let turn = 0; turn < 9; turn++) {
      const shift = turn === 0 ? 0.1 : 0.16 + turn * 0.03, a = along * (1 + (at(k, 2 + turn) - 0.5) * 2 * shift), b = side * across + Math.hypot(along, across) * (at(k, 20 + turn) - 0.5) * 2 * shift, x = a * to[0] - b * to[1], z = a * to[1] + b * to[0], clear = half * long * 1.25 + rise;
      if (Math.hypot(x, z) - clear < 420 || ![0, 1, 2, 3, 4, 5, 6, 7].every((s) => [0.5, 1].every((r) => open(x + Math.cos(s * Math.PI / 4) * clear * r, z + Math.sin(s * Math.PI / 4) * clear * r)))) continue;
      if (made.some((m) => Math.hypot(m.x - x, m.z - z) < m.reach + clear)) continue;
      made.push(shaped(noise, k, half, long, rise * tall * (0.94 + 0.12 * at(k, 40)), x, z, land(x, z)));
      break;
    }
  });
  return made;
}

function shaped(noise: PlaneNoise, k: number, half: number, long: number, tall: number, x: number, z: number, foot: number): Mesa {
  const tower = half < TOWER, share = tower ? TOWERS : SHARES, edge = new Float32Array(TURNS), skirt = new Float32Array(TURNS), lean = k * 2.399963, off = k * 13.7, ribs = half / BUTTRESS, apron = tall * share.apron;
  let reach = 0;
  for (let i = 0; i < TURNS; i++) {
    const a = i / TURNS * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), u = Math.cos(a - lean), v = Math.sin(a - lean), oval = 1 / Math.sqrt(u * u / long + v * v * long);
    const lobe = (noise.fbm(c * 1.1 + off, s * 1.1 + 5, 2) - 0.5) * 2 * LOBES, cape = tower ? 0 : (noise.fbm(c * 3.2 + off, s * 3.2 + 15, 2) - 0.5) * 2 * CAPES;
    // Between two joints the rock is round, at the joint itself it is cut sharply inward.
    const fold = 1 - Math.abs(2 * noise.value(c * ribs + off, s * ribs + 25) - 1), fine = 1 - Math.abs(2 * noise.value(c * ribs * 2.7 + off, s * ribs * 2.7 + 35) - 1);
    edge[i] = half * oval * (1 + lobe + cape) - Math.min(half * 0.16, STANDS) * (1.7 * fold * fold * fold + 0.7 * fine * fine * fine);
    skirt[i] = apron * (SKIRT[0] + (SKIRT[1] - SKIRT[0]) * noise.fbm(c * ribs * 0.8 + off, s * ribs * 0.8 + 45, 2));
    reach = Math.max(reach, edge[i]! + skirt[i]!);
  }
  return { x, z, foot, apron, lip: tall * share.lip, bench: tall * share.bench, top: tall, edge, skirt, reach };
}

/** One of the values of an outline at a bearing. */
function read(list: Float32Array, a: number): number { const t = (a / (2 * Math.PI) + 1) % 1 * TURNS, i = Math.floor(t), s = t - i; return list[i % TURNS]! * (1 - s) + list[(i + 1) % TURNS]! * s; }

/** What a table mountain adds to the land at a place: its rubble, up to the foot of its wall and level within, or with `whole` all of it. */
function mesaAt({ edge, skirt, apron, lip, bench, top }: Mesa, dx: number, dz: number, d: number, whole: boolean): number {
  const a = Math.atan2(dz, dx), wall = read(edge, a), out = d - wall;
  if (out >= 0) { const t = out / read(skirt, a); return t >= 1 ? 0 : apron * Math.pow(1 - t, 1.55); }
  if (!whole) return apron;
  const back = Math.max(6, wall * 0.13), h = out > -back ? lip + (bench - lip) * -out / back : top;
  return apron + (h - apron) * ease(0, 3, -out);
}
/** Adds up what table mountains bring to a place. Nearly every place lies outside of nearly all of them, which their size tells at once. */
function over(mesas: readonly Mesa[], x: number, z: number, y: number, each: (m: Mesa, dx: number, dz: number, d: number) => number): number {
  for (let k = 0; k < mesas.length; k++) {
    const m = mesas[k]!, dx = x - m.x, dz = z - m.z, { reach } = m;
    if (dx >= reach || dx <= -reach || dz >= reach || dz <= -reach) continue;
    const d = Math.sqrt(dx * dx + dz * dz);
    if (d < reach) y += each(m, dx, dz, d);
  }
  return y;
}
const rubble = (m: Mesa, dx: number, dz: number, d: number): number => mesaAt(m, dx, dz, d, false), rock = (m: Mesa, dx: number, dz: number, d: number): number => { const all = mesaAt(m, dx, dz, d, true); return all - mesaAt(m, dx, dz, d, false); };
/** The land with the rubble of its table mountains, from its height `y` without them. */
export const rubbleOver = (mesas: readonly Mesa[], x: number, z: number, y: number): number => over(mesas, x, z, y, rubble);
/** How high the rock of table mountains stands over their rubble at a place. */
export const rockOver = (mesas: readonly Mesa[], x: number, z: number): number => over(mesas, x, z, 0, rock);

/** Rock that stands up from the land as a mesh of its own: places, heights, the way they face, and triangles. */
export interface CliffMesh { at: Vec2[]; y: number[]; normals: number[]; indices: number[] }

/** Metres between two corners along a wall, as a share of how far off it is, and at least; and how many times as far apart they are on the side that nobody at home sees. */
const APART = 0.0068, LEAST = 4.5, BEHIND = 6;
/** How far a wall leans back over its height, and metres that it reaches down under its rubble, for the land's mesh lies lower than the land where nobody looks closely. */
const LEANS = 0.07, ROOTS = 3;

/** The walls and tops of table mountains, for eyes at the middle of the lot. `land` is the height of the ground without them. */
export function mesaMesh(mesas: readonly Mesa[], land: (x: number, z: number) => number, detail: number): CliffMesh {
  const mesh: CliffMesh = { at: [], y: [], normals: [], indices: [] }, chance = new PlaneNoise(97);
  for (const [k, { x, z, foot, apron, lip, bench, top, edge }] of mesas.entries()) {
    // The corners of the outline, closer together where it faces the home.
    const angles: number[] = [];
    for (let a = 0; a < 2 * Math.PI;) {
      angles.push(a);
      const r = read(edge, a), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, far = Math.hypot(px, pz), faces = -(Math.cos(a) * px + Math.sin(a) * pz) / far;
      a += Math.max(LEAST, far * APART) / detail * (faces > -0.3 ? 1 : BEHIND) / Math.max(20, r);
    }
    const n = angles.length, ring = (inward: number, share: number, high: (a: number) => number): { p: Vec2[]; y: number[] } => { const p = angles.map((a): Vec2 => { const r = Math.max(2, read(edge, a) * (1 - share) - inward); return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }); return { p, y: angles.map(high) }; };
    /** A band between two rings, the lower first, with corners of its own so that its edges stay sharp. */
    const band = (rings: readonly { p: Vec2[]; y: number[] }[]): void => {
      const first = mesh.at.length;
      rings.forEach(({ p, y }, j) => {
        const under = rings[Math.max(0, j - 1)]!, over = rings[Math.min(rings.length - 1, j + 1)]!;
        for (let i = 0; i < n; i++) {
          const q = p[(i + 1) % n]!, o = p[(i + n - 1) % n]!, tx = q[0] - o[0], ty = y[(i + 1) % n]! - y[(i + n - 1) % n]!, tz = q[1] - o[1], ux = over.p[i]![0] - under.p[i]![0], uy = over.y[i]! - under.y[i]!, uz = over.p[i]![1] - under.p[i]![1];
          // Along the wall against up the wall faces out.
          const nx = uy * tz - uz * ty, ny = uz * tx - ux * tz, nz = ux * ty - uy * tx, l = Math.hypot(nx, ny, nz) || 1;
          mesh.at.push(p[i]!); mesh.y.push(y[i]!); mesh.normals.push(nx / l, ny / l, nz / l);
        }
      });
      for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) { const a = first + j * n + i, b = first + j * n + (i + 1) % n; mesh.indices.push(a, a + n, b, b, a + n, b + n); }
    };
    const tall = lip - apron, back = bench > lip + 3 ? Math.min(26, Math.max(6, top * 0.13)) : 3, worn = (a: number, metres: number): number => (chance.fbm(Math.cos(a) * 9 + k * 5, Math.sin(a) * 9, 2) - 0.5) * 2 * metres;
    const wall = [0, 1].map((t) => ring(t * tall * LEANS, 0, (a) => (t === 0 ? Math.min(foot, land(x + Math.cos(a) * read(edge, a), z + Math.sin(a) * read(edge, a))) - ROOTS : foot + apron + t * tall + (t === 1 ? worn(a, 2.4) : 0))));
    const last = wall[1]!;
    band(wall);
    const cap = ring(tall * LEANS + back, 0.02, (a) => foot + bench + worn(a, 1.5)), rim = ring(tall * LEANS + back + (top - bench) * 0.1, 0.02, (a) => foot + top + worn(a + 2, 2.2));
    band([last, cap]);
    band([cap, rim]);
    // The top is level but for its rim, and closes in one point.
    band([rim, ring(tall * LEANS + back + 24, 0.1, () => foot + top + 1.5)]);
    const first = mesh.at.length - n;
    mesh.at.push([x, z]); mesh.y.push(foot + top + 3); mesh.normals.push(0, 1, 0);
    for (let i = 0; i < n; i++) mesh.indices.push(first + i, first + n, first + (i + 1) % n);
  }
  return mesh;
}

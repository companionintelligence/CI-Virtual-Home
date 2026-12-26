import type { HomePlan } from '../../src/scene/plan';
import type { Grid } from '../../src/light/layout';
import { fitCorners } from './fit';
import { DECK, FIRE, HOURS, LAMPS, PARTS, SUN, buildScene, type Scene } from './scene';
import { baker, NOISES, prepare, WAYS, type Effort, type Pass, type Work } from './passes';
import type { Hall } from './rays';

/** Light at every point a home is drawn with, `PARTS` numbers each. */
export interface Baked {
  scene: Scene; /** By texel of the charts' part of the atlas. */ texels: Float32Array; /** By texel: the way daylight mainly comes from (unit vector) and the share that does, then the same for lamplight. */ ways: Float32Array;
  vertices: Float32Array[]; /** On the land at every place of the grid, then on top of what grows there. */ ground: Float32Array; grid: Grid; seconds: Record<string, number>;
}
/** Threads that run passes over all points. */
export interface Team { threads: number; start(hall: Hall): (pass: Pass, count: number, turn: number) => Promise<void> }

/** This thread alone. */
const alone: Team = { threads: 1, start: (hall) => { const run = baker(hall, 0); return (pass, count, turn) => { run(pass, 0, count, turn); return Promise.resolve(); }; } };

/** Views blinder than this, of 255, belong to points inside or right behind something. */
const BLIND = 217;
/** The mark of a point that is to look around again. */
const AGAIN = 255;
/**
 * A point of a wall behind a cupboard that stands a little off it sees the gap, and past its edges next to nothing. Nobody sees that point, but the light of texels beside it that are in
 * view would be mixed with its darkness. So it counts as blind if this share of its view, of 255, ends within an arm's length. The dark under low furniture is in view and stays.
 */
const SHUT = 237;
/** What the light in such a gap says about the face around it. */
const HARDLY = 0.08;
/**
 * Nothing in the open ever sees the back of a closed body. A point of a mesh that lost more of its rays than this lies in one, among whatever else is in there, such as the end
 * of a rail in its post or the foot of a case in the floor. So it also tries places further along its surface, at these distances in metres.
 */
const HINDERED = 40, FURTHER = [0.06, 0.14, 0.3] as const;

export async function bakeLight(plan: HomePlan, effort: Effort, team: Team = alone): Promise<Baked> {
  const seconds: Record<string, number> = {}, timed = async <T>(name: string, run: () => T | Promise<T>): Promise<T> => { const from = performance.now(), result = await run(); seconds[name] = (performance.now() - from) / 1000; return result; };
  const scene = await timed('scene', () => buildScene(plan)), work = await timed('prepare', () => prepare(scene, effort, team.threads)), run = team.start(work.hall), n = scene.points;
  await timed('look', async () => { await run('look', n, 0); await lookFurther(work, (turn) => run('look', n, turn)); findShut(work); });
  await timed('shine', () => run('shine', n, 0));
  const joined = joinPoints(plan, scene);
  await timed('neighbors', () => { findNeighbors(joined, work); work.light.set(work.direct); });
  await timed('bounce', async () => { for (let i = 0; i < effort.bounces; i++) await run('bounce', n, i); });
  await timed('gather', () => run('gather', n, effort.bounces));
  return timed('finish', () => { const baked = finish(joined, work, seconds); easeLongSides(plan, scene.vertices, baked.vertices); return baked; });
}

/** Metres from which on a side is long, and the share of the light at its one end that its other has at least. */
const LONG_SIDE = 0.2, EASED = 0.3;
/** The corner of a cornice in the gap behind a wardrobe gets no light, and drawn from corner to corner its darkness would reach along the whole side, like a burn. */
function easeLongSides({ batches }: HomePlan, vertices: readonly Int32Array[], light: readonly Float32Array[]): void {
  batches.forEach(({ positions, indices }, b) => {
    const points = vertices[b]!, own = light[b]!, least = new Map<number, Float32Array>();
    for (let i = 0; i < indices.length; i++) for (const other of [1, 2]) {
      const v = indices[i]!, w = indices[i - i % 3 + (i + other) % 3]!, p = points[v]!;
      if (p < 0 || points[w]! < 0 || p === points[w] || Math.hypot(positions[v * 3]! - positions[w * 3]!, positions[v * 3 + 1]! - positions[w * 3 + 1]!, positions[v * 3 + 2]! - positions[w * 3 + 2]!) < LONG_SIDE) continue;
      let most = least.get(p);
      if (!most) least.set(p, most = new Float32Array(PARTS));
      for (let k = 0; k < PARTS; k++) most[k] = Math.max(most[k]!, own[w * PARTS + k]! * EASED);
    }
    points.forEach((p, v) => { const most = least.get(p); if (most) for (let k = 0; k < PARTS; k++) if (own[v * PARTS + k]! >= 0) own[v * PARTS + k] = Math.max(own[v * PARTS + k]!, most[k]!); });
  });
}

/** Lets hindered points of meshes look around from further along their surface, toward the middle of their triangles, and leaves each where it sees most. */
async function lookFurther({ scene: { at, inward, points }, blind, place }: Work, look: (turn: number) => Promise<void>): Promise<void> {
  const hindered: { p: number; long: number; best: number; away: number; now: number }[] = [];
  for (let p = 0; p < points; p++) if (blind[p]! > HINDERED) { const long = Math.hypot(inward[p * 3]!, inward[p * 3 + 1]!, inward[p * 3 + 2]!); if (long > 0) hindered.push({ p, long, best: blind[p]!, away: 0, now: 0 }); }
  const move = (point: (typeof hindered)[number], away: number): void => {
    const { p, long } = point;
    for (let a = p * 3; a < p * 3 + 3; a++) place[a] = at[a]! + inward[a]! * Math.min(1, away / long);
    point.now = away; blind[p] = AGAIN;
  };
  for (const [i, away] of FURTHER.entries()) {
    const trying = hindered.filter(({ best, long }) => best > HINDERED && long > (FURTHER[i - 1] ?? 0));
    for (const point of trying) move(point, away);
    await look(i + 1);
    for (const point of trying) if (blind[point.p]! < point.best * 0.8) { point.best = blind[point.p]!; point.away = away; }
  }
  for (const point of hindered) if (point.now !== point.away) move(point, point.away);
  await look(FURTHER.length + 1);
}

/** Marks the points of walls and ceilings that lie in a gap. On a slope also those that soil closes in: the rays that do not end in it right away slip along between it and the wall. The ground inside a garden wall is like them. */
function findShut({ scene: { texels, facing, lies, ground, built }, blind, closed }: Work): void {
  if (lies) {
    const lost = (p: number): boolean => closed[p]! + blind[p]! >= SHUT && blind[p]! > 0;
    for (const p of texels) if (p >= 0 && facing[p * 3 + 1]! < 0.5 && lost(p)) blind[p] = AGAIN - 1;
    built.forEach((there, i) => { if (there || lost(ground + i)) blind[ground + i] = AGAIN - 1; });
  }
  for (const p of texels) if (p >= 0 && facing[p * 3 + 1]! < 0.5 && closed[p]! >= SHUT) blind[p] = AGAIN - 1;
}

/** Points that see nothing sound take the light of the nearest one that does: on the same chart, along the same mesh, or on the ground. */
function findNeighbors({ starts, near }: Joined, { scene, blind, stand }: Work): void {
  const { texels, width, slots, grid, ground, at } = scene;
  const spread = (points: Int32Array, w: number, h: number): void => {
    let edge: number[] = [];
    const taken = new Uint8Array(points.length);
    points.forEach((p, i) => { if (p >= 0 && blind[p]! < BLIND) { taken[i] = 1; edge.push(i); } });
    if (edge.length === 0) return;
    while (edge.length > 0) {
      const next: number[] = [];
      for (const i of edge) {
        const x = i % w, y = (i - x) / w;
        for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]] as const) {
          const j = b * w + a;
          if (a < 0 || b < 0 || a >= w || b >= h || taken[j]) continue;
          taken[j] = 1; next.push(j);
          if (points[j]! >= 0) { stand[points[j]!] = points[i]! >= 0 ? stand[points[i]!]! : -1; blind[points[j]!] = 255; }
        }
      }
      edge = next.filter((j) => points[j]! >= 0);
    }
  };
  for (let c = 1; c < slots.length / 4; c++) {
    const [x, y, w, h] = slots.subarray(c * 4, c * 4 + 4) as unknown as [number, number, number, number], points = new Int32Array(w * h);
    for (let j = 0; j < h; j++) points.set(texels.subarray((y + j) * width + x, (y + j) * width + x + w), j * w);
    spread(points, w, h);
  }
  spread(Int32Array.from({ length: grid.columns * grid.rows }, (_, i) => ground + i), grid.columns, grid.rows);
  let edge: number[] = [];
  for (let p = 0; p < scene.points; p++) if (starts[p + 1]! > starts[p]! && blind[p]! < BLIND) edge.push(p);
  for (let round = 0; edge.length > 0 && round < 12; round++) {
    // The nearest one: beneath the rim of a plate on a plate that is another dark one, not one out in the light.
    const next = new Map<number, number>();
    for (const p of edge) for (let i = starts[p]!; i < starts[p + 1]!; i++) {
      const q = near[i]!;
      if (blind[q]! < BLIND || blind[q] === 255) continue;
      const far = Math.hypot(at[p * 3]! - at[q * 3]!, at[p * 3 + 1]! - at[q * 3 + 1]!, at[p * 3 + 2]! - at[q * 3 + 2]!);
      if (far < (next.get(q) ?? Infinity)) { next.set(q, far); stand[q] = stand[p]!; }
    }
    for (const q of next.keys()) blind[q] = 255;
    edge = [...next.keys()];
  }
}

/** Fills the places of a grid that have no point with the one of the nearest place that does; null when there is none at all. */
function nearest(points: Int32Array, w: number, h: number): Int32Array | null {
  let edge = [...points.keys()].filter((i) => points[i]! >= 0);
  if (edge.length === 0) return null;
  while (edge.length > 0) {
    const next: number[] = [];
    for (const i of edge) for (const j of [i % w > 0 ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && points[j]! < 0) { points[j] = points[i]!; next.push(j); }
    edge = next;
  }
  return points;
}

/** For each point on a mesh, the points that share its triangles, once for each triangle. */
interface Joined { starts: Uint32Array; near: Uint32Array }
function joinPoints({ batches }: HomePlan, { points, vertices }: Scene): Joined {
  const starts = new Uint32Array(points + 1), each = (tell: (p: number, q: number) => void): void => { batches.forEach(({ indices }, b) => { const own = vertices[b]!; for (let i = 0; i < indices.length; i += 3) for (let j = 0; j < 3; j++) { const p = own[indices[i + j]!]!, q = own[indices[i + (j + 1) % 3]!]!; if (p >= 0 && q >= 0 && p !== q) { tell(p, q); tell(q, p); } } }); };
  each((p) => { starts[p + 1]!++; });
  for (let p = 0; p < points; p++) starts[p + 1]! += starts[p]!;
  const near = new Uint32Array(starts[points]!), fill = starts.slice();
  each((p, q) => { near[fill[p]!++] = q; });
  return { starts, near };
}

function finish(joined: Joined, work: Work, seconds: Record<string, number>): Baked {
  const { scene, out, noise, direct, ways, stand, blind } = work, { texels, width, slots, vertices, grid, ground, canopy } = scene, rows = texels.length / width;
  // The sun's own rays are drawn live, so only what they throw around is kept.
  const total = (p: number, k: number): number => out[p * PARTS + k]! + (k >= LAMPS && k < SUN ? direct[p * PARTS + k]! : 0);
  const light = new Float32Array(width * rows * PARTS), leaning = new Float32Array(width * rows * 8);
  for (let c = 1; c < slots.length / 4; c++) layChart(c);
  smoothMeshes(joined, work);
  fitMeshes(joined, work, total);
  const read = (points: Int32Array): Float32Array => { const own = new Float32Array(points.length * PARTS); points.forEach((p, i) => { if (p >= 0) for (let k = 0; k < PARTS; k++) own[i * PARTS + k] = total(stand[p]!, k); }); return own; };
  const land = Array.from({ length: grid.columns * grid.rows }, (_, i) => ground + i), grown = nearest(canopy.map((p) => (p >= 0 && blind[p]! < BLIND ? p : -1)), grid.columns, grid.rows);
  return { scene, texels: light, ways: leaning, vertices: vertices.map(read), ground: read(Int32Array.from([...land, ...(grown ?? land)])), grid, seconds: { ...seconds } };

  function layChart(c: number): void {
    const [x, y, w, h] = slots.subarray(c * 4, c * 4 + 4) as unknown as [number, number, number, number], n = w * h, points = new Int32Array(n);
    for (let j = 0; j < h; j++) points.set(texels.subarray((y + j) * width + x, (y + j) * width + x + w), j * w);
    const sound = Uint8Array.from(points, (p) => (p >= 0 && blind[p] !== 255 ? 1 : 0)), values = new Float32Array(n * PARTS), lean = new Float32Array(n * WAYS);
    points.forEach((p, i) => { if (sound[i]) { for (let k = 0; k < PARTS; k++) values[i * PARTS + k] = out[p * PARTS + k]!; for (let k = 0; k < WAYS; k++) lean[i * WAYS + k] = ways[p * WAYS + k]!; } });
    GROUPS.forEach((group, g) => smooth(points, sound, values, w, h, group, g, noise));
    points.forEach((p, i) => { if (sound[i]) for (let k = LAMPS; k < SUN; k++) values[i * PARTS + k]! += direct[p * PARTS + k]!; });
    dropSpikes(sound, values, w, h);
    fill(sound, values, lean, w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const from = j * w + i, to = (y + j) * width + x + i;
      for (let k = 0; k < PARTS; k++) { const v = values[from * PARTS + k]!; light[to * PARTS + k] = k < SUN && v < 0 ? 0 : v; }
    }
    leanings(points, values, lean, w, h, x, y);
  }

  /** Splits the light of each texel into an even part and one from a single direction. */
  function leanings(points: Int32Array, values: Float32Array, lean: Float32Array, w: number, h: number, x: number, y: number): void {
    const known = points.find((p) => p >= 0);
    if (known === undefined) return;
    const n = [0, 1, 2].map((k) => scene.facing[known * 3 + k]!) as [number, number, number], even = 2 / 3;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (const part of [0, 1]) {
      const from = j * w + i, to = ((y + j) * width + x + i) * 8 + part * 4, o = from * PARTS + part * 3, gray = 0.2126 * values[o]! + 0.7152 * values[o + 1]! + 0.0722 * values[o + 2]!, mean = [0, 1, 2].map((k) => (gray > 0 ? lean[from * WAYS + part * 3 + k]! / gray : even * n[k]!));
      const q = mean.map((m, k) => m - even * n[k]!), along = q[0]! * n[0] + q[1]! * n[1] + q[2]! * n[2], size = q[0]! ** 2 + q[1]! ** 2 + q[2]! ** 2, room = 1 - even * even, share = Math.min(1, Math.max(0, (even * along + Math.sqrt(even * even * along * along + room * size)) / room));
      const d = share > 0.01 ? mean.map((m, k) => (m - (1 - share) * even * n[k]!) / share) : [...n], long = Math.hypot(...d) || 1;
      for (let k = 0; k < 3; k++) leaning[to + k] = d[k]! / long;
      leaning[to + 3] = share;
    }
  }
}

/** Parts that are evened out together, and how much each color weighs. */
const GROUPS = [[0, 1, 2], [3, 4, 5], [FIRE], [DECK], ...HOURS.map((_, i) => [SUN + i])], WEIGHTS = [0.2126, 0.7152, 0.0722];

/** A texel much brighter than everything around it lies where the room cannot see it, in a gap or behind a wall. */
function dropSpikes(sound: Uint8Array, values: Float32Array, w: number, h: number): void {
  const spikes: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (const k of [1, 4]) {
    const i = y * w + x, own = values[i * PARTS + k]!;
    let most = -1;
    if (!sound[i]) continue;
    for (let b = Math.max(0, y - 1); b <= Math.min(h - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(w - 1, x + 1); a++) if ((a !== x || b !== y) && sound[b * w + a]) most = Math.max(most, values[(b * w + a) * PARTS + k]!);
    if (most >= 0 && own > most * 6 && own > (k === 1 ? 1e-3 : 1)) { spikes.push(i); break; }
  }
  for (const i of spikes) { sound[i] = 0; values.fill(0, i * PARTS, (i + 1) * PARTS); }
}

/** The same along meshes, between points that share a triangle. */
function smoothMeshes({ starts, near }: Joined, { out, noise, blind }: Work): void {
  const count = starts.length - 1, gray = new Float32Array(count), next = new Float32Array(count * PARTS), sound: number[] = [];
  for (let p = 0; p < count; p++) if (starts[p + 1]! > starts[p]! && blind[p] !== 255) sound.push(p);
  GROUPS.forEach((group, at) => {
    const weights = group.length === 3 ? WEIGHTS : [1];
    for (const p of sound) { gray[p] = 0; group.forEach((k, g) => { gray[p]! += out[p * PARTS + k]! * weights[g]!; }); }
    for (const p of sound) {
      const own = gray[p]!, off = noise[p * NOISES + at]!;
      let all = 1;
      for (const k of group) next[p * PARTS + k] = out[p * PARTS + k]!;
      for (let i = starts[p]!; i < starts[p + 1]!; i++) {
        const q = near[i]!;
        if (blind[q] === 255) continue;
        const weight = 0.5 * Math.exp(-(((gray[q]! - own) / (off + noise[q * NOISES + at]! + 0.002 * Math.abs(own) + 1e-9)) ** 2));
        all += weight;
        for (const k of group) next[p * PARTS + k]! += out[q * PARTS + k]! * weight;
      }
      for (const k of group) next[p * PARTS + k]! /= all;
    }
  });
  for (const p of sound) for (let k = p * PARTS; k < (p + 1) * PARTS; k++) out[k] = next[k]!;
}

const clamp = (v: number): number => Math.min(1, Math.max(0, v));
/** Light at the corners of meshes that makes their faces look right. What nobody can see hardly counts, and what is hard to see counts less by degrees: at a sharp limit every second face would fall on its other side. */
function fitMeshes({ starts, near }: Joined, { scene: { within, facing }, out, direct, blind, closed }: Work, total: (p: number, k: number) => number): void {
  const count = within.from + within.count, light = new Float32Array(count * PARTS);
  if (within.count === 0) return;
  for (let p = 0; p < count; p++) for (let k = 0; k < PARTS; k++) light[p * PARTS + k] = total(p, k);
  fitCorners(within, { starts: starts.subarray(0, within.from + 1), near }, light, PARTS, (p) => { const seen = clamp((BLIND + 12 - blind[p]!) / 24); return blind[p]! >= AGAIN - 1 ? 0 : seen * (1 - (1 - HARDLY) * clamp((closed[p]! - SHUT + 16) / 24)); }, facing);
  for (let p = 0; p < within.from; p++) if (blind[p] !== 255) for (let k = 0; k < PARTS; k++) out[p * PARTS + k] = light[p * PARTS + k]! - (k >= LAMPS && k < SUN ? direct[p * PARTS + k]! : 0);
}

/** Evens out what is left of the noise between neighbors that differ no more than it explains. */
function smooth(points: Int32Array, sound: Uint8Array, values: Float32Array, w: number, h: number, group: readonly number[], at: number, off: Float32Array): void {
  const n = w * h, weights = group.length === 3 ? WEIGHTS : [1], gray = new Float32Array(n), noise = new Float32Array(n), wide = new Float32Array(n), KERNEL = [1, 4, 6, 4, 1], next = new Float32Array(n * group.length);
  for (let i = 0; i < n; i++) if (sound[i]) noise[i] = off[points[i]! * NOISES + at]! ** 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let sum = 0, many = 0;
    for (let b = Math.max(0, y - 2); b <= Math.min(h - 1, y + 2); b++) for (let a = Math.max(0, x - 2); a <= Math.min(w - 1, x + 2); a++) if (sound[b * w + a]) { sum += noise[b * w + a]!; many++; }
    wide[y * w + x] = many > 0 ? Math.sqrt(sum / many) : 0;
  }
  for (let i = 0; i < n; i++) { let a = 0; group.forEach((k, g) => { a += values[i * PARTS + k]! * weights[g]!; }); gray[i] = a; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, sums = group.map(() => 0);
    if (!sound[i]) continue;
    const own = gray[i]!, per = 1 / (wide[i]! + 0.004 * Math.abs(own) + 1e-9);
    let all = 0;
    for (let b = Math.max(0, y - 2); b <= Math.min(h - 1, y + 2); b++) for (let a = Math.max(0, x - 2); a <= Math.min(w - 1, x + 2); a++) {
      const j = b * w + a;
      if (!sound[j]) continue;
      const weight = KERNEL[a - x + 2]! * KERNEL[b - y + 2]! * Math.exp(-Math.abs(gray[j]! - own) * per);
      all += weight;
      for (let g = 0; g < group.length; g++) sums[g]! += values[j * PARTS + group[g]!]! * weight;
    }
    for (let g = 0; g < group.length; g++) next[i * group.length + g] = sums[g]! / all;
  }
  for (let i = 0; i < n; i++) if (sound[i]) for (let g = 0; g < group.length; g++) values[i * PARTS + group[g]!] = next[i * group.length + g]!;
}

/** Texels without light of their own take the mean of the neighbors that have some, outward from the edge. */
function fill(sound: Uint8Array, values: Float32Array, lean: Float32Array, w: number, h: number): void {
  if (!sound.includes(1)) return;
  let open = Array.from(sound.keys()).filter((i) => !sound[i]);
  while (open.length > 0) {
    const ready: number[] = [], rest: number[] = [];
    for (const i of open) {
      const x = i % w, y = (i - x) / w;
      let many = 0;
      for (let b = Math.max(0, y - 1); b <= Math.min(h - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(w - 1, x + 1); a++) {
        const j = b * w + a, weight = a === x || b === y ? 1 : 0.5;
        if (sound[j] !== 1) continue;
        many += weight;
        for (let k = 0; k < PARTS; k++) values[i * PARTS + k]! += values[j * PARTS + k]! * weight;
        for (let k = 0; k < WAYS; k++) lean[i * WAYS + k]! += lean[j * WAYS + k]! * weight;
      }
      if (many === 0) { rest.push(i); continue; }
      for (let k = 0; k < PARTS; k++) values[i * PARTS + k]! /= many;
      for (let k = 0; k < WAYS; k++) lean[i * WAYS + k]! /= many;
      ready.push(i);
    }
    for (const i of ready) sound[i] = 1;
    open = rest;
  }
}

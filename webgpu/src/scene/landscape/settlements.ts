import type { Vec2 } from '../geometry/MeshBuilder';
import { PlaneNoise, seeded } from '../noise';
import type { Made } from './country';

/** A house far off: where it stands, how it is turned, and how large it is. `roof` is how much its ridge stands over its eaves, `tower` marks a church. */
export interface FarHouse { x: number; z: number; y: number; /** Radians, its ridge along x at 0. */ turn: number; w: number; d: number; h: number; roof: number; kind: 'house' | 'barn' | 'church' | 'tower' | 'block'; /** 0 to 1, for its colors. */ tone: number }
/** A road as the points it runs through, and how wide it is. */
export interface Way { line: Vec2[]; w: number }
export interface Settled { houses: FarHouse[]; ways: Way[]; /** Where gardens and yards lie around houses, as circles. */ yards: readonly (readonly [x: number, z: number, r: number])[] }

type Height = (x: number, z: number) => number;
/** What of a country tells where people settle in it. */
export interface Site { made: Made; to: Vec2; level: number | null; base: number; /** From the middle of the lot to its corners. */ half: number; wild: Height; river: Height | null; road: Height; clears(x: number, z: number, y: number, tall: number): boolean }
/** Metres from the lot within which nothing is settled, and where the last farms stand. */
const NEAR = 190, FAR = 2300;
/** Metres from one point of a road to the next, how sharply it may bend there, in radians, and how steep it may be. */
const STEP = 24, BEND = 0.3, STEEP = 0.1;
/** What it is worth to a place that the home looks at it. */
const SIGHT = 1.4;

/** What people have built in the country around a lot: a road that keeps to the lie of the land, a village or a town on it, and farms with lanes of their own. */
export function settle(site: Site): Settled {
  const { made, to, level, river, base, half, wild: height, road: street, clears } = site, random = seeded(made.seed + 401), out: Settled = { houses: [], ways: [], yards: [] }, yards: [number, number, number][] = [], built: FarHouse[] = out.houses;
  if (made.settled === 'none') return out;
  const across: Vec2 = [-to[1], to[0]], at = (a: number, b: number): Vec2 => [a * to[0] + b * across[0], a * to[1] + b * across[1]];
  const slope = (x: number, z: number, e = 14): number => Math.hypot(height(x + e, z) - height(x - e, z), height(x, z + e) - height(x, z - e)) / (2 * e), dry = (x: number, z: number, by = 1.6): boolean => (level === null || height(x, z) > level + by) && (!river || Math.abs(river(x, z)) > 24);
  /** Whether the home looks at a place. */
  const seen = (x: number, z: number, tall = 7): boolean => { const eye = base + 5, y = height(x, z) + tall; for (let k = 2; k < 22; k++) { const t = k / 22; if (height(x * t, z * t) > eye + (y - eye) * t + 1) return false; } return true; };
  /** Where one could live best: level, dry, in sight, `far` metres off. */
  const best = (near: number, far: number, wide: number, tries: number): Vec2 | null => {
    let top = -Infinity, found: Vec2 | null = null;
    for (let k = 0; k < tries; k++) {
      const a = near + random() * (far - near), p = at(a, (random() * 2 - 1) * a * wide), off = Math.abs(a - (near + far) / 2) / (far - near);
      // Whether a place can be seen is dear to tell: it is asked only where that decides, and so is how steep it lies.
      if (SIGHT - off <= top || Math.hypot(...p) < NEAR + half) continue;
      const s = slope(...p);
      if (s > 0.2 || -s * 5 - off + SIGHT <= top || !dry(...p, 2.5)) continue;
      const score = -s * 5 - off + (seen(...p) ? SIGHT : 0);
      if (score > top) { top = score; found = p; }
    }
    return found;
  };
  /** A road from a place on, that climbs no more than it has to and bends around what is in its way. */
  const road = (from: Vec2, heading: number, long: number, aims: (p: Vec2) => number | null = () => null): Vec2[] => {
    const line: Vec2[] = [from];
    let way = heading, [x, z] = from, y = height(x, z);
    for (let s = 0; s < long; s += STEP) {
      let cost = Infinity, turn = 0, next: Vec2 = [x, z], up = y;
      const goal = aims([x, z]) ?? heading;
      for (let k = -4; k <= 4; k++) {
        const a = way + k / 4 * BEND, nx = x + Math.cos(a) * STEP, nz = z + Math.sin(a) * STEP, off = Math.atan2(Math.sin(a - goal), Math.cos(a - goal)), least = off * off * 0.55 + Math.abs(k) * 0.05 - 1e-9;
        // No part of what a step costs is less than nothing: one that costs too much already needs no closer look.
        if (least >= cost) continue;
        const ny = height(nx, nz), climb = Math.abs(ny - y) / STEP;
        if (least + climb * 9 + Math.max(0, climb - STEEP) * 60 >= cost) continue;
        const ahead = height(x + Math.cos(a) * STEP * 3, z + Math.sin(a) * STEP * 3), c = climb * 9 + Math.abs(ahead - y) / STEP * 2 + Math.max(0, climb - STEEP) * 60 + off * off * 0.55 + Math.abs(k) * 0.05 + (dry(nx, nz) ? 0 : 6) + (Math.hypot(nx, nz) < NEAR * 0.7 + half ? 8 : 0);
        if (c < cost) { cost = c; turn = a; next = [nx, nz]; up = ny; }
      }
      if (cost > 9) break;
      way = turn; [x, z] = next; y = up; line.push(next);
    }
    return smooth(line);
  };
  const house = (x: number, z: number, turn: number, kind: FarHouse['kind'], big = 1): boolean => {
    if (Math.hypot(x, z) < NEAR + half || street(x, z) < 45 || !dry(x, z, 1.2) || slope(x, z, 7) > 0.42 || !clears(x, z, height(x, z), 9)) return false;
    const [w, d, h, roof] = kind === 'barn' ? [16 + random() * 10, 9 + random() * 3, 4 + random(), 3.4] : kind === 'church' ? [19, 9, 7.5, 5.5] : kind === 'tower' ? [5, 5, 19, 7] : [9 + random() * 5, 7 + random() * 2, 4.4 + Math.floor(random() * 2) * 1.6, 2.6 + random() * 1.4], r = Math.max(w, d) * 0.62;
    if (built.some((o) => Math.hypot(o.x - x, o.z - z) < (Math.max(o.w, o.d) * 0.55 + r) * (kind === 'tower' ? 0 : 0.86))) return false;
    built.push({ x, z, y: Math.min(height(x + 4, z), height(x - 4, z), height(x, z + 4), height(x, z - 4)), turn, w: w * big, d: d * big, h, roof, kind, tone: random() });
    return true;
  };
  /** Houses on both sides of a stretch of road, the denser the nearer to its middle. */
  const line = (way: readonly Vec2[], from: number, to2: number, middle: number, gap: number): void => {
    let run = 0;
    for (let i = 0; i + 1 < way.length; i++) {
      const [ax, az] = way[i]!, [bx, bz] = way[i + 1]!, l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l;
      for (const s of [-1, 1]) for (let t = random() * gap; t < l; t += gap * (0.8 + random() * 0.5)) {
        const s0 = run + t;
        if (s0 < from || s0 > to2 || random() < Math.abs(s0 - middle) / Math.max(1, to2 - from) * 1.1) continue;
        const off = s * (9.5 + random() * 5), x = ax + dx * t - dz * off, z = az + dz * t + dx * off;
        if (house(x, z, Math.atan2(dz, dx) + (random() < 0.4 ? Math.PI / 2 : 0) + (random() - 0.5) * 0.2, 'house')) yards.push([x, z, 21]);
      }
      run += l;
    }
  };
  const lengths = (l: readonly Vec2[]): number => l.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - l[i - 1]![0], p[1] - l[i - 1]![1]) : 0), 0);
  if (made.kind === 'cityhill') town(site, { ...out, yards }, random);
  else {
    const [near, far] = ({ plain: [420, 1000], rolling: [300, 850], valley: [420, 1100], mountains: [450, 1100], canyon: [300, 900], bluff: [-900, -250], lakeside: [600, 1700], cityhill: [0, 0] } as const)[made.kind], middle = best(Math.min(near, far), Math.max(near, far), made.kind === 'bluff' ? 1.4 : 0.55, 420) ?? best(250, 1600, 1.2, 300);
    if (middle) {
      // The road runs across the view, through the village and on both ways out of sight.
      const heading = Math.atan2(across[1], across[0]), one = road(middle, heading, 1500), other = road(middle, heading + Math.PI, 1500), main = [...[...other].reverse(), ...one.slice(1)], here = lengths(other);
      out.ways.push({ line: main, w: 5.6 });
      if (made.settled === 'village' || made.settled === 'town') {
        const n = made.settled === 'town' ? 2.1 : 1, side = road(middle, heading + (random() < 0.5 ? 1 : -1) * Math.PI / 2, 420 * n);
        out.ways.push({ line: side, w: 4.4 });
        // The church stands where the two roads meet.
        const c = Math.cos(heading), s = Math.sin(heading), cx = middle[0] - s * 26 + c * 17, cz = middle[1] + c * 26 + s * 17;
        if (house(cx, cz, heading, 'church')) built.push({ ...built.at(-1)!, x: cx - c * 12, z: cz - s * 12, kind: 'tower', w: 5.2, d: 5.2, h: 17, roof: 9 });
        line(main, here - 210 * n, here + 210 * n, here, 15); line(side, 14, 230 * n, 0, 16);
        if (made.settled === 'town') for (const t of [-1, 1]) { const start = main[Math.min(main.length - 1, Math.max(0, Math.round(other.length + t * 6)))]!, lane = road(start, heading + Math.PI / 2, 380); out.ways.push({ line: lane, w: 4.4 }); line(lane, 12, 330, 0, 15); }
      }
    }
  }
  const farms = made.kind === 'cityhill' ? 0 : made.settled === 'farms' ? 13 : 8;
  for (let k = 0; k < farms; k++) {
    const p = k < farms * 0.6 ? best(260 + k * 60, 700 + k * 130, 0.75, 70) : best(-FAR * 0.4, FAR * 0.7, 1.3, 40);
    if (!p || yards.some(([x, z]) => Math.hypot(x - p[0], z - p[1]) < 170)) continue;
    const turn = random() * Math.PI, c = Math.cos(turn), s = Math.sin(turn);
    // A yard between the house, a barn and a shed, and a lane down to the road.
    if (!house(p[0], p[1], turn, 'house', 1.08)) continue;
    house(p[0] + c * 5 - s * 21, p[1] + s * 5 + c * 21, turn + (random() < 0.5 ? 0 : Math.PI / 2), 'barn'); if (random() < 0.7) house(p[0] + c * 25 - s * 6, p[1] + s * 25 + c * 6, turn + Math.PI / 2, 'barn', 0.72);
    yards.push([p[0] - s * 10, p[1] + c * 10, 38]);
    const main = out.ways[0]?.line, near = main?.reduce((q, r) => (Math.hypot(r[0] - p[0], r[1] - p[1]) < Math.hypot(q[0] - p[0], q[1] - p[1]) ? r : q));
    if (near) { const long = Math.hypot(near[0] - p[0], near[1] - p[1]); if (long < 900) { const lane = road([p[0] - s * 11, p[1] + c * 11], Math.atan2(near[1] - p[1], near[0] - p[0]), long * 1.3, ([x, z]) => Math.atan2(near[1] - z, near[0] - x)), end = lane.findIndex(([x, z]) => Math.hypot(x - near[0], z - near[1]) < STEP * 1.2); out.ways.push({ line: end > 0 ? [...lane.slice(0, end + 1), near] : lane, w: 3.2 }); } }
  }
  out.yards = yards;
  return out;
}

/** Metres from the lot to the first streets of a town on its hill, from one to the next, and from house to house. */
const FIRST = 40, APART = 42, ROW = 11.5;
/** How many streets climb below the lot and above it. */
const BELOW = 10, OVER = 5;

/** Streets that keep their height around a hill, each a little lower than the last, with houses in rows on both sides of them and lanes that lead straight down. */
function town({ to, half, wild, road, clears, level }: Site, { houses, ways, yards }: Omit<Settled, 'yards'> & { yards: [number, number, number][] }, random: () => number): void {
  const at = (a: number, b: number): Vec2 => [a * to[0] - b * to[1], a * to[1] + b * to[0]], near = half + FIRST;
  /** Where the hill is as high as `y`, `b` metres to the side of the view. */
  const contour = (y: number, b: number): number => { let lo = -620, hi = 720; for (let k = 0; k < 14; k++) { const mid = (lo + hi) / 2; if (wild(...at(mid, b)) > y) lo = mid; else hi = mid; } return lo; };
  for (let k = -OVER; k <= BELOW; k++) {
    if (k === 0) continue;
    const a0 = Math.sign(k) * (near + (Math.abs(k) - 1) * APART), y = wild(...at(a0, 0)), wide = 200 + Math.abs(a0) * 0.75, line: Vec2[] = [];
    const end = (): void => { if (line.length > 3) ways.push({ line: [...line], w: 5.2 }); line.length = 0; };
    for (let b = -wide; b <= wide; b += 21) { const p = at(contour(y, b), b); if (Math.hypot(...p) < near - 6 || road(...p) < 34 || (level !== null && y < level + 2)) end(); else line.push(p); }
    end();
  }
  const streets = ways.length;
  for (let b = -330; b <= 330; b += 110) { const line: Vec2[] = []; for (let a = near; a < near + BELOW * APART; a += 22) line.push(at(a, b + 9 * Math.sin(a / 60))); if (Math.abs(b) < 400) ways.push({ line, w: 3.4 }); }
  for (const { line } of ways.slice(0, streets)) for (const s of [-1, 1]) {
    let left = random() * ROW;
    for (let i = 0; i + 1 < line.length; i++) {
      const [ax, az] = line[i]!, [bx, bz] = line[i + 1]!, l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l;
      for (; left < l; left += ROW * (random() < 0.12 ? 2 : 0.92 + random() * 0.16)) {
        const off = s * 9.2, x = ax + dx * left - dz * off, z = az + dz * left + dx * off, tall = 5.6 + Math.floor(random() * 3) * 1.5, roof = random() < 0.2 ? 0 : 2.4 + random(), y = Math.min(wild(x - dz * 4, z + dx * 4), wild(x + dz * 4, z - dx * 4));
        if (Math.hypot(x, z) < near - 8 || road(x, z) < 30 || !clears(x, z, y, tall + roof + 3.5) || ways.slice(streets).some((w) => w.line.some(([px, pz]) => Math.hypot(px - x, pz - z) < 9)) || random() < 0.06) continue;
        yards.push([x - dz * s * 9, z + dx * s * 9, 13]);
        houses.push({ x, z, y, turn: Math.atan2(dz, dx), w: ROW * 0.93, d: 9 + random() * 1.5, h: tall, roof, kind: roof === 0 ? 'block' : 'house', tone: random() });
      }
      left -= l;
    }
  }
  // Down in the plain larger buildings stand out of the roofs, and a church.
  for (let k = 0; k < 70; k++) {
    const a = 560 + random() * 900, p = at(a, (random() * 2 - 1) * a * 0.7), y = wild(...p);
    if (level === null || y > level + 1.5) houses.push({ x: p[0], z: p[1], y, turn: 0.3 + (random() < 0.5 ? 0 : Math.PI / 2), w: 18 + random() * 26, d: 13 + random() * 6, h: 9 + Math.pow(random(), 3) * 34, roof: 0, kind: 'block', tone: random() });
  }
  const c = at(690, -150), y = wild(...c), turn = 0.4;
  houses.push({ x: c[0], z: c[1], y, turn, w: 34, d: 14, h: 13, roof: 8, kind: 'church', tone: 0.4 }, { x: c[0] - Math.cos(turn) * 20, z: c[1] - Math.sin(turn) * 20, y, turn, w: 7.5, d: 7.5, h: 31, roof: 13, kind: 'tower', tone: 0.4 });
}

/** Side of the cells in which it is kept where something is built, and of all of them. */
const CELL = 10, CELLS = 300;
/** Tells whether a place is neither a road nor a yard, so that trees may grow there. */
export function freeOf({ houses, ways, yards }: Settled): (x: number, z: number) => boolean {
  if (houses.length === 0 && ways.length === 0) return () => true;
  const taken = new Uint8Array(CELLS * CELLS), cell = (v: number): number => Math.floor(v / CELL) + CELLS / 2, take = (x: number, z: number, r: number): void => {
    for (let j = Math.max(0, cell(z - r)); j <= Math.min(CELLS - 1, cell(z + r)); j++) for (let i = Math.max(0, cell(x - r)); i <= Math.min(CELLS - 1, cell(x + r)); i++) taken[j * CELLS + i] = 1;
  };
  for (const { line } of ways) line.forEach(([x, z], i) => { take(x, z, 3); const next = line[i + 1]; if (next) take((x + next[0]) / 2, (z + next[1]) / 2, 3); });
  for (const [x, z, r] of yards) take(x, z, r * 0.45);
  for (const { x, z, w, d } of houses) take(x, z, Math.max(w, d) / 2 + 1);
  return (x, z) => { const i = cell(x), j = cell(z); return i < 0 || j < 0 || i >= CELLS || j >= CELLS || taken[j * CELLS + i] === 0; };
}

/** Rounds the corners of a line. */
function smooth(line: readonly Vec2[]): Vec2[] {
  let out = [...line];
  for (let k = 0; k < 2; k++) out = out.flatMap((p, i): Vec2[] => { const q = out[i + 1]; if (!q) return [p]; const a: Vec2 = [p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], b: Vec2 = [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]; return i === 0 ? [p, b] : i === out.length - 2 ? [a, q] : [a, b]; });
  return out;
}

/** Side of the picture of all roads and yards, in texels, and metres from its middle to its sides. */
export const WAYS = 512, WAYS_REACH = 1500;
/** Metres beside the middle of a road that the picture still tells, and what is added to a road's distance for one that is not as wide as the widest. */
const BESIDE = 32, WIDEST = 5.6;

/** Roads, yards and the river as a picture: metres to the edge of the widest road, how much of a place is yard, and metres to the middle of the river, each from 0 to 255. */
export function waysPicture({ ways, yards }: Settled, river: Height | null): Uint8Array {
  const data = new Uint8Array(WAYS * WAYS * 4), step = 2 * WAYS_REACH / WAYS, to = (v: number): number => (v + WAYS_REACH) / step - 0.5, from = (i: number): number => (i + 0.5) * step - WAYS_REACH, noise = new PlaneNoise(77);
  for (let i = 0; i < data.length; i += 4) { data[i] = 255; data[i + 2] = 255; data[i + 3] = 255; }
  for (const { line, w } of ways) for (let k = 0; k + 1 < line.length; k++) {
    const [ax, az] = line[k]!, [bx, bz] = line[k + 1]!, dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1;
    for (let j = Math.max(0, Math.floor(to(Math.min(az, bz) - BESIDE))); j <= Math.min(WAYS - 1, Math.ceil(to(Math.max(az, bz) + BESIDE))); j++) for (let i = Math.max(0, Math.floor(to(Math.min(ax, bx) - BESIDE))); i <= Math.min(WAYS - 1, Math.ceil(to(Math.max(ax, bx) + BESIDE))); i++) {
      const x = from(i), z = from(j), t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / l)), away = Math.hypot(x - ax - dx * t, z - az - dz * t) + (WIDEST - w) / 2, o = (j * WAYS + i) * 4;
      data[o] = Math.min(data[o]!, Math.round(away / BESIDE * 255));
    }
  }
  for (const [cx, cz, r] of yards) for (let j = Math.max(0, Math.floor(to(cz - r))); j <= Math.min(WAYS - 1, Math.ceil(to(cz + r))); j++) for (let i = Math.max(0, Math.floor(to(cx - r))); i <= Math.min(WAYS - 1, Math.ceil(to(cx + r))); i++) {
    const o = (j * WAYS + i) * 4 + 1, x = from(i), z = from(j);
    data[o] = Math.max(data[o]!, Math.round(255 * Math.min(1, Math.max(0, (1 - Math.hypot(x - cx, z - cz) / r) * 2.4 + 0.6 * (noise.value(x / 11, z / 11) - 0.5)))));
  }
  if (river) {
    // It bends so gently that every fourth place tells it.
    const n = WAYS / 4 + 1, off = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) off[j * n + i] = river(from(i * 4), from(j * 4));
    for (let j = 0, o = 2; j < WAYS; j++) for (let i = 0; i < WAYS; i++, o += 4) {
      const u = i / 4, v = j / 4, a = Math.floor(u), b = Math.floor(v), k = b * n + a, fu = u - a, fv = v - b, away = (off[k]! * (1 - fu) + off[k + 1]! * fu) * (1 - fv) + (off[k + n]! * (1 - fu) + off[k + n + 1]! * fu) * fv;
      data[o] = Math.min(255, Math.round(Math.abs(away) / BESIDE * 255));
    }
  }
  return data;
}
/** Metres that one of its values stands for at most. */
export const WAYS_SCALE = BESIDE, ROAD_HALF = WIDEST / 2;

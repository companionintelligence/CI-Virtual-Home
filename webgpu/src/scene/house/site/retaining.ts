import type { Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { HELD, type Pad } from '../../landscape/land';
import { insideOutline } from '../../landscape/outline';
import { WALL_OUT } from '../metric';
import { blend } from '../surfaces';
import { outlineOfPad } from './earthworks';
import type { Garden } from './garden';
import { CHEEK, stretch, type Climb } from './gardenStairs';
import { buildRail, railOf } from './rails';
import { clamp, gap, offsetLoop, ribbon, taut, toward, type Outline } from './shapes';

type Look = NonNullable<Pad['wall']>;
interface Make { face: Surface; cap: Surface; /** Height of the coping, and how far it stands out. */ crown: number; proud: number; /** Metres that its top goes down at a time on a slope; 0 where it follows the slope. */ course: number; /** Metres between the holes that let water out, and between the piers of a high one. */ weeps: number; piers: number; /** What the wall leans back for each metre of height. */ lean: number; /** Length of the stones along its top; 0 for one band. */ stones?: number }
const MAKES: Readonly<Record<NonNullable<Look['kind']>, Make>> = {
  'dry-stone': { face: { finish: 'fieldstone', color: '#9a9284' }, cap: { finish: 'honedStone', color: '#a39b8d' }, crown: 0.09, proud: 0.03, course: 0, weeps: 0, piers: 0, lean: 0.06, stones: 0.46 },
  ashlar: { face: { finish: 'stoneWall', color: '#b9ad98' }, cap: { finish: 'honedStone', color: '#c9bfac' }, crown: 0.1, proud: 0.05, course: 0.3, weeps: 2.2, piers: 4.2, lean: 0, stones: 0.9 },
  brick: { face: { finish: 'brick', color: '#8e5a48' }, cap: { finish: 'concrete', color: '#c4bcae' }, crown: 0.07, proud: 0.035, course: 0.225, weeps: 1.8, piers: 3.4, lean: 0, stones: 0.6 },
  concrete: { face: { finish: 'boardConcrete', color: '#a9a8a3' }, cap: { finish: 'concrete', color: '#b5b3ad' }, crown: 0.05, proud: 0, course: 0, weeps: 1.8, piers: 0, lean: 0 },
  render: { face: { finish: 'stucco', color: '#e4ded2' }, cap: { finish: 'concrete', color: '#cfc8bb' }, crown: 0.06, proud: 0.03, course: 0, weeps: 2.4, piers: 0, lean: 0 },
  timber: { face: { finish: 'cedar', color: '#6b5440' }, cap: { finish: 'cedar', color: '#7a6048' }, crown: 0.06, proud: 0.03, course: 0.2, weeps: 0, piers: 1.6, lean: 0.02 },
  gabion: { face: { finish: 'cobble', color: '#8f8a80' }, cap: { finish: 'cobble', color: '#8f8a80' }, crown: 0.02, proud: 0, course: 0.5, weeps: 0, piers: 0, lean: 0 },
  corten: { face: { finish: 'steel', color: '#8a4f30' }, cap: { finish: 'steel', color: '#7a4429' }, crown: 0.02, proud: 0, course: 0, weeps: 0, piers: 0, lean: 0 },
};
/** Height of a wall from which piers stand before it, and the drop from which nobody is left without a rail. */
const HIGH = 1.5, FALL = 0.9;
/** A step in the ground lower than this needs no wall, and one ends where it has become as low. */
const LEAST = 0.09;
/** What is left at least of the solid in which a leaning wall throws shade. */
const THIN = 0.04;

/** A run of wall that is nowhere higher than this would be a kerb in the lawn: the ground does without. */
const KERB = 0.24;

/** One place along the edge of a pad: its height inside and outside, `t` of the way from corner `k` to the next. */
interface Station { k: number; t: number; s: number; high: number; low: number; /** The higher ground lies inside the pad. */ fills: boolean }

/** Where the walls of two pads would stand in the same place, that of the later one does. Builds the walls that hold the pads of the land: before a hill where one is cut in, under its edge where it stands out. */
export function buildRetaining(g: Garden, climbs: readonly Climb[], others: readonly Outline[] = []): void {
  const pads = (g.house.land?.pads ?? []).map((pad) => ({ pad, outline: outlineOfPad(pad) })), stairs = [...climbs.map((c) => stretch(c, 0, c.long, CHEEK - 0.03)), ...others];
  pads.forEach(({ pad, outline }, n) => { if (pad.wall && outline.length > 2) hold(g, outline, pad.wall, pads.slice(n + 1).map((p) => (p.pad.wall ? offsetLoop(p.outline, HELD + 0.02, 3) : p.outline)), stairs); });
}

function hold(g: Garden, ring: Outline, look: Look, later: readonly Outline[], stairs: readonly Outline[]): void {
  const { house } = g, outer = offsetLoop(ring, HELD, 3), beyond = offsetLoop(ring, HELD + 0.08, 3), within = offsetLoop(ring, -0.06, 3), middle = offsetLoop(ring, HELD / 2, 3), n = ring.length, storeys = house.levels.flatMap((l) => l.spec.footprint.map((r) => ({ r, y0: l.floor, y1: l.top })));
  const covered = ([x, z]: Vec2, high: number, low: number): boolean => storeys.some(({ r, y0, y1 }) => y0 < high - 0.1 && y1 > low + 0.3 && x > r.x - WALL_OUT && x < r.x + r.w + WALL_OUT && z > r.z - WALL_OUT && z < r.z + r.d + WALL_OUT);
  let run: Station[] = [], s = 0, weak = 0;
  const runs: Station[][] = [], end = (): void => { const whole = weak > 0 ? run.slice(0, -weak) : run; if (whole.length > 1) runs.push(whole); run = []; weak = 0; };
  for (let k = 0; k < n; k++) {
    const p = ring[k]!, q = ring[(k + 1) % n]!, long = gap(p, q), m = Math.max(1, Math.ceil(long / 0.4));
    /** The ground on both sides of a place on this edge; null where something else stands there. */
    const probe = (t: number): Omit<Station, 'k' | 't' | 's'> | null => {
      // Just beside a corner the ground is asked for a little way along, where the next edge has no say.
      const u = clamp(t, 0.02 / Math.max(long, 0.05), 1 - 0.02 / Math.max(long, 0.05)), on = (o: Outline): Vec2 => toward(o[k]!, o[(k + 1) % n]!, u), inside = house.landAt(...on(within)), outside = house.landAt(...on(beyond)), high = Math.max(inside, outside), low = Math.min(inside, outside), c = on(middle);
      return later.some((o) => insideOutline(o, ...c)) || stairs.some((o) => insideOutline(o, ...c)) || covered(c, high, low) ? null : { high, low, fills: inside > outside };
    };
    /** Exactly where an obstacle begins or ends between a free place and one that is not. */
    const brink = (free: number, taken: number): number => { for (let i = 0; i < 7; i++) { const t = (free + taken) / 2; if (probe(t)) free = t; else taken = t; } return free; };
    let before: { t: number; open: boolean } | null = null;
    for (let i = 0; i <= m; i++) {
      const t = i / m, here = probe(t), add = (t: number, { high, low, fills: rises }: Omit<Station, 'k' | 't' | 's'>): void => {
        // Where the ground comes up to its top for a step or two the wall runs on.
        const faint = high - low < LEAST, last = run.at(-1);
        if (faint && (run.length === 0 || weak > 3)) { end(); return; }
        const fills = faint && last ? last.fills : rises;
        // Where the hill passes from above the pad to below it, one wall ends and another begins.
        if (last && last.fills !== fills) { weak = 0; end(); }
        weak = faint ? weak + 1 : 0;
        run.push({ k, t, s: s + t * long, high, low, fills });
      };
      if (before && before.open !== (here !== null)) { const edge = before.open ? brink(before.t, t) : brink(t, before.t), found = probe(edge); if (found) add(edge, found); }
      if (here) add(t, here); else end();
      before = { t, open: here !== null };
    }
    s += long;
  }
  end();
  // The ring closes: what runs on over its first corner is one wall.
  const [first, last] = [runs[0], runs.at(-1)];
  let closed = false;
  if (first && last && first[0]!.k === 0 && first[0]!.t === 0 && last.at(-1)!.k === n - 1 && last.at(-1)!.t === 1 && first[0]!.fills === last[0]!.fills) { if (first === last) closed = true; else { runs[0] = [...last, ...first.map((p) => ({ ...p, s: p.s + s }))]; runs.pop(); } }
  for (const stations of runs) if (stations.at(-1)!.s - stations[0]!.s > 0.8 && (look.over || Math.max(...stations.map((p) => p.high - p.low)) > KERB)) wall(g, { ring, outer }, stations, look, closed);
}

function wall(g: Garden, { ring, outer }: { ring: Outline; outer: Outline }, stations: readonly Station[], look: Look, closed: boolean): void {
  const { b, house } = g, make = MAKES[look.kind ?? 'dry-stone'], n = ring.length, { fills } = stations[0]!, over = look.over ?? 0.06, face: Surface = look.color ? { ...make.face, color: look.color } : make.face, cap: Surface = look.cap ? { ...make.cap, color: look.cap } : look.color && (look.kind === 'timber' || look.kind === 'corten' || look.kind === 'gabion') ? { ...make.cap, color: look.color } : make.cap;
  /** A place across the wall: 0 on the edge of the pad, `HELD` outside. Square to the wall, except on a corner, where it is cut to its angle. */
  const across = ({ k, t }: Station, o: number): Vec2 => {
    const from = (o: number): Vec2 => toward(ring[k]!, outer[k]!, o / HELD), to = (o: number): Vec2 => toward(ring[(k + 1) % n]!, outer[(k + 1) % n]!, o / HELD), a = from(o), c = to(o), long = gap(a, c);
    if (t < 1e-6 || t > 1 - 1e-6 || long < 1e-6) return toward(a, c, t);
    const m = toward(from(HELD / 2), to(HELD / 2), t);
    return toward(a, c, clamp(((m[0] - a[0]) * (c[0] - a[0]) + (m[1] - a[1]) * (c[1] - a[1])) / (long * long), 0, 1));
  };
  // Its face is on the low side, its back against the hill.
  const front = fills ? HELD : 0, back = fills ? 0 : HELD, away = fills ? 1 : -1, zone = house.yardAt(...across(stations[stations.length >> 1]!, front + away * 0.4)), brush = b.batch(zone, face), stone = b.batch(zone, cap);
  const tops = topped(stations, over, make.course), feet = stations.map((p) => p.low - 0.3), /** From here on it leans back, all of it alike, so that its faces meet at the corners. */ sill = Math.min(...feet), tall = Math.max(...stations.map((p, k) => tops[k]! - p.low)), at3 = ([x, z]: Vec2, y: number): Vec3 => [x, y, z];
  // Stretches between corners are flat, and each of them is one face.
  for (let i = 0; i + 1 < stations.length;) {
    let j = i + 1;
    while (j + 1 < stations.length && stations[j + 1]!.k === stations[i]!.k) j++;
    if (stations[i]!.k !== stations[j]!.k) { i = j; continue; }
    const part = stations.slice(i, j + 1), up = tops.slice(i, j + 1).map((y) => y - make.crown), down = feet.slice(i, j + 1), [a, c] = [part[0]!, part.at(-1)!], long = c.s - a.s;
    if (long > 0.02) {
      const ledge: [Station, number][] = steps(part, up, make.course), leaning = (y: number): number => front - away * make.lean * Math.max(0, y - sill);
      const lower = part.map((p, k): Vec3 => at3(across(p, front), down[k]!)), upper = ledge.map(([p, y]): Vec3 => at3(across(p, leaning(y)), y)), outline = [...lower, ...upper.reverse()];
      b.polygon(brush, fills ? [...outline].reverse() : outline, { bake: tall > 0.5, shy: 0.16 });
      // Where the top steps, the higher part shows its end over the lower one.
      ledge.forEach(([p, y], k) => {
        const [before, y0] = ledge[k - 1] ?? [];
        if (before !== p || y0 === undefined) return;
        const [lo, hi] = [Math.min(y, y0) - 0.02, Math.max(y, y0)], lean = leaning(hi), u = across(p, fills ? 0 : lean), v = across(p, fills ? lean : HELD), end: Vec3[] = [at3(u, lo), at3(v, lo), at3(v, hi), at3(u, hi)];
        b.polygon(brush, y > y0 ? end.reverse() : end, { bake: false });
      });
      // Its back shows where it stands over the ground it holds, which may fall away between two stations: so it goes all the way down.
      if (over > 0.1 || make.course > 0) { const rear = [...part.map((p, k): Vec3 => at3(across(p, back), down[k]!)), ...ledge.map(([p, y]): Vec3 => at3(across(p, back), y)).reverse()]; b.polygon(brush, fills ? rear : [...rear].reverse(), { bake: false }); }
      details(g, zone, part, { make, look, face, tops: up, across, front, away, brush });
      // Nobody walks through it, and it throws shade. The solid that does so ends where its face does at the top, or a face that leans back would lie inside it and be black wherever two of
      // its boxes meet. Where its feet lie at different heights the face is bent a little, and the solid keeps clear of that as well, but never gets thinner than `THIN`.
      const bent = make.lean * (Math.max(...down) - sill), shaded = (y: number): number => (fills ? Math.max(THIN, leaning(y) - bent) : Math.min(HELD - THIN, leaning(y) + bent));
      const boxed = (k: number, near: number, far: number): readonly [Vec3, Vec3] | null => { const p = across(part[k]!, near), q = across(part[k + 1]!, far), min: Vec3 = [Math.min(p[0], q[0]), Math.min(down[k]!, down[k + 1]!), Math.min(p[1], q[1])], max: Vec3 = [Math.max(p[0], q[0]), Math.min(up[k]!, up[k + 1]!), Math.max(p[1], q[1])]; return max[0] - min[0] > 0.02 && max[2] - min[2] > 0.02 ? [min, max] : null; };
      for (let k = 0; k + 1 < part.length; k++) { const body = boxed(k, 0, HELD), least = shaded(Math.max(up[k]!, up[k + 1]!)), shade = make.lean === 0 ? body : fills ? boxed(k, 0, least) : boxed(k, least, HELD); if (body) b.collider(...body); if (shade) b.occluder(...shade); }
      g.take('wall', ribbon([across(a, HELD / 2), across(c, HELD / 2)], HELD + 0.1));
    }
    i = j;
  }
  if (!closed) for (const [p, k] of [[stations[0]!, 0], [stations.at(-1)!, stations.length - 1]] as const) {
    const y = tops[k]! - make.crown, u = across(p, 0), v = across(p, HELD), ring: Vec3[] = [at3(u, feet[k]!), at3(v, feet[k]!), at3(v, y), at3(u, y)];
    b.polygon(brush, k === 0 ? ring.reverse() : ring, { bake: false });
  }
  coping(g, stations, tops, make, stone, across, closed);
  // Nobody falls off a high edge: a parapet of some height will do, or else a rail stands on the wall.
  const drops = stations.map((p, k) => tops[k]! - p.low), deep = Math.max(...drops);
  if ((look.rail || (fills && deep > FALL)) && over < 0.75 && deep > 0.45) {
    const height = Math.max(0.5, 1.02 - over), lines: Vec3[][] = [[]];
    stations.forEach((p, k) => { if (drops[k]! < 0.4) { const old = lines.at(-1)!, q = stations[k - 1]; if (old.length > 0) { const [x, z] = across(q!, HELD / 2), last = old.at(-1)!; if (Math.hypot(last[0] - x, last[2] - z) > 0.05) old.push([x, tops[k - 1]!, z]); lines.push([]); } return; } const [x, z] = across(p, HELD / 2), line = lines.at(-1)!, before = line.at(-1); if (!before || k === stations.length - 1 || stations[k + 1]!.k !== p.k || p.t === 0 || Math.abs(before[1] - tops[k]!) > 0.05 || Math.hypot(before[0] - x, before[2] - z) > 6) if (!before || Math.hypot(before[0] - x, before[2] - z) > 0.05) line.push([x, tops[k]!, z]); });
    // It runs on to where the drop is only a step or two, or a piece of it would stand there by itself.
    const needed = (line: readonly Vec3[]): boolean => look.rail !== undefined || stations.some((p, k) => { if (drops[k]! < 0.7) return false; const [x, z] = across(p, HELD / 2); return line.some((v, i) => { const u = line[i - 1]; return u && Math.hypot(u[0] - x, u[2] - z) + Math.hypot(v[0] - x, v[2] - z) < Math.hypot(u[0] - v[0], u[2] - v[2]) + 0.02; }); });
    for (const line of lines) if (line.length > 1 && needed(line)) buildRail(g, zone, line, railOf(look.rail ?? true, look.kind === 'timber' ? 'timber' : 'metal')!, { height });
  }
}

/** Heights of a wall's top: along the ground it holds, or in steps of whole courses that never fall below it. */
function topped(stations: readonly Station[], over: number, course: number): number[] {
  const wanted = stations.map((p) => p.high + over);
  if (course === 0) {
    // Between two corners its top is as straight as the ground lets it be.
    for (let i = 0; i < stations.length;) { let j = i; while (j + 1 < stations.length && stations[j + 1]!.k === stations[i]!.k) j++; taut(stations.slice(i, j + 1).map(({ s }, k) => ({ s, y: wanted[i + k]! }))).forEach((y, k) => { wanted[i + k] = y; }); i = j + 1; }
    return wanted;
  }
  const base = Math.max(...wanted), stepped = wanted.map((y) => base - Math.floor((base - y + 1e-3) / course) * course);
  // It turns a corner level, and steps before or after it.
  stations.forEach((p, k) => { const q = stations[k + 1]; if (!q || q.k === p.k) return; stepped[k] = stepped[k + 1] = Math.max(stepped[k - 1] ?? -Infinity, stepped[k]!, stepped[k + 1]!, stepped[k + 2] ?? -Infinity); });
  return stepped;
}
/** The line of a stepped top: upright where it changes, level between. */
function steps(part: readonly Station[], up: readonly number[], course: number): [Station, number][] {
  if (course === 0) return part.map((p, k) => [p, up[k]!]);
  const out: [Station, number][] = [];
  part.forEach((p, k) => {
    const y = up[k]!, before = up[k - 1];
    // The higher step reaches over to where the ground is low enough for the next.
    if (before !== undefined && Math.abs(before - y) > 1e-3) { if (before > y) out.push([p, before], [p, y]); else { out.push([part[k - 1]!, y]); out.push([p, y]); } return; }
    if (k > 0 && k < part.length - 1 && Math.abs((up[k + 1] ?? y) - y) < 1e-3) return;
    out.push([p, y]);
  });
  return out;
}

/** The stones along the top: one band where it slopes, a piece for each step where it is stepped. */
function coping(g: Garden, stations: readonly Station[], tops: readonly number[], { crown, proud, course, stones = 0 }: Make, brush: ReturnType<Garden['b']['batch']>, across: (p: Station, o: number) => Vec2, closed: boolean): void {
  const { b } = g, h = HELD / 2 + proud, c = Math.min(0.012, crown / 3), profile: Vec2[] = [[-h, 0], [-h, crown - c], [-h + c, crown], [h - c, crown], [h, crown - c], [h, 0]], pieces: { line: Vec3[]; y: number }[] = [];
  stations.forEach((p, k) => {
    const [x, z] = across(p, HELD / 2), y = tops[k]! - crown, last = pieces.at(-1);
    if (!last || (course > 0 && Math.abs(last.y - y) > 1e-3)) {
      const before = stations[k - 1], from = before && across(before, HELD / 2);
      // Between two steps the higher one covers the wall.
      if (last && from && last.y > y) last.line.push([x, last.y, z]);
      pieces.push({ y, line: from && last && last.y < y ? [[from[0], y, from[1]], [x, y, z]] : [[x, y, z]] });
      return;
    }
    last.line.push([x, y, z]); last.y = y;
  });
  for (const { line: all } of pieces) {
    // Only corners and bends are kept.
    const line = all.filter((p, k) => k === 0 || Math.hypot(p[0] - all[k - 1]![0], p[2] - all[k - 1]![2]) > 1e-3), kept = line.filter((p, k) => { const a = line[k - 1], d = line[k + 1]; if (!a || !d) return true; const l = Math.hypot(p[0] - a[0], p[2] - a[2]), m = Math.hypot(d[0] - p[0], d[2] - p[2]); if (l < 1e-3) return false; return Math.abs((p[1] - a[1]) / l - (d[1] - p[1]) / (m || 1)) > 0.02 || Math.abs((p[0] - a[0]) * (d[2] - p[2]) - (p[2] - a[2]) * (d[0] - p[0])) > 1e-4 * l * m; }), path = kept.filter((p, k) => k === 0 || Math.hypot(p[0] - kept[k - 1]![0], p[2] - kept[k - 1]![2]) > 0.01);
    if (path.length > 1 && stones > 0) { laid(g, brush, profile, path, stones); continue; }
    if (path.length > 1) b.sweep(brush, profile, closed && pieces.length === 1 ? path.slice(0, -1) : path, { closed: closed && pieces.length === 1 });
  }
}

/** Stones side by side along a line, cut to fit between its bends, with one stone cut to an angle on each corner. Rough ones are not all of a size. */
function laid(g: Garden, brush: ReturnType<Garden['b']['batch']>, profile: readonly Vec2[], path: readonly Vec3[], size: number): void {
  const random = g.house.random(`coping:${path[0]!.map((v) => v.toFixed(1)).join()}`), rough = size < 0.5 ? 0.3 : 0, last = path.length - 1, joint = 0.004;
  const long = (i: number): number => Math.hypot(path[i + 1]![0] - path[i]![0], path[i + 1]![2] - path[i]![2]), round = last > 2 && Math.hypot(path[last]![0] - path[0]![0], path[last]![2] - path[0]![2]) < 0.01;
  const at = (i: number, s: number, up = 0): Vec3 => { const p = path[i]!, q = path[i + 1]!, t = s / long(i); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + up, p[2] + (q[2] - p[2]) * t]; };
  // How far the stone on a corner reaches along both of its sides; a gentle bend has none.
  const corner = (k: number): number => {
    if (!round && (k === 0 || k === last)) return 0;
    const i = k === 0 ? last - 1 : k - 1, j = k === last ? 0 : k, [a, b, c] = [path[i]!, path[i + 1]!, path[j + 1]!];
    const cosine = ((b[0] - a[0]) * (c[0] - b[0]) + (b[2] - a[2]) * (c[2] - b[2])) / (long(i) * long(j) || 1);
    const reach = Math.min(0.36, long(i) * 0.4, long(j) * 0.4), wide = Math.abs(profile[0]![0]);
    // Shorter than the wall is wide it would fold over inside the corner.
    return cosine < 0.9 && reach > wide * Math.sqrt(Math.max(0, 1 - cosine) / Math.max(0.05, 1 + cosine)) + 0.03 ? reach : 0;
  };
  for (let i = 0; i < last; i++) {
    const from = corner(i), to = long(i) - corner(i + 1), n = Math.max(1, Math.round((to - from) / size)), ends = Array.from({ length: n + 1 }, (_, k) => from + (to - from) * (k === 0 || k === n ? k / n : (k + (random() - 0.5) * rough) / n));
    for (let k = 0; k < n; k++) { const up = rough * 0.05 * (random() - 0.5); g.b.sweep(brush, profile, [at(i, ends[k]! + (k > 0 || from > 0 ? joint : 0), up), at(i, ends[k + 1]! - (k + 1 < n || to < long(i) ? joint : 0), up)], {}); }
    if (from > 0) { const before = i === 0 ? last - 1 : i - 1; g.b.sweep(brush, profile, [at(before, long(before) - from), path[i]!, at(i, from)], {}); }
  }
}

/** What a wall of each kind shows on its face: holes for the water, piers, posts, the wire of baskets. */
function details(g: Garden, zone: Zone, part: readonly Station[], { make, look, face, tops, across, front, away, brush }: { make: Make; look: Look; face: Surface; tops: readonly number[]; across: (p: Station, o: number) => Vec2; front: number; away: number; brush: ReturnType<Garden['b']['batch']> }): void {
  const { b } = g, [a, c] = [part[0]!, part.at(-1)!], long = c.s - a.s, p = across(a, front), q = across(c, front), wide = gap(p, q), turn = Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI;
  if (long < 0.6 || wide < 0.5) return;
  const at = (s: number): { low: number; top: number } => { const k = Math.min(part.length - 1, Math.max(0, part.findIndex((o) => o.s - a.s >= s - 1e-6))); return { low: part[k]!.low, top: tops[k]! }; }, small = b.small;
  // In the frame of the face, +x along it and its outside toward `out` in z.
  const out = -away, spots = (apart: number, from = 0.5): number[] => { const n = Math.max(1, Math.round((wide - 2 * from) / apart)); return wide < 2 * from + 0.3 ? [wide / 2] : Array.from({ length: n + 1 }, (_, k) => from + (wide - 2 * from) * k / n); };
  b.place([p[0], 0, p[1]], turn, () => {
    const slab = (brush: Parameters<typeof b.box>[0], x0: number, y0: number, x1: number, y1: number, deep: number, bevel = 0.006, sunk = 0.02): void => b.box(brush, [x0, y0, Math.min(-out * sunk, out * deep)], [x1, y1, Math.max(-out * sunk, out * deep)], { bevel, bake: false, occlude: false, skip: ['B'] });
    b.small = true;
    if (make.weeps > 0) { const dark = b.batch(zone, { finish: 'rubber', color: '#2c2a27' }, 'surface', false), pipe = b.batch(zone, { finish: 'plastic', color: '#6f6c66' }, 'surface', false); for (const s of spots(make.weeps, 0.7)) { const { low, top } = at(s); if (top - low < 0.55) continue; slab(pipe, s - 0.032, low + 0.16, s + 0.032, low + 0.224, 0.012, 0.004); slab(dark, s - 0.022, low + 0.17, s + 0.022, low + 0.214, 0.0135, 0); } }
    b.small = small;
    if (look.kind === 'timber') for (const s of spots(make.piers, 0.12)) { const { low, top } = at(s); if (top - low > 0.25) slab(brush, s - 0.06, low - 0.3, s + 0.06, top - 0.02, 0.09); }
    else if (look.kind === 'gabion') {
      const wire = b.batch(zone, { finish: 'aluminium', color: '#8d9091' }, 'surface', false);
      for (const s of spots(1, 0)) { const { low, top } = at(s); b.cylinder(wire, [s, low - 0.1, out * 0.012], [s, top, out * 0.012], 0.006, { segments: 5, caps: false }); }
      const { low } = at(wide / 2), top = Math.max(...tops);
      for (let y = low + 0.02; y < top; y += 0.5) b.cylinder(wire, [0, y, out * 0.012], [wide, y, out * 0.012], 0.005, { segments: 5, caps: false });
    } else if (look.kind === 'corten') { const seam = b.batch(zone, { finish: 'steel', color: blend(face.color ?? '#8a4f30', '#2a1710', 0.35) }, 'surface', false); for (const s of spots(1.5, 0).slice(1, -1)) { const { low, top } = at(s); slab(seam, s - 0.004, low - 0.1, s + 0.004, top, 0.003, 0); } }
    else if (make.piers > 0) for (const s of spots(make.piers, 0.3)) { const { low, top } = at(s); if (top - low < HIGH) continue; slab(brush, s - 0.2, low - 0.3, s + 0.2, top - 0.22, 0.16); b.box(b.batch(zone, make.cap), [s - 0.23, top - 0.22, Math.min(0, out * 0.19)], [s + 0.23, top - 0.16, Math.max(0, out * 0.19)], { bevel: 0.01, bake: false, occlude: false }); }
  });
}

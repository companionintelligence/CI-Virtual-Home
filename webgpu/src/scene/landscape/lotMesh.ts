import type { Vec2, Vec3 } from '../geometry/MeshBuilder';
import { triangulate } from '../geometry/triangulate';
import { box, cornersOf, difference, overlapping, wound } from '../house/site/shapes';
import type { LotPlan } from '../plan';
import { COUNTRY_REACH, countryOf, type Country } from './country';
import type { Rect } from '../schema/HomeSpec';
import { ALONG, closeRim } from './rim';
import { COLUMNS, drawnAt, drawnIn, farLand, lieOf, ROWS, type FarLand, type Rim } from './farLand';
import { ease, HELD, type Pad } from './land';
import { lotHeight, woodland } from './lotGround';
import { mesaMesh, type CliffMesh } from './mesas';
import { OutlineField, outlineOf } from './outline';
import { TREES_TO } from './woods';

/** How high the ground stands in woods, up to where the crowns of their trees close, see `woodTrees`. */
const CANOPY = 4.6, EDGE = 13;
/** Metres by which far woods, which are drawn on the ground, stand higher than that. */
const CLOSED = 4.5;
/** How far under the ground around it the water of a pond stands. */
export const POND = 0.11;
/** Metres from the middle of the lot to where the land ends, below the horizon. */
export const LAND_REACH = 1800;

export interface LandMesh {
  positions: Float32Array; normals: Float32Array; /** Metres that were dug away, and how high the water stands in what was dug there: two numbers for every corner. */ dug: Float32Array; /** Woods, 0 to 1; the land stands as high as their lowest branches. */ wood: Float32Array;
  /** Metres to a river with natural banks, which a city keeps as a park; null without one. */ park: Float32Array | null;
  /** The land of a country with a shape of its own, absent around a level lot. */ far?: { /** Where each corner lies in `shape`, whether it does (0 or 1; 2 on rock that stands on it), and its true height: four numbers. */ lie: Float32Array; /** Where it really is, to the east and the south: what is far is drawn nearer, see `drawnAt`. */ true: Float32Array; shape: Float32Array; high: Float32Array; start: number; rim: Rim };
  /** Triangles on the lot, and beyond it. */ lot: Uint32Array; beyond: Uint32Array;
  /** Surface of the open water, with its depth at every corner; null on dry land. */ water: { positions: Float32Array; depth: Float32Array; indices: Uint32Array } | null;
}

interface Fine { from: number; to: number; step: number }

/** Metres from the middle of the lot to where the grid ends along its street, and across it. */
const ACROSS = 150;
/** Bearings and rings of the land beyond the grid. It is laid out around the home, so that a hill has as fine an outline from there however far off it is. A city hides most of it. */
const BEARINGS = 288, RINGS = 20;

/** A cell on a lot that slopes, in metres, and triangles of the country around it: a grid reaches only as far as something is built there. */
const SLOPING = 2.2, FAR = 10_600;

/** Rows of the far land that lie between a wall of rock and the place whose shade it takes. */
const BEFORE = 1.2;
/** Height of the eyes in the home over its ground, as the far land is laid out for them. */
const EYE = 7;
/** How high the crowns of woods stand over the ground: close by up to where they close, as the trees stand there themselves, and farther off all of them. In a dry country they stand apart from each other and raise nothing. */
const raised = (x: number, z: number, wood: number): number => (wood > 0 ? (CANOPY + CLOSED * ease(TREES_TO - 90, TREES_TO + 120, Math.hypot(x, z))) * ease(0.1, 0.8, wood) : 0);

/** Grid lines along one axis: dense where the ground needs it, further and further apart with distance, exactly on every mark. */
function gridLines(half: number, base: number, [back, on]: readonly [number, number], marks: readonly number[], fine: readonly Fine[]): number[] {
  const step = (t: number): number => fine.reduce((s, f) => Math.min(s, f.step + Math.max(f.from - t, 0, t - f.to) * 0.35), Math.max(base, (Math.abs(t) - half) * 0.16)), free: number[] = [0];
  for (const side of [-1, 1]) for (let t = 0, reach = side < 0 ? back : on; Math.abs(t) < reach;) { t += side * step(t); free.push(Math.abs(t) > reach - step(t) * 0.6 ? side * reach : t); if (Math.abs(free[free.length - 1]!) === reach) break; }
  const fixed = [...new Set(marks.map((m) => Math.round(m * 1e4) / 1e4))].filter((m) => m > 1 - back && m < on - 1);
  return [...fixed, ...free.filter((t) => t === -back || t === on || !fixed.some((m) => Math.abs(m - t) < step(t) * 0.3))].sort((p, q) => p - q).filter((t, i, all) => i === 0 || t - all[i - 1]! > 1e-3);
}

/** From how many metres on an edge of level ground has grid lines of its own. */
const STRAIGHT = 1.2;
/** Metres by which the ground around a place and the ring around that lie over each other. */
const LAP = 0.12;
const grown = ({ x, z, w, d }: Rect, by: number): Rect => ({ x: x - by, z: z - by, w: w + 2 * by, d: d + 2 * by });
const isRect = (o: readonly Vec2[]): boolean => o.length === 4 && o.every((p, i) => { const q = o[(i + 1) % 4]!; return Math.abs(p[0] - q[0]) < 1e-6 || Math.abs(p[1] - q[1]) < 1e-6; });

/** Metres between the places at which the woods of a country are looked at for the ground close by. */
const TREE = EDGE / 2;
/** Values worked out once at the corners of a grid and led over evenly between them: how dense trees stand is a question that costs three heights, and the mesh asks it for every corner two dozen times. */
function spun(value: (x: number, z: number) => number): (x: number, z: number) => number {
  const known = new Map<number, number>(), node = (i: number, j: number): number => { const key = i * 65536 + j; let v = known.get(key); if (v === undefined) known.set(key, v = value(i * TREE, j * TREE)); return v; };
  return (x, z) => { const u = x / TREE, v = z / TREE, i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j; return (node(i, j) * (1 - s) + node(i + 1, j) * s) * (1 - t) + (node(i, j + 1) * (1 - s) + node(i + 1, j + 1) * s) * t; };
}

/** The land of a lot as a mesh. `detail` 1 is a cell of five metres on level ground. */
export function lotMesh(plan: LotPlan, detail = 1): LandMesh {
  // Nothing of the ground is left inside a cut without a bank, and along its edge it keeps its height.
  // The country is that of the whole plan: without the lake that is cut into the lot it would lie at another height.
  const country = countryOf(plan), bare = lotHeight({ ...plan, cuts: plan.cuts.filter((c) => c.bank !== 0) }, country), wooded = woodland(plan).density, trees = country ? spun(wooded) : wooded, sparse = country?.made.kind === 'canyon', crowns = sparse ? (): number => 0 : raised, under = (x: number, z: number, t = trees(x, z)): number => (t > 0 && !sparse ? CANOPY * Math.min(t, trees(x - EDGE, z), trees(x + EDGE, z), trees(x, z - EDGE), trees(x, z + EDGE)) : 0), canopy: typeof under = trees === wooded ? under : spun(under), height = (x: number, z: number): number => bare(x, z) + canopy(x, z), untouched = lotHeight({ ...plan, cuts: [] }, country), dugAt = plan.cuts.filter((c) => c.bank !== 0).map((c) => grown(box(c.outline), Math.max(0, c.bank) + 1)), whole = (x: number, z: number, y: number): number => (!plan.land || dugAt.some((r) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d) ? untouched(x, z) : y), base = (plan.land ? SLOPING : 5) / detail, marks: [number[], number[]] = [[-plan.w / 2, plan.w / 2], [-plan.d / 2, plan.d / 2]], fine: [Fine[], Fine[]] = [[], []];
  const holes = plan.cuts.filter((c) => c.bank === 0), open = plan.cuts.filter((c) => c.water);
  for (const { outline, bank, water } of plan.cuts) {
    const r = box(outline);
    if (bank === 0) { if (isRect(outline)) { marks[0].push(r.x, r.x + r.w); marks[1].push(r.z, r.z + r.d); } continue; }
    if (!water) { const step = Math.max(0.3, Math.min(0.8, Math.min(r.w, r.d) / 9)) / detail, m = Math.max(0, bank); fine[0].push({ from: r.x - m, to: r.x + r.w + m, step }); fine[1].push({ from: r.z - m, to: r.z + r.d + m, step }); continue; }
    // The shore beside the lot: its lines across the slope lie close together, those along it need not.
    outline.forEach((p, i) => {
      const q = outline[(i + 1) % outline.length]!, long = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (Math.min(Math.hypot(...p), Math.hypot(...q)) > plan.w / 2 + plan.d / 2 + 30 && water.edge !== 'wall') return;
      for (const axis of [0, 1] as const) {
        if (Math.abs(p[axis] - q[axis]) > long * 0.35) continue;
        const lo = Math.min(p[axis], q[axis]), hi = Math.max(p[axis], q[axis]), wide = Math.abs(bank);
        if (water.edge === 'wall') marks[axis].push(lo, lo - wide, lo + wide); else if (Math.abs(lo) < plan.w / 2 + plan.d / 2) fine[axis].push({ from: lo - wide, to: hi + wide, step: wide / 9 / detail });
      }
    });
  }
  const apart = (plan.land?.pads ?? []).filter((p) => p.apart && p.rect).map(({ rect, soft = 1.8 }) => ({ rect: rect!, soft }));
  for (const pad of plan.land?.pads ?? []) if (!pad.apart) hold(pad);
  const wide = plan.street === 'N' || plan.street === 'S', [reachX, reachZ] = plan.street === null ? [ACROSS, ACROSS] : wide ? [ALONG, ACROSS] : [ACROSS, ALONG], rim = country ? closeRim(plan) : { west: reachX, east: reachX, north: reachZ, south: reachZ }, xs = gridLines(plan.w / 2, base, [rim.west, rim.east], marks[0], fine[0]), zs = gridLines(plan.d / 2, base, [rim.north, rim.south], marks[1], fine[1]), n = xs.length, points: Vec2[] = [];
  for (const z of zs) for (const x of xs) points.push([x, z]);
  const lot: number[] = [], beyond: number[] = [], near = { x: -plan.w / 2, z: -plan.d / 2, w: plan.w, d: plan.d };
  /** The same triangles again, but for cells that were cut: open water may lie over them. */
  const sheets: number[] = [];
  const bounds = holes.map((h) => ({ outline: wound(h.outline), r: box(h.outline), square: isRect(h.outline), place: false }));
  for (const { rect, soft } of apart) { const outline = outlineOf(grown(rect, soft)); bounds.push({ outline: wound(outline), r: box(outline), square: false, place: true }); }
  const levels = new Map<number, number>(), level = (k: number): number => { let y = levels.get(k); if (y === undefined) levels.set(k, y = bare(...points[k]!)); return y; };
  for (let j = 0; j + 1 < zs.length; j++) for (let i = 0; i + 1 < n; i++) {
    const x0 = xs[i]!, x1 = xs[i + 1]!, z0 = zs[j]!, z1 = zs[j + 1]!, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, cell = { x: x0, z: z0, w: x1 - x0, d: z1 - z0 }, into = cx > near.x && cx < near.x + near.w && cz > near.z && cz < near.z + near.d ? lot : beyond;
    const meets = bounds.filter(({ r }) => overlapping(r, cell, -0.004));
    if (meets.some(({ r, square }) => square && cx > r.x && cx < r.x + r.w && cz > r.z && cz < r.z + r.d)) continue;
    // The lot keeps its own ground, however close the next house stands.
    const cutters = meets.filter((m) => !m.square && !(m.place && into === lot)).map((m) => m.outline);
    if (cutters.length === 0) {
      const a = j * n + i, b = a + n;
      // On a slope a cell is folded along the diagonal whose ends lie closer in height, or its edges would look like teeth.
      const cell = plan.land && Math.abs(level(a) - level(b + 1)) < Math.abs(level(a + 1) - level(b)) ? [a, b, b + 1, a, b + 1, a + 1] : [a, b, a + 1, a + 1, b, b + 1];
      into.push(...cell); sheets.push(...cell);
      continue;
    }
    for (const region of difference(cornersOf(cell), cutters)) {
      const first = points.length;
      points.push(...region.outline, ...region.holes.flat());
      // Corners run counter-clockwise in x and z, which seen from above is clockwise.
      for (const [a, b, c] of triangulate(region.outline, region.holes)) into.push(first + a, first + c, first + b);
    }
  }
  apart.forEach(layPlace);
  const m = zs.length, edge = [...Array.from({ length: m - 1 }, (_, j) => j * n + n - 1), ...Array.from({ length: n - 1 }, (_, i) => m * n - 1 - i), ...Array.from({ length: m - 1 }, (_, j) => (m - 1 - j) * n), ...Array.from({ length: n - 1 }, (_, i) => i)];
  const fineness = detail * (plan.context === 'city' ? 0.6 : 1), first = points.length, laid: number[] = [];
  let bearings = 0, outer = first, far: FarLand | null = null, cliffs: CliffMesh | null = null;
  if (country) far = layCountry(country); else layRings();
  const standing = points.length;
  if (country && country.mesas.length > 0) { cliffs = mesaMesh(country.mesas, bare, Math.min(1, detail)); for (const p of cliffs.at) points.push(p); for (const k of cliffs.indices) beyond.push(standing + k); }
  for (const list of [beyond, sheets]) for (const k of laid) list.push(k);
  const count = points.length, positions = new Float32Array(count * 3), normals = new Float32Array(count * 3), dug = new Float32Array(count * 2), wood = new Float32Array(count), heights = new Float32Array(count);
  // Beside a pond the ground takes its level already, or the shoreline would lean where the two meet.
  const seas = lotHeight({ ...plan, cuts: open }, country), ponds = plan.cuts.filter((c) => c.bank !== 0 && !c.water).map((c) => { const { x, z, w, d } = box(c.outline); return { x0: x - 3, x1: x + w + 3, z0: z - 3, z1: z + d + 3 }; });
  const pondLevel = plan.grade - POND, levelAt = (x: number, z: number, y: number): number => (open.length === 0 || (ponds.some((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) && (y < seas(x, z) - 1e-3 || seas(x, z) > pondLevel)) ? pondLevel : open[0]!.water!.level);
  /** The gentler of two slopes, so that the ground beside an edge keeps its own light. */
  const gentle = (p: number, q: number): number => (p * q <= 0 ? 0 : Math.abs(p) < Math.abs(q) ? p : q), stand = (i: number, sx: number, sz: number): void => { const l = Math.hypot(sx, 1, sz); normals.set([-sx / l, 1 / l, -sz / l], i * 3); };
  const eye = country ? country.base + EYE : 0, lie = country ? new Float32Array(count * 4) : null, real = country ? new Float32Array(count * 2) : null;
  points.forEach(([x, z], i) => {
    if (cliffs && i >= standing) { stack(cliffs, i, x, z); return; }
    if (far && i >= first) { lay(far, i, x, z); return; }
    const t = trees(x, z), over = canopy(x, z, t), y = bare(x, z) + over;
    positions.set([x, y, z], i * 3); wood[i] = t; heights[i] = y;
    dug.set([whole(x, z, y - over) - y + over, levelAt(x, z, y - over)], i * 2);
    real?.set([x, z], i * 2); lie?.set([0, 0, 0, y], i * 4);
    if (i >= first && i < outer) return;
    const e = 0.2 + Math.max(0, Math.hypot(x, z) - 60) * 0.03;
    stand(i, gentle((height(x + e, z) - y) / e, (y - height(x - e, z)) / e), gentle((height(x, z + e) - y) / e, (y - height(x, z - e)) / e));
  });
  // Farther out its neighbours tell how the land lies.
  for (let i = first; i < outer; i++) {
    const k = (i - first) % bearings, ring = i - k, at = (v: number): Vec3 => [positions[v * 3]!, heights[v]!, positions[v * 3 + 2]!], a = at(ring + (k + 1) % bearings), b = at(ring + (k + bearings - 1) % bearings), c = at(i + bearings), d = at(i >= first + bearings ? i - bearings : i);
    const [ux, uy, uz, vx, vy, vz] = [a[0] - b[0], a[1] - b[1], a[2] - b[2], c[0] - d[0], c[1] - d[1], c[2] - d[2]], det = ux * vz - uz * vx;
    stand(i, (uy * vz - uz * vy) / det, (ux * vy - uy * vx) / det);
  }
  const banks = plan.context === 'city' ? open.filter((c) => c.water!.edge === 'bank') : [], sides = banks.map((c) => new OutlineField(c.outline, 60)), park = banks.length > 0 ? Float32Array.from(points, ([x, z]) => Math.max(-60, Math.min(60, ...sides.map((o) => o.at(x, z))))) : null;
  return { positions, normals, dug, wood, park, ...(far && { far: { lie: lie!, true: real!, shape: (far as FarLand).shape, high: (far as FarLand).high, start: (far as FarLand).start, rim } }), lot: new Uint32Array(lot), beyond: new Uint32Array(beyond), water: open.length > 0 ? waterMesh(open[0]!.water!.level) : country?.level != null ? waterMesh(country.level) : null };

  /** Rings around the grid, square at first and round in the end. */
  function layRings(): void {
    bearings = Math.max(48, Math.round(BEARINGS * fineness));
    const rings = Math.max(8, Math.round(RINGS * fineness)), round = LAND_REACH / Math.cos(Math.PI / bearings), from = Math.atan2(points[edge[0]!]![1], points[edge[0]!]![0]);
    for (let r = 1; r <= rings; r++) for (let k = 0; k < bearings; k++) { const a = from + (k + 0.5) / bearings * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), square = Math.min(reachX / Math.max(1e-9, Math.abs(c)), reachZ / Math.max(1e-9, Math.abs(s))), far = square * Math.pow(round / square, r / rings); points.push([c * far, s * far]); }
    const turnOf = (k: number): number => { const a = Math.atan2(points[k]![1], points[k]![0]) - from; return a < -1e-9 ? a + 2 * Math.PI : a; };
    for (let i = 0, k = 0; i < edge.length || k < bearings;) {
      const here = edge[i % edge.length]!, out = first + k % bearings, nextIn = i < edge.length ? (i + 1 === edge.length ? 2 * Math.PI : turnOf(edge[i + 1]!)) : Infinity, nextOut = k < bearings ? (k + 1.5) / bearings * 2 * Math.PI : Infinity;
      if (nextIn <= nextOut) { laid.push(here, edge[(i + 1) % edge.length]!, out); i++; } else { laid.push(out, here, first + (k + 1) % bearings); k++; }
    }
    for (let r = 0; r + 1 < rings; r++) for (let k = 0; k < bearings; k++) { const a = first + r * bearings + k, b = first + r * bearings + (k + 1) % bearings; laid.push(a, b, a + bearings, a + bearings, b, b + bearings); }
    outer = points.length - bearings;
  }

  /** The country around the grid. */
  function layCountry({ to, base: middle, woods, mesas, stands }: Country): FarLand {
    // The first column lies behind whoever enjoys the view, on a corner of the grid.
    const back = Math.atan2(-to[1], -to[0]), apart = (k: number): number => { const a = Math.atan2(points[k]![1], points[k]![0]) - back; return Math.abs(a - 2 * Math.PI * Math.round(a / (2 * Math.PI))); }, at = edge.reduce((best, k, i) => (apart(k) < apart(edge[best]!) ? i : best), 0), inner = [...edge.slice(at), ...edge.slice(0, at), edge[at]!], start = Math.atan2(points[edge[at]!]![1], points[edge[at]!]![0]);
    const land = farLand(bare, { rim, start, reach: COUNTRY_REACH, eye: middle + EYE, budget: Math.round(FAR * Math.pow(detail, 1.35)), growing: woods, crowns, stands: mesas.length > 0 ? stands : null });
    for (const p of land.points) points.push(p);
    for (const k of land.triangles) laid.push(first + k);
    // The rim of the one is sewn to the rim of the other.
    const turned = (k: number, last: boolean): number => { if (last) return 2 * Math.PI; const a = Math.atan2(points[k]![1], points[k]![0]) - start; return a < -1e-6 ? a + 2 * Math.PI : a; };
    for (let i = 0, k = 0; i + 1 < inner.length || k + 1 < land.rim;) {
      const nextIn = i + 1 < inner.length ? turned(inner[i + 1]!, i + 2 === inner.length) : Infinity, nextOut = k + 1 < land.rim ? turned(first + k + 1, k + 2 === land.rim) : Infinity;
      if (nextIn <= nextOut) { laid.push(inner[i]!, inner[i + 1]!, first + k); i++; } else { laid.push(first + k, inner[i]!, first + k + 1); k++; }
    }
    // Beyond the ends of a street the columns lean so far over that a few triangles are folded back: they are turned to show their upper side.
    for (let t = 0; t < laid.length; t += 3) {
      const [a, b, c] = [points[laid[t]!]!, points[laid[t + 1]!]!, points[laid[t + 2]!]!];
      if ((b[1] - a[1]) * (c[0] - a[0]) < (b[0] - a[0]) * (c[1] - a[1])) { const k = laid[t + 1]!; laid[t + 1] = laid[t + 2]!; laid[t + 2] = k; }
    }
    return land;
  }

  /** Sets down one corner of the country. */
  function lay({ at, heights: high, shape }: FarLand, i: number, x: number, z: number): void {
    const k = i - first, u = at[k * 2]!, v = at[k * 2 + 1]!, o = (Math.round(v * ROWS) * (COLUMNS + 1) + Math.round(u * COLUMNS)) * 4, y = high[k]!, t = shape[o + 2]!, own = y - crowns(x, z, t);
    positions.set(drawnIn([x, y, z], eye), i * 3); wood[i] = t; heights[i] = y;
    dug.set([Math.hypot(x, z) < 900 ? whole(x, z, own) - own : 0, levelAt(x, z, own)], i * 2);
    real!.set([x, z], i * 2); lie!.set([u, v, 1, y], i * 4);
    stand(i, shape[o]!, shape[o + 1]!);
  }

  /** Sets down one corner of rock that stands on the country. Its shade is that of the land before it: over the rock itself the grid is too coarse to tell. */
  function stack({ y, normals: faces }: CliffMesh, i: number, x: number, z: number): void {
    const k = i - standing, [nx, ny, nz] = [faces[k * 3]!, faces[k * 3 + 1]!, faces[k * 3 + 2]!], out = Math.hypot(nx, nz) > 0.5 ? BEFORE * (6 + 0.024 * Math.hypot(x, z)) : 0, [u, v] = lieOf(x + nx * out, z + nz * out, { rim, start: far!.start, reach: COUNTRY_REACH });
    positions.set(drawnIn([x, y[k]!, z], eye), i * 3); normals.set([nx, ny, nz], i * 3); heights[i] = y[k]!;
    dug.set([0, levelAt(x, z, y[k]!)], i * 2); real!.set([x, z], i * 2); lie!.set([u, v, 2, y[k]!], i * 4);
  }

  /** A level place beside the lot, cut out of the grid: one face, and around it a ring down or up to the ground, which reaches a little under that. */
  function layPlace({ rect, soft }: { rect: Rect; soft: number }, nth: number): void {
    // Where houses stand close to each other or to the lot, the ground between them belongs to the lot and then to the first of them.
    const inner = outlineOf(rect), outer = outlineOf(grown(rect, soft + LAP)), rim: [number, number][] = [], taken = [grown(near, -LAP), ...apart.slice(0, nth).map((p) => grown(p.rect, p.soft))].filter((r) => overlapping(r, box(outer), -0.004));
    inner.forEach((p, i) => {
      const q = inner[(i + 1) % 4]!, a = outer[i]!, b = outer[(i + 1) % 4]!, parts = Math.max(2, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3.2 * Math.min(1, detail)));
      for (let k = 0; k < parts; k++) { const t = k / parts; rim.push([points.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) - 1, points.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) - 1]); }
    });
    const up = (a: number, b: number, c: number): void => {
      const [p, q, r] = [points[a]!, points[b]!, points[c]!], cutters = taken.filter((t) => overlapping(t, box([p, q, r]), -0.004)).map((t) => wound(outlineOf(t)));
      if (cutters.length === 0) { if ((q[1] - p[1]) * (r[0] - p[0]) > (q[0] - p[0]) * (r[1] - p[1])) beyond.push(a, b, c); else beyond.push(a, c, b); return; }
      for (const { outline, holes: within } of difference([p, q, r], cutters)) { const first = points.length; points.push(...outline, ...within.flat()); for (const [i, j, k] of triangulate(outline, within)) beyond.push(first + i, first + k, first + j); }
    };
    rim.forEach(([a, u], k) => { const [b, v] = rim[(k + 1) % rim.length]!; up(a, u, b); up(b, u, v); if (k > 0 && k + 1 < rim.length) up(rim[0]![0], a, b); });
  }

  /** Grid lines along the edges of ground that was made level: on both faces of the wall that holds it, or down the bank around it. */
  function hold({ rect, poly, soft = 1.8, wall }: Pad): void {
    const outline = poly ?? outlineOf(rect!), over = wall ? HELD : Math.max(0.05, soft);
    outline.forEach((p, i) => {
      const q = outline[(i + 1) % outline.length]!;
      for (const axis of [0, 1] as const) {
        const lo = Math.min(p[axis], q[axis]), hi = Math.max(p[axis], q[axis]);
        // The many short edges of a curve get a finer grid together, not a line each.
        if (hi - lo > 0.05 || (!wall && Math.hypot(q[0] - p[0], q[1] - p[1]) < STRAIGHT)) { if (Math.abs(p[1 - axis]! - q[1 - axis]!) > 0.05 || hi - lo <= 0.05) fine[axis].push({ from: lo - over, to: hi + over, step: Math.max(0.45, over / 3) / detail }); continue; }
        const inside = outline.reduce((sum, c) => sum + c[axis], 0) / outline.length < lo ? 1 : -1;
        if (wall) marks[axis].push(lo, lo + inside * HELD); else { marks[axis].push(lo, lo + inside * over); fine[axis].push({ from: Math.min(lo, lo + inside * over), to: Math.max(lo, lo + inside * over), step: Math.max(0.4, over / 4) / Math.min(1, detail) }); }
      }
    });
  }

  /** Every triangle that reaches under the water's level, as a level sheet; the ground itself draws the shoreline. */
  function waterMesh(level: number): LandMesh['water'] {
    const lake = country?.level != null && Math.abs(country.level - level) < 0.01, index = new Map<number, number>(), at: number[] = [], depth: number[] = [], indices: number[] = [], within = new Map<number, boolean>(), waters = open.map((c) => new OutlineField(c.outline, 0.5));
    const corner = (k: number): number => { let v = index.get(k); if (v === undefined) { v = at.length / 3; index.set(k, v); at.push(positions[k * 3]!, country ? eye + (level - eye) * drawnAt(Math.hypot(...points[k]!)) / Math.max(1e-6, Math.hypot(...points[k]!)) : level, positions[k * 3 + 2]!); depth.push(level - heights[k]!); } return v; };
    const wet = (k: number): boolean => { let is = within.get(k); if (is === undefined) within.set(k, is = lake || waters.some((o) => o.at(positions[k * 3]!, positions[k * 3 + 2]!) < 0.5)); return is; };
    for (let t = 0; t < sheets.length; t += 3) {
      const three = [sheets[t]!, sheets[t + 1]!, sheets[t + 2]!];
      if (three.some((k) => heights[k]! <= level) && three.some(wet)) indices.push(...three.map(corner));
    }
    return { positions: new Float32Array(at), depth: new Float32Array(depth), indices: new Uint32Array(indices) };
  }
}

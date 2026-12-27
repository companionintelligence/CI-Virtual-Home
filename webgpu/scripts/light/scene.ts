import { POOL_LAMP } from '../../src/core/photometry';
import { FINISHES, SPECS, kept } from '../../src/rendering/materials/finishes';
import { kelvinToLinear, luminance, sunAt, type Rgb } from '../../src/scene/atmosphere';
import { linear } from '../../src/scene/foliage/color';
import { speciesFor, speciesInfo } from '../../src/scene/foliage/species';
import { LAMP_KINDS } from '../../src/scene/geometry/occlusionBake';
import { cross, unit, type Finish, type Vec3 } from '../../src/scene/geometry/MeshBuilder';
import { lotMesh } from '../../src/scene/landscape/lotMesh';
import type { HomePlan, Luminaire, LotPlan, PackedBatch } from '../../src/scene/plan';
import { SETUP } from '../../src/scene/portals';
import { printAt } from '../../src/scene/prints/places';
import { builtInto, groundNormal } from '../../src/scene/groundNormal';
import { createGround } from '../../src/scene/terrain';
import { layoutOf, type Grid } from '../../src/light/layout';
import { placesWithin, type Within } from './fit';
import { CELLS } from './sky';
import { CHARTED, CLOTH, LAND, MIRROR, THIN, TRIANGLE, Tracer, type Obstacles } from './tracer';
import { growTree } from './tree';
import { finishPart } from '../../src/scene/walls';

/**
 * What is worked out for every point, all at once: the daylight of a clear sky and lamplight in three colors, firelight, the daylight of an overcast sky, and what
 * the sun adds at each of the hours: what its rays throw around, and what makes the sky of that hour differ from that of the day.
 */
export const HOURS = [7.2, 9, 10.9, 12.8, 14.4, 15.8, 16.9, 17.3] as const;
export const DAY = 0, LAMPS = 3, FIRE = 6, DECK = 7, SUN = 8, PARTS = SUN + HOURS.length;
/** Numbers per lamp: middle, way it faces, candela, radius, its kind, color; then its spots. */
const LAMP = 12, SPOTS = 32;
/** Stands for no point at all. */
export const NOWHERE = 0xffffff;
/** Marks of a point: light on both faces counts, and it lies on the cloth of a lampshade. */
export const BOTH = 1, SHADE = 2;
/** Texel, vertex or ground: metres between a point and its surface. */
const LIFT = 0.002;

export interface Scene extends Obstacles {
  /** Per corner of a triangle: texels across and up in the atlas, or the corner's own point. */ places: Float32Array;
  points: number; at: Float32Array; facing: Float32Array; marks: Uint8Array; /** Per point on a mesh the way along its surface to the middle of its triangles; nothing for others. */ inward: Float32Array; /** Light a point gives back, 0-1 per color, and the lamplight it gives off by itself. */ albedo: Float32Array; glow: Float32Array;
  width: number; /** The point of every texel of the atlas, or -1. */ texels: Int32Array; /** x, y, width and height of each chart, and the point of each vertex that has none. */ slots: Int32Array; vertices: Int32Array[];
  /** Points within the faces of meshes, right after those at their corners. */ within: Within; grid: Grid; ground: number; /** Places of the grid where nobody sees the ground. */ built: Uint8Array; /** The lot is not level, so that walls stand in soil. */ lies: boolean; /** Per place of the grid the point on top of what grows there, or -1. */ canopy: Int32Array; crowned: number; /** Points that stand for level ground far from the home and for the cells of the sky, then those on surfaces whose light is not kept. */ open: number; sky: number; unseen: number;
  lamps: Float32Array; suns: Float32Array; /** How kinds of lamps shine by the cosine of the way, and per kind: 1 where up and down are alike, 2 for a fire. */ curves: Float32Array; kinds: Uint8Array;
  /** `WINDOW` numbers each: middle, the way out, along its width and its height, half of both. */ windows: Float32Array;
}

const COVERS: Readonly<Record<LotPlan['cover'], Finish>> = { lawn: 'lawn', meadow: 'meadow', forest: 'forestFloor', desert: 'desertGround', gravel: 'gravel', urban: 'pavers' };
const BEYOND: Readonly<Record<LotPlan['context'], Finish>> = { suburb: 'lawn', waterfront: 'lawn', city: 'asphalt', rural: 'meadow', forest: 'forestFloor', desert: 'desertGround', hillside: 'meadow' };
/** Metres around a level lot where rays can meet its land, and around any where they meet small plants and trees; past them it is level and open. A lot on a slope has hills around it, which count as far as they go. */
const NEARBY = 40, PLANTED = 25, WOODED = 150;
/** Metres above the ground: a crown that begins lower belongs to what grows there, a higher one stands over it. */
const LOWEST = 1;
/** Shares of light that clear and frosted glass let through. */
const THROUGH = { glass: 0.88, frosted: 0.6, milky: 0.7 } as const;
/** Numbers per crown: middle, 1 / radii, how dense, its point. */
const CROWN = 8;
/** Candela per square metre of what glows by itself, times its paint, as HomeMaterials draws it. */
const NITS = { screen: 160, led: 900, cove: 1500 } as const;

/** Leaves, blades and stones also mirror a little of the sky from their surface, whatever their color. */
const glossy = (color: readonly number[]): Rgb => color.map((c) => Math.min(0.9, c + 0.03)) as unknown as Rgb;

/** Share of light that slips through between the threads, leaves and blades of thin matter. */
const LOOSE: Partial<Record<Finish, number>> = { sheer: 0.5, linen: 0.25, cotton: 0.15, paper: 0.2, porcelain: 0.35, canvas: 0.08, leaf: 0.08 };
const looseness = ({ kind, normals }: PackedBatch, v: number): number => (kind === 'thin' || kind === 'shade' ? (LOOSE[FINISHES[finishPart(normals[v * 4 + 3]!)]!] ?? 0) + (kind === 'shade' ? 0.2 : 0) : 0);

/** Color of the light a vertex gives back. A leaf gives back little, and what goes on into the room has passed between leaves more than through them. */
function albedoOf(batch: PackedBatch, v: number, prints: HomePlan['prints']): Rgb {
  const color = colorOf(batch, v, prints);
  if (batch.kind !== 'thin' || FINISHES[finishPart(batch.normals[v * 4 + 3]!)] !== 'leaf') return color;
  const gray = luminance(color);
  return color.map((c) => 0.25 * c + 0.35 * gray) as unknown as Rgb;
}

/** Average color of a vertex as light sees it. */
function colorOf(batch: PackedBatch, v: number, prints: HomePlan['prints']): Rgb {
  if (batch.kind === 'mirror') return [0.92, 0.93, 0.92];
  const finish = FINISHES[finishPart(batch.normals[v * 4 + 3]!)]!, absolute = (batch.tints[v * 4 + 3]! & 64) > 0, told = [0, 1, 2].map((k) => (batch.tints[v * 4 + k]! / 255) ** 2 * 4) as unknown as Rgb, paint = absolute ? kept(told, finish) : told, own = absolute ? [1, 1, 1] : SPECS[finish].color;
  const print = batch.kind === 'print' ? printAt(prints, batch.uvs[v * 2]!, batch.uvs[v * 2 + 1]!)?.colors.map(linear) : undefined, drawn = print?.length ? [0, 1, 2].map((k) => print.reduce((sum, c) => sum + c[k]!, 0) / print.length) : [1, 1, 1];
  return [0, 1, 2].map((k) => Math.min(0.92, paint[k]! * (print?.length ? drawn[k]! : own[k]!))) as unknown as Rgb;
}

const markOf = ({ kind }: PackedBatch): number => (kind === 'thin' ? BOTH : kind === 'shade' ? BOTH | SHADE : 0);

export function buildScene(plan: HomePlan): Scene {
  const { batches, atlas } = plan, { width, slots, shadeRow } = atlas, warm = kelvinToLinear(2700);
  const owners = new Int32Array(width * shadeRow).fill(-1);
  for (let c = 1; c < slots.length / 4; c++) for (let y = 0; y < slots[c * 4 + 3]!; y++) { const from = (slots[c * 4 + 1]! + y) * width + slots[c * 4]!; owners.fill(c, from, from + slots[c * 4 + 2]!); }

  // Triangles of the atlas by chart, and the texels they need.
  const at: number[] = [], facing: number[] = [], albedo: number[] = [], glow: number[] = [], marks: number[] = [], texels = new Int32Array(width * shadeRow).fill(-1), vertices: Int32Array[] = [], inward: number[] = [];
  const add = (p: Vec3, n: Vec3, color: Rgb, light: Rgb | null = null, mark = 0): number => { at.push(p[0] + n[0] * LIFT, p[1] + n[1] * LIFT, p[2] + n[2] * LIFT); facing.push(...n); albedo.push(...color); if (light) glow.push(...light); else glow.push(0, 0, 0); marks.push(mark); return marks.length - 1; };
  const across = batches.map((b) => Float32Array.from(b.occlusion, (v, i) => v / 65535 * (i % 2 === 0 ? width : atlas.height) - 0.5)), chartOf = (b: number, i: number): number => {
    // By its middle: a corner may lie a little past the edge.
    let x = 0, y = 0;
    for (let j = i; j < i + 3; j++) { const v = batches[b]!.indices[j]! * 2; if (across[b]![v + 1]! >= shadeRow - 0.5) return -1; x += across[b]![v]! / 3; y += across[b]![v + 1]! / 3; }
    return owners[Math.round(y) * width + Math.round(x)]!;
  };
  const patches = new Map<number, { from: number[]; corners: number[] }>();
  batches.forEach(({ kind, indices }, b) => {
    if (kind === 'flame' || kind === 'mist') return;
    for (let i = 0; i < indices.length; i += 3) {
      const c = chartOf(b, i);
      if (c < 1) continue;
      let patch = patches.get(c);
      if (!patch) patches.set(c, patch = { from: [], corners: [] });
      patch.from.push(b); patch.corners.push(indices[i]!, indices[i + 1]!, indices[i + 2]!);
    }
  });
  for (const [c, { from, corners }] of [...patches].sort((p, q) => p[0] - q[0])) layChart(c, from, corners);

  /** `from` names the batch of each triangle: a floor of several finishes is one chart. */
  function layChart(c: number, from: readonly number[], corners: readonly number[]): void {
    const sx = slots[c * 4]!, sy = slots[c * 4 + 1]!, w = slots[c * 4 + 2]!, h = slots[c * 4 + 3]!, count = corners.length / 3;
    const place = (i: number, axis: 0 | 1): number => across[from[Math.floor(i / 3)]!]![corners[i]! * 2 + axis]!, xs = Float64Array.from(corners, (_, i) => place(i, 0) - sx), ys = Float64Array.from(corners, (_, i) => place(i, 1) - sy), turn = (i: number): number => (xs[i + 1]! - xs[i]!) * (ys[i + 2]! - ys[i]!) - (xs[i + 2]! - xs[i]!) * (ys[i + 1]! - ys[i]!);
    // The widest triangle says how texels lie in space.
    let widest = 0;
    for (let t = 1; t < count; t++) if (Math.abs(turn(t * 3)) > Math.abs(turn(widest * 3))) widest = t;
    const k = widest * 3, area = turn(k);
    if (!(Math.abs(area) > 1e-6)) return;
    const { positions, normals } = batches[from[widest]!]!, p = [0, 1, 2].map((j) => [0, 1, 2].map((a) => positions[corners[k + j]! * 3 + a]!)) as [number[], number[], number[]], n0 = corners[k]!, n = unit([normals[n0 * 4]!, normals[n0 * 4 + 1]!, normals[n0 * 4 + 2]!]);
    const x1 = xs[k + 1]! - xs[k]!, y1 = ys[k + 1]! - ys[k]!, x2 = xs[k + 2]! - xs[k]!, y2 = ys[k + 2]! - ys[k]!;
    const du = [0, 1, 2].map((a) => ((p[1][a]! - p[0][a]!) * y2 - (p[2][a]! - p[0][a]!) * y1) / area), dv = [0, 1, 2].map((a) => ((p[2][a]! - p[0][a]!) * x1 - (p[1][a]! - p[0][a]!) * x2) / area);
    const inside = (x: number, y: number, t: number): boolean => { const s = Math.sign(turn(t)); for (let j = 0; j < 3; j++) { const a = t + j, q = t + (j + 1) % 3; if (((xs[q]! - xs[a]!) * (y - ys[a]!) - (ys[q]! - ys[a]!) * (x - xs[a]!)) * s < -1e-3) return false; } return true; };
    const covered = (x: number, y: number): number => { for (let t = 0; t < count; t++) if (inside(x, y, t * 3)) return t; return -1; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      let x = i, y = j, own = covered(x, y);
      if (own < 0) {
        // Past the edge of the surface: light is taken from the nearest point on it.
        let nearest = 1.45;
        for (let t = 0; t < count; t++) for (let e = 0; e < 3; e++) {
          const a = t * 3 + e, q = t * 3 + (e + 1) % 3, ex = xs[q]! - xs[a]!, ey = ys[q]! - ys[a]!, along = Math.min(1, Math.max(0, ((i - xs[a]!) * ex + (j - ys[a]!) * ey) / (ex * ex + ey * ey || 1))), qx = xs[a]! + ex * along, qy = ys[a]! + ey * along, d = Math.hypot(qx - i, qy - j);
          if (d < nearest) { nearest = d; x = qx; y = qy; own = t; }
        }
        if (own < 0) continue;
      }
      // Held a little inside its edges, where it would touch what stands there.
      const inset = 0.2, left = covered(x - inset, y) < 0, rightward = covered(x + inset, y) < 0, above = covered(x, y - inset) < 0, below = covered(x, y + inset) < 0;
      x += (left && !rightward ? inset : rightward && !left ? -inset : 0); y += (above && !below ? inset : below && !above ? -inset : 0);
      const batch = batches[from[own]!]!, v = corners[own * 3]!, o = [0, 1, 2].map((a) => p[0][a]! + du[a]! * (x - xs[k]!) + dv[a]! * (y - ys[k]!)) as unknown as Vec3;
      texels[(sy + j) * width + sx + i] = add(o, n, albedoOf(batch, v, plan.prints), glowOf(batch, v), markOf(batch));
    }
  }

  /** Lamplight that a surface gives off, as the lux that would make it as bright. */
  function glowOf(batch: PackedBatch, v: number): Rgb | null {
    if (batch.kind !== 'screen' && batch.kind !== 'led' && batch.kind !== 'cove') return null;
    // Across a light strip the glow falls off as a power of the way; its corners give the same light in total.
    const own = batch.kind === 'cove' ? warm.map((k) => k * (batch.uvs[v * 2 + 1]! > 0.5 ? 0.648 : 0.06)) : colorOf(batch, v, plan.prints);
    return own.map((k) => k * NITS[batch.kind as keyof typeof NITS] * Math.PI) as unknown as Rgb;
  }

  // Points of meshes, a little toward the middle of their triangles, clear of what they touch. Surfaces of different colors at one place have one each.
  const layout = layoutOf(plan), middle = new Float64Array(layout.vertices * 4), first = new Int32Array(layout.vertices).fill(-1), others = new Map<number, number[]>();
  batches.forEach(({ positions, indices }, b) => {
    const own = layout.points[b]!;
    for (let i = 0; i < indices.length; i += 3) {
      const t = [indices[i]!, indices[i + 1]!, indices[i + 2]!], [p, q, r] = t.map((v) => [positions[v * 3]!, positions[v * 3 + 1]!, positions[v * 3 + 2]!]) as [number[], number[], number[]], area = Math.hypot(...cross([q[0]! - p[0]!, q[1]! - p[1]!, q[2]! - p[2]!], [r[0]! - p[0]!, r[1]! - p[1]!, r[2]! - p[2]!]));
      for (const v of t) { const o = own[v]! * 4; if (o < 0) continue; for (let a = 0; a < 3; a++) middle[o + a]! += (p[a]! + q[a]! + r[a]!) / 3 * area; middle[o + 3]! += area; }
    }
  });
  const isLike = (p: number, color: Rgb, light: Rgb | null, mark: number): boolean => { for (let k = 0; k < 3; k++) if (albedo[p * 3 + k] !== color[k] || glow[p * 3 + k] !== (light ? light[k] : 0)) return false; return marks[p] === mark; };
  batches.forEach((batch, b) => {
    const { positions, normals } = batch;
    vertices.push(layout.points[b]!.map((p, v) => {
      if (p < 0) return -1;
      const color = albedoOf(batch, v, plan.prints), light = glowOf(batch, v), mark = markOf(batch), known = first[p]!, more = others.get(p);
      if (known >= 0 && isLike(known, color, light, mark)) return known;
      const like = more?.find((o) => isLike(o, color, light, mark));
      if (like !== undefined) return like;
      const area = middle[p * 4 + 3]!, q = [0, 1, 2].map((a) => positions[v * 3 + a]!), d = q.map((x, a) => (area > 0 ? middle[p * 4 + a]! / area - x : 0)), pull = Math.min(0.2, 0.015 / (Math.hypot(...d) || 1));
      const made = add(q.map((x, a) => x + d[a]! * pull) as unknown as Vec3, unit([normals[v * 4]!, normals[v * 4 + 1]!, normals[v * 4 + 2]!]), color, light, mark);
      d.forEach((x, a) => { inward[made * 3 + a] = x * (1 - pull); });
      if (known < 0) first[p] = made; else if (more) more.push(made); else others.set(p, [made]);
      return made;
    }));
  });
  const within = placesWithin(batches, vertices, (b, v, at, normal) => { const batch = batches[b]!; return add(at, normal, albedoOf(batch, v, plan.prints), glowOf(batch, v), markOf(batch)); });

  // The ground of the lot, then the tops of what grows there, one point for each crown, for the open land and for each cell of the sky.
  const { ground: land } = plan, height = createGround(land), box = land.kind === 'lot' ? { x: -land.w / 2 - 2, z: -land.d / 2 - 2, w: land.w + 4, d: land.d + 4 } : { x: plan.bounds.min[0] - 10, z: plan.bounds.min[2] - 10, w: plan.bounds.max[0] - plan.bounds.min[0] + 20, d: plan.bounds.max[2] - plan.bounds.min[2] + 20 };
  const step = 0.25, grid: Grid = { x: box.x, z: box.z, step, columns: Math.ceil(box.w / step) + 1, rows: Math.ceil(box.d / step) + 1 }, ground = marks.length, lies = land.kind === 'lot' && land.land !== undefined, near = lies ? Infinity : NEARBY;
  const covering = glossy(SPECS[land.kind === 'lot' ? COVERS[land.cover] : 'ground'].color), beyond = glossy(SPECS[land.kind === 'lot' ? BEYOND[land.context] : 'ground'].color), watery = land.kind === 'lot' ? land.cuts.filter((c) => c.water).map((c) => c.water!.level) : [land.seaLevel];
  // Snow gives most of the light back.
  const snowed = land.kind === 'lot' && (land.winter?.snow ?? 0) > 0.03 ? glossy([0.84, 0.86, 0.89]) : null;
  for (let j = 0; j < grid.rows; j++) for (let i = 0; i < grid.columns; i++) {
    const x = grid.x + i * step, z = grid.z + j * step, y = height(x, z), over = land.kind === 'lot' && (Math.abs(x) > land.w / 2 || Math.abs(z) > land.d / 2);
    add([x, y + 0.04, z], lies ? groundNormal(height, x, z, step) : [0, 1, 0], watery.some((level) => y < level - 0.05) ? [0.03, 0.05, 0.06] : snowed ?? (over ? beyond : covering));
  }
  const buried = builtInto(land), built = Uint8Array.from({ length: marks.length - ground }, (_, i) => (buried?.(grid.x + i % grid.columns * step, grid.z + Math.floor(i / grid.columns) * step) ? 1 : 0));
  const crowns: number[] = [], leaves: Rgb[] = [], tops = new Float32Array(grid.columns * grid.rows).fill(-Infinity);
  /** Raises the top of what grows over a place. It counts a little beyond a plant's edge, where its leaves reach. */
  const cover = (x: number, z: number, wide: number, middle: number, up: number): void => {
    const reach = wide + 0.15, [i0, j0, i1, j1] = [(x - reach - grid.x) / step, (z - reach - grid.z) / step, (x + reach - grid.x) / step, (z + reach - grid.z) / step] as const;
    for (let j = Math.max(0, Math.ceil(j0)); j <= Math.min(grid.rows - 1, j1); j++) for (let i = Math.max(0, Math.ceil(i0)); i <= Math.min(grid.columns - 1, i1); i++) {
      const far = Math.hypot(grid.x + i * step - x, grid.z + j * step - z), k = j * grid.columns + i;
      if (far < reach) tops[k] = Math.max(tops[k]!, middle + up * Math.sqrt(Math.max(0, 1 - (far / wide) ** 2)) + 0.04);
    }
  };
  for (const { species: name, x, z, y, height: tall, spread, leaf, tone } of plan.plants) {
    const species = speciesFor(name) ?? 'viburnum', info = speciesInfo(species);
    const near = info.kind === 'tree' ? WOODED : PLANTED;
    if (info.kind === 'climber' || x < box.x - near || x > box.x + box.w + near || z < box.z - near || z > box.z + box.d + near) continue;
    const foot = y ?? height(x, z), hedge = info.kind === 'hedge', wide = Math.max(0.05, (hedge ? 0.7 : info.spread * (spread ?? tall / info.height)) / 2), palm = species.endsWith('palm'), tree = info.kind === 'tree';
    const high = species === 'old-oak', middle = foot + tall * (palm ? 0.9 : high ? 0.73 : tree ? 0.62 : 0.5), up = tall * (palm ? 0.14 : high ? 0.28 : tree ? 0.4 : 0.55), color = glossy(linear(leaf ?? info.leaf).map((c) => c * tone * 0.5));
    crowns.push(x, middle, z, 1 / wide, 1 / up, 1 / wide, (tree ? palm ? 1.1 : 1.9 : hedge ? 5 : info.kind === 'shrub' ? 2.6 : 1.4) / (2 * wide), -1); leaves.push(color);
    // Low plants stand in the shade of their neighbors and of trees, but not in their own. The lowest leaves of a tall tree do.
    if (middle - up < foot + LOWEST) cover(x, z, wide, middle, up); else cover(x, z, wide, foot + LOWEST, 0);
  }
  const canopy = Int32Array.from(tops, (y, k) => (y > -Infinity ? add([grid.x + k % grid.columns * step, y, grid.z + Math.floor(k / grid.columns) * step], [0, 1, 0], covering) : -1));
  const crowned = marks.length;
  leaves.forEach((color, i) => { const [x, middle, z, , up] = crowns.slice(i * CROWN) as [number, number, number, number, number]; crowns[(i + 1) * CROWN - 1] = add([x, middle + 1 / up + 0.03, z], [0, 1, 0], color); });
  const open = add([0, 1e4, 0], [0, 1, 0], beyond), sky = open + 1;
  for (let c = 0; c < CELLS; c++) add([0, 1e4, 0], [0, 1, 0], [1, 1, 1]);

  // Streets, the houses next door and other plain faces have no light on file, but they give some back: from halfway between each corner and the middle of the face.
  const unseen = marks.length, plain = batches.map((batch, b) => {
    const { kind, positions, normals, indices } = batch, own = new Int32Array(positions.length / 3).fill(-1), middle = new Float64Array(own.length * 4);
    if (kind === 'flame' || kind === 'glow' || kind === 'mist' || kind === 'lens' || kind in THROUGH) return own;
    for (let i = 0; i < indices.length; i += 3) {
      if (chartOf(b, i) > 0 || vertices[b]![indices[i]!]! >= 0) continue;
      const t = [indices[i]!, indices[i + 1]!, indices[i + 2]!], [p, q, r] = t.map((v) => [positions[v * 3]!, positions[v * 3 + 1]!, positions[v * 3 + 2]!]) as unknown as [Vec3, Vec3, Vec3], area = Math.hypot(...cross([q[0] - p[0], q[1] - p[1], q[2] - p[2]], [r[0] - p[0], r[1] - p[1], r[2] - p[2]]));
      for (const v of t) { for (let a = 0; a < 3; a++) middle[v * 4 + a]! += (p[a]! + q[a]! + r[a]!) / 3 * area; middle[v * 4 + 3]! += area; }
    }
    for (let v = 0; v < own.length; v++) if (middle[v * 4 + 3]! > 0) own[v] = add([0, 1, 2].map((a) => (positions[v * 3 + a]! + middle[v * 4 + a]! / middle[v * 4 + 3]!) / 2) as unknown as Vec3, unit([normals[v * 4]!, normals[v * 4 + 1]!, normals[v * 4 + 2]!]), albedoOf(batch, v, plan.prints), glowOf(batch, v), markOf(batch));
    return own;
  });

  // Solid triangles, and panes apart from them.
  const solid: number[] = [], places: number[] = [], flags: number[] = [], pores: number[] = [], shells: number[] = [], panes: number[] = [], through: number[] = [];
  let shell = 0;
  batches.forEach((batch, b) => {
    const { kind, positions, indices } = batch, gone = batch.ranges.filter(({ part }) => part === SETUP);
    if (kind === 'flame' || kind === 'glow' || kind === 'mist' || kind === 'lens') return;
    const clear = kind in THROUGH, count = positions.length / 3, joined = Int32Array.from({ length: count }, (_, i) => i), root = (v: number): number => { let r = v; while (joined[r] !== r) r = joined[r] = joined[joined[r]!]!; return r; };
    if (!clear) for (let i = 0; i < indices.length; i += 3) { const r = root(indices[i]!); joined[root(indices[i + 1]!)] = r; joined[root(indices[i + 2]!)] = r; }
    for (let i = 0; i < indices.length; i += 3) {
      const [p, q, r] = [indices[i]!, indices[i + 1]!, indices[i + 2]!], corner = [0, 1, 2].map((a) => positions[p * 3 + a]!), e = [0, 1, 2].map((a) => positions[q * 3 + a]! - corner[a]!) as unknown as Vec3, f = [0, 1, 2].map((a) => positions[r * 3 + a]! - corner[a]!) as unknown as Vec3;
      // What lies about only while the Core is set up casts no shade on the days after.
      if (Math.hypot(...cross(e, f)) < 1e-10 || gone.some(({ start, count }) => i >= start && i < start + count)) continue;
      if (clear) { panes.push(...corner, ...e, ...f); through.push(THROUGH[kind as keyof typeof THROUGH]); continue; }
      const chart = chartOf(b, i), charted = chart > 0, limit = (v: number, from: number, size: number): number => Math.min(from + size - 1.001, Math.max(from + 0.001, v));
      solid.push(...corner, ...e, ...f);
      flags.push((kind === 'thin' ? THIN : kind === 'shade' ? CLOTH : kind === 'mirror' ? MIRROR : 0) | (charted ? CHARTED : 0));
      pores.push(Math.round(looseness(batch, p) * 255)); shells.push(shell + root(p));
      for (const v of [p, q, r]) {
        const x = across[b]![v * 2]!, y = across[b]![v * 2 + 1]!;
        if (charted) places.push(limit(x, slots[chart * 4]!, slots[chart * 4 + 2]!), limit(y, slots[chart * 4 + 1]!, slots[chart * 4 + 3]!));
        else { const p = Math.max(vertices[b]![v]!, plain[b]![v]!, y < shadeRow - 0.5 ? texels[Math.round(y) * width + Math.round(x)]! : -1); places.push(p < 0 ? NOWHERE : p, 0); }
      }
    }
    shell += count;
  });
  const lay = (positions: Float32Array, indices: Uint32Array): void => {
    for (let i = 0; i < indices.length; i += 3) {
      const t = [0, 1, 2].map((j) => indices[i + j]!), x = t.map((v) => positions[v * 3]!), z = t.map((v) => positions[v * 3 + 2]!);
      if (Math.min(...x) > box.x + box.w + near || Math.max(...x) < box.x - near || Math.min(...z) > box.z + box.d + near || Math.max(...z) < box.z - near) continue;
      const y = t.map((v) => positions[v * 3 + 1]!);
      solid.push(x[0]!, y[0]!, z[0]!, x[1]! - x[0]!, y[1]! - y[0]!, z[1]! - z[0]!, x[2]! - x[0]!, y[2]! - y[0]!, z[2]! - z[0]!); flags.push(LAND); pores.push(0); shells.push(-1); places.push(0, 0, 0, 0, 0, 0);
    }
  };
  /** Soil under all of the land. A ray that goes down inside a hill would find nothing, and be taken for one that ends on open land in full daylight. This sheet faces down, so from above it is the back of something. */
  const bury = (positions: Float32Array): void => {
    let [low, wide] = [0, 0];
    for (let v = 0; v < positions.length; v += 3) { low = Math.min(low, positions[v + 1]!); wide = Math.max(wide, Math.abs(positions[v]!), Math.abs(positions[v + 2]!)); }
    lay(Float32Array.from([-wide, low - 1, -wide, 3 * wide, low - 1, -wide, -wide, low - 1, 3 * wide]), Uint32Array.from([0, 1, 2]));
  };
  if (land.kind === 'lot') { const mesh = lotMesh(land); lay(mesh.positions, mesh.lot); lay(mesh.positions, mesh.beyond); if (lies) bury(mesh.positions); }
  else {
    const n = 176, cx = box.x + box.w / 2, cz = box.z + box.d / 2, warp = (i: number): number => Math.sinh((i / n * 2 - 1) * 5.4) / Math.sinh(5.4) * 1300, positions = new Float32Array((n + 1) ** 2 * 3), indices: number[] = [];
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = cx + warp(i), z = cz + warp(j), a = j * (n + 1) + i, b = a + n + 1; positions.set([x, height(x, z), z], a * 3); if (i < n && j < n) indices.push(a, b, a + 1, a + 1, b, b + 1); }
    lay(positions, Uint32Array.from(indices));
  }

  const boxesOf = (list: readonly number[]): Float32Array => Float32Array.from({ length: list.length / TRIANGLE * 6 }, (_, i) => { const a = i % 6, o = Math.floor(i / 6) * TRIANGLE + a % 3, e = list[o + 3]!, f = list[o + 6]!; return list[o]! + (a < 3 ? Math.min(0, e, f) : Math.max(0, e, f)); });
  /** The numbers of things four by four, in the order of their tree. */
  const pack = (list: readonly number[], size: number, order: Int32Array): Float32Array => { const out = new Float32Array(order.length * size); order.forEach((from, to) => { if (from >= 0) for (let k = 0; k < size; k++) out[((to >> 2) * size + k) * 4 + (to & 3)] = list[from * size + k]!; }); return out; };
  const sorted = <T extends Float32Array | Uint8Array | Int16Array>(out: T, list: readonly number[], size: number, order: Int32Array): T => { order.forEach((from, to) => { if (from >= 0) for (let k = 0; k < size; k++) out[to * size + k] = list[from * size + k]!; }); return out; };
  const solids = growTree(boxesOf(solid)), clear = growTree(boxesOf(panes)), plants = growTree(Float32Array.from({ length: crowns.length / CROWN * 6 }, (_, i) => { const o = Math.floor(i / 6) * CROWN + i % 3; return crowns[o]! + (i % 6 < 3 ? -1 : 1) / crowns[o + 3]!; })), { order } = solids, count = order.length;
  const obstacles: Obstacles = {
    solid: solids, packs: pack(solid, TRIANGLE, order), flags: sorted(new Uint8Array(count), flags, 1, order), loose: sorted(new Uint8Array(count), pores, 1, order), owner: new Int16Array(count).fill(-1),
    clear, panes: pack(panes, TRIANGLE, clear.order), through: sorted(new Float32Array(clear.order.length), through, 1, clear.order), plants, crowns: pack(crowns, CROWN, plants.order),
  };
  const own = new Int32Array(obstacles.crowns.buffer);
  plants.order.forEach((from, to) => { own[((to >> 2) * CROWN + CROWN - 1) * 4 + (to & 3)] = from < 0 ? -1 : crowned + from; });

  const suns = Float32Array.from(HOURS.flatMap((hour) => sunAt(hour).direction)), lamps = hang(plan, obstacles, shells, warm);
  const windows = Float32Array.from(plan.glazing.flatMap(({ center, outward, width: wide, height: high }) => { const u = unit(cross(Math.abs(outward[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], outward)); return [...center, ...outward, ...u, ...cross(outward, u), wide / 2, high / 2, 0, 0]; }));
  return { ...obstacles, windows, places: sorted(new Float32Array(count * 6), places, 6, order), points: marks.length, at: Float32Array.from(at), facing: Float32Array.from(facing), marks: Uint8Array.from(marks), inward: Float32Array.from({ length: marks.length * 3 }, (_, i) => inward[i] ?? 0), albedo: Float32Array.from(albedo), glow: Float32Array.from(glow), width, texels, slots, vertices, within, grid, ground, built, lies, canopy, crowned, open, sky, unseen, lamps, suns, curves: Float32Array.from(KINDS.flatMap((kind) => Array.from({ length: CURVE + 2 }, (_, i) => LAMP_KINDS[kind].curve(Math.min(1, i / CURVE))))), kinds: Uint8Array.from(KINDS, (kind) => (kind === 'pendant' || kind === 'shade' ? 1 : 0) | (kind === 'fire' ? 2 : 0)) };
}

const KINDS = Object.keys(LAMP_KINDS) as Luminaire['kind'][];
const CURVE = 512;
export const LAMP_SIZE = LAMP + SPOTS * 3, WINDOW = 16;
const GOLDEN = 2.399963229728653;

/** Lamps with points spread over each, clear of what stands beside them; what they stand inside of becomes their own and casts no shade. */
function hang(plan: HomePlan, things: Obstacles, shells: readonly number[], warm: Rgb): Float32Array {
  const lamps = [...plan.luminaires.map((lamp) => ({ ...lamp, color: lamp.kind === 'fire' ? [1, 1, 1] as const : warm })), ...plan.waters.flatMap((w) => w.lights.map((position) => ({ zone: w.zone, kind: 'pendant' as const, position, lumens: POOL_LAMP.lumens, facing: [0, 1, 0] as Vec3, color: POOL_LAMP.color })))];
  const out = new Float32Array(lamps.length * LAMP_SIZE), tracer = new Tracer(things), { order } = things.solid, inside = new Map<number, number>();
  lamps.forEach(({ position: [x, y, z] }, l) => {
    for (let i = 0; i < 200; i++) {
      const up = 1 - (2 * i + 1) / 200, r = Math.sqrt(1 - up * up), a = i * GOLDEN;
      if (tracer.nearest(x, y, z, r * Math.cos(a), up, r * Math.sin(a), 0.5, i) && tracer.back && (things.flags[tracer.triangle]! & (THIN | CLOTH | LAND)) === 0) inside.set(shells[order[tracer.triangle]!]!, l);
    }
  });
  order.forEach((from, to) => { const lamp = from < 0 ? undefined : inside.get(shells[from]!); if (lamp !== undefined && shells[from]! >= 0) things.owner[to] = lamp; });
  lamps.forEach(({ kind, position, facing, lumens, color }, l) => {
    const { lumens: full, radius } = LAMP_KINDS[kind], round = kind === 'pendant' || kind === 'shade', u = unit(cross(Math.abs(facing[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], facing)), v = cross(facing, u), spots: number[] = [];
    for (let n = 0; n < SPOTS; n++) {
      // Any first few of them are spread over the whole lamp.
      const i = n * 13 % SPOTS, a = i * GOLDEN, up = round ? 1 - (2 * i + 1) / SPOTS : 0, r = round ? Math.sqrt(1 - up * up) : Math.sqrt((i + 0.5) / SPOTS), d = [0, 1, 2].map((k) => u[k]! * r * Math.cos(a) + v[k]! * r * Math.sin(a) + facing[k]! * up) as unknown as Vec3, long = Math.hypot(...d) * radius, way = unit(d);
      let reach = long;
      for (let tries = 0, from = 0; tries < 6 && from < long && tracer.nearest(position[0] + way[0] * from, position[1] + way[1] * from, position[2] + way[2] * from, ...way, long - from, 0); tries++) { if (things.owner[tracer.triangle] !== l) { reach = Math.min(reach, (from + tracer.distance) * 0.8); break; } from += tracer.distance + 1e-4; }
      spots.push(...position.map((p, k) => p + way[k]! * reach));
    }
    out.set([...position, ...facing, lumens / full, radius, KINDS.indexOf(kind), ...color, ...spots], l * LAMP_SIZE);
  });
  return out;
}

/** Relative luminance of one part of a surface's light, for parts that are kept as one number. */
export const grayOf = (color: ArrayLike<number>, o: number): number => luminance([color[o]!, color[o + 1]!, color[o + 2]!]);

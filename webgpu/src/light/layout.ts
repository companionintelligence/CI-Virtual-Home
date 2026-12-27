import { lampsByDay } from '../scene/lamplit';
import type { HomePlan } from '../scene/plan';

/** The parts of a plan that its light lies on. */
export type Lit = Pick<HomePlan, 'batches' | 'atlas' | 'luminaires' | 'rooms' | 'glazing' | 'ground'>;
/** A level, evenly spaced field of points over the ground: the first one at `x`, `z`. */
export interface Grid { x: number; z: number; step: number; columns: number; rows: number }
/** A home's light has two such fields, the rows of the second after those of the first: on the land itself, and on top of what grows there. */
export const FIELDS = 2;

/**
 * Where a home's light lies. Its points come in a fixed order: the texels of each chart of the occlusion atlas, the vertices without a chart, and the fields over
 * the ground. Vertices at the same place with the same normal share a point.
 */
export interface Layout {
  /** Points on charts, and the points on meshes that follow them. */ texels: number; vertices: number;
  /** First point, width, height and first texel of each chart. */ charts: Int32Array;
  /** Per batch the point of each vertex, or -1. */ points: Int32Array[];
  /** Per point on a mesh: the end of its list of earlier neighbors, what they are, and how much each says about it. */ ends: Uint32Array; near: Uint32Array; pull: Float32Array;
  /** How large its triangles are, 0 to 5, and how much its neighbors are turned away from it, 0 to 4. */ size: Uint8Array; turned: Uint8Array;
}

/** Metres that part the sizes of triangles. */
const SIZES = [0.02, 0.05, 0.1, 0.2, 0.5];

export function layoutOf({ atlas: { width, height, slots, shadeRow }, batches }: Lit): Layout {
  const charts = new Int32Array(slots.length - 4), free = (shadeRow + 1) / height * 65535;
  let texels = 0, most = 0, corners = 0;
  for (let c = 0; c < charts.length; c += 4) { const w = slots[c + 6]!, h = slots[c + 7]!; charts.set([texels, w, h, slots[c + 5]! * width + slots[c + 4]!], c); texels += w * h; }
  for (const { occlusion, indices } of batches) { most += occlusion.length / 2; corners += indices.length; }

  let room = 1024;
  while (room < most * 2) room *= 2;
  const taken = new Int32Array(room).fill(-1), at = new Float32Array(most * 3), facing = new Int16Array(most * 3), both = new Uint8Array(most);
  let count = 0;
  const points = batches.map(({ kind, positions, normals, occlusion }) => {
    const own = new Int32Array(occlusion.length / 2).fill(-1), two = kind === 'thin' || kind === 'shade' ? 1 : 0;
    if (kind === 'flame') return own;
    for (let v = 0; v < own.length; v++) {
      if (occlusion[v * 2 + 1]! < free) continue;
      const x = positions[v * 3]!, y = positions[v * 3 + 1]!, z = positions[v * 3 + 2]!, nx = normals[v * 4]!, ny = normals[v * 4 + 1]!, nz = normals[v * 4 + 2]!;
      let h = Math.imul(Math.round(x * 4096), 0x9e3779b1) ^ Math.imul(Math.round(y * 4096), 0x85ebca6b) ^ Math.imul(Math.round(z * 4096), 0xc2b2ae35) ^ Math.imul(nx * 3 + ny * 5 + nz * 7 + two, 0x27d4eb2f);
      h = (h ^ h >>> 15) & room - 1;
      for (;; h = h + 1 & room - 1) {
        const p = taken[h]!;
        if (p < 0) { taken[h] = own[v] = count; at[count * 3] = x; at[count * 3 + 1] = y; at[count * 3 + 2] = z; facing[count * 3] = nx; facing[count * 3 + 1] = ny; facing[count * 3 + 2] = nz; both[count++] = two; break; }
        if (at[p * 3] === x && at[p * 3 + 1] === y && at[p * 3 + 2] === z && facing[p * 3] === nx && facing[p * 3 + 1] === ny && facing[p * 3 + 2] === nz && both[p] === two) { own[v] = p; break; }
      }
    }
    return own;
  });

  // Every point is told after its neighbors of a lower number, and mostly by them.
  const ends = new Uint32Array(count), size = new Uint8Array(count), turned = new Uint8Array(count).fill(4), lists = new Uint32Array(corners * 2), starts = new Uint32Array(count + 1);
  batches.forEach(({ indices }, b) => { const own = points[b]!; for (let i = 0; i < indices.length; i += 3) { const p = own[indices[i]!]!, q = own[indices[i + 1]!]!, r = own[indices[i + 2]!]!; if (p >= 0 && q >= 0 && p !== q) starts[(p > q ? p : q) + 1]!++; if (q >= 0 && r >= 0 && q !== r) starts[(q > r ? q : r) + 1]!++; if (r >= 0 && p >= 0 && r !== p) starts[(r > p ? r : p) + 1]!++; } });
  for (let p = 0; p < count; p++) starts[p + 1]! += starts[p]!;
  const fill = starts.slice(), join = (p: number, q: number): void => { if (p < 0 || q < 0 || p === q) return; if (p > q) lists[fill[p]!++] = q; else lists[fill[q]!++] = p; };
  batches.forEach(({ indices }, b) => {
    const own = points[b]!;
    for (let i = 0; i < indices.length; i += 3) {
      const p = own[indices[i]!]!, q = own[indices[i + 1]!]!, r = own[indices[i + 2]!]!;
      join(p, q); join(q, r); join(r, p);
      if (p < 0 || q < 0 || r < 0) continue;
      const ax = at[q * 3]! - at[p * 3]!, ay = at[q * 3 + 1]! - at[p * 3 + 1]!, az = at[q * 3 + 2]! - at[p * 3 + 2]!, bx = at[r * 3]! - at[p * 3]!, by = at[r * 3 + 1]! - at[p * 3 + 1]!, bz = at[r * 3 + 2]! - at[p * 3 + 2]!, cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, long = Math.sqrt(Math.sqrt(cx * cx + cy * cy + cz * cz));
      let s = 0;
      while (s < 5 && long >= SIZES[s]!) s++;
      if (s > size[p]!) size[p] = s;
      if (s > size[q]!) size[q] = s;
      if (s > size[r]!) size[r] = s;
    }
  });
  const pull = new Float32Array(starts[count]! + count), near = new Uint32Array(pull.length);
  let end = 0;
  for (let p = 0; p < count; p++) {
    const first = end;
    let all = 0, best = -1;
    for (let i = starts[p]!; i < starts[p + 1]!; i++) {
      const q = lists[i]!;
      let known = first;
      while (known < end && near[known] !== q) known++;
      if (known < end) continue;
      const d = (facing[p * 3]! * facing[q * 3]! + facing[p * 3 + 1]! * facing[q * 3 + 1]! + facing[p * 3 + 2]! * facing[q * 3 + 2]!) / 1073676289, x = at[p * 3]! - at[q * 3]!, y = at[p * 3 + 1]! - at[q * 3 + 1]!, z = at[p * 3 + 2]! - at[q * 3 + 2]!, d2 = d > 0 ? d * d : 0, weight = (d2 * d2 * d2 * d2 + 0.03) / (Math.sqrt(x * x + y * y + z * z) + 0.01);
      near[end] = q; pull[end++] = weight; all += weight;
      if (d > best) best = d;
    }
    if (end > first) { turned[p] = best > 0.95 ? 0 : best > 0.7 ? 1 : best > 0.3 ? 2 : 3; for (let i = first; i < end; i++) pull[i] = pull[i]! / all; }
    else if (p > 0) { near[end] = p - 1; pull[end++] = 1; }
    ends[p] = end;
  }
  return { texels, vertices: count, charts, points, ends, near: near.subarray(0, end), pull: pull.subarray(0, end), size, turned };
}

/** The points of rooms whose lamps burn at every hour, as stretches: the first of each, and how many. */
export function lamplitOf(plan: Lit, { texels, vertices, charts, points }: Layout): Int32Array<ArrayBuffer> {
  const { atlas: { width, height }, batches } = plan, burns = lampsByDay(plan), lit = new Uint8Array(texels + vertices + 1), at = new Int32Array(burns.includes(true) ? width * height : 0), out: number[] = [];
  // The first chart belongs to everything that stands in the open.
  if (at.length > 0) for (let c = 4; c < charts.length; c += 4) for (let y = 0, o = charts[c + 3]!; y < charts[c + 2]!; y++, o += width) at.fill(c, o, o + charts[c + 1]!);
  batches.forEach(({ ranges, indices, occlusion }, b) => {
    const own = points[b]!;
    for (const { zone, start, count } of ranges) if (burns[zone]) for (let i = start; i < start + count; i++) {
      const v = indices[i]!, p = own[v]!;
      if (p >= 0) { lit[texels + p] = 1; continue; }
      const c = at[Math.floor(occlusion[v * 2 + 1]! / 65535 * height) * width + Math.floor(occlusion[v * 2]! / 65535 * width)]!;
      if (c > 0 && lit[charts[c]!] === 0) lit.fill(1, charts[c]!, charts[c]! + charts[c + 1]! * charts[c + 2]!);
    }
  });
  for (let from = lit.indexOf(1); from >= 0;) { const to = lit.indexOf(0, from); out.push(from, to - from); from = lit.indexOf(1, to); }
  return Int32Array.from(out);
}

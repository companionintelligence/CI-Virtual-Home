import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { resolveFeatures } from '../src/core/features';
import { SPACE, SPACE_MIN } from '../src/scene/foliage/meshlets';
import { growModel, keyOf, type Seed } from '../src/scene/foliage/models';
import { seedOf, type Standing } from '../src/scene/foliage/PlantField';
import { bears, speciesInfo, type SpeciesName } from '../src/scene/foliage/species';
import { placeHeroes } from '../src/scene/FoliageImpostorSystem';
import { distantCar } from '../src/scene/furniture/parts/d/car';
import { MeshBuilder, type Vec2 } from '../src/scene/geometry/MeshBuilder';
import { createHouse, type House } from '../src/scene/house/context';
import { fitToMetric } from '../src/scene/house/metric';
import { planHouse, type HousePlan } from '../src/scene/house/planHouse';
import { WALL_IN, WALL_OUT } from '../src/scene/house/metric';
import { buildSite } from '../src/scene/house/site';
import { lineOf, type Garden } from '../src/scene/house/site/garden';
import { Planting } from '../src/scene/house/site/planting';
import { buildRail } from '../src/scene/house/site/rails';
import { BEHIND, windowCode } from '../src/scene/house/site/windows';
import type { HouseSpec } from '../src/scene/house/types';
import { OUTWARD, wallPoint } from '../src/scene/house/walls';
import { LAND_REACH, lotMesh } from '../src/scene/landscape/lotMesh';
import { insideOutline } from '../src/scene/landscape/outline';
import { seeded } from '../src/scene/noise';
import { OFFICES, planOffice } from '../src/scene/office';
import { PLAN_LIMITS, packBatches, type HomePlan, type LotPlan, type Plant } from '../src/scene/plan';
import { createGround } from '../src/scene/terrain';
import { FINISHES, type Finish } from '../src/rendering/materials/finishes';
import { flaws } from './support/flaws';
import { Solid } from './support/inspect';

// A home takes seconds to plan while the other files run beside this one.
vi.setConfig({ testTimeout: 120_000 });

const folder = join(import.meta.dirname, '../public/homes'), specs = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => JSON.parse(readFileSync(join(folder, f), 'utf8')) as HouseSpec);
const plans = new Map<string, HousePlan>(), planOf = (spec: HouseSpec): HousePlan => plans.get(spec.id) ?? plans.set(spec.id, planHouse(spec, { texelsPerMetre: 1 })).get(spec.id)!;
const lotOf = ({ ground }: HousePlan): LotPlan => { if (ground.kind !== 'lot') throw new Error('Every home of the site stands on a lot'); return ground; };

/** The garden and the surroundings by themselves, without the house. */
function siteOf(spec: HouseSpec, quality = 1): House {
  const house = createHouse(fitToMetric(spec), new MeshBuilder(quality));
  buildSite(house);
  return house;
}
const crownOf = (p: Plant): number => { const s = speciesInfo(p.species as SpeciesName); return s.spread * (p.spread ?? p.height / s.height) / 2; };
const kindOf = (p: Plant): string => speciesInfo(p.species as SpeciesName).kind;
const told = (p: Plant): string => `${p.species} ${p.height.toFixed(2)} m at ${p.x.toFixed(2)}, ${p.y?.toFixed(2) ?? 'ground'}, ${p.z.toFixed(2)}`;
/** Distance from a point to a line of points. */
const toLine = (line: readonly Vec2[], x: number, z: number): number => line.slice(1).reduce((least, q, i) => {
  const p = line[i]!, dx = q[0] - p[0], dz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1)));
  return Math.min(least, Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t));
}, Infinity);

/** The corners of a plant's model at all its levels, each place once to 3 cm: x, y and z, as grown. */
const clouds = new Map<string, { points: Float32Array; height: number }>();
function cloudOf(seed: Seed): { points: Float32Array; height: number } {
  const key = keyOf(seed), known = clouds.get(key);
  if (known) return known;
  const { levels, height } = growModel(...seed), seen = new Set<number>(), points: number[] = [], step = SPACE / 65535;
  for (const { words, quads } of levels) for (let v = 0; v < quads * 4; v++) {
    const a = words[v * 4]!, x = (a & 65535) * step, y = (a >>> 16) * step, z = (words[v * 4 + 1]! & 65535) * step, place = (Math.round(x / 0.03) * 1024 + Math.round(y / 0.03)) * 1024 + Math.round(z / 0.03);
    if (a !== 0 && !seen.has(place)) { seen.add(place); points.push(x + SPACE_MIN[0], y + SPACE_MIN[1], z + SPACE_MIN[2]); }
  }
  const made = { points: new Float32Array(points), height };
  clouds.set(key, made);
  return made;
}
const DEVICES = [resolveFeatures(2, { presenting: false, mobile: false }), resolveFeatures(1, { presenting: false, mobile: true })];
/** Plants with a leaf past the inside of a wall, a floor or a ceiling of some room. A room's box may take in open air beside it, which the storeys' own outlines tell apart. */
function indoors(plan: HousePlan, storeys?: readonly (readonly { x: number; z: number; w: number; d: number }[])[]): string[] {
  const rooms = plan.rooms.filter((r) => r.indoor), out: string[] = [], depth = WALL_IN + 0.02;
  const deep = (level: number, x: number, z: number): boolean => !storeys || [[-depth, -depth], [depth, -depth], [-depth, depth], [depth, depth]].every(([a, c]) => storeys[level]!.some((r) => x + a! > r.x && x + a! < r.x + r.w && z + c! > r.z && z + c! < r.z + r.d));
  for (const p of placeHeroes(plan, createGround(plan.ground))) {
    const info = speciesInfo(p.species), wide = 1.3 * info.spread * p.spread + 0.6, near = rooms.filter(({ box: { min, max } }) => p.x > min[0] - wide && p.x < max[0] + wide && p.z > min[2] - wide && p.z < max[2] + wide && p.y < max[1] && p.y + p.height * 1.4 > min[1]);
    const within = near.length > 0 && DEVICES.some((features) => {
      const { points, height } = cloudOf(seedOf(p, features)), tall = p.height / height, [sx, sz] = info.kind === 'hedge' ? [1, p.spread] : info.kind === 'climber' ? [p.spread, 1] : [p.spread, p.spread], c = Math.cos(p.yaw), s = Math.sin(p.yaw);
      for (let i = 0; i < points.length; i += 3) {
        const lx = points[i]! * sx, lz = points[i + 2]! * sz, x = p.x + lx * c + lz * s, y = p.y + points[i + 1]! * tall, z = p.z + lz * c - lx * s;
        if (near.some(({ level, box: { min, max } }) => x > min[0] + depth && x < max[0] - depth && z > min[2] + depth && z < max[2] - depth && y > min[1] + 0.05 && y < max[1] - 0.05 && deep(level, x, z))) return true;
      }
      return false;
    });
    if (within) out.push(standing(p));
  }
  return out;
}
/** Finishes of open ground, which has no place under a roof. */
const EARTH: ReadonlySet<Finish> = new Set<Finish>(['lawn', 'meadow', 'soil', 'mulch', 'forestFloor', 'desertGround', 'sand']);
/** Land, grass, water and the garden's own surfaces past the inside of a room's walls. Earth counts at any height, other tops from just under the floor: there they flicker with it. */
function outdoorsWithin(plan: HomePlan): string[] {
  const ground = createGround(plan.ground), depth = WALL_IN + 0.02, found = new Map<string, number>(), note = (what: string, area: number): void => { found.set(what, (found.get(what) ?? 0) + area); };
  for (const { name, id, level, box: { min, max } } of plan.rooms.filter((r) => r.indoor)) {
    const outlines = plan.storeys.filter((s) => s.levels.includes(level)).flatMap((s) => s.outline), room = `${name} (${id})`, floor = min[1], top = max[1] - 0.05;
    const within = (x: number, z: number): boolean => x > min[0] + depth && x < max[0] - depth && z > min[2] + depth && z < max[2] - depth && outlines.some((o) => x > o.x && x < o.x + o.w && z > o.z && z < o.z + o.d);
    for (let x = min[0] + depth + 0.001; x < max[0] - depth; x += 0.1) for (let z = min[2] + depth + 0.001; z < max[2] - depth; z += 0.1) {
      if (!within(x, z)) continue;
      const y = ground(x, z);
      if (y > floor + 0.004 && y < top) note(`${room}: land`, 0.01);
      for (const g of plan.grass) { const at = g.y ?? y; if (at + g.height * 1.2 > floor && at < top && insideOutline(g.outline, x, z) && !g.holes.some((h) => insideOutline(h, x, z))) note(`${room}: grass`, 0.01); }
      for (const w of plan.waters) if (w.surface > floor && w.surface < top && insideOutline(w.outline, x, z)) note(`${room}: ${w.kind}`, 0.01);
    }
    for (const { positions: p, indices, normals, tints, bounds } of plan.batches) {
      if (bounds.max[0] < min[0] || bounds.min[0] > max[0] || bounds.max[2] < min[2] || bounds.min[2] > max[2] || bounds.max[1] < floor - 0.05 || bounds.min[1] > top) continue;
      for (let t = 0; t < indices.length; t += 3) {
        const [a, b, c] = [indices[t]!, indices[t + 1]!, indices[t + 2]!], zone = tints[a * 4 + 3]! & 63, finish = FINISHES[normals[a * 4 + 3]! & 127]!, earth = EARTH.has(finish);
        if (plan.rooms[zone]?.indoor || (zone === 63 && !earth)) continue;
        const [x0, y0, z0] = [p[a * 3]!, p[a * 3 + 1]!, p[a * 3 + 2]!], u = [p[b * 3]! - x0, p[b * 3 + 1]! - y0, p[b * 3 + 2]! - z0] as const, v = [p[c * 3]! - x0, p[c * 3 + 1]! - y0, p[c * 3 + 2]! - z0] as const;
        if (Math.min(x0, x0 + u[0], x0 + v[0]) > max[0] || Math.max(x0, x0 + u[0], x0 + v[0]) < min[0] || Math.min(z0, z0 + u[2], z0 + v[2]) > max[2] || Math.max(z0, z0 + u[2], z0 + v[2]) < min[2]) continue;
        const flat = Math.abs(u[1]) < 0.01 && Math.abs(v[1]) < 0.01, area = Math.abs(u[0] * v[2] - u[2] * v[0]) / 2, from = earth ? floor - 0.046 : floor - 0.01, to = earth ? top : floor + 0.3;
        if ((!earth && !flat) || area < 1e-4) continue;
        const n = Math.min(60, Math.max(6, Math.ceil(Math.max(Math.hypot(...u), Math.hypot(...v)) / 0.1)));
        for (let i = 0; i < n; i++) for (let j = 0; i + j < n; j++) { const q = (i + 1 / 3) / n, r = (j + 1 / 3) / n, y = y0 + u[1] * q + v[1] * r; if (y > from && y < to && within(x0 + u[0] * q + v[0] * r, z0 + u[2] * q + v[2] * r)) note(`${room}: ${finish} of ${plan.rooms[zone]?.name ?? 'the open land'}`, area * 2 / (n * (n + 1))); }
      }
    }
  }
  return [...found].filter(([, area]) => area > 0.02).map(([what, area]) => `${what}, ${area.toFixed(2)} m2`);
}
const areaOf = (o: readonly Vec2[]): number => o.reduce((sum, [x, z], i) => { const q = o[(i + 1) % o.length]!; return sum + (x * q[1] - q[0] * z) / 2; }, 0);
const standing = (p: Standing): string => `${p.species} ${p.height.toFixed(2)} m at ${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}`;
/** Where an outline runs across itself. */
function crossings(o: readonly Vec2[]): string[] {
  const side = (p: Vec2, q: Vec2, r: Vec2): number => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]), n = o.length, out: string[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { const [a, b, c, d] = [o[i]!, o[(i + 1) % n]!, o[j]!, o[(j + 1) % n]!]; if (side(a, b, c) * side(a, b, d) < -1e-9 && side(c, d, a) * side(c, d, b) < -1e-9) out.push(`${a[0].toFixed(2)}, ${a[1].toFixed(2)}`); }
  return out;
}

describe.each(specs.map((s) => [s.id, s] as const))('the site of %s', (_, spec) => {
  it.each([1, 0.5])('is built whole and in valid geometry at quality %s', (quality) => {
    const house = siteOf(spec, quality), { batches } = packBatches(house.b, house.zones, { texelsPerMetre: 1 });
    expect(house.problems).toEqual([]);
    expect(batches.filter((m) => flaws(m) > 0).map((m) => `${m.level} ${m.kind}: ${flaws(m)}`)).toEqual([]);
  });
  it('closes the view within its budget', () => {
    const plan = planOf(spec), land = lotMesh(lotOf(plan));
    const around = plan.batches.reduce((sum, m) => sum + m.ranges.reduce((n, r) => n + (r.zone === PLAN_LIMITS.zones ? r.count / 3 : 0), 0), 0), ground = (land.lot.length + land.beyond.length + (land.water?.indices.length ?? 0)) / 3;
    expect(around).toBeGreaterThan(5000);
    expect(around + ground).toBeLessThan(150_000);
  });
  it('has ground everywhere, once, except where it was cut open', () => {
    const ground = lotOf(planOf(spec)), { positions, lot, beyond } = lotMesh(ground), random = seeded(ground.seed), holes = ground.cuts.filter((c) => c.bank === 0).map((c) => c.outline), wrong: string[] = [];
    // The place of a house next door reaches a hand's breadth under the ground around it, and under that of the lot where it stands close.
    const laps = [{ apart: true, rect: { x: -ground.w / 2, z: -ground.d / 2, w: ground.w, d: ground.d }, soft: 0 }, ...(ground.land?.pads ?? [])].filter((p) => p.apart && p.rect).map(({ rect: r, soft = 1.8 }): Vec2[] => [[r!.x - soft, r!.z - soft], [r!.x + r!.w + soft, r!.z - soft], [r!.x + r!.w + soft, r!.z + r!.d + soft], [r!.x - soft, r!.z + r!.d + soft]]);
    let far = 0;
    for (const v of positions) far = Math.max(far, Math.abs(v));
    expect(far).toBeGreaterThanOrEqual(LAND_REACH);
    const points = Array.from({ length: 260 }, (): Vec2 => [(random() - 0.5) * (ground.w + 24), (random() - 0.5) * (ground.d + 24)]).filter(([x, z]) => holes.every((h) => toLine([...h, h[0]!], x, z) > 0.02) && laps.every((h) => toLine([...h, h[0]!], x, z) > 0.18)), hits = points.map(() => 0);
    for (const list of [lot, beyond]) for (let t = 0; t < list.length; t += 3) {
      const corners = [0, 1, 2].map((k): Vec2 => [positions[list[t + k]! * 3]!, positions[list[t + k]! * 3 + 2]!]) as [Vec2, Vec2, Vec2], x0 = Math.min(...corners.map((p) => p[0])), x1 = Math.max(...corners.map((p) => p[0])), z0 = Math.min(...corners.map((p) => p[1])), z1 = Math.max(...corners.map((p) => p[1]));
      if (x1 < -ground.w / 2 - 12 || x0 > ground.w / 2 + 12 || z1 < -ground.d / 2 - 12 || z0 > ground.d / 2 + 12) continue;
      points.forEach(([x, z], i) => { if (x > x0 && x < x1 && z > z0 && z < z1 && insideOutline(corners, x, z)) hits[i]!++; });
    }
    points.forEach(([x, z], i) => { const open = holes.some((h) => insideOutline(h, x, z)); if (hits[i] !== (open ? 0 : 1)) wrong.push(`${x.toFixed(2)}, ${z.toFixed(2)}: ${hits[i]}`); });
    expect(wrong).toEqual([]);
  });
  it('keeps the street, the neighbors and their trees off the water', () => {
    const plan = planOf(spec), waters = lotOf(plan).cuts.flatMap((c) => (c.water ? [{ level: c.water.level, outline: c.outline }] : [])), wrong = new Set<string>();
    const afloat = (x: number, z: number, from: number): boolean => waters.some(({ outline }) => insideOutline(outline, x, z) && toLine([...outline, outline[0]!], x, z) > from);
    /** A bridge far out in the view stands over the water, as wide as its road and the legs of its pylons. */
    const bridges = ((spec.site ?? []) as unknown as { type: string; from: Vec2; to: Vec2 }[]).filter((e) => e.type === 'high-bridge'), crossed = (x: number, z: number): boolean => bridges.some(({ from, to }) => toLine([from, to], x, z) < 9);
    if (waters.length > 0) for (const { positions, indices, ranges, kind } of plan.batches) for (const r of ranges) if (r.zone === PLAN_LIMITS.zones) for (let t = r.start; t < r.start + r.count; t += 3) {
      const [x, y, z] = [0, 1, 2].map((q) => (positions[indices[t]! * 3 + q]! + positions[indices[t + 1]! * 3 + q]! + positions[indices[t + 2]! * 3 + q]!) / 3) as [number, number, number];
      if (y > waters[0]!.level + 0.35 && afloat(x, z, 1.2) && !crossed(x, z)) wrong.add(`${kind} at ${x.toFixed(0)}, ${y.toFixed(1)}, ${z.toFixed(0)}`);
    }
    for (const p of plan.plants) if (!speciesInfo(p.species as SpeciesName).aquatic && kindOf(p) !== 'grass' && afloat(p.x, p.z, 0.5)) wrong.add(told(p));
    expect([...wrong].slice(0, 12)).toEqual([]);
  });
  it('plants nothing in the house, before a door or on a path', () => {
    const plan = planOf(spec), { grade } = lotOf(plan), fitted = fitToMetric(spec), wrong: string[] = [];
    const rooms = fitted.levels.filter((l) => l.y < grade + 1.2).flatMap((l) => l.footprint.map((r) => ({ ...r, y: l.y })));
    const doors = plan.openings.filter((o) => o.rooms.some((r) => r.startsWith('yard')) && o.center[1] < grade + 2.6).map((o) => ({ ...o, out: o.rooms[1].startsWith('yard') ? 1 : -1 }));
    const paths = (fitted.site ?? []).filter((e) => e.type === 'path' && e.enabled !== false && !e.meander && e.y === undefined && (e.w ?? 1) > 0.3).map((e) => ({ line: lineOf(e), half: (e.w ?? 1) / 2 }));
    for (const p of plan.plants) {
      const kind = kindOf(p), y = p.y ?? grade;
      if (kind === 'climber') continue;
      if (rooms.some((r) => y < r.y + 2.2 && p.x > r.x + 0.05 && p.x < r.x + r.w - 0.05 && p.z > r.z + 0.05 && p.z < r.z + r.d - 0.05)) wrong.push(`in the house: ${told(p)}`);
      for (const { center, normal, halfWidth, out } of doors) {
        const dx = p.x - center[0], dz = p.z - center[2], ahead = (dx * normal[0] + dz * normal[2]) * out, aside = Math.abs(dx * normal[2] - dz * normal[0]);
        if (ahead > -0.2 && ahead < 0.9 && aside < halfWidth - 0.1 && Math.abs(y - center[1]) < 1.6) wrong.push(`before a door: ${told(p)}`);
      }
      if ((kind === 'tree' || kind === 'shrub' || kind === 'hedge') && p.y === undefined && paths.some(({ line, half }) => toLine(line, p.x, p.z) < half - 0.08)) wrong.push(`on a path: ${told(p)}`);
    }
    expect(wrong).toEqual([]);
  });
  it('grows no leaf into a room', () => { expect(indoors(planOf(spec), [...fitToMetric(spec).levels].sort((a, b) => a.y - b.y).map((l) => l.footprint))).toEqual([]); });
  it('ends its lawn, beds, terraces and water at the walls of the rooms', () => { expect(outdoorsWithin(planOf(spec))).toEqual([]); });
  it('gives every plant of the garden flowers of a color that its kind has', () => { expect(siteOf(spec).plants.filter((p) => p.bloom && !bears(p.species as SpeciesName, p.bloom)).map((p) => `${p.bloom} on ${told(p)}`)).toEqual([]); });
  it('names the largest pond before the others, which is the one that mirrors', () => { const sizes = planOf(spec).waters.filter((w) => w.kind === 'pond').map((w) => Math.abs(areaOf(w.outline))); expect(sizes[0] ?? 0).toBe(Math.max(0, ...sizes)); });
  it('lets no plant hang in the air or sink into what it stands on', () => {
    const plan = planOf(spec), ground = createGround(plan.ground), cells = new Map<number, { p: Plant; y: number; off: number }[]>(), key = (x: number, z: number): number => Math.floor(x) * 4096 + Math.floor(z);
    // A hedge ends just where its planter does.
    const all = plan.plants.filter((p) => !p.held && kindOf(p) !== 'climber' && p.species !== 'hedge-end' && !speciesInfo(p.species as SpeciesName).aquatic).map((p) => { const y = p.y ?? ground(p.x, p.z), one = { p, y, off: y - ground(p.x, p.z) }, k = key(p.x, p.z), list = cells.get(k); if (list) list.push(one); else cells.set(k, [one]); return one; });
    for (const { positions: v, indices } of plan.batches) for (let t = 0; t < indices.length; t += 3) {
      const [a, b, c] = [indices[t]! * 3, indices[t + 1]! * 3, indices[t + 2]! * 3] as const, x0 = Math.min(v[a]!, v[b]!, v[c]!), x1 = Math.max(v[a]!, v[b]!, v[c]!), z0 = Math.min(v[a + 2]!, v[b + 2]!, v[c + 2]!), z1 = Math.max(v[a + 2]!, v[b + 2]!, v[c + 2]!), bx = v[b]! - v[a]!, bz = v[b + 2]! - v[a + 2]!, cx = v[c]! - v[a]!, cz = v[c + 2]! - v[a + 2]!, det = bx * cz - bz * cx;
      if (Math.abs(det) < 1e-9 || x1 - x0 > 80 || z1 - z0 > 80) continue;
      for (let i = Math.floor(x0); i <= Math.floor(x1); i++) for (let j = Math.floor(z0); j <= Math.floor(z1); j++) for (const one of cells.get(i * 4096 + j) ?? []) {
        const px = one.p.x - v[a]!, pz = one.p.z - v[a + 2]!, q = (px * cz - pz * cx) / det, r = (bx * pz - bz * px) / det, off = one.y - v[a + 1]! - q * (v[b + 1]! - v[a + 1]!) - r * (v[c + 1]! - v[a + 1]!);
        if (q >= 0 && r >= 0 && q + r <= 1 && Math.abs(off) < Math.abs(one.off)) one.off = off;
      }
    }
    expect(all.filter(({ p, off }) => Math.abs(off) > (Math.hypot(p.x, p.z) > 30 ? 0.35 : 0.13)).map(({ p, off }) => `${off.toFixed(2)} off: ${told(p)}`)).toEqual([]);
  });
  it('draws no path, paving or bed across itself', () => {
    const house = createHouse(fitToMetric(spec), new MeshBuilder(0.5)), build = vi.spyOn(Planting.prototype, 'build'), wrong: string[] = [];
    const g: Garden = buildSite(house), { plots } = build.mock.contexts[0] as unknown as { plots: { i: number; outline: Vec2[] }[] };
    build.mockRestore();
    const look = (what: string, outline: readonly Vec2[]): void => { for (const at of crossings(outline)) wrong.push(`${what} at ${at}`); };
    for (const h of g.hard) if (h.kind !== 'wall') look(`${h.kind} ${h.i}`, h.outline);
    for (const p of g.paved) look('paving', p.outline);
    for (const p of [...plots, ...g.beds]) look('bed', p.outline);
    // A garden of grass, gravel and pots has none.
    expect(plots).toBeInstanceOf(Array);
    expect(wrong).toEqual([]);
  });
  it('sets the posts of its pergolas beside windows and doors, not before them', () => {
    const house = siteOf(spec), wrong: string[] = [];
    for (const { type, at, w = 4, d = 3, h = 2.6 } of spec.site ?? []) {
      if (type !== 'pergola' || !at) continue;
      const posts = house.b.colliders.filter(({ min, max }) => max[0] - min[0] < 0.16 && max[2] - min[2] < 0.16 && max[1] - min[1] > h - 0.3 && Math.abs((min[0] + max[0]) / 2 - at[0]!) < w / 2 + 0.4 && Math.abs((min[2] + max[2]) / 2 - at[1]!) < d / 2 + 0.4);
      expect(posts.length).toBeGreaterThanOrEqual(4);
      for (const { min, max } of posts) for (const hole of house.holes) {
        const [x, , z] = wallPoint(hole.run, hole.at, 0, WALL_OUT), o = OUTWARD[hole.run.side], dx = (min[0] + max[0]) / 2 - x, dz = (min[2] + max[2]) / 2 - z, before = dx * o[0] + dz * o[2], beside = Math.abs(dx * o[2] - dz * o[0]);
        // A wall of glass that is wider than the pergola leaves no place beside it.
        if (!hole.beyond && hole.head > min[1] + 0.3 && hole.sill < max[1] && before > 0 && before < 1.2 && beside < (hole.w + max[0] - min[0]) / 2 && hole.w < (o[0] ? d : w)) wrong.push(`a post at ${((min[0] + max[0]) / 2).toFixed(2)}, ${((min[2] + max[2]) / 2).toFixed(2)} before the ${hole.kind} at ${hole.at} ${hole.run.side}`);
      }
    }
    expect(wrong).toEqual([]);
  });
  it('closes its solid garden steps at both sides', () => {
    const { hard, house, entries } = buildSite(createHouse(fitToMetric(spec), new MeshBuilder(1))), solid = new Solid({ batches: packBatches(house.b, house.zones, { texelsPerMetre: 1 }).batches } as unknown as HomePlan), open: string[] = [];
    // Stairs of timber and steel are open between their stringers.
    for (const { kind, i, outline: [a, b, , d] } of hard) {
      const { type, style = 'stone' } = entries.find((e) => e.i === i)?.item ?? {};
      if (kind !== 'steps' || !a || !b || !d || !(type === 'steps' || (type === 'stair' && !['timber', 'steel'].includes(style)))) continue;
      // A flight lies 5 cm within its outline to each side, 10 cm at its head and half a metre at its foot.
      const wide = Math.hypot(b[0] - a[0], b[1] - a[1]), long = Math.hypot(d[0] - a[0], d[1] - a[1]), ax = (b[0] - a[0]) / wide, az = (b[1] - a[1]) / wide, down = (0.1 + (long - 0.6) * 0.3) / long, x = a[0] + ax * wide / 2 + (d[0] - a[0]) * down, z = a[1] + az * wide / 2 + (d[1] - a[1]) * down;
      const ramp = house.walkable.find(({ rect: r, rise }) => rise && x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d);
      // Just under the step: beside a flight that lies flush in its ground the cheeks end a finger's breadth over it.
      if (ramp) for (const s of [-1, 1]) if (!solid.cast([x + ax * s * (wide / 2 - 0.02), Math.min(ramp.y, ramp.rise!.y1) - 0.02, z + az * s * (wide / 2 - 0.02)], [-ax * s, 0, -az * s], 0.06).some((h) => h.front)) open.push(`${x.toFixed(2)}, ${z.toFixed(2)}`);
    }
    expect(open).toEqual([]);
  });
  it('takes the light of its gardens under the open sky', () => {
    const plan = planOf(spec), wrong: string[] = [];
    for (const { id, capture: [x, y, z], box } of plan.rooms.filter((r) => r.id.startsWith('yard'))) {
      if (x < box.min[0] || x > box.max[0] || z < box.min[2] || z > box.max[2]) wrong.push(`${id} outside itself`);
      if (plan.colliders.some(({ min, max }) => x > min[0] - 0.2 && x < max[0] + 0.2 && z > min[2] - 0.2 && z < max[2] + 0.2 && y > min[1] && y < max[1] + 0.2)) wrong.push(`${id} in a wall`);
      for (const p of plan.plants) if (['tree', 'shrub', 'hedge'].includes(kindOf(p)) && (p.y ?? 0) + p.height > y - 0.2 && Math.hypot(p.x - x, p.z - z) < crownOf(p)) wrong.push(`${id} in a ${told(p)}`);
    }
    expect(wrong).toEqual([]);
  });
});

it('strews stones over a desert yard, clear of its walk and its rooms', () => {
  const spec = specs.find((s) => s.lot.ground === 'desert')!, plan = planOf(spec), walk = (spec.site ?? []).find((item) => item.type === 'path') as { path: Vec2[]; w: number }, rooms = plan.rooms.filter((r) => r.indoor && r.box.min[1] < 0.6), groups = new Set<string>();
  // The stones of a fireplace belong to its room.
  for (const { positions: v, normals, tints } of plan.batches) for (let i = 0; i < v.length / 3; i++) {
    const [x, y, z] = [v[i * 3]!, v[i * 3 + 1]!, v[i * 3 + 2]!];
    if (FINISHES[normals[i * 4 + 3]! & 127] !== 'rock' || plan.rooms[tints[i * 4 + 3]! & 63]?.indoor || y > 0.5 || Math.abs(x) > spec.lot.w / 2 || Math.abs(z) > spec.lot.d / 2) continue;
    groups.add(`${Math.round(x / 1.5)} ${Math.round(z / 1.5)}`);
    expect(toLine(walk.path, x, z)).toBeGreaterThan(walk.w / 2 - 0.05);
    expect(rooms.some(({ box: { min, max } }) => x > min[0] + WALL_IN && x < max[0] - WALL_IN && z > min[2] + WALL_IN && z < max[2] - WALL_IN)).toBe(false);
  }
  expect(groups.size).toBeGreaterThan(60);
});

it.each(OFFICES.map(({ id }) => id))('keeps leaves, lawn and terraces out of the rooms of the office %s', (id) => { const plan = planOffice(id, { texelsPerMetre: 1 }); expect(indoors(plan)).toEqual([]); expect(outdoorsWithin(plan)).toEqual([]); });

it.each(['metal', 'timber', 'colonial', 'cable', 'glass'])('brings a climbing %s handrail over both its ends', (style) => {
  for (const climb of [-0.6, 0, 0.6]) {
    const house = createHouse(fitToMetric(specs[0]!), new MeshBuilder(1)), height = 0.95;
    buildRail({ b: house.b } as Garden, house.yardAt(0, 0), [[0, 0, 0], [2, 2 * climb, 0]], { style } as Parameters<typeof buildRail>[3], { height, ends: false, collide: false });
    const solid = new Solid({ batches: packBatches(house.b, house.zones, { texelsPerMetre: 1 }).batches } as unknown as HomePlan);
    for (const x of [0.02, 1, 1.98]) { const top = solid.cast([x, 5, 0.001], [0, -1, 0]).find((h) => h.front); expect(Math.abs(5 - (top?.t ?? Infinity) - climb * x - height)).toBeLessThan(0.03); }
  }
});

it('strings a rope through the eyes of its posts, slack between them, on the side a stair asks for', () => {
  const house = createHouse(fitToMetric(specs[0]!), new MeshBuilder(1)), height = 0.95;
  buildRail({ b: house.b } as Garden, house.yardAt(0, 0), [[0, 0, 0], [2.7, 1.62, 0]], { style: 'rope' }, { height, collide: false });
  const solid = new Solid({ batches: packBatches(house.b, house.zones, { texelsPerMetre: 1 }).batches } as unknown as HomePlan), top = (x: number): number => 5 - (solid.cast([x, 5, 0.001], [0, -1, 0]).find((h) => h.front)?.t ?? Infinity) - 0.6 * x;
  expect(top(1.35)).toBeGreaterThan(height - 0.02); for (const x of [0.675, 2.025]) expect(top(x)).toBeCloseTo(height * 0.965 + 0.018 - 0.045, 1);
  const sides = (side?: 'left' | 'right'): number[] => {
    const at = { from: [-20, -20, 0], to: [-14, -20, 3.6] }, rope = siteOf({ ...specs[0]!, site: [{ type: 'stair', ...at, w: 1.2, rail: { style: 'rope', side } }] } as unknown as HouseSpec), found = new Set<number>();
    for (const { positions: v, normals } of packBatches(rope.b, rope.zones, { texelsPerMetre: 1 }).batches) for (let i = 0; i < v.length / 3; i++) if (FINISHES[normals[i * 4 + 3]! & 127] === 'canvas' && Math.abs(v[i * 3 + 2]! + 20) < 1) found.add(Math.sign(v[i * 3 + 2]! + 20));
    return [...found].sort();
  };
  // Climbing east, left is north.
  expect(sides('left')).toEqual([-1]); expect(sides('right')).toEqual([1]); expect(sides()).toEqual([-1, 1]);
});

it('grows the same garden every time', () => {
  const spec = specs.find((s) => s.id === 'gardennook')!, [a, b] = [siteOf(spec), siteOf(spec)];
  expect(b.plants).toEqual(a.plants); expect(b.grass).toEqual(a.grass);
  expect([...b.b.batches.values()].map((m) => m.indexCount)).toEqual([...a.b.batches.values()].map((m) => m.indexCount));
});

describe('what stands around a home', () => {
  const decode = (u: number, v: number): Record<string, number> => { const a = Math.floor(u / 2), b = Math.floor(v / 2); return { seed: (a & 1023) / 1023.99, columns: a >> 10 & 15, rows: a >> 14 & 3, flat: a >> 16 & 1, behind: a >> 17, w: (b & 1023) / 100, h: (b >> 10) / 100, s: u - 2 * a, t: v - 2 * b }; };
  it('codes a window so that its shader can tell size, panes and room', () => {
    const [u, v] = windowCode(1.24, 1.6, { columns: 2, rows: 3, flat: true, behind: BEHIND.shop, seed: 0.5 });
    for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) expect(decode(Math.fround(u + s), Math.fround(v + t))).toMatchObject({ columns: 2, rows: 3, flat: 1, behind: BEHIND.shop, w: 1.24, h: 1.6, s, t });
  });
  it('gives the houses of a city their windows and its lamps their light', () => {
    const plan = planOf(specs.find((s) => s.id === 'city-one-bed')!), wrong = new Set<string>(), seeds = new Set<number>();
    for (const { kind, uvs } of plan.batches) if (kind === 'window') for (let i = 0; i < uvs.length; i += 2) {
      const c = decode(uvs[i]!, uvs[i + 1]!);
      seeds.add(c.seed!);
      if (!(c.s! >= 0 && c.s! <= 1 && c.t! >= 0 && c.t! <= 1 && c.columns! >= 1 && c.rows! >= 1 && c.behind! <= BEHIND.car && c.w! > 0.1 && c.h! > 0.1)) wrong.add(JSON.stringify(c));
    }
    expect([...wrong].slice(0, 5)).toEqual([]);
    expect(seeds.size).toBeGreaterThan(100);
    expect(plan.batches.filter(({ kind }) => kind === 'glow').reduce((n, m) => n + m.indices.length / 6, 0)).toBeGreaterThan(20);
  });
  it('lays a walk of offcuts in every wood it is given, no two alike side by side, and leaves other walks as they were', () => {
    const spec = specs.find((s) => s.id === 'sunnyhome')!, walk = (more: Record<string, unknown>): { tints: Set<number>; ends: Set<number>; most: number } => {
      const house = siteOf({ ...spec, site: [{ type: 'path', path: [[0, 9], [0, 13]], w: 1.2, surface: 'decking', color: '#a98a62', ...more }] } as unknown as HouseSpec), found = new Set<number>(), ends = new Set<number>();
      for (const b of house.b.batches.values()) for (let v = 0; v < b.vertices; v++) {
        const x = Math.abs(b.positions[v * 3]!), z = b.positions[v * 3 + 2]!;
        if (x > 0.5 && x < 0.7 && z > 9.2 && z < 12.8 && b.normals[v * 4 + 1]! > 32000) { found.add(b.tints[v]!); ends.add(Math.round(x * 200)); }
      }
      return { tints: found, ends, most: Math.max(...ends) / 200 };
    };
    const plain = walk({}), mixed = walk({ woods: ['#a98a62', '#8a5a3c', '#c7ab7c', '#6f5a48', '#d0b98f'] });
    expect(plain.ends.size).toBeLessThan(6); expect(mixed.ends.size).toBeGreaterThan(8);
    expect(mixed.tints.size).toBeGreaterThanOrEqual(5); expect(mixed.most).toBeLessThan(0.66);
  });
  it.each([[0, 700], [40, 400], [90, 220]])('draws a car %s m away in at most %s triangles', (away, most) => {
    for (const variant of [0, 1, 2]) {
      const b = new MeshBuilder(1);
      distantCar(b, 'sky', variant, '#d9dbdc', away);
      expect([...b.batches.values()].reduce((n, batch) => n + batch.indexCount / 3, 0)).toBeLessThanOrEqual(most);
    }
  });
});

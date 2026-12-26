import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { SKY } from '../context';
import type { Solar } from '../parts';
import { blend } from '../surfaces';
import { top, within, grown, type RoofFace, type RoofModel } from './model';
import { type Kit } from './parts';
import { wellOf } from './placed';
import { at, inside } from './polygon';

const LOOSE = { bake: false, occlude: false } as const;
const TURN = { S: 0, E: 90, N: 180, W: 270 } as const;
/** A panel, and the gap to the next. */
const WIDE = 1.05, LONG = 1.72, GAP = 0.02;

/** Pipes and machines on the roof keep off its panels. */
const keepClear = (m: RoofModel, x: number, z: number, w: number, d: number): void => { (m.placed.panels ??= []).push({ x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2 }); };

/** Solar panels on rails over a slope, or on low racks on a flat roof. */
export function buildSolar(kit: Kit, m: RoofModel): void {
  const { solar } = m.roof;
  for (const s of solar === undefined ? [] : Array.isArray(solar) ? solar : [solar]) {
    const face = m.faces.find((f) => (m.type === 'flat' ? true : f.side === (s.side ?? sunny(m))));
    if (!face || m.type === 'glass') { kit.house.problem(`roof ${m.index} has no slope to the ${s.side ?? 'S'} for solar panels`); continue; }
    if (face.side === null) racks(kit, m, face, s); else slope(kit, m, face, s);
  }
}
const sunny = (m: RoofModel): 'N' | 'E' | 'S' | 'W' => m.faces.map((f) => f.side).filter((v) => v !== null).sort((p, q) => 'SWEN'.indexOf(p) - 'SWEN'.indexOf(q))[0] ?? 'S';
/** Whether a rectangle of the roof is free of what stands on it and lies on its slope. */
function open(m: RoofModel, face: RoofFace, corners: readonly Vec2[]): boolean {
  const { stack, skylights, dormers } = m.placed, x0 = Math.min(...corners.map((c) => c[0])), x1 = Math.max(...corners.map((c) => c[0])), z0 = Math.min(...corners.map((c) => c[1])), z1 = Math.max(...corners.map((c) => c[1])), hits = (x: number, z: number, w: number, d: number): boolean => x0 < x + w / 2 && x1 > x - w / 2 && z0 < z + d / 2 && z1 > z - d / 2;
  return corners.every(([x, z]) => inside(face.whole, x, z, 0.12)) && !(stack && hits(stack.x, stack.z, stack.w + 0.4, stack.d + 0.4)) && !skylights.some((s) => { const r = wellOf(s); return hits(r.x + r.w / 2, r.z + r.d / 2, r.w + 0.5, r.d + 0.5); }) && !dormers.some((d) => { const across = d.side === 'N' || d.side === 'S', u = across ? (x0 + x1) / 2 : (z0 + z1) / 2, half = across ? (x1 - x0) / 2 : (z1 - z0) / 2; return d.face === face && Math.abs(u - d.u) < half + d.w / 2 + 0.3; }) && !m.rising.some((v) => corners.some(([x, z]) => within(grown(v.bounds, 0.3), x, z)));
}

function panel(kit: Kit, w: number, d: number, y: number): void {
  const { b } = kit, cell = b.batch(SKY, { finish: 'gloss', color: '#141c2b' }), rim = b.batch(SKY, { finish: 'aluminium', color: '#22262b' }), wire = b.batch(SKY, { finish: 'aluminium', color: '#5d6874' }, 'surface', false);
  b.box(rim, [-w / 2, y - 0.035, -d / 2], [w / 2, y, d / 2], { ...LOOSE, bevel: 0.003 });
  b.quad(cell, [-w / 2 + 0.014, y + 0.0015, d / 2 - 0.014], [w - 0.028, 0, 0], [0, 0, -d + 0.028], { bake: false });
  const was = b.small; b.small = true;
  const n = Math.round(w / 0.17), k = Math.round(d / 0.17);
  for (let i = 1; i < n; i++) b.quad(wire, [-w / 2 + w * i / n - 0.0015, y + 0.0025, d / 2 - 0.016], [0.003, 0, 0], [0, 0, -d + 0.032], { bake: false });
  for (let i = 1; i < k; i++) b.quad(wire, [-w / 2 + 0.016, y + 0.0025, -d / 2 + d * i / k + 0.0015], [w - 0.032, 0, 0], [0, 0, -0.003], { bake: false });
  b.small = was;
}

function slope(kit: Kit, m: RoofModel, face: RoofFace, { rows, columns, lying = false }: Solar): void {
  const { b } = kit, height = top(m, face), side = face.side!, turn = TURN[side], lean = Math.atan(face.tan), across = side === 'N' || side === 'S', pts = face.whole.points, us = pts.map((p) => (across ? p[0] : p[1])), vs = pts.map((p) => (across ? p[1] : p[0])), [w, d] = lying ? [LONG, WIDE] : [WIDE, LONG], run = (d + GAP) * Math.cos(lean), u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
  const most = Math.floor((u1 - u0 - 0.5) / (w + GAP)), deep = Math.floor((v1 - v0 - 0.5) / run), nc = Math.min(columns ?? most, most), nr = Math.min(rows ?? deep, deep), midU = (u0 + u1) / 2, midV = (v0 + v1) / 2;
  let laid = 0;
  for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
    const u = midU + (c - (nc - 1) / 2) * (w + GAP), v = midV + (r - (nr - 1) / 2) * run, spot = (p: number, q: number): Vec2 => (across ? [p, q] : [q, p]), half = d / 2 * Math.cos(lean);
    if (!open(m, face, [spot(u - w / 2, v - half), spot(u + w / 2, v - half), spot(u + w / 2, v + half), spot(u - w / 2, v + half)])) continue;
    laid++;
    const [x, z] = spot(u, v);
    keepClear(m, x, z, across ? w : 2 * half, across ? 2 * half : w);
    b.place([x, at(height, x, z), z], turn, () => {
      panel(kit, w, d, 0.115);
      const rail = b.batch(SKY, { finish: 'aluminium', color: '#8f9496' }, 'surface', false);
      for (const q of [-d * 0.28, d * 0.28]) { b.box(rail, [-w / 2 - GAP / 2, 0.045, q - 0.02], [w / 2 + GAP / 2, 0.08, q + 0.02], { ...LOOSE, skip: ['T'] }); b.box(rail, [-0.025, -0.01, q - 0.02], [0.025, 0.05, q + 0.02], LOOSE); }
    }, { pitch: lean * 180 / Math.PI });
  }
  if (laid === 0) kit.house.problem(`roof ${m.index} has no room for solar panels to the ${side}`);
}

function racks(kit: Kit, m: RoofModel, face: RoofFace, { rows = Infinity, columns = Infinity }: Solar): void {
  const height = top(m, face), { x0, x1, z0, z1 } = m.walls, pitch = 1.75, tilt = 12, nc = Math.min(columns, Math.floor((x1 - x0 - 1.6) / (LONG + GAP)));
  let laid = 0;
  // Rows from the back to the front, each where most of its panels have room between what else stands there.
  for (let z = z0 + 1.1, r = 0; z < z1 - 1 && r < rows; z += 0.25) {
    const free = Array.from({ length: nc }, (_, c) => (x0 + x1) / 2 + (c - (nc - 1) / 2) * (LONG + GAP)).filter((x) => open(m, face, [[x - LONG / 2, z - 0.6], [x + LONG / 2, z - 0.6], [x + LONG / 2, z + 0.6], [x - LONG / 2, z + 0.6]]));
    if (free.length < Math.max(1, nc * 0.6)) continue;
    for (const x of free) { rack(kit, x, at(height, x, z), z, tilt); keepClear(m, x, z, LONG, WIDE); }
    laid++; r++; z += pitch - 0.25;
  }
  if (laid === 0) kit.house.problem(`roof ${m.index} has no room for solar panels`);
}
/** One panel on two sleepers that lie loose on the roof, weighed down. */
function rack(kit: Kit, x: number, y: number, z: number, tilt: number): void {
  const { b } = kit, rail = b.batch(SKY, { finish: 'aluminium', color: '#8f9496' }, 'surface', false), block = b.batch(SKY, { finish: 'concrete', color: '#9d9b95' });
  b.place([x, y + 0.22, z], 0, () => panel(kit, LONG, WIDE, 0.03), { pitch: tilt });
  for (const s of [-1, 1]) { const u = x + s * (LONG / 2 - 0.18); b.box(block, [u - 0.1, y, z - 0.52], [u + 0.1, y + 0.07, z + 0.52], { ...LOOSE, bevel: 0.006, skip: ['B'] }); for (const [q, up] of [[-0.48, 0.32], [0.48, 0.12]] as const) b.box(rail, [u - 0.015, y + 0.06, z + q - 0.015], [u + 0.015, y + up, z + q + 0.015], LOOSE); }
}

/** The hood on the tip of a kiln's roof: a leaning cone of boards, open on the side away from the wind, with a finger that turns it. */
export function buildCowl({ b, house }: Kit, m: RoofModel): void {
  const { cowl } = m.roof;
  if (!cowl) return;
  const { x0, x1, z0, z1 } = m.walls, x = (x0 + x1) / 2, z = (z0 + z1) / 2, { h = 2, color = '#f1efe8', rot = 0 } = cowl;
  if (m.type !== 'hip' || Math.abs(x1 - x0 - z1 + z0) > 0.3) { house.problem(`roof ${m.index}: a cowl stands on a pyramid, a hip roof over a square`); return; }
  const r = 0.62, y = m.top(x, z) - r * (m.faces[0]?.tan ?? 1) * 0.75, wood = b.batch(SKY, { finish: 'paintedWood', color }), dark = b.batch(SKY, { finish: 'plastic', color: '#1a1a19' }), lead = b.batch(SKY, { finish: 'aluminium', color: '#6f7577' }), n = 20, open = 5, lean = h * 0.11;
  const ring = (t: number, a: number): Vec3 => { const q = r * (1 - 0.8 * t); return [Math.sin(a) * q, h * t, Math.cos(a) * q - lean * t]; };
  b.cylinder(lead, [x, y - 0.2, z], [x, y + 0.14, z], r + 0.05, { segments: 24 });
  b.place([x, y + 0.14, z], rot, () => {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * Math.PI, c = ((k + 1) / n) * 2 * Math.PI, mid = (a + c) / 2, front = Math.abs(((mid + Math.PI) % (2 * Math.PI)) - Math.PI) < open / n * Math.PI;
      const inner = (t: number, q: number): Vec3 => { const [px, py, pz] = ring(t, q); return [px * 0.93, py, pz * 0.93]; }, side = Math.abs(((mid + Math.PI) % (2 * Math.PI)) - Math.PI);
      for (const [t0, t1] of front ? [[0, 0.28], [0.8, 1]] as const : [[0, 1]] as const) { b.polygon(wood, [ring(t0, a), ring(t0, c), ring(t1, c), ring(t1, a)], { bake: false, upright: true }); b.polygon(dark, [inner(t0, c), inner(t0, a), inner(t1, a), inner(t1, c)], { bake: false }); }
      // The thickness of its boards around the mouth.
      if (front) { b.polygon(wood, [ring(0.28, a), ring(0.28, c), inner(0.28, c), inner(0.28, a)], { bake: false }); b.polygon(wood, [ring(0.8, c), ring(0.8, a), inner(0.8, a), inner(0.8, c)], { bake: false }); }
      else if (side < (open / n + 2 / n) * Math.PI) { const q = mid < Math.PI ? a : c, edge = [ring(0.28, q), inner(0.28, q), inner(0.8, q), ring(0.8, q)]; b.polygon(wood, mid < Math.PI ? edge.reverse() : edge, { bake: false }); }
    }
    b.tube(wood, Array.from({ length: n }, (_, k) => ring(1, k / n * 2 * Math.PI)), 0.028, { segments: 6, closed: true }); b.tube(wood, Array.from({ length: n }, (_, k) => ring(0, k / n * 2 * Math.PI)), 0.035, { segments: 6, closed: true });
    b.polygon(b.batch(SKY, { finish: 'paintedWood', color: blend(color, '#8a8a84', 0.15) }), Array.from({ length: n }, (_, k) => ring(1, k / n * 2 * Math.PI)), { bake: false }); b.polygon(dark, Array.from({ length: n }, (_, k) => ring(0.985, k / n * 2 * Math.PI)).reverse(), { bake: false }); b.polygon(dark, Array.from({ length: n }, (_, k) => ring(0.275, k / n * 2 * Math.PI)), { bake: false });
    // The finger points into the wind and holds the hood's back to it.
    b.box(wood, [-0.03, h * 0.42, -1.55], [0.03, h * 0.42 + 0.09, -r * 0.78], { ...LOOSE, bevel: 0.006 });
const vane: Vec2[] = [[-1.95, -0.1], [-1.95, 0.2], [-1.5, 0.09], [-1.5, 0]], sheet = (x: number): Vec3[] => vane.map(([v, up]) => [x, h * 0.42 + up, v]);
    b.polygon(wood, sheet(0.012), { bake: false }); b.polygon(wood, sheet(-0.012).reverse(), { bake: false });
    vane.forEach(([v, up], k) => { const [q, over] = vane[(k + 1) % 4]!; b.quad(wood, [0.012, h * 0.42 + over, q], [0, up - over, v - q], [-0.024, 0, 0], { bake: false }); });
  });
}

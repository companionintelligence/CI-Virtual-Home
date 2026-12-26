import { PART, type Brush, type Surface, type Vec2, type Vec3 } from '../../geometry/MeshBuilder';
import { SKY, contains, type House, type HouseLevel } from '../context';
import { SLAB, WALL_IN, WALL_OUT } from '../metric';
import { framing, railLook } from '../stairs/looks';
import { buildRail } from '../stairs/rails';
import { claddingSurface, floorSurface } from '../surfaces';
import type { LookoutSpec } from '../types';
import { ceilingSurface } from './ceilings';
import { lookOf } from './inside';
import { bar, rim, trimSurface, trimOf } from './joinery';
import { wellsOf } from './interior';
import { floorsOf } from './scheme';
import { GLASS } from './windows';

const LOOSE = { bake: false, occlude: false } as const;
const HALF = Math.PI / 8, T = Math.tan(HALF);
/** Where the panes stand in the thickness of the wall, how deep their frames are, and how wide. */
const MID = 0.12, DEEP = 0.045, FRAME = 0.055;
/** Of a door's niche: past its leaf to each side. */
const NICHE = 0.09;
/** Height of the board round the cap. */
const CURB = 0.17;
const NAMES = ['S', 'SE', 'E', 'NE', 'N', 'NW', 'W', 'SW'] as const;

/** The cap over it: how far it reaches from the middle, and the heights of its eaves and its tip. */
export function capOver(level: HouseLevel, { lean = 12, sill = 0.85, pitch = 14, overhang = 0.35 }: LookoutSpec): { x: number; z: number; glass: number; eave: number; low: number; tip: number } {
  const { x, z, w, d } = level.spec.footprint[0]!, glass = w / 2 + MID + (level.ceiling - level.floor - sill) * Math.tan(lean * Math.PI / 180) + DEEP, eave = glass + overhang, low = level.ceiling + 0.02;
  return { x: x + w / 2, z: z + d / 2, glass, eave, low, tip: low + CURB + eave * Math.tan(pitch * Math.PI / 180) };
}

export function buildLookout(house: House, level: HouseLevel, spec: LookoutSpec): void {
  const { b } = house, [plan, ...more] = level.spec.footprint, room = level.rooms[0], { part } = b;
  if (!plan || more.length > 0 || Math.abs(plan.w - plan.d) > 0.02 || plan.w < 3 || !room || level.rooms.length > 1) { house.problem(`${level.spec.name ?? level.id}: a lookout is one room over one square of 3 metres or more`); return; }
  const { lean = 12, sill = 0.85, panes = 2 } = spec, cx = plan.x + plan.w / 2, cz = plan.z + plan.d / 2, floor = level.floor, R = plan.w / 2, H = level.ceiling - floor, slope = Math.tan(lean * Math.PI / 180), head = R + MID + (H - sill) * slope;
  const holes = house.holes.filter((h) => h.run.level === level), wrong = holes.find((h) => h.kind !== 'door' || h.w > 2 * R * T - 0.5 || h.head > level.ceiling - 0.05);
  if (wrong) { house.problem(`${level.spec.name ?? level.id}: a lookout is glass all round and takes only doors that fit between its corners, ${(2 * R * T - 0.5).toFixed(1)} wide at most; not a ${wrong.kind} of ${wrong.w.toFixed(1)}`); return; }
  if (lean < 0 || lean > 25 || H - sill < 0.6) { house.problem(`${level.spec.name ?? level.id}: its panes lean 0 to 25 degrees and stand at least 0.6 high over their sill`); return; }

  const { palette } = house, wood = framing(spec.frame ?? palette.trim, false), front = b.batch(SKY, wood), back = b.batch(room.zone, wood), pane = b.batch(SKY, GLASS, 'glass', false), gasket: Surface = { finish: 'rubber', color: '#1c1e1f' };
  const white = b.batch(SKY, claddingSurface(level.spec.material ?? palette.cladding, plan.color ?? palette.wall)), look = lookOf(house, { facing: 'N', at: NaN, cell: { room }, behind: { kind: 'outer' } }), inner = b.batch(room.zone, { finish: 'paint', color: look.color }), base = trimOf(house).base, skirt = b.batch(room.zone, trimSurface(house));
  b.part = PART.wall;
  for (let k = 0; k < 8; k++) {
    const hole = holes.find((h) => h.run.side === NAMES[k]), a = k * Math.PI / 4, out: Vec3 = [Math.sin(a), 0, Math.cos(a)];
    // Local +X runs to the right as seen from outside, +Z out.
    const mid = hole ? (k === 0 ? hole.at - cx : k === 2 ? cz - hole.at : k === 4 ? cx - hole.at : hole.at - cz) : 0, gap = hole ? hole.w / 2 + NICHE : 0;
    b.place([cx, floor, cz], k * 45, () => {
      const o = R + WALL_OUT, i = R - WALL_IN, spans = (z: number): Vec2[] => (hole ? [[-z * T, mid - gap], [mid + gap, z * T]] : [[-z * T, z * T]]);
      spans(o).forEach(([x0, x1], n) => {
        const [i0, i1] = spans(i)[n]!;
        b.polygon(white, [[x0, -SLAB, o], [x1, -SLAB, o], [x1, sill, o], [x0, sill, o]]);
        b.polygon(inner, [[i1, 0, i], [i0, 0, i], [i0, sill, i], [i1, sill, i]]);
        if (base.h > 0) { b.polygon(skirt, [[i1, 0, i - base.t], [i0, 0, i - base.t], [i0, base.h, i - base.t], [i1, base.h, i - base.t]], { bake: false }); b.polygon(skirt, [[i1, base.h, i - base.t], [i0, base.h, i - base.t], [i0, base.h, i], [i1, base.h, i]], { bake: false }); }
        // A sill of its own to both sides of the frame: outside it throws the rain clear, inside one leans on it.
        const lip = 0.05, y = sill + 0.03, ends = (z: number): Vec2 => spans(z)[n]!, board = (brush: Brush, z0: number, z1: number, fall: number, face: 1 | -1): void => {
          const [a0, a1] = ends(z0), [c0, c1] = ends(z1);
          b.polygon(brush, [[c0, y - fall, z1], [c1, y - fall, z1], [a1, y, z0], [a0, y, z0]], { bake: false });
          const [zf, f0, f1, yf] = face > 0 ? [z1, c0, c1, y - fall] : [z0, a0, a1, y], rise: Vec3[] = [[f0, yf - 0.035, zf], [f1, yf - 0.035, zf], [f1, yf, zf], [f0, yf, zf]];
          b.polygon(brush, face > 0 ? rise : rise.reverse(), { bake: false });
          const [zw, w0, w1] = face > 0 ? [o, ...ends(o)] : [i, ...ends(i)], low: Vec3[] = [[w0, yf - 0.035, zw], [w1, yf - 0.035, zw], [f1, yf - 0.035, zf], [f0, yf - 0.035, zf]];
          b.polygon(brush, face > 0 ? low : low.reverse(), { bake: false });
        };
        board(front, R + MID, o + lip, 0.02, 1); board(back, i - lip, R + MID, 0, -1);
        b.collider([Math.max(x0, i0), 0, i], [Math.min(x1, i1), H, o]); b.occluder([x0 + 0.1, 0, i + 0.02], [x1 - 0.1, sill, o - 0.02]);
      });
      // The panes in their leaning plane: +Y goes up along the glass.
      const L = (H - sill - 0.03) / Math.cos(lean * Math.PI / 180), wide = (y: number): number => (R + MID + (0.03 / Math.cos(lean * Math.PI / 180) + y) * Math.sin(lean * Math.PI / 180)) * T;
      b.place([0, sill + 0.03, R + MID + 0.03 * slope], 0, () => {
        const parts: [number, number, number, number][] = hole ? [[-wide(0), mid - gap, -wide(L), mid - gap], [mid + gap, wide(0), mid + gap, wide(L)]] : [[-wide(0), wide(0), -wide(L), wide(L)]];
        for (const [a0, a1, c0, c1] of parts) {
          const loop: Vec2[] = [[a0, 0], [a1, 0], [c1, L], [c0, L]];
          rim(b, front, loop, FRAME, 0, DEEP, 'front'); rim(b, back, loop, FRAME, -DEEP, 0, 'back');
          const n = hole ? Math.max(1, Math.round(panes * (a1 - a0) / (2 * wide(0)))) : panes, flat = (points: readonly Vec2[], z: number, turned: boolean): Vec3[] => { const p = points.map(([x, y]): Vec3 => [x, y, z]); return turned ? p.reverse() : p; };
          const f = FRAME * 0.8, glass: Vec2[] = [[a0 + f, f], [a1 - f, f], [c1 - f, L - f], [c0 + f, L - f]];
          b.polygon(pane, flat(glass, 0.004, false), { bake: false });
          for (const [brush, turned] of [[b.batch(SKY, gasket), false], [b.batch(room.zone, gasket), true]] as const) { const g = FRAME + 0.007; b.polygon(brush, flat(glass, turned ? 0.001 : 0.007, turned), { bake: false, holes: [flat([[a0 + g, g], [a1 - g, g], [c1 - g, L - g], [c0 + g, L - g]], turned ? 0.001 : 0.007, turned)] }); }
          for (let m = 1; m < n; m++) { const x = a0 + (a1 - a0) * m / n; bar(b, front, [x - 0.03, FRAME - 0.002, 0], [x + 0.03, L - FRAME + 0.002, DEEP - 0.003], 'front', true); bar(b, back, [x - 0.03, FRAME - 0.002, -DEEP + 0.003], [x + 0.03, L - FRAME + 0.002, 0], 'back', true); }
        }
      }, { pitch: lean });
      house.glazing.push(...(hole ? [] : [{ center: [cx + out[0] * (R + MID + (H - sill) * slope / 2), floor + (sill + H) / 2, cz + out[2] * (R + MID + (H - sill) * slope / 2)] as Vec3, width: 2 * R * T - 0.15, height: H - sill - 0.15, outward: [out[0] * Math.cos(lean * Math.PI / 180), -Math.sin(lean * Math.PI / 180), out[2] * Math.cos(lean * Math.PI / 180)] as Vec3, zone: room.zone }]));
      if (hole) {
        const w = gap, y = hole.head - floor, plane = R + MID, far = (h: number): number => plane + Math.max(0, h - sill) * slope + DEEP;
        // The door stands upright in the wall; boards beside it reach out to the leaning glass, and one over it closes up to the ceiling.
        for (const s of [-1, 1]) {
          const x = mid + s * w, x1 = mid + s * (w - 0.045), cheek = (at: number): Vec3[] => [[at, 0, o], [at, sill - 0.025, o], [at, sill - 0.025, o + 0.055], [at, sill + 0.035, o + 0.055], [at, sill + 0.035, far(sill + 0.035)], [at, H, far(H)], [at, H, i], [at, 0, i]];
          // Seen from the door's side, from the glass' side, and the edge that stands before the frame.
          for (const [brush, z0, z1] of [[front, R - 0.02, 9], [back, 0, R - 0.02]] as const) {
            const keep = (ring: Vec3[]): Vec3[] => clipZ(ring, z0, z1), near = keep(cheek(x1)), away = keep(cheek(x));
            if (near.length > 2) b.polygon(brush, s > 0 ? near : near.reverse(), { bake: false });
            if (away.length > 2) b.polygon(brush, s > 0 ? away.reverse() : away, { bake: false });
          }
          const [l, r] = s > 0 ? [x1, x] : [x, x1], strip = (y0: number, za: number, y1: number, zb: number): void => b.polygon(front, [[l, y0, za], [r, y0, za], [r, y1, zb], [l, y1, zb]], { bake: false });
          strip(0, o + 0.002, sill - 0.025, o + 0.002); strip(sill - 0.025, o + 0.055, sill + 0.035, o + 0.055); strip(sill + 0.035, far(sill + 0.035), H, far(H));
          b.polygon(front, [[l, sill + 0.035, o + 0.055], [r, sill + 0.035, o + 0.055], [r, sill + 0.035, far(sill + 0.035)], [l, sill + 0.035, far(sill + 0.035)]], { bake: false });
          const [u, v] = s > 0 ? [mid + hole.w / 2, x1] : [x1, mid - hole.w / 2];
          b.polygon(front, [[u, 0, o], [v, 0, o], [v, y, o], [u, y, o]], { bake: false }); b.polygon(back, [[v, 0, i], [u, 0, i], [u, y, i], [v, y, i]], { bake: false });
          b.polygon(back, [[r, 0, i - 0.002], [l, 0, i - 0.002], [l, H, i - 0.002], [r, H, i - 0.002]], { bake: false });
        }
        b.polygon(front, [[mid - w, y, o], [mid + w, y, o], [mid + w, H, o], [mid - w, H, o]], { bake: false });
        b.polygon(back, [[mid + w, y, i], [mid - w, y, i], [mid - w, H, i], [mid + w, H, i]], { bake: false });
        b.collider([mid - w, 0, i], [mid - hole.w / 2, H, o]); b.collider([mid + hole.w / 2, 0, i], [mid + w, H, o]);
      }
      // A round post where two sides meet, seen from outside and from the room.
      const up = (y: number, by: number): Vec3 => { const z = R + MID + (y - sill) * slope + by; return [z * T, y, z]; };
      b.cylinder(front, up(sill + 0.01, 0.02), up(H, 0.02), 0.042, { segments: 10, bevel: 0 }); b.cylinder(back, up(sill + 0.01, -0.028), up(H, -0.028), 0.036, { segments: 10, bevel: 0 });
    });
  }
  // Its floor and its ceiling, open over the stairs.
  const ring = (z: number, y: number): Vec3[] => Array.from({ length: 8 }, (_, k): Vec3 => { const a = k * Math.PI / 4 + HALF, r = z / Math.cos(HALF); return [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r]; });
  const cut = wellsOf(house, level).find((r) => [r.x, r.x + r.w].some((x) => [r.z, r.z + r.d].some((z) => Math.abs(x - cx) + Math.abs(z - cz) > (R - WALL_IN) * Math.SQRT2 - 0.05)));
  if (cut) house.problem(`${level.spec.name ?? level.id}: the opening for its stairs reaches past a corner that is cut off; stairs belong before the middle of a side`);
  const laid = floorsOf(house, level).get(room)!, open = wellsOf(house, level).map((r): Vec3[] => [[r.x, floor, r.z + r.d], [r.x + r.w, floor, r.z + r.d], [r.x + r.w, floor, r.z], [r.x, floor, r.z]]);
  b.polygon(b.batch(room.zone, floorSurface(laid.kind, laid.color), 'floor'), ring(R - WALL_IN, floor), { holes: open });
  b.part = PART.lid;
  b.polygon(b.batch(room.zone, ceilingSurface(house, room)), ring(head, level.ceiling).reverse());
  layCap(house, level, spec, ring);
  b.part = PART.wall;
  if (spec.gallery !== 0) gallery(house, level, spec, ring, [cx, floor, cz], R + WALL_OUT);
  b.part = part;
}

/** A polygon at one x between two depths. */
function clipZ(points: Vec3[], z0: number, z1: number): Vec3[] {
  const half = (list: Vec3[], inside: (z: number) => boolean, at: number): Vec3[] => list.flatMap((p, i) => { const q = list[(i + 1) % list.length]!, t = (at - p[2]) / (q[2] - p[2]); return [...(inside(p[2]) ? [p] : []), ...(inside(p[2]) !== inside(q[2]) ? [[p[0], p[1] + (q[1] - p[1]) * t, at] as Vec3] : [])]; });
  return half(half(points, (z) => z >= z0, z0), (z) => z <= z1, z1);
}

type Ring = (z: number, y: number) => Vec3[];
/** Eight slopes of sheet metal with standing seams, over a board all round. */
function layCap(house: House, level: HouseLevel, spec: LookoutSpec, ring: Ring): void {
  const { b } = house, { x: cx, z: cz, glass, eave, low, tip: peak } = capOver(level, spec), pitch = spec.pitch ?? 14, tan = Math.tan(pitch * Math.PI / 180), metal = b.batch(SKY, { finish: 'aluminium', color: spec.roof ?? '#b9c0c2' }), board = b.batch(SKY, framing(spec.frame ?? house.palette.trim, false)), high = low + CURB, tip: Vec3 = [cx, peak, cz];
  const edge = ring(eave, low), over = ring(eave + 0.03, high), under = ring(glass - 0.09, low);
  edge.forEach((p, k) => {
    const n = (k + 1) % 8, q = edge[n]!, r = over[n]!, s = over[k]!;
    // Seen from above the corners run counter-clockwise.
    b.polygon(board, [p, q, [q[0], high - 0.03, q[2]], [s[0] + (p[0] - s[0]), high - 0.03, p[2]]], { bake: false });
    b.polygon(board, [under[k]!, under[n]!, q, p]);
    b.polygon(metal, [s, r, tip]);
    b.polygon(metal, [[s[0], high - 0.05, s[2]], [r[0], high - 0.05, r[2]], r, s], { bake: false });
    b.polygon(metal, [[p[0], high - 0.05, p[2]], [q[0], high - 0.05, q[2]], [r[0], high - 0.05, r[2]], [s[0], high - 0.05, s[2]]], { bake: false });
    b.cylinder(metal, [s[0], s[1] + 0.006, s[2]], [tip[0], tip[1] + 0.006, tip[2]], 0.02, { segments: 8, bevel: 0 });
  });
  const E = eave + 0.03, lean = pitch, count = Math.max(2, Math.floor(E * T / 0.42));
  for (let k = 0; k < 8; k++) b.place([cx, high, cz], k * 45, () => {
    for (let i = -count; i <= count; i++) {
      const u = i * 0.42, top = Math.abs(u) / T;
      if (top > E - 0.1) continue;
      const long = (E - top) / Math.cos(lean * Math.PI / 180);
      b.place([u, (E - top) * tan, top], 0, () => b.box(metal, [-0.006, -0.004, 0.03], [0.006, 0.028, long], { ...LOOSE, skip: ['B', 'N'] }), { pitch: lean });
    }
  });
  b.lathe(metal, [cx, tip[1] - 0.035, cz], [[0.2, -0.02], [0.17, 0.035], [0.05, 0.075], [0.035, 0.2], [0, 0.21]], 16);
  // What keeps light and rain out, in steps that stay under the slopes.
  for (const share of [1, 0.66, 0.33]) { const r = eave * share * 0.7; b.occluder([cx - r, low + 0.02, cz - r], [cx + r, high + (eave - eave * share) * tan + 0.02, cz + r]); }
}

/** A deck on brackets round it, with a rail. */
function gallery(house: House, level: HouseLevel, spec: LookoutSpec, ring: Ring, [cx, floor, cz]: Vec3, wall: number): void {
  const { b } = house, below = house.levels.filter((l) => l.floor < floor - 1).sort((p, q) => q.floor - p.floor)[0], carrier = below?.spec.footprint.find((r) => contains(r, cx, cz)), sides = carrier ? [cx - carrier.x, carrier.x + carrier.w - cx, cz - carrier.z, carrier.z + carrier.d - cz].map((v) => v + WALL_OUT) : [], widest = Math.max(0, ...sides);
  // The corners of a square tower stand under its slanting sides.
  const square = widest > 0 && widest < wall + 1.2, need = square ? widest * Math.SQRT2 + 0.05 : 0, far = spec.gallery ? wall + spec.gallery : Math.max(wall + 0.9, need);
  if (square && far < need - 0.01) house.problem(`${level.spec.name ?? level.id}: its gallery has to reach ${(need - wall).toFixed(2)} to cover the corners of the walls below, or its square has to be larger`);
  const steel = framing(spec.deck ?? '#b9c0c2', true), top = b.batch(SKY, { finish: 'aluminium', color: spec.deck ?? '#b9c0c2' }), side = b.batch(SKY, steel), y = floor + 0.008, thick = 0.16;
  b.polygon(top, ring(far, y), { holes: [ring(wall, y).reverse()] });
  const lower = square ? wall - 0.2 : wall;
  b.polygon(side, ring(far, y - thick).reverse(), { holes: [ring(lower, y - thick)] });
  const outer = ring(far, y);
  outer.forEach((p, k) => { const q = outer[(k + 1) % 8]!; b.polygon(side, [[p[0], y - thick, p[2]], [q[0], y - thick, q[2]], q, p], { bake: false }); });
  // Feet of the rail stand a hand inside its edge.
  const rail = { ...railLook(house, 'metal', spec.rail ?? '#5b5f60'), h: 1.1 }, line = ring(far - 0.07, y);
  line.forEach((p, k) => buildRail(b, SKY, rail, { from: p, to: line[(k + 1) % 8]!, posts: [true, false], outdoors: true }));
  // Brackets from the walls below, three to a side.
  if (square) for (let k = 0; k < 4; k++) {
    const w = [sides[3]!, sides[1]!, sides[2]!, sides[0]!][k]!, reach = far - w - 0.04;
    if (reach < 0.3) continue;
    b.place([cx, y - thick, cz], k * 90, () => { for (const u of [-1, 0, 1]) {
      const x = u * (far * T - 0.12), drop = Math.min(0.9, reach * 0.95);
      b.box(side, [x - 0.03, -0.07, w], [x + 0.03, 0, w + reach], { ...LOOSE, skip: ['T', 'N'], bevel: 0.003 });
      b.box(side, [x - 0.04, -drop - 0.1, w - 0.002], [x + 0.04, 0, w + 0.016], { ...LOOSE, skip: ['T', 'N'], bevel: 0.003 });
      b.cylinder(side, [x, -drop, w + 0.01], [x, -0.05, w + reach - 0.06], 0.024, { segments: 8, bevel: 0 });
    } });
  }
  // One walks on it in strips across, which end at the slanting sides; those over the corners of the room's square are parted at its edge, where the storey counts as its terrace.
  const n = 24, step = 2 * far / n;
  for (let i = 0; i < n; i++) {
    const z = -far + (i + 0.5) * step, half = (r: number): number => Math.min(r, r * Math.SQRT2 - Math.abs(z)), x1 = half(far) - 0.1, x0 = Math.abs(z) < wall ? half(wall) : 0;
    if (x1 <= x0) continue;
    const square = wall - WALL_OUT, parts = x0 > 0 && x0 < square && x1 > square + 0.05 ? [[x0, square], [square, x1]] : [[x0, x1]];
    for (const [u, v] of x0 > 0 ? parts.flatMap(([p, q]) => [[-q!, -p!], [p!, q!]] as const) : [[-x1, x1]] as const) house.walkable.push({ rect: { x: cx + u, z: cz + z - step / 2, w: v - u, d: step }, y: floor });
  }
  const q = far * 0.7;
  b.occluder([cx - far, y - thick, cz - far * T], [cx + far, y, cz + far * T]); b.occluder([cx - far * T, y - thick, cz - far], [cx + far * T, y, cz + far]); b.occluder([cx - q, y - thick, cz - q], [cx + q, y, cz + q]);
}

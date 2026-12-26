import type { Brush, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { contains, type House } from '../context';
import { SLAB } from '../metric';
import { planHoles } from './holes';
import { GUARD, type StairLook } from './looks';
import { ahead, heading, landingBox, planStairs, riserOf, runOf, storeyOf, type Flight, type Landing, type StairPlan, type Winding } from './plan';
import { NEWELLED, buildRail, handrail, newel, wallRail, type RailStyle } from './rails';

const NOSE = 0.026;
/** How far the board at a floor's edge reaches onto the floor. */
export const LIP = 0.055;
/** How far the landing of a winding stair reaches past its treads. */
const LANDING = 0.08;
/** Height of a handrail over the noses of a flight. */
const HELD = 0.92;
/** How far a string reaches over and under the line through the noses. */
const OVER = 0.05, UNDER = 0.235;

/** An upright plate standing in the plane of a flight: its outline as [z, y] points in either order, between two x. */
export function plate(b: MeshBuilder, brush: Brush, outline: readonly Vec2[], x0: number, x1: number, { faces = 'both', edges = true }: { faces?: 'both' | 'left' | 'right'; edges?: boolean } = {}): void {
  const area = outline.reduce((sum, p, i) => { const q = outline[(i + 1) % outline.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0), ring = area < 0 ? [...outline] : [...outline].reverse();
  if (faces !== 'right') b.polygon(brush, ring.map(([z, y]): Vec3 => [x1, y, z]));
  if (faces !== 'left') b.polygon(brush, [...ring].reverse().map(([z, y]): Vec3 => [x0, y, z]));
  if (edges) ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]!; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-4) b.quad(brush, [x1, p[1], p[0]], [x0 - x1, 0, 0], [0, q[1] - p[1], q[0] - p[0]], { bake: false }); });
}
/** What is left of an outline under or over a line, for shapes without hollows. */
function clip(outline: readonly Vec2[], keep: (p: Vec2) => number): Vec2[] {
  const out: Vec2[] = [];
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length]!, a = keep(p), c = keep(q);
    if (a >= 0) out.push(p);
    if ((a > 0 && c < 0) || (a < 0 && c > 0)) { const t = a / (a - c); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return out;
}

/** A raised panel molding following an outline drawn in from the edges by `inset`, on the face at `x` that looks toward `side`. */
function molding(b: MeshBuilder, brush: Brush, outline: readonly Vec2[], inset: number, x: number, side: 1 | -1): void {
  const area = outline.reduce((sum, p, i) => { const q = outline[(i + 1) % outline.length]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0), ring = area > 0 ? [...outline] : [...outline].reverse();
  const lines = ring.map((p, i) => { const q = ring[(i + 1) % ring.length]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), d: Vec2 = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return { p: [p[0] - d[1] * inset, p[1] + d[0] * inset] as Vec2, d }; });
  const inner = lines.map((l, i): Vec2 => { const m = lines[(i + lines.length - 1) % lines.length]!, cross = m.d[0] * l.d[1] - m.d[1] * l.d[0], t = Math.abs(cross) < 1e-6 ? 0 : ((l.p[0] - m.p[0]) * l.d[1] - (l.p[1] - m.p[1]) * l.d[0]) / cross; return [m.p[0] + m.d[0] * t, m.p[1] + m.d[1] * t]; });
  // An outline too small to hold the molding turns inside out.
  if (inner.some((p, i) => { const q = inner[(i + 1) % inner.length]!, { d } = lines[i]!; return (q[0] - p[0]) * d[0] + (q[1] - p[1]) * d[1] < 0.08; })) return;
  const path = (side > 0 ? [...inner].reverse() : inner).map(([z, y]): Vec3 => [x, y, z]);
  b.sweep(brush, [[-0.012, 0], [-0.012, 0.004], [-0.004, 0.012], [0.004, 0.012], [0.012, 0.005], [0.012, 0]], path, { closed: true, up: [side, 0, 0], caps: false });
}

interface Side { side: 1 | -1; /** Whether each tread, from the lowest, has a wall beside it. */ walled: boolean[]; /** Whether walls without a door hide the outer face of its string. */ hidden: boolean; /** The underside of the floor above, where one hangs over this side. */ lid: number | undefined }
function sidesOf(house: House, { from, to, flights }: StairPlan, f: Flight, style: RailStyle): Side[] {
  const below = storeyOf(house, from), above = storeyOf(house, to), holes = planHoles(house, to), r = riserOf(f), half = f.w / 2, inHole = (x: number, z: number): boolean => holes.some((h) => x > h.x - 0.02 && x < h.x + h.w + 0.02 && z > h.z - 0.02 && z < h.z + h.d + 0.02);
  return ([1, -1] as const).map((side): Side => {
    const treads = Array.from({ length: f.risers - 1 }, (_, k) => ({ y: f.y0 + (k + 1) * r, at: ahead(f.at, f.rot, side * (half + 0.13), (k + 0.5) * f.going), end: ahead(f.at, f.rot, side * half, (k + 0.5) * f.going) }));
    const walled = treads.map(({ y, at }) => { const up = y - from.floor + 0.85; return y < from.ceiling - 0.3 ? below.solid(...at, up) : above.solid(...at) || below.solid(...at, up); });
    const hidden = treads.every(({ y, at, end }, k) => walled[k] && !below.doorway(...end) && (y - r - UNDER > from.ceiling || below.solid(...at, y - from.floor)));
    const [x, z] = ahead(f.at, f.rot, side * (railAt(f, style) + 0.015), runOf(f) - 0.3);
    return { side, walled, hidden, lid: f === flights[flights.length - 1] && !inHole(x, z) && !above.solid(x, z) ? to.floor - SLAB : undefined };
  });
}

/** How far from the middle of a flight its railing stands: glass outside the string, balusters on the treads. */
const railAt = (f: Flight, style: RailStyle): number => (style === 'glass' ? f.w / 2 + 0.03 : f.w / 2 - 0.045);
/** Where the railing on the landing of a winding stair meets the guards round the hole: how far to the side of the pole, and how far ahead of it. */
function jointOf(house: House, { to, head }: StairPlan, w: Winding): Vec2 {
  const side = Math.tan(w.rest / 2 * Math.PI / 180) * (w.radius + LANDING) - 0.02, holes = planHoles(house, to), open = (along: number): boolean => { const [x, z] = ahead(w.at, head.rot, Math.sign(w.sweep) * side, along); return holes.some((h) => x > h.x && x < h.x + h.w && z > h.z && z < h.z + h.d); };
  let along = w.radius - 0.1;
  while (along < w.radius + 0.4 && open(along + 0.005)) along += 0.005;
  return [Math.sign(w.sweep) * side, along + GUARD.out];
}
/** Where a stair's own railings end on the floors it joins, so that others can meet them there. */
export function railEnds(house: House, plan: StairPlan, style: RailStyle): { foot: Vec2[]; head: Vec2[] } {
  if (plan.winding) return { foot: [], head: [ahead(plan.winding.at, plan.head.rot, ...jointOf(house, plan, plan.winding))] };
  if (plan.spec.handrailSide === 'none') return { foot: [], head: [] };
  const ends = (f: Flight, top: boolean): Vec2[] => sidesOf(house, plan, f, style).filter(({ walled, lid }) => { const [a, c] = top ? [walled.length - 1, walled.length - 2] : [0, 1]; return walled[a] === false && (walled.length < 4 || walled[c] === false) && (!top || lid === undefined); }).map(({ side }) => ahead(f.at, f.rot, side * railAt(f, style), top ? runOf(f) : 0));
  return { foot: ends(plan.flights[0]!, false), head: ends(plan.flights[plan.flights.length - 1]!, true) };
}

interface FlightEnd { index: number; side: 1 | -1 }
/** Where the railing of one flight ends within a hand's breadth of the start of the next, on a landing: a single stout newel takes both. */
function jointsOf(house: House, plan: StairPlan, style: RailStyle): { at: Vec2; apart: number; head: FlightEnd; foot: FlightEnd }[] {
  if (plan.spec.handrailSide === 'none' || !NEWELLED.has(style)) return [];
  const ends = (index: number, top: boolean): (FlightEnd & { at: Vec2 })[] => { const f = plan.flights[index]!; return sidesOf(house, plan, f, style).filter(({ walled, lid }) => { const n = walled.length; return walled[top ? n - 1 : 0] === false && (n < 4 || walled[top ? n - 2 : 1] === false) && (!top || lid === undefined); }).map(({ side }) => ({ index, side, at: ahead(f.at, f.rot, side * railAt(f, style), top ? runOf(f) : 0) })); };
  return plan.flights.slice(1).flatMap((_, k) => { const feet = ends(k + 1, false); return ends(k, true).flatMap((head) => { const foot = feet.find((e) => Math.hypot(e.at[0] - head.at[0], e.at[1] - head.at[1]) < 0.2); return foot ? [{ at: [(foot.at[0] + head.at[0]) / 2, (foot.at[1] + head.at[1]) / 2] as Vec2, apart: Math.hypot(foot.at[0] - head.at[0], foot.at[1] - head.at[1]), head, foot }] : []; }); });
}

/** How far the board at the head of a stair runs from its middle to the left and to the right of someone climbing: over the flight, and on to the sides of the hole where they are near. */
export function noseOf(house: House, { flights, to }: StairPlan): [number, number] {
  const f = flights[flights.length - 1]!, half = f.w / 2, holes = planHoles(house, to), open = (side: number, off: number): boolean => { const [x, z] = ahead(f.at, f.rot, side * (half + off), runOf(f) - 0.06); return holes.some((h) => x > h.x && x < h.x + h.w && z > h.z && z < h.z + h.d); };
  return ([1, -1] as const).map((side) => { let off = 0; while (off < 0.16 && open(side, off + 0.005)) off += 0.005; return half + (off < 0.16 ? off : 0); }) as [number, number];
}

/** Everything that belongs to one stair but its guards on the floor above. */
export function buildStair(house: House, plan: StairPlan, look: StairLook): void {
  const { b } = house, { from, to, spec } = plan, above = storeyOf(house, to), under = to.floor - SLAB;
  const zoneOf = (x: number, z: number, y: number): Zone => (y > Math.min(from.ceiling, under) - 0.05 ? house.zoneAt(to.id, x, z) : house.zoneAt(from.id, x, z));
  if (plan.winding) { spiral(house, plan, plan.winding, look); return; }

  const joints = jointsOf(house, plan, look.rail.style);
  for (const { at, apart, foot: { index } } of joints) { const f = plan.flights[index]!; newel(b, zoneOf(at[0], at[1], f.y0 + 0.5), look.rail, [at[0], f.y0, at[1]], Math.max(look.rail.h, riserOf(f) + HELD), false, apart > 0.08 ? 1.45 : 1.15); }
  plan.flights.forEach((f, index) => {
    const r = riserOf(f), n = f.risers, { going: g } = f, run = runOf(f), half = f.w / 2, line = (z: number): number => r + z * r / g, last = index === plan.flights.length - 1, first = index === 0, sides = sidesOf(house, plan, f, look.rail.style);
    const inner = half - look.plate, board = (k: number): Brush => { const [x, z] = ahead(f.at, f.rot, 0, (k - 0.5) * g); return b.batch(zoneOf(x, z, f.y0 + k * r), look.tread); };
    const zone = zoneOf(f.at[0], f.at[1], f.y0 + 0.5), stringBrush = b.batch(zone, look.string);
    b.place([f.at[0], f.y0, f.at[1]], f.rot, () => {
      const boxed = plan.style === 'colonial' || plan.style === 'closed', open = plan.style === 'colonial';
      for (let k = 1; k < n; k++) {
        const y = k * r, z0 = (k - 1) * g - NOSE, z1 = k * g + (look.riser ? 0.004 : 0.012);
        // A cut string shows the ends of its treads, which run on over it.
        const x0 = open ? -half - (sides[1]!.walled[k - 1] ? 0 : 0.022) : -inner, x1 = open ? half + (sides[0]!.walled[k - 1] ? 0 : 0.022) : inner;
        b.box(board(k), [x0, y - look.thick, z0], [x1, y, z1], { bevel: look.thick > 0.04 ? 0.006 : 0.009 });
        b.collider([-half, Math.max(0, y - r - 0.12), (k - 1) * g], [half, y, k * g]);
      }
      if (look.riser) for (let k = 1; k <= n; k++) { const z = (k - 1) * g; b.box(b.batch(zone, look.riser), [-inner, (k - 1) * r - (k === 1 ? 0 : look.thick - 0.004), z], [inner, k * r - (k === n ? 0.004 : look.thick - 0.004), z + 0.016], { skip: k === 1 ? ['T', 'B', 'E', 'W'] : ['T', 'E', 'W'], occlude: false, bake: k % 2 === 0 }); }
      // The last nose is the edge of the floor above, or of the landing.
      const [left, right] = last ? noseOf(house, plan) : [half, half];
      b.box(b.batch(zone, look.tread), [-right, n * r - 0.034, run - NOSE], [left, n * r + (last ? 0.005 : 0.003), run + (last ? LIP : 0.012)], { skip: last ? [] : ['S'], bevel: 0.007, bake: false, occlude: false });

      const foot = first ? -NOSE - 0.02 : 0, floor = first ? 0 : -(riserOf(f) + UNDER), top = n * r + (last ? 0 : OVER);
      const slope = (z: number, by: number): number => line(z) + by;
      const string = clip(clip([[foot, slope(foot, -UNDER)], [run, slope(run, -UNDER)], [run, slope(run, OVER)], [foot, slope(foot, OVER)]], ([, y]) => y - floor), ([, y]) => top - y);
      const cut: Vec2[] = [[foot + 0.02, first ? 0 : slope(0, -UNDER)], [Math.max(0, (UNDER - r) * g / r), first ? 0 : slope(0, -UNDER)], [run, slope(run, -UNDER)], [run, (n - 1) * r - look.thick]];
      for (let k = n - 1; k >= 1; k--) cut.push([(k - 1) * g, k * r - look.thick], ...(k > 1 ? [[(k - 1) * g, (k - 1) * r - look.thick] as Vec2] : []));
      for (const { side, hidden } of sides) {
        const x = [side * inner, side * half].sort((p, q) => p - q) as [number, number];
        if (open && !hidden) plate(b, stringBrush, cut.filter((p, i) => i === 0 || Math.hypot(p[0] - cut[i - 1]![0], p[1] - cut[i - 1]![1]) > 1e-4), x[0], x[1]);
        else plate(b, stringBrush, string, x[0], x[1], hidden ? { faces: side > 0 ? 'right' : 'left' } : {});
      }
      if (boxed) underneath(house, plan, f, sides, look, zone, first);

      const { rail } = look, on = spec.handrailSide ?? 'both', wells = planHoles(house, from);
      // Whether a railing round the opening of the stair below ends at the foot of this one.
      const starts = (side: number): boolean => { const [x, z] = ahead(f.at, f.rot, side * railAt(f, rail.style), 0); return wells.some((w) => x > w.x - 0.2 && x < w.x + w.w + 0.2 && z > w.z - 0.2 && z < w.z + w.d + 0.2); };
      if (on !== 'none') for (const s of sides) {
        const { side, walled, lid } = s, x = side * railAt(f, rail.style);
        for (let k = 0; k < walled.length; k++) {
          if (walled[k]) continue;
          let end = k;
          while (end + 1 < walled.length && !walled[end + 1]) end++;
          if (end - k >= 1 || walled.length < 4) {
            const z0 = k * g, z1 = (end + 1) * g, whole = end === walled.length - 1;
            const level = first ? GUARD.h : rail.h, met = k === 0 && (!first || starts(side)) ? level - r - HELD : 0;
            buildRail(b, zone, { ...rail, h: HELD }, { from: [x, line(z0), z0], to: [x, line(z1), z1], steps: { going: g, riser: r }, lid: lid === undefined ? undefined : lid - f.y0, posts: [k > 0 || !joints.some((j) => j.foot.index === index && j.foot.side === side), !(whole && (lid !== undefined || joints.some((j) => j.head.index === index && j.head.side === side)))], meets: [met, whole && lid === undefined ? (last ? GUARD.h : rail.h) - HELD : 0] });
          }
          k = end;
        }
        // Along a wall, a rail to hold: on both sides of a wide flight, else where there is no other.
        const other = sides.find((o) => o !== s)!, wanted = on === (side > 0 ? 'left' : 'right') || (on === 'both' && (spec.handrailSide === 'both' || (other.walled.every(Boolean) && side < 0)));
        if (!walled.every(Boolean) || !wanted || n < 5) continue;
        // The wall may stop at the floor above, where the guard around the hole takes over.
        const [x1, z1] = ahead(f.at, f.rot, side * (half + 0.13), run - 0.4), stop = f.y1 < from.ceiling || above.solid(x1, z1) ? run : Math.max(1, Math.min(run, (under - 0.12 - f.y0 - 0.94 - r) * g / r));
        wallRail(b, zone, rail, [[side * (half - 0.062), 0.88 + line(0.02), 0.02], [side * (half - 0.062), 0.88 + line(stop), stop]], side * 0.062);
      }
    });
    const [s, c] = heading(f.rot), from0 = -g / 2, to0 = run + g / 2, a = ahead(f.at, f.rot, half, from0), e = ahead(f.at, f.rot, -half, to0), rect = { x: Math.min(a[0], e[0]), z: Math.min(a[1], e[1]), w: Math.abs(a[0] - e[0]), d: Math.abs(a[1] - e[1]) }, axis = Math.abs(s) > Math.abs(c) ? 'x' as const : 'z' as const, up = axis === 'x' ? s > 0 : c > 0;
    house.walkable.push({ rect, y: up ? f.y0 : f.y1, rise: { axis, y1: up ? f.y1 : f.y0 } });
  });
  plan.landings.forEach((l) => buildLanding(house, plan, l, look, zoneOf(l.at[0], l.at[1], l.y)));
}

/** The boarded underside of a flight, and the panelled cupboard under its lower half. */
function underneath(house: House, plan: StairPlan, f: Flight, sides: readonly Side[], look: StairLook, zone: Zone, first: boolean): void {
  const { b } = house, r = riserOf(f), { going: g } = f, run = runOf(f), half = f.w / 2, line = (z: number): number => r + z * r / g, low = (z: number): number => line(z) - UNDER + 0.012, paint = b.batch(zone, { finish: 'paint', color: house.palette.interior }), start = Math.max(0, (UNDER - 0.012 - r) * g / r);
  const inner = half - look.plate + 0.002, z0 = first ? start : 0;
  b.quad(paint, [-inner, low(z0), z0], [2 * inner, 0, 0], [0, low(run) - low(z0), run - z0]);
  if (!first) return;
  // As far as a cupboard under a stair goes, unless something stands there or the stair hangs over the one below.
  const below = storeyOf(house, plan.from), wells = planHoles(house, plan.from), tall = (z: number): number => low(z), stop = Math.min(run, (1.62 + UNDER - r) * g / r);
  let end = 0;
  for (let z = 0.4; z <= stop; z += 0.1) { if ([-0.3, 0, 0.3].some((x) => { const [px, pz] = ahead(f.at, f.rot, x * f.w, z); return below.thing(px, pz) > 0 || below.solid(px, pz) || wells.some((w) => contains(w, px, pz)); })) break; end = z; }
  if (end < 0.9) return;
  const string = b.batch(zone, look.string.finish === 'paintedWood' ? look.string : { finish: 'paintedWood', color: '#f1eee7' });
  for (const { side, hidden } of sides) if (!hidden) {
    const x = side * (half - 0.012), face: Vec2[] = [[start, 0], [end, 0], [end, tall(end) - 0.01], [start, 0.001]];
    b.polygon(string, (side > 0 ? [...face].reverse() : face).map(([z, y]): Vec3 => [x, y, z]));
    const n = Math.max(1, Math.round((end - 0.5) / 0.75)), z1 = start + 0.22, wide = (end - z1) / n;
    for (let i = 0; i < n; i++) { const a = z1 + i * wide, e = a + wide; molding(b, string, [[a, 0.09], [e, 0.09], [e, tall(e) - 0.02], [a, Math.max(0.12, tall(a) - 0.02)]], 0.07, x, side); }
    b.box(string, [Math.min(x, x + side * 0.014), 0, start + 0.1], [Math.max(x, x + side * 0.014), 0.1, end], { skip: ['B', side > 0 ? 'W' : 'E'], bevel: 0.004, bake: false, occlude: false });
  }
  const back = tall(end);
  b.box(string, [-half + 0.012, 0, end - 0.03], [half - 0.012, back, end], { skip: ['B', 'T'] });
  b.place([0, 0, end], -90, () => { molding(b, string, [[-half, 0], [half, 0], [half, back], [-half, back]], 0.11, 0, 1); b.cylinder(b.batch(zone, house.palette.metal), [0, back * 0.55, half - 0.1], [0.03, back * 0.55, half - 0.1], 0.014, { segments: 10 }); });
  b.collider([-half, 0, start + 0.2], [half, back, end]);
}

function buildLanding(house: House, plan: StairPlan, l: Landing, look: StairLook, zone: Zone): void {
  const { b } = house, below = storeyOf(house, plan.from), hw = l.across / 2, hd = l.along / 2, deep = 0.22, box = landingBox(l), [one, two] = plan.flights as [Flight, Flight];
  b.place([l.at[0], l.y, l.at[1]], l.rot, () => {
    const boards = b.batch(zone, look.tread), string = b.batch(zone, look.string), n = Math.max(2, Math.round(l.along / 0.2)), wide = l.along / n;
    for (let i = 0; i < n; i++) b.box(boards, [-hw, -look.thick, -hd + i * wide + 0.001], [hw, 0, -hd + (i + 1) * wide - 0.001], { bevel: 0.002, skip: ['B', 'E', 'W'], occlude: i === 0 });
    for (const side of [1, -1] as const) b.quad(boards, [side * hw, -look.thick, side * hd], [0, 0, -side * l.along], [0, look.thick - 0.002, 0], { bake: false });
    b.box(string, [-hw, -deep, -hd], [hw, -look.thick, hd], { skip: ['T'] });
    b.collider([-hw, -deep, -hd], [hw, 0, hd]);
    // Where the railings of the two flights end on it.
    const { style } = look.rail, [sin, cos] = heading(l.rot), tips = plan.spec.handrailSide === 'none' ? [] : [one, two].flatMap((f, i) => sidesOf(house, plan, f, style).filter(({ walled }) => !walled[i === 0 ? walled.length - 1 : 0]).map(({ side }) => { const [x, z] = ahead(f.at, f.rot, side * railAt(f, style), i === 0 ? runOf(f) : 0), dx = x - l.at[0], dz = z - l.at[1]; return { x: dx * cos - dz * sin, z: dx * sin + dz * cos, y: HELD + (i === 0 ? 0 : riserOf(f)), up: i }; }));
    // Each edge: a wall, a flight, or a drop that wants a rail.
    const bridged: Vec3[] = [], edges = [{ a: [-hw, hd], e: [hw, hd] }, { a: [hw, hd], e: [hw, -hd] }, { a: [hw, -hd], e: [-hw, -hd] }, { a: [-hw, -hd], e: [-hw, hd] }] as const;
    for (const { a, e } of edges) {
      const len = Math.hypot(e[0] - a[0], e[1] - a[1]), d: Vec2 = [(e[0] - a[0]) / len, (e[1] - a[1]) / len], out: Vec2 = [-d[1], d[0]], open: [number, number][] = [];
      for (let t = 0.05; t < len; t += 0.1) {
        const p: Vec3 = b.toWorld([a[0] + d[0] * t + out[0] * 0.14, 0, a[1] + d[1] * t + out[1] * 0.14]), away = [one, two].some((f, i) => { const at = i === 0 ? ahead(f.at, f.rot, 0, runOf(f)) : f.at, [s, c] = heading(f.rot), dx = p[0] - at[0], dz = p[2] - at[1]; return Math.abs(dx * c - dz * s) < f.w / 2 + 0.02 && Math.abs(dx * s + dz * c) < 0.3; });
        if (away || below.solid(p[0], p[2])) continue;
        const final = open[open.length - 1];
        if (final && t - final[1] < 0.15) final[1] = t + 0.05; else open.push([t - 0.05, t + 0.05]);
      }
      if ((plan.spec.handrailSide ?? 'both') !== 'none') for (const [t0, t1] of open) if (t1 - t0 > 0.09) {
        const edge = style === 'glass' ? -0.03 : 0.045, at = (t: number): Vec3 => [a[0] + d[0] * t - out[0] * edge, 0, a[1] + d[1] * t - out[1] * edge], tip = ([x, , z]: Vec3): Vec3 | undefined => tips.filter((p) => Math.hypot(p.x - x, p.z - z) < 0.2).sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z)).map((p): Vec3 => [p.x, 0, p.z])[0];
        const from = at(t0), to = at(Math.min(len, t1)), begins = tip(from), ends = tip(to);
        if (begins && ends && begins.every((v, i) => v === ends[i])) continue;
        if (begins && ends) bridged.push(begins, ends);
        buildRail(b, zone, look.rail, { from: begins ?? from, to: ends ?? to, posts: [!begins && t0 > 0.1, !ends && t1 < len - 0.1] });
      }
    }
    // Side by side the flights leave no room for a railing of its own between them: there the one handrail turns over into the other.
    if (style === 'glass') for (const p of tips) for (const q of tips) if (p.up < q.up && Math.hypot(p.x - q.x, p.z - q.z) < 0.35 && !bridged.some(([x, , z]) => x === p.x && z === p.z)) handrail(b, b.batch(zone, look.rail.hand), 'glass', [[p.x, p.y - 0.038, p.z], [q.x, q.y - 0.038, q.z]]);
    // Legs under the corners that no wall carries, down to the floor or, where that is open, to the landing under this one.
    const wells = planHoles(house, plan.from), under = planStairs(house).flatMap((o) => (o.to === plan.from ? o.landings : []));
    for (const [x, z] of [[hw, hd], [-hw, hd], [hw, -hd], [-hw, -hd]] as const) {
      const p = b.toWorld([x + Math.sign(x) * 0.14, 0, z]), q = b.toWorld([x, 0, z + Math.sign(z) * 0.14]);
      if (below.solid(p[0], p[2]) || below.solid(q[0], q[2])) continue;
      const s = look.plate < 0.02 ? 0.03 : 0.045, cx = x - Math.sign(x) * s, cz = z - Math.sign(z) * s, [fx, , fz] = b.toWorld([cx, 0, cz]), foot = wells.some((w) => contains(w, fx, fz)) ? under.find((o) => contains(landingBox(o), fx, fz))?.y : plan.base;
      if (foot !== undefined) b.box(string, [cx - s, foot - l.y, cz - s], [cx + s, -deep, cz + s], { skip: ['T', 'B'], bevel: 0.004, collide: true });
    }
  });
  house.walkable.push({ rect: box, y: l.y });
}

function spiral(house: House, plan: StairPlan, w: Winding, look: StairLook): void {
  const { b } = house, { from, to } = plan, r = riserOf(w), n = w.risers, step = w.sweep / (n - 1), sign = Math.sign(w.sweep), R = w.radius, zone = house.zoneAt(from.id, w.at[0], w.at[1]), high = house.zoneAt(to.id, w.at[0], w.at[1]);
  const point = (angle: number, radius: number, y: number): Vec3 => { const [s, c] = heading(angle); return [s * radius, y, c * radius]; }, flat = (angle: number, radius: number): Vec2 => { const [s, c] = heading(angle); return [s * radius, c * radius]; };
  const steel: Surface = look.string, pole = b.batch(zone, steel), rail = look.rail.style === 'colonial' || look.rail.style === 'timber' ? { ...look.rail, style: 'metal' as const, body: steel } : look.rail, bars = b.batch(zone, rail.style === 'glass' ? steel : rail.body), rise = w.y1 - w.y0, tall = 0.94;
  b.place([w.at[0], w.y0, w.at[1]], 0, () => {
    b.cylinder(pole, [0, 0, 0], [0, 0.012, 0], 0.13, { segments: 20 });
    b.cylinder(pole, [0, 0.01, 0], [0, rise + 1.02, 0], 0.052, { segments: 14, bevel: 0.008 });
    b.collider([-0.05, 0, -0.05], [0.05, rise + 1.02, 0.05]);
    for (let k = 1; k < n; k++) {
      const a0 = w.start + step * (k - 1) - sign * 2.4, a1 = w.start + step * k + sign * 1.4, y = k * r, tread = b.batch(y + w.y0 > from.ceiling ? high : zone, look.tread), arcs = b.segments(4, 2), outer = Array.from({ length: arcs + 1 }, (_, i) => flat(a0 + (a1 - a0) * i / arcs, R - 0.012));
      b.prism(tread, [flat(a0 - sign * 14, 0.09), ...outer, flat(a1 + sign * 14, 0.09)], y - 0.042, y, { bottom: true });
      const middle = (a0 + a1) / 2;
      b.place([0, y, 0], middle, () => {
        b.lathe(pole, [0, -0.115, 0], [[0.054, 0], [0.066, 0.006], [0.066, 0.066], [0.054, 0.072]], 12);
        plate(b, pole, [[0.06, -0.043], [R * 0.86, -0.043], [R * 0.86, -0.055], [0.06, -0.1]], -0.006, 0.006);
      });
      for (let i = 0; i < 3; i++) {
        const t = k - 1 + (i + 0.5) / 3, [x, z] = flat(w.start + step * t, R - 0.035);
        b.place([x, 0, z], w.start + step * t, () => b.box(bars, [-0.0065, y - 0.02, -0.0065], [0.0065, (t + 0.5) * r + tall + 0.03, 0.0065], { skip: ['T', 'B'], bake: false, occlude: false }));
      }
      const c0 = point(w.start + step * (k - 1), R - 0.03, y), c1 = point(w.start + step * k, R - 0.03, y);
      if (k > 1 && k < n - 1) b.collider([Math.min(c0[0], c1[0]) - 0.02, y - 0.1, Math.min(c0[2], c1[2]) - 0.02], [Math.max(c0[0], c1[0]) + 0.02, y + tall, Math.max(c0[2], c1[2]) + 0.02]);
    }
    const turns = Array.from({ length: (n - 1) * 2 + 1 }, (_, i) => point(w.start + step * i / 2, R - 0.035, (i / 2 + 0.5) * r + tall + 0.03));
    b.tube(b.batch(zone, rail.hand), turns, 0.02, { segments: 8 });
    // The landing runs on to the edge of the floor.
    const mid = plan.head.rot, edge = R + LANDING, side = Math.tan(w.rest / 2 * Math.PI / 180) * edge;
    b.place([0, rise, 0], mid, () => {
      b.prism(b.batch(high, look.tread), [[-0.075, 0.02], [0.075, 0.02], [side, edge], [-side, edge]], -0.042, 0, { bottom: true });
      plate(b, pole, [[0.05, -0.044], [edge, -0.044], [edge, -0.13], [0.05, -0.13]], -0.008, 0.008);
      // Guarded on the side away from the last tread, over the first ones, as far as the guards round the hole. Handrails without a post between them meet in a turned joint.
      const [x, z] = jointOf(house, plan, w);
      buildRail(b, high, { ...rail, h: GUARD.h }, { from: [sign * 0.05, 0, 0.05], to: [x, 0, z], posts: [false, true] });
      if (rail.style === 'glass') b.cylinder(b.batch(high, rail.hand), [x, GUARD.h - 0.04, z], [x, GUARD.h + 0.002, z], 0.026, { segments: 12, bevel: 0.004 });
      b.collider([-side, -0.05, 0.1], [side, 0, edge]);
    });
  });
  const cell = 0.15, y = (x: number, z: number): number | null => {
    const d = Math.hypot(x, z);
    if (d > R + 0.02 || d < 0.1) return null;
    const turned = (((Math.atan2(x, z) * 180 / Math.PI - w.start) * sign) % 360 + 360) % 360, sweep = Math.abs(w.sweep);
    return turned <= sweep ? w.y0 + r * (0.5 + turned / Math.abs(step)) : null;
  };
  for (let i = -Math.ceil(R / cell); i < R / cell; i++) for (let j = -Math.ceil(R / cell); j < R / cell; j++) {
    const x = i * cell, z = j * cell, m = y(x + cell / 2, z + cell / 2);
    if (m === null) continue;
    const ends = [[y(x, z + cell / 2), y(x + cell, z + cell / 2)], [y(x + cell / 2, z), y(x + cell / 2, z + cell)]] as const, [axis, pair] = Math.abs((ends[0][1] ?? m) - (ends[0][0] ?? m)) > Math.abs((ends[1][1] ?? m) - (ends[1][0] ?? m)) ? ['x' as const, ends[0]] : ['z' as const, ends[1]], a = pair[0] ?? m, e = pair[1] ?? m;
    house.walkable.push({ rect: { x: w.at[0] + x, z: w.at[1] + z, w: cell, d: cell }, y: Math.abs(e - a) > r * 3 ? m : a, ...(Math.abs(e - a) > r * 3 || Math.abs(e - a) < 1e-4 ? {} : { rise: { axis, y1: e } }) });
  }
  const half = Math.tan(w.rest / 2 * Math.PI / 180) * (R + LANDING), p = ahead(w.at, plan.head.rot, half, 0.12), q = ahead(w.at, plan.head.rot, -half, R + 0.1);
  house.walkable.push({ rect: { x: Math.min(p[0], q[0]), z: Math.min(p[1], q[1]), w: Math.abs(p[0] - q[0]), d: Math.abs(p[1] - q[1]) }, y: w.y1 });
}

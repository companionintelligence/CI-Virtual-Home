import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { SKY, type HouseRoom } from '../context';
import { WALL_IN, WALL_OUT } from '../metric';
import { markOf } from '../shell/outside';
import type { Side } from '../types';
import { isSheet, lightnessOf } from '../surfaces';
import { FACING, OUTWARD } from '../walls';
import { edgeOf, OPPOSITE, planOf, SIDES, type RoofModel } from './model';
import { LEAD, metalOf, trimOf, type Kit } from './parts';
import { underRoof } from './placed';

const LOOSE = { bake: false, occlude: false } as const;
interface Valley { m: RoofModel; other: RoofModel; side: Side; line: number; from: number; to: number; /** The other roof rises from the line as a wall of glass; else it falls to it as this one does. */ tooth: boolean }

/** Where a slope runs down to the foot of the next roof's glass, as under saw teeth, or meets another that falls the same way, as between the wings of a butterfly. */
function valleysOf(models: readonly RoofModel[]): Valley[] {
  const out: Valley[] = [];
  for (const m of models) for (const side of SIDES) {
    if (m.beam || m.type === 'glass' || m.type === 'flat') continue;
    for (const other of models) {
      const back = OPPOSITE[side], tooth = other.type === 'shed' && other.high === back && (other.roof.gableGlass?.includes(back) ?? false), pair = m.type === 'shed' && other.type === 'shed' && m.high === back && other.high === side && m.index < other.index;
      /** Two gables side by side, whose gutter ends in spouts. */ const twins = m.type === 'gable' && other.type === 'gable' && m.ends[side] === 'eave' && other.ends[back] === 'eave' && m.index < other.index && (m.roof.spouts ?? other.roof.spouts) !== undefined;
      if (other === m || (!tooth && !pair && !twins) || !m.faces.some((f) => f.side === side) || Math.abs(m.plate - other.plate) > 0.3) continue;
      const a = planOf(m), c = planOf(other), line = edgeOf(a, side), across = side === 'N' || side === 'S', from = Math.max(across ? a.x0 : a.z0, across ? c.x0 : c.z0), to = Math.min(across ? a.x1 : a.z1, across ? c.x1 : c.z1);
      if (Math.abs(line - edgeOf(c, back)) < 0.08 && to - from > 0.6) out.push({ m, other, side, line, from, to, tooth });
    }
  }
  return out;
}

/** The beam that carries a valley over the room under it, the gutter in it, and the pipes that empty that down the walls. */
export function buildValleys(kit: Kit): void {
  const { b, house, models } = kit, found = valleysOf(models);
  for (const m of models) if (m.roof.spouts && !found.some((v) => v.m === m || v.other === m)) house.problem(`roof ${m.index}: spouts empty the valley between two roofs, whose low sides meet on one line at one height`);
  for (const m of models) if (m.type === 'shed') { if (m.roof.gableGlass?.includes(m.high)) jambs(kit, m); else corners(kit, m, m.high); }
  for (const m of models) if (m.type === 'gable' && m.roof.rake !== undefined) for (const s of SIDES) if (m.ends[s] === 'eave') corners(kit, m, s);
  for (const { m, other, side, line, from, to, tooth } of found) {
    const across = side === 'N' || side === 'S', out = OUTWARD[side], mid = (from + to) / 2, at = (u: number, o: number): Vec2 => (across ? [u, line + out[2] * o] : [line + out[0] * o, u]), high = (o: number): number => m.top(...at(mid, o)), origin: Vec3 = across ? [mid, 0, line] : [line, 0, mid], half = (to - from) / 2, outer = half + WALL_OUT, spouts = !tooth && (m.roof.spouts ?? other.roof.spouts) !== undefined;
    /** Between steep slopes there is less room for it. */ const steep = !tooth && m.faces.some((f) => f.side === side && f.tan > 0.3), narrow = steep ? 0.09 : 0.17;
    /** Where the gutter ends on either side: over the wall, or at the edge of the roof for a spout. */
    const [first, last] = ([-1, 1] as const).map((s) => { const end = endOf(across, s); return spouts && m.outside[end] && other.outside[end] ? Math.min(Math.abs(edgeOf(m.over, end) - mid), Math.abs(edgeOf(other.over, end) - mid)) : outer; }) as [number, number], [lo, hi] = FACING[side] === 180 || FACING[side] === 90 ? [-last, first] : [-first, last];
    const rooms = house.levels.filter((l) => l.top > m.plate - 0.4 && l.floor < m.plate).flatMap((l) => [0.15, 0.5, 0.85].map((k) => house.roomAt(l.id, ...at(from + (to - from) * k, -0.5)))).filter((r): r is HouseRoom => r !== null && r.indoor && underRoof(r)), room = rooms[0];
    const walled = room && (room.level.spec.partitions ?? []).some((p) => { const k = across ? 1 : 0; return Math.abs(p.from[k]! - line) < 0.12 && Math.abs(p.to[k]! - line) < 0.12; });
    // Local +z leads from this roof over the valley, x along it.
    b.place(origin, FACING[side], () => {
      if (room && !walled && tooth) {
        // Steel channels back to back under the glass, between the walls.
        const steel = b.batch(room.zone, { finish: 'paintedWood', color: trimOf(house, other) === '#ffffff' ? '#f2efe8' : '#2b3134' }), x = half - 0.06, y0 = m.plate - 0.16, y1 = m.plate + 0.062;
        b.box(steel, [-x, y0 + 0.02, -0.03], [x, y1, 0.03], { ...LOOSE, skip: ['E', 'W'] });
        for (const [lo, hi] of [[y0, y0 + 0.022], [y1 - 0.02, y1]] as const) b.box(steel, [-x, lo, -0.095], [x, hi, 0.095], { ...LOOSE, bevel: 0.003, skip: ['E', 'W'] });
        for (let k = 1, n = Math.max(1, Math.round(2 * x / 1.4)); k < n; k++) for (const s of [-1, 1]) b.box(steel, [-x + 2 * x * k / n - 0.006, y0 + 0.02, s > 0 ? 0.03 : -0.09], [-x + 2 * x * k / n + 0.006, y1 - 0.018, s > 0 ? 0.09 : -0.03], { ...LOOSE, skip: ['T', 'B'] });
      }
      // Over standing seams it lies on their ribs.
      const rib = !tooth && spouts && isSheet(m.finish) ? 0.03 : 0, lead = b.batch(SKY, steep ? metalOf(m) : LEAD), wide = tooth ? 0.22 : narrow, floor = high(-wide) + 0.008 + rib, lip = high(-wide - 0.12) + 0.03 + rib;
      // The kerb behind it, which one sees through the foot of the glass.
      if (tooth) b.box(b.batch(room?.zone ?? SKY, { finish: 'paintedWood', color: '#2b3134' }), [-half - (WALL_OUT - 0.02), m.plate - 0.01, -0.06], [half + (WALL_OUT - 0.02), floor + 0.12, -0.021], { ...LOOSE, skip: ['T', 'B', 'N'] });
      if (tooth) b.sweep(lead, [[-wide - 0.12, lip - 0.03], [-wide - 0.12, lip], [-wide, floor + 0.004], [-0.035, floor + 0.004], [-0.035, floor + 0.13], [-0.02, floor + 0.13], [-0.02, floor - 0.05]], [[-outer - 0.04, 0, 0], [outer + 0.04, 0, 0]], { caps: true });
      else b.sweep(lead, [[-wide - 0.12, lip - 0.03 - rib], [-wide - 0.12, lip], [-wide, floor + 0.004], [wide, floor + 0.004], [wide + 0.12, lip], [wide + 0.12, lip - 0.03 - rib], ...(lip - 0.03 - rib > floor ? [[wide, floor - 0.012], [-wide, floor - 0.012]] as const : [])], [[lo - 0.04, 0, 0], [hi + 0.04, 0, 0]], { caps: true });
    });
    const { part } = b;
    for (const s of [-1, 1] as const) {
      const end = endOf(across, s);
      if (!m.outside[end] || !other.outside[end]) continue;
      if (spouts) { const edge = mid + s * (s > 0 ? last : first); b.place(across ? [edge, 0, line] : [line, 0, edge], FACING[end], () => spout(kit, m, high(-narrow) + (isSheet(m.finish) ? 0.03 : 0), high(0), (m.roof.spouts ?? other.roof.spouts) === 'basin')); continue; }
      const u = s > 0 ? to : from, floor = high(-0.12), run = house.runs.filter((r) => r.side === end && r.level.top > m.plate - 0.5 && line > r.from - 0.1 && line < r.to + 0.1).sort((p, q) => q.level.top - p.level.top)[0], wall = u, off = tooth ? -0.13 : 0;
      const spot: Vec3 = across ? [wall, 0, line + out[2] * off] : [line + out[0] * off, 0, wall], along = across ? spot[2] : spot[0], free = run && !house.holes.some((h) => h.run.side === end && Math.abs(h.run.line - run.line) < 0.3 && Math.abs(h.at - along) < h.w / 2 + 0.14), yard = house.yardAt(...([spot[0] + OUTWARD[end][0], spot[2] + OUTWARD[end][2]] as [number, number]));
      b.place(spot, FACING[end], () => {
        const lead = b.batch(SKY, LEAD), o = WALL_OUT + 0.05;
        if (free) {
          // A hopper under the gutter's end, and a pipe on brackets.
          const pipe = b.batch(yard, { finish: 'blackMetal', color: '#3b4043' });
          b.part = markOf(house, end, wall, [along - 0.1, along + 0.1], house.grade, m.plate);
          b.box(pipe, [-0.12, floor - 0.3, WALL_OUT + 0.012], [0.12, floor - 0.06, WALL_OUT + 0.19], { ...LOOSE, bevel: 0.012 }); b.box(pipe, [-0.14, floor - 0.08, WALL_OUT + 0.004], [0.14, floor - 0.045, WALL_OUT + 0.21], { ...LOOSE, bevel: 0.006 });
          b.tube(pipe, [[0, floor - 0.28, WALL_OUT + 0.09], [0, floor - 0.42, WALL_OUT + 0.075], [0, house.grade + 0.16, WALL_OUT + 0.075], [0, house.grade + 0.07, WALL_OUT + 0.17]], 0.04, { segments: 10 });
          for (let y = house.grade + 0.8; y < floor - 0.5; y += 1.4) b.box(pipe, [-0.055, y, WALL_OUT], [0.055, y + 0.035, WALL_OUT + 0.12], { ...LOOSE, bevel: 0.004 });
          b.part = part;
          b.box(lead, [-0.1, floor - 0.07, WALL_OUT - 0.03], [0.1, floor - 0.02, o + 0.06], { ...LOOSE, bevel: 0.003 });
        } else {
          // Over a window the water leaps clear of the wall from a spout.
          b.sweep(lead, [[0.09, 0.07], [0.09, 0], [-0.09, 0], [-0.09, 0.07], [-0.08, 0.07], [-0.08, 0.01], [0.08, 0.01], [0.08, 0.07]], [[0, floor - 0.06, WALL_OUT - 0.02], [0, floor - 0.09, WALL_OUT + 0.42]]);
        }
      });
    }
  }
}

/** The end of the wall under a side of a roof, the high one of a lean-to, which shows through a gable of glass beside it. */
function corners({ b, house }: Kit, m: RoofModel, under: Side): void {
  const along = under === 'N' || under === 'S', edge = edgeOf(planOf(m), under), way = under === 'S' || under === 'E' ? 1 : -1, at = (u: number, v: number): Vec2 => (along ? [v, u] : [u, v]);
  for (const s of m.roof.gableGlass ?? []) {
    if (m.ends[s] !== 'gable' || !m.outside[s] || !m.outside[under]) continue;
    const out = s === 'S' || s === 'E' ? 1 : -1, plan = edgeOf(planOf(m), s), glass = plan + out * (WALL_OUT - 0.13), room = house.levels.flatMap((l) => { const r = house.roomAt(l.id, ...at(edge - way * 0.5, plan - out * 0.5)); return r ? [r] : []; })[0], dark = { finish: 'paintedWood', color: lightnessOf(trimOf(house, m)) > 0.6 ? trimOf(house, m) : '#2b3134' } as const, post = b.batch(room?.zone ?? SKY, dark);
    const high = (p: Vec2): Vec3 => [p[0], m.under(...p) + 0.012, p[1]], low = (p: Vec2): Vec3 => [p[0], m.plate, p[1]], side = (p: Vec2, q: Vec2, brush = post): void => { b.polygon(brush, [low(p), low(q), high(q), high(p)], { bake: false }); };
    // Round the post as one sees it from above, against the clock; and the back of the outer face before the glass.
    const [u0, u1] = [edge + way * (WALL_OUT - 0.004), edge - way * WALL_IN], [v0, v1] = [glass - out * 0.03, plan - out * WALL_IN], ring = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], turn = ring.reduce((sum, p, k) => { const q = ring[(k + 1) % 4]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0), loop = turn < 0 ? ring : [...ring].reverse();
    loop.forEach((p, k) => side(p, loop[(k + 1) % 4]!));
    const p = at(u0, plan + out * WALL_OUT), q = at(u0, glass), inwards = (along ? q[0] - p[0] : p[1] - q[1]) * way < 0;
    side(inwards ? p : q, inwards ? q : p, b.batch(SKY, dark));
  }
}

const endOf = (across: boolean, s: -1 | 1): Side => (across ? (s > 0 ? 'E' : 'W') : s > 0 ? 'S' : 'N');

/** A box of thick steel over the end of a valley, and the channel that carries its water out past the edge of the roof on two struts. The edge is at z 0, the gutter's floor at `y`, the roofing where the slopes meet at `low`. */
function spout({ b, house }: Kit, m: RoofModel, y: number, low: number, basin: boolean): void {
  const steel = b.batch(SKY, { finish: 'blackMetal', color: trimOf(house, m) }), w = 0.15, t = 0.014, high = 0.17, wide = 0.35, floor = y - 0.03, top = y + high, foot = low - 0.17, plain = { ...LOOSE, bevel: 0.006 };
  // Its plate hangs over the boards of both slopes and stands around the mouth of the channel.
  for (const s of [-1, 1]) b.box(steel, [s > 0 ? w - t : -wide, foot, 0.03], [s > 0 ? wide : t - w, top, 0.075], plain);
  b.box(steel, [t - w, foot, 0.03], [w - t, floor + t, 0.075], { ...LOOSE, skip: ['E', 'W'] });
  // The gutter runs on into it between two cheeks.
  for (const s of [-1, 1]) b.box(steel, [s > 0 ? wide - t : -wide, low + 0.02, -0.22], [s > 0 ? wide : t - wide, top, 0.03], { ...LOOSE, skip: ['S', 'B'] });
  b.sweep(steel, [[w, high + 0.03], [w, 0], [-w, 0], [-w, high + 0.03], [t - w, high + 0.03], [t - w, t], [w - t, t], [w - t, high + 0.03]], [[0, floor, 0.05], [0, floor - 0.07, 0.62]], { caps: true });
  // The last of it is cut off slanting, so that the water lets go.
  b.sweep(steel, [[w, 0], [-w, 0], [-w, t], [w, t]], [[0, floor - 0.07, 0.61], [0, floor - 0.092, 0.73]], { caps: true });
  for (const s of [-1, 1]) b.tube(steel, [[s * (w - 0.03), foot + 0.05, 0.07], [s * (w - 0.03), floor - 0.04, 0.4]], 0.013, { segments: 6 });
  if (!basin) return;
  // A trough of stone on the ground takes the water, with pebbles under it to break its fall.
  const zone = house.yardAt(...(([x, , z]) => [x, z] as [number, number])(b.toWorld([0, 0, 0.6]))), stone = b.batch(zone, { finish: 'ashlar', color: '#b9ab97' }), g = house.grade, x = 0.8, z0 = 0.2, z1 = 1.45, rim = 0.46, k = 0.13, bevel = 0.006;
  b.box(stone, [-x, g - 0.1, z0], [x, g + rim, z0 + k], { bevel, skip: ['B'] }); b.box(stone, [-x, g - 0.1, z1 - k], [x, g + rim, z1], { bevel, skip: ['B'] });
  for (const s of [-1, 1]) b.box(stone, [s > 0 ? x - k : -x, g - 0.1, z0 + k], [s > 0 ? x : k - x, g + rim, z1 - k], { bevel, skip: ['B', 'N', 'S'] });
  b.quad(b.batch(zone, { finish: 'gravel', color: '#a99c88' }), [k - x, g + rim - 0.12, z1 - k], [2 * (x - k), 0, 0], [0, 0, z0 - z1 + 2 * k]);
  b.collider([-x, g, z0], [x, g + rim, z1]);
}

/** Posts at the ends of a lean-to's high glass, before the thickness of the walls that carry it. */
function jambs({ b, house }: Kit, m: RoofModel): void {
  const side = m.high, line = edgeOf(planOf(m), side), across = side === 'N' || side === 'S', out = OUTWARD[side], board = b.batch(SKY, { finish: 'paintedWood', color: trimOf(house, m) === '#ffffff' ? '#f2efe8' : '#2b3134' }), outer = m.outside[side] ? WALL_OUT - 0.13 : 0;
  for (const s of [-1, 1] as const) {
    const end: Side = across ? (s > 0 ? 'E' : 'W') : s > 0 ? 'S' : 'N';
    if (!m.outside[end]) continue;
    const u = edgeOf(planOf(m), end) + s * (WALL_OUT / 2 - WALL_IN / 2), o = line + (across ? out[2] : out[0]) * (outer - 0.01), [x, z] = across ? [u, o] : [o, u], half = (WALL_OUT + WALL_IN) / 2 - 0.004;
    b.place([x, 0, z], FACING[side], () => b.box(board, [-half, m.plate, m.outside[side] ? -0.155 : -0.06], [half, m.under(x, z), m.outside[side] ? 0.136 : 0.08], { ...LOOSE, skip: ['T', 'B'] }));
  }
}

import { beside, smooth, type Way } from '../../coast/shape';
import { curve, type Surface, type Vec2, type Vec3, type Zone } from '../../geometry/MeshBuilder';
import { flag } from '../../house/site/paving';
import { blend } from '../../house/surfaces';
import { bottom, right, type HomeSpec, type Rect, type Side } from '../../schema/HomeSpec';
import { SLAB } from './walls';
import { facing, footing, inside, middle, OUTSIDE, OUTWARD, SHADOW, sideOf, SIDES, split, tieHoles, type Build } from './kit';

const TINTS = ['#ffffff', '#f3ede3', '#fbf6ee', '#e9e1d4'] as const, DARKER = [0, 0.05, 0.02, 0.1] as const;
/** A stone in slightly different slabs. */
export const slabOf = (surface: Surface, random: () => number): Surface => { const k = Math.floor(random() * TINTS.length); return surface.tint ? surface : surface.color ? { ...surface, color: blend(surface.color, '#6f6353', DARKER[k]!) } : { ...surface, tint: TINTS[k]! }; };
/** Coping is cut from the stone the paving is laid with. */
export const solid = (surface: Surface): Surface => (surface.finish === 'travertinePaver' ? { ...surface, finish: 'travertine' } : surface);
const SIGN: Record<Side, 1 | -1> = { S: 1, W: 1, N: -1, E: -1 };

type Meets = 'open' | 'pool' | 'under' | 'closed';
/** What a terrace's side meets, in stretches along the side's own +X from its middle. */
function stretches({ spec }: Build, rect: Rect, y: number, side: Side): { from: number; to: number; meets: Meets }[] {
  const { at: [mx, mz], run } = sideOf(rect, side), across = side === 'N' || side === 'S', center = across ? mx : mz, [nx, , nz] = OUTWARD[side].normal, others = spec.terraces.filter((t) => t.rect !== rect && Math.abs(t.y - y) < 0.02).map((t) => t.rect), rooms = spec.rooms.map((r) => r.rect), aloft = spec.rooms.filter((r) => r.cantilever).map((r) => r.rect), pool = spec.pool?.rect;
  const cuts = [-run / 2, run / 2, ...[...others, ...rooms, ...(pool ? [pool] : [])].flatMap((r) => (across ? [r.x, right(r)] : [r.z, bottom(r)]).map((v) => SIGN[side] * (v - center)))].filter((v) => v >= -run / 2 && v <= run / 2).sort((a, c) => a - c), out: { from: number; to: number; meets: Meets }[] = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const from = cuts[i]!, to = cuts[i + 1]!;
    if (to - from < 1e-3) continue;
    const along = center + SIGN[side] * (from + to) / 2, [x, z] = across ? [along, mz + nz * 0.05] : [mx + nx * 0.05, along], meets: Meets = pool && inside(pool, x, z) ? 'pool' : aloft.some((r) => inside(r, x, z)) ? 'under' : [...others, ...rooms].some((r) => inside(r, x, z)) ? 'closed' : 'open', last = out.at(-1);
    if (last && last.meets === meets && Math.abs(last.to - from) < 1e-3) last.to = to; else out.push({ from, to, meets });
  }
  return out;
}

/** Paving with a coping where it ends, on a concrete wall down to the ground. */
export function buildTerrace(h: Build, { rect, y, surface, drop }: HomeSpec['terraces'][number]): void {
  const { b, spec } = h, zone = h.outdoorZone(...middle(rect)), random = h.random(`terrace:${rect.x}:${rect.z}`), [ox, oz] = [spec.terraces[0]!.rect.x, spec.terraces[0]!.rect.z], stone = solid(surface), WIDE = 0.4, THICK = 0.045;
  // All terraces share one grid of joints, with the long side of the slabs across the façade.
  b.place([ox, y, oz], 90, () => b.quad(b.batch(zone, surface), [oz - bottom(rect), 0, right(rect) - ox], [rect.d, 0, 0], [0, 0, -rect.w]));
  // Clear of the walls below its edges, which stand a little back.
  b.occluder([rect.x + 0.06, y - 0.4, rect.z + 0.06], [right(rect) - 0.06, y - 0.01, bottom(rect) - 0.06]);
  h.walkable.push({ rect, y });
  const open = new Map(SIDES.map((side) => [side, stretches(h, rect, y, side)])), ends = (side: Side, first: boolean): boolean => { const list = open.get(side)!; return (first ? list[0] : list.at(-1))?.meets === 'open'; };
  for (const side of SIDES) facing(h, rect, side, y, (run) => {
    const down = Math.max(drop, footing(h, rect, side, y)), concrete = b.batch(zone, { finish: 'boardConcrete', ...(spec.palette.concrete ? { color: spec.palette.concrete } : {}) });
    for (const { from, to, meets } of open.get(side)!) {
      if (meets === 'closed') continue;
      // Below a room that stands out over the hill, the side of the terrace shows without its coping.
      if (meets === 'under') { b.quad(concrete, [from, -down, 0], [to - from, 0, 0], [0, down - SLAB, 0]); continue; }
      // North and south copings take the corners; the others stop short of them.
      const before: Side = ({ N: 'E', E: 'S', S: 'W', W: 'N' } as const)[side], after: Side = ({ N: 'W', E: 'N', S: 'E', W: 'S' } as const)[side], along = side === 'N' || side === 'S', atStart = from < -run / 2 + 1e-3 && ends(before, false), atEnd = to > run / 2 - 1e-3 && ends(after, true);
      const lip = meets === 'pool' ? 0.03 : 0.028, a = from + (atStart ? (along ? -lip : WIDE) : 0.0015), c = to - (atEnd ? (along ? -lip : WIDE) : 0.0015);
      split(c - a, 1.2, (p, q) => b.box(b.batch(zone, slabOf(stone, random)), [a + p + 0.0015, -THICK, -WIDE], [a + q - 0.0015, 0.004, lip], { skip: ['N'], bevel: 0.005, occlude: false }));
      if (meets === 'pool') continue;
      b.quad(b.batch(zone, SHADOW, 'surface', false), [from, -0.075, -0.05], [to - from, 0, 0], [0, 0.035, 0], { bake: false });
      b.quad(concrete, [from, -down, -0.018], [to - from, 0, 0], [0, down - 0.062, 0]);
      tieHoles(b, zone, [from, -Math.min(down, 1.5), to, -0.08], -0.018);
      b.occluder([from, -down, -0.25], [to, -0.05, -0.03]);
    }
  });
}

/** Soil or gravel held by low walls. Its rectangle includes them. */
export function buildBed(h: Build, { rect, y, rim, drop, walls, surface, soil }: HomeSpec['beds'][number]): void {
  const { b } = h, zone = h.outdoorZone(...middle(rect)), T = 0.22, wall = b.batch(zone, surface);
  b.quad(b.batch(zone, soil), [rect.x + 0.02, y, bottom(rect) - 0.02], [rect.w - 0.04, 0, 0], [0, 0, 0.04 - rect.d]);
  for (const side of walls) facing(h, rect, side, y, (run) => {
    const down = Math.max(drop, footing(h, rect, side, y)), along = side === 'N' || side === 'S', before: Side = ({ N: 'E', E: 'S', S: 'W', W: 'N' } as const)[side], after: Side = ({ N: 'W', E: 'N', S: 'E', W: 'S' } as const)[side], x0 = -run / 2 + (!along && walls.includes(before) ? T : 0), x1 = run / 2 - (!along && walls.includes(after) ? T : 0);
    b.box(wall, [x0, -down, -T], [x1, rim, 0], { skip: ['B', ...(along ? [] : ['E', 'W'] as const)], bevel: 0.01, collide: true });
    if (surface.finish === 'boardConcrete') tieHoles(b, zone, [x0, rim - Math.min(down + rim, 1.2), x1, rim], 0);
  });
}

/** A flight of slabs down the way `side` points, from `top` to `bottom`. */
export function buildSteps(h: Build, { rect, side, top, bottom: low, surface }: HomeSpec['steps'][number]): void {
  const { b, spec } = h, zone = h.outdoorZone(...middle(rect)), random = h.random(`steps:${rect.x}:${rect.z}`), stone = solid(surface), n = Math.max(1, Math.round((top - low) / 0.165)), rise = (top - low) / n, body = b.batch(zone, { finish: 'boardConcrete', ...(spec.palette.concrete ? { color: spec.palette.concrete } : {}) });
  facing(h, rect, side, 0, (run, deep) => {
    const going = deep / Math.max(1, n - 1);
    for (let k = 0; k < Math.max(1, n - 1); k++) {
      const y = top - (k + 1) * rise, z0 = -deep + k * going, z1 = z0 + going;
      split(run, 1.2, (p, q) => b.box(b.batch(zone, slabOf(stone, random)), [-run / 2 + p + 0.0015, y - 0.055, z0], [-run / 2 + q - 0.0015, y, z1 + 0.018], { skip: ['N'], bevel: 0.006, occlude: false }));
      b.box(body, [-run / 2 + 0.03, low - 0.4, z0], [run / 2 - 0.03, y - 0.055, z1 - 0.012], { skip: ['T', 'B', 'N'], occlude: false });
      // What shades the ground stands clear of the wall behind, whose texels would turn black beside the flight as well.
      b.occluder([-run / 2 + 0.06, low - 0.4, Math.max(z0, -deep + 0.2)], [run / 2 - 0.06, y - 0.06, z1 - 0.03]);
    }
  });
  const alongX = side === 'E' || side === 'W', up = side === 'N' || side === 'W';
  h.walkable.push({ rect, y: up ? low : top, rise: { axis: alongX ? 'x' : 'z', y1: up ? top : low } });
}

/** A free-standing garden wall, with a boarded gate standing half open. */
export function buildGardenWall(h: Build, { from, to, base, top, thickness, surface, gate }: HomeSpec['walls'][number]): void {
  const { b, spec } = h, long = Math.hypot(to[0] - from[0], to[1] - from[1]), turn = Math.atan2(from[1] - to[1], to[0] - from[0]) * 180 / Math.PI, t = thickness / 2, zone = OUTSIDE, wall = b.batch(zone, surface), g = gate ? { a: gate.at - gate.width / 2, c: gate.at + gate.width / 2 } : null;
  const cap = b.batch(zone, spec.steel);
  b.place([from[0], base, from[1]], turn, () => {
    for (const [a, c] of g ? [[0, g.a], [g.c, long]] as const : [[0, long]] as const) {
      if (c - a < 0.05) continue;
      b.box(wall, [a, -0.8, -t], [c, top - base, t], { skip: ['B'], bevel: 0.012, collide: true });
      if (surface.finish !== 'boardConcrete') { b.box(cap, [a - 0.01, top - base, -t - 0.012], [c + 0.01, top - base + 0.012, t + 0.012], { bevel: 0.003, bake: false, occlude: false }); continue; }
      if (top - base < 1.2) continue;
      tieHoles(b, zone, [a, 0, c, top - base], t);
      b.place([a + c, 0, 0], 180, () => tieHoles(b, zone, [a, 0, c, top - base], t));
    }
    if (!g || !gate) return;
    const wide = g.c - g.a, high = top - base - 0.06, frame = b.batch(zone, spec.steel), wood = b.batch(zone, gate.leaf), boards = Math.max(4, Math.round(wide / 0.1));
    for (const x of [g.a, g.c - 0.05]) b.box(frame, [x, 0, -0.04], [x + 0.05, top - base, 0.04], { skip: ['B'], bevel: 0.003, upright: true });
    b.place([g.a + 0.06, 0.05, 0], 68, () => {
      const w = wide - 0.12;
      for (const y of [0.12, high - 0.2]) b.box(frame, [0, y, -0.012], [w, y + 0.05, 0.012], { bake: false });
      for (let i = 0; i < boards; i++) for (const s of [1, -1]) b.box(wood, [w * i / boards + 0.004 + (s < 0 ? w / boards / 2 : 0), 0, s > 0 ? 0.012 : -0.034], [Math.min(w, w * (i + 1) / boards - 0.004 + (s < 0 ? w / boards / 2 : 0)), high, s > 0 ? 0.034 : -0.012], { upright: true, skip: [s > 0 ? 'N' : 'S'], bake: false, occlude: false });
      b.occluder([0, 0, -0.03], [w, high, 0.03]); b.collider([0, 0, -0.03], [w, high, 0.03]);
    });
  });
}

/** A level place outdoors: a drive, a court, a gravel garden. Steel edging keeps it from the hill. */
export function buildGround(h: Build, { rect, y, surface }: HomeSpec['grounds'][number]): void {
  const { b, spec } = h, zone = h.outdoorZone(...middle(rect)), edge = b.batch(zone, { finish: 'bronze', color: '#5d4637' }, 'surface', false), near = [...spec.terraces, ...spec.beds, ...spec.grounds, ...spec.steps, ...spec.rooms].map((o) => o.rect).filter((r) => r !== rect), ways = spec.paths.map(wayOf);
  b.quad(b.batch(zone, surface), [rect.x, y, bottom(rect)], [rect.w, 0, 0], [0, 0, -rect.d], { bake: rect.w * rect.d < 160 });
  h.walkable.push({ rect, y });
  for (const side of SIDES) facing(h, rect, side, y, (run) => split(run, 1, (p, q) => {
    const [x, , z] = b.toWorld([-run / 2 + (p + q) / 2, 0, 0.1]);
    if (!near.some((r) => inside(r, x, z)) && !ways.some((w) => beside(w, x, z) < 0)) b.box(edge, [-run / 2 + p, -0.1, -0.006], [-run / 2 + q, 0.008, 0], { skip: ['B', 'E', 'W'], bake: false, occlude: false });
  }));
}

/** Where a path lies. A drive swings through its points; slabs and stones go straight from one to the next. */
export const wayOf = ({ kind, points, width }: HomeSpec['paths'][number]): Way => ({ line: kind === 'gravel' ? curve(points.map(([x, z]): Vec3 => [x, 0, z]), 6).map(([x, , z]): Vec2 => [x, z]) : points, width });

/** Stepping stones or a gravel way, following the lie of the land. */
export function buildPath(h: Build, path: HomeSpec['paths'][number]): void {
  const { b } = h, { kind, width, surface } = path, { line } = wayOf(path), random = h.random(`path:${line[0]!.join()}`), at = (s: number): { p: Vec2; d: Vec2 } => {
    let left = s;
    for (let i = 0; i + 1 < line.length; i++) { const [x0, z0] = line[i]!, [x1, z1] = line[i + 1]!, l = Math.hypot(x1 - x0, z1 - z0); if (left <= l || i + 2 === line.length) return { p: [x0 + (x1 - x0) * left / l, z0 + (z1 - z0) * left / l], d: [(x1 - x0) / l, (z1 - z0) / l] }; left -= l; }
    return { p: [line[0]![0], line[0]![1]], d: [1, 0] };
  };
  const total = line.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - line[i]![0], p[1] - line[i]![1]), 0), level = (x: number, z: number): number => { const flat = [...h.spec.grounds, ...h.spec.terraces].find((g) => inside(g.rect, x, z)); return flat ? flat.y : h.ground(x, z); };
  if (kind === 'gravel') {
    // A crown sheds the rain, and the sides run out under the soil. Far off the hill is drawn in coarser steps, so there the drive lies on a low bank.
    const rows = Math.max(2, Math.ceil(total / 1.5)), spots: Vec3[] = [], faces: [number, number, number][] = [];
    for (let j = 0; j <= rows; j++) {
      const s = total * j / rows, { p } = at(s), [ax, az] = at(Math.max(0, s - 0.6)).p, [bx, bz] = at(Math.min(total, s + 0.6)).p, l = Math.hypot(bx - ax, bz - az), full = smooth(0, 2.4, s), bank = 0.5 * smooth(50, 90, Math.hypot(...p)), half = width / 2 * (1 + 0.02 * (Math.sin(s * 0.9) + Math.sin(s * 0.37 + 2)));
      for (const [side, up] of [[-half - 0.3 - bank * 1.5, -0.14 - bank], [-half, 0.045 + bank], [0, 0.075 + bank], [half, 0.045 + bank], [half + 0.3 + bank * 1.5, -0.14 - bank]] as const) {
        const x = p[0] - (bz - az) / l * side, z = p[1] + (bx - ax) / l * side;
        spots.push([x, Math.max(level(x, z), level(...p) - 0.15) + 0.006 + up * full, z]);
      }
      if (j > 0) for (let i = 0; i < 4; i++) { const q = (j - 1) * 5 + i, r = q + 5; faces.push([q, q + 1, r + 1], [q, r + 1, r]); }
    }
    b.mesh(b.batch(OUTSIDE, surface, 'surface', false), spots, faces);
    return;
  }
  const deep = kind === 'slabs' ? 0.6 : 0.52, gap = kind === 'slabs' ? 0.09 : 0.16, count = Math.max(1, Math.round(total / (deep + gap)));
  for (let k = 0; k < count; k++) {
    const { p, d } = at(total * (k + 0.5) / count), zone: Zone = h.outdoorZone(...p), loose = kind === 'slabs' ? 0 : 1, a = Math.atan2(d[1], d[0]) + (random() - 0.5) * 0.16 * loose, c = Math.cos(a), s = Math.sin(a), l = deep / 2 * (1 + (random() - 0.5) * 0.2 * loose), w = width / 2 * (1 + (random() - 0.5) * 0.24 * loose), off = (random() - 0.5) * 0.14 * loose;
    const corners = ([[-l, -w], [l, -w], [l, w], [-l, w]] as const).map(([u, v]): Vec2 => { const e = loose * 0.05, x = u + (random() - 0.5) * e, z = v + off + (random() - 0.5) * e; return [p[0] + x * c - z * s, p[1] + x * s + z * c]; });
    const y = Math.max(...corners.map(([x, z]) => level(x, z)), level(...p)) + 0.028;
    flag(b, b.batch(zone, slabOf(solid(surface), random)), corners, y - 0.09, y, 0.007);
  }
}

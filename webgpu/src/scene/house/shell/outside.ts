import { PART, fixedTo, type Part, type Surface, type Vec3, type Zone } from '../../geometry/MeshBuilder';
import type { Rect, Side } from '../../schema/HomeSpec';
import { SKY, carried, contains, type House, type HouseLevel } from '../context';
import { besideBay } from '../features/bay';
import { SLAB, WALL_IN, WALL_OUT } from '../metric';
import { roofsOf, within } from '../roofs/model';
import { claddingSurface } from '../surfaces';
import type { FacadeZone, FootprintRect } from '../types';
import { OUTWARD, goesOn, intoGable, lengthwise, wallPoint, wallTop, type WallHole } from '../walls';
import { WALL_SIDE } from '../../walls';
import { cuts, face, level as flat, onPlane, regions, relief, trace, without, type Plane, type Shape } from './regions';

/** Floors higher than this above the ground anywhere around them stand on stilts, unless their storey has a plinth or says otherwise. */
const STILTS = 1.7;
const SIDES: readonly Side[] = ['S', 'N', 'E', 'W'];
/** Boards whose ends need covering at corners and openings. */
export const BOARDED = new Set(['siding', 'shingle', 'boardAndBatten']);

/** A facade zone narrower than SLIM is a board on the wall, this thick. */
const SLIM = 0.12, BOARD = 0.028;
const isBoard = ({ rect, from = -Infinity, to = Infinity, yFrom = -Infinity, yTo = Infinity }: FacadeZone): boolean => !rect && Math.min(to - from, yTo - yFrom) < SLIM;
/** A stretch of wall shorter than this only links the two it runs between; a face narrower than this can be the end of a wall. */
const LINK = 0.8, END = 0.36;
/**
 * The mark of what belongs to an outside wall, from `u0` to `u1` along its line and between two heights: the wall's side. The end of another wall goes with that one, and a mere step
 * between two walls with those. What stands on the roof of its own storey comes off with it, and a wall with rooms before it counts as one between rooms: where they lie tells both.
 */
export function markOf(house: House, side: Side, line: number, [u0, u1]: readonly [number, number], y0: number, y1: number): Part {
  const y = (y0 + y1) / 2, u = (u0 + u1) / 2, own = Math.max(...house.levels.filter((l) => l.floor < y + 0.01).map((l) => l.floor)), [x, , z] = wallPoint({ side, line }, u, y, WALL_OUT), runs = house.runs.filter((r) => r.level.floor < y && r.level.top > y);
  // What stands at a place beside a wall: null for a part of the house, a mark for a pier.
  const beside = (side: Side, line: number, along: number, out: number): (Part | null)[] => { const [px, , pz] = wallPoint({ side, line }, along, y, out); return house.levels.flatMap((l) => (l.floor < y ? l.spec.footprint.filter((r) => wallTop(l, r) > y && contains(r, px, pz)).map((r) => pierMark(house, l, r)) : [])); };
  const lies = (side: Side, line: number, along: number, out: number): boolean => beside(side, line, along, out).includes(null);
  if (roofsOf(house).some((m) => !m.beam && m.carriers.some((c) => c.level.floor > own - 1) && within(m.over, x, z) && y0 > m.top(x, z) - 0.2)) return PART.wall;
  const ended = u1 - u0 < END ? runs.find((r) => { const out = OUTWARD[r.side][0] + OUTWARD[r.side][2]; return lengthwise(r.side) !== lengthwise(side) && Math.min(Math.abs(r.from - line), Math.abs(r.to - line)) < 0.1 && (u - r.line) * out > -WALL_IN && (u - r.line) * out < WALL_OUT + 0.1; }) : undefined;
  if (!ended && lies(side, line, u, 0.5)) return PART.wall;
  const run = ended ?? runs.find((r) => r.side === side && Math.abs(r.line - line) < 0.02 && u > r.from - WALL_OUT - 0.05 && u < r.to + WALL_OUT + 0.05);
  if (!run) return fixedTo(NUMBER[side]);
  const volumes = beside(run.side, run.line, (run.from + run.to) / 2, -0.1), [pier] = volumes;
  if (pier && !volumes.includes(null)) return pier;
  const step = run.to - run.from < LINK, before = step && lies(run.side, run.line, run.from - 0.3, 0.3), after = step && lies(run.side, run.line, run.to + 0.3, 0.3);
  return fixedTo(NUMBER[before === after ? run.side : lengthwise(run.side) === 'x' ? (before ? 'E' : 'W') : before ? 'S' : 'N']);
}
const NUMBER = { S: WALL_SIDE.south, E: WALL_SIDE.east, N: WALL_SIDE.north, W: WALL_SIDE.west } as const;

/** The mark of a pier, a volume without a room that rises past the floor of the next storey: all of it goes with the wall it stands before. */
export function pierMark(house: House, level: HouseLevel, volume: FootprintRect): Part | null {
  const { x, z, w, d } = volume, held = (side: Side, way: number): boolean => { const n = OUTWARD[side]; return level.spec.footprint.some((r) => r !== volume && contains(r, x + w / 2 + way * n[0] * (w / 2 + 0.3), z + d / 2 + way * n[2] * (d / 2 + 0.3))); };
  if (Math.max(w, d) > 2.5 || !house.levels.some((l) => l.floor > level.floor + 1 && l.floor < wallTop(level, volume) - 0.5)) return null;
  const side = SIDES.find((s) => held(s, -1) && !held(s, 1));
  return side ? fixedTo(NUMBER[side]) : null;
}

/** Part of the house's mass: a volume's walls, the base they stand on, or the course of stone in front of their feet. `plan` follows the footprint; the faces stand `grow` outside it. */
interface Block { part: 'wall' | 'base' | 'course'; level: HouseLevel; volume: FootprintRect; plan: Rect; grow: number; y0: number; y1: number; /** Nothing under it. */ hangs: boolean }
const edgeOf = ({ plan: p, grow }: Block, side: Side): number => (side === 'S' ? p.z + p.d + grow : side === 'N' ? p.z - grow : side === 'E' ? p.x + p.w + grow : p.x - grow);
const along = (r: Rect, side: Side, grow = 0): [number, number] => (lengthwise(side) === 'x' ? [r.x - grow, r.x + r.w + grow] : [r.z - grow, r.z + r.d + grow]);

/** The rectangles of a storey's volumes without overlaps: where two lie over each other, the later one counts. */
export const volumes = (level: HouseLevel): { volume: FootprintRect; plan: Rect }[] => level.spec.footprint.flatMap((volume, i, all) => without(volume, all.slice(i + 1)).map((plan) => ({ volume, plan })));

function massOf(house: House): Block[] {
  const out: Block[] = [], each = new Map(house.levels.map((l) => [l, volumes(l)]));
  for (const level of house.levels) {
    // Glass on eight sides stands where its walls would.
    if (level.spec.lookout) continue;
    const open = carried(house.spec, level.id), { plinth } = level.spec, proud = WALL_OUT + (plinth?.proud ?? 0.04), below = house.levels.filter((o) => o !== level && o.floor < level.floor - 0.3).flatMap((o) => each.get(o)!.map((v) => ({ plan: v.plan, /** A second storey in the same roof, or a lantern on it, stands on the one below, whose walls end at the knee and whose room goes on up to its ceiling. */ top: o.spec.knee !== undefined && (level.spec.knee !== undefined || level.spec.aloft === true) && v.volume.h === undefined ? o.top : wallTop(o, v.volume) })));
    const masonry = (v: FootprintRect): boolean => ['brick', 'stone', 'concrete'].includes(v.material ?? level.spec.material ?? house.palette.cladding);
    for (const { volume, plan } of each.get(level)!) {
      const top = wallTop(level, volume), base = { level, volume, hangs: false };
      out.push({ ...base, part: 'wall', plan, grow: WALL_OUT, y0: level.floor, y1: top });
      // On a slope the lowest storey may lie far under the first: its base course is measured from its own floor.
      const course = house.land && level.floor < -0.3 ? (plinth ? level.floor + (plinth.h ?? 0.45) : -Infinity) : plinth ? plinth.h ?? (level.floor > 0.05 ? 0 : 0.45) : 0;
      if (course > level.floor + 0.02) out.push({ ...base, part: 'course', plan, grow: proud, y0: level.floor - 0.01, y1: Math.min(course, top) });
      for (const bare of without(plan, below.filter((o) => o.top > level.floor - 0.45).map((o) => o.plan))) {
        const lies = house.landAround(bare, WALL_OUT + 0.1), under = Math.max(lies.low - 0.4, ...below.filter((o) => o.top <= level.floor - 0.45 && o.plan.x < bare.x + bare.w - 0.05 && o.plan.x + o.plan.w > bare.x + 0.05 && o.plan.z < bare.z + bare.d - 0.05 && o.plan.z + o.plan.d > bare.z + 0.05).map((o) => o.top));
        // Aloft, its walls go on down through the roof to the storey that carries it, and nobody looks at it from below.
        if (level.spec.aloft) out.push({ ...base, part: 'wall', plan: bare, grow: WALL_OUT, y0: Math.min(under + 0.02, level.floor - 0.1), y1: level.floor });
        else if (level.spec.stands === 'walls' || (level.spec.stands !== 'posts' && level.spec.stands !== 'piles' && (plinth || (level.floor - lies.high < STILTS && !open)))) out.push({ ...base, part: 'base', plan: bare, grow: plinth ? proud : masonry(volume) ? WALL_OUT : WALL_OUT - 0.015, y0: Math.min(under, level.floor - 0.1), y1: level.floor });
        else out.push({ ...base, part: 'wall', plan: bare, grow: WALL_OUT, y0: level.floor - SLAB - 0.1, y1: level.floor, hangs: true });
      }
    }
  }
  return out;
}

/** The house as the garden sees it: cladding, base, corner boards, undersides and the tops of its walls. */
export class Outside {
  private readonly blocks: Block[];
  constructor(private readonly house: House) { this.blocks = massOf(house); }

  /** Whether it hangs over the garden beside a lower storey, whose ceilings it comes off with. */
  private hung({ hangs, y0 }: Block): boolean { return hangs && this.house.levels.some((l) => l.floor < y0 - 1); }
  /** The highest ground around the base of each block. */
  private readonly highest = new WeakMap<Block, number>();
  /** Whether it is the base an upper storey has on the ground beside the lowest one: no room is in it to open. */
  private filled(block: Block): boolean { const { part, level, plan, y0 } = block; if (part !== 'base') return false; let high = this.highest.get(block); if (high === undefined) this.highest.set(block, high = this.house.landAround(plan).high); return y0 < high && this.house.levels.some((l) => l.floor < level.floor - 1); }

  /** Whether the walls or what stands inside them fill a point. */
  solid([x, y, z]: Vec3): boolean {
    return this.blocks.some(({ plan: p, grow: g, y0, y1 }) => y > y0 && y < y1 && x > p.x - g && x < p.x + p.w + g && z > p.z - g && z < p.z + p.d + g);
  }

  build(): void {
    for (const side of SIDES) for (const at of cuts(this.blocks.map((k) => edgeOf(k, side)))) this.plane({ facing: side, at });
    this.levels();
  }

  /** The facade zone that has the say at a point of a wall. */
  private zoneAt({ level }: Pick<Block, 'level'>, side: Side, line: number, u: number, y: number): FacadeZone | undefined {
    const { facade } = this.house.spec, zones = Array.isArray(facade) ? facade : facade?.zones ?? [], height = y - level.floor;
    return zones.findLast((f) => {
      if ((f.level !== undefined && f.level !== level.id) || height < (f.yFrom ?? -Infinity) || height > (f.yTo ?? Infinity)) return false;
      if (!f.rect) return (f.side === undefined || f.side === side) && u >= (f.from ?? -Infinity) && u <= (f.to ?? Infinity);
      const r = f.rect, edge = side === 'S' ? r.z + r.d : side === 'N' ? r.z : side === 'E' ? r.x + r.w : r.x, [from, to] = along(r, side), [a, b] = along(r, side, WALL_OUT + 0.01);
      // One no longer than a wall is thick only names the wall that crosses it.
      return Math.abs(edge - line) < 0.02 && u >= a && u <= b && to - from > WALL_IN + WALL_OUT;
    });
  }
  /** What a volume, its storey or a facade zone puts on a wall. */
  cladding(k: Pick<Block, 'level' | 'volume'>, side: Side, line: number, u: number, y: number): Surface {
    const { palette } = this.house, { level, volume } = k, zone = this.zoneAt(k, side, line, u, y);
    if (zone) return isBoard(zone) && zone.material !== 'timber' ? { finish: 'paintedWood', color: zone.color ?? palette.wall } : claddingSurface(zone.material, zone.color ?? palette.wall);
    return claddingSurface(volume.material ?? level.spec.material ?? palette.cladding, volume.color ?? level.spec.wallColor ?? palette.wall);
  }

  private surfaceOf(k: Block, side: Side, u: number, y: number): Surface {
    const { plinth } = k.level.spec;
    if (k.part !== 'wall' && plinth) return claddingSurface(plinth.material ?? 'stone', plinth.color ?? '#a39c90');
    if (k.part === 'base' && k.grow < WALL_OUT) return { finish: 'concrete', color: '#a19c93' };
    return this.cladding(k, side, ...this.placeOn(k, side, u), y);
  }
  /** The line of a block's wall and a place along it. A corner goes with the wall it ends, even where a zone of the next one begins there. */
  private placeOn(k: Block, side: Side, u: number): [line: number, u: number] {
    const n = OUTWARD[side], [a, b] = along(k.plan, side);
    return [edgeOf(k, side) - k.grow * (n[0] + n[2]), Math.min(b - 0.01, Math.max(a + 0.01, u))];
  }
  /** Whether what lies on a block's wall there is a board. */
  private boardAt(k: Block, side: Side, u: number, y: number): boolean {
    const zone = k.part === 'wall' && this.zoneAt(k, side, ...this.placeOn(k, side, u), y);
    return zone ? isBoard(zone) : false;
  }

  private plane(plane: Plane): void {
    const { house } = this, { b } = house, { facing: side, at } = plane, n = OUTWARD[side], sign = n[0] + n[2];
    const own = this.blocks.filter((k) => Math.abs(edgeOf(k, side) - at) < 1e-4), front = this.blocks.filter((k) => { const across = lengthwise(side) === 'x' ? [k.plan.z - k.grow, k.plan.z + k.plan.d + k.grow] : [k.plan.x - k.grow, k.plan.x + k.plan.w + k.grow], p = at + sign * 1e-3; return p > across[0]! && p < across[1]!; });
    const holes = house.holes.filter((h) => h.run.side === side && Math.abs(h.run.line + sign * WALL_OUT - at) < 0.12 && own.some((k) => { const [u0, u1] = along(k.plan, side, k.grow); return h.at > u0 && h.at < u1 && h.head > k.y0 && h.sill < k.y1; }));
    const wings = new Map(holes.map((h) => [h, besideBay(house, h)])), open = (h: WallHole, u: number, y: number): boolean => { const wing = wings.get(h); return y > h.sill && y < h.head && Math.abs(u - h.at) < (wing && y < wing.top ? wing.half : h.w / 2); };
    const facade = house.spec.facade, zones = Array.isArray(facade) ? facade : facade?.zones ?? [], near = [...own, ...front];
    const us = cuts([...near.flatMap((k) => [...along(k.plan, side, k.grow), ...along(k.plan, side)]), ...holes.flatMap((h) => [h.w / 2, wings.get(h)?.half ?? h.w / 2].flatMap((w) => [h.at - w, h.at + w])), ...zones.flatMap((f) => [f.from, f.to, ...(f.rect ? along(f.rect, side) : [])]).filter((v) => v !== undefined)]);
    const ys = cuts([...near.flatMap((k) => [k.y0, k.y1]), ...holes.flatMap((h) => [h.sill, h.head, wings.get(h)?.top ?? h.head]), ...own.flatMap((k) => zones.flatMap((f) => [f.yFrom, f.yTo]).filter((v) => v !== undefined).map((v) => k.level.floor + v))]);
    // Where volumes of an attic run into each other, their walls start on the roof: the space under it is one.
    const attics = own.filter((k) => k.part === 'wall' && k.level.spec.knee !== undefined), slope = (u: number): number => Math.max(-Infinity, ...attics.map((k) => this.atticAt(k, plane, u)));
    if (attics.length > 0) for (const k of attics) {
      const [u0, u1] = along(k.plan, side, k.grow), steps = Array.from({ length: Math.ceil((u1 - u0) / 0.1) + 1 }, (_, i) => Math.min(u1, u0 + i * 0.1)), heights = steps.map(slope);
      if (heights.some(Number.isFinite)) { us.push(...steps); ys.push(...heights.filter((y) => y > k.y0 && y < k.y1)); }
    }
    const [across, upright] = attics.length > 0 ? [cuts(us), cuts(ys)] : [us, ys];
    const looks = new Map<string, { surface: Surface; hung: Block | undefined; mark: Part | null; board: boolean }>(), covered = (k: Block, u: number, y: number): boolean => { const [a, z] = along(k.plan, side, k.grow); return y > k.y0 && y < k.y1 && u > a && u < z; };
    const patches = regions(across, upright, (u, y) => {
      const mine = own.filter((k) => covered(k, u, y));
      if (mine.length === 0 || (attics.length > 0 && y < slope(u) - 1e-3) || holes.some((h) => open(h, u, y)) || front.some((k) => covered(k, u, y))) return '';
      const inside = mine.filter((k) => { const [a, z] = along(k.plan, side); return u > a && u < z; }), last = (inside.length > 0 ? inside : mine).at(-1)!, surface = this.surfaceOf(last, side, u, y), board = this.boardAt(last, side, u, y), hung = mine.every((k) => this.hung(k)) ? mine[0] : undefined, mark = hung ? PART.lid : mine.every((k) => this.filled(k)) ? PART.loose : pierMark(house, last.level, last.volume), key = `${surface.finish}|${surface.color}|${mark}|${board}`;
      looks.set(key, { surface, hung, mark, board });
      return key;
    });
    for (const patch of patches) {
      const zone = this.yard(plane, patch), { surface, hung, mark, board } = looks.get(patch.key)!;
      const along = patch.outline.map((p) => p[0]), up = patch.outline.map((p) => p[1]), [u0, u1] = [Math.min(...along), Math.max(...along)], { part } = b;
      // A cheek starts on the slope it rises out of, wherever that is lowest.
      const middle = (u0 + u1) / 2, foot = Math.min(...patch.outline.flatMap(([u, y], i, all) => { const [v, z] = all[(i + 1) % all.length]!; return u !== v && (u - middle) * (v - middle) <= 0 ? [y + (z - y) * (middle - u) / (v - u)] : []; }));
      b.part = mark ?? markOf(house, side, at - sign * WALL_OUT, [u0, u1], foot, Math.max(...up));
      if (board) relief(b, b.batch(zone, surface), plane, patch, BOARD); else face(b, b.batch(zone, surface), plane, patch);
      b.part = part;
      if (BOARDED.has(surface.finish) && !board) this.corners(plane, patch, upright, zone, hung);
    }
  }

  /** Height up to which the space in front of a wall is inside the same attic; -Infinity where it is outdoors. */
  private atticAt(k: Block, plane: Plane, u: number): number {
    const n = OUTWARD[plane.facing], [x, , z] = onPlane({ ...plane, at: plane.at + (n[0] + n[2]) * 0.02 }, u, 0), over = this.house.spec.asDrawn ? 0.005 : 0.05;
    if (!k.level.spec.footprint.some((r) => contains(r, x, z))) return -Infinity;
    return Math.max(-Infinity, ...roofsOf(this.house).filter((m) => !m.beam && m.plate < k.y1 - over && within(m.over, x, z)).map((m) => m.top(x, z) - 0.05));
  }

  private yard({ facing, at }: Plane, { outline }: Shape): Zone {
    const xs = outline.map((p) => p[0]), middle = (Math.min(...xs) + Math.max(...xs)) / 2, n = OUTWARD[facing], [x, , z] = onPlane({ facing, at: at + (n[0] + n[2]) * 0.7 }, middle, 0);
    return this.house.yardAt(x, z);
  }

  /** Boards over the ends of the cladding at outside corners. */
  private corners(plane: Plane, { outline }: Shape, ys: readonly number[], zone: Zone, hung?: Block): void {
    const { b, palette, levels } = this.house, { facing, at } = plane, n = OUTWARD[facing], sign = n[0] + n[2], wide = 0.11, proud = 0.022;
    outline.forEach((p, i) => {
      const q = outline[(i + 1) % outline.length]!;
      if (p[0] !== q[0]) return;
      const out = q[1] > p[1] ? 1 : -1, low = Math.min(p[1], q[1]), high = Math.max(p[1], q[1]), rows = ys.filter((y) => y >= low && y <= high);
      let from: number | null = null;
      for (let j = 0; j + 1 <= rows.length; j++) {
        const next = rows[j + 1], convex = next !== undefined && !this.solid(onPlane({ facing, at: at - sign * 0.1 }, p[0] + out * 0.03, (rows[j]! + next) / 2));
        if (convex) { from ??= rows[j]!; continue; }
        if (from !== null && rows[j]! - from > 0.1) {
          const trim = (hung?.level ?? levels.findLast((l) => l.floor <= from! + 0.1))?.spec.trimColor ?? palette.trim, lap = this.boardedBeside(plane, p[0], out, (from + rows[j]!) / 2) ? proud : 0, a = onPlane(plane, p[0] - out * wide, from), z = onPlane({ facing, at: at + sign * proud }, p[0] + out * lap, rows[j]!);
          const min = a.map((v, k) => Math.min(v, z[k]!)) as unknown as Vec3, max = a.map((v, k) => Math.max(v, z[k]!)) as unknown as Vec3;
          const { part } = b;
          b.part = hung ? PART.lid : markOf(this.house, facing, at - sign * WALL_OUT, out > 0 ? [p[0] - END, p[0]] : [p[0], p[0] + END], from, rows[j]!);
          b.box(b.batch(zone, { finish: 'paintedWood', color: trim }), min, max, { skip: [({ S: 'N', N: 'S', E: 'W', W: 'E' } as const)[facing]], upright: true, occlude: false });
          b.part = part;
        }
        from = null;
      }
    });
  }

  /** Whether the wall around a corner to the north or south has a board there too, which this side's board covers with its edge. */
  private boardedBeside({ facing, at }: Plane, u: number, out: number, y: number): boolean {
    if (lengthwise(facing) !== 'x') return false;
    const z = at - OUTWARD[facing][2] * 0.05, k = this.blocks.findLast((o) => y > o.y0 && y < o.y1 && contains(o.plan, u - out * 0.05, z, o.grow));
    return k !== undefined && BOARDED.has(this.surfaceOf(k, out > 0 ? 'E' : 'W', z, y).finish);
  }

  /** Undersides of what hangs over the garden, ledges on the base, and the tops of the walls. */
  private levels(): void {
    const { house, blocks } = this, { b } = house;
    const covers = (k: Block, x: number, z: number): boolean => contains(k.plan, x, z, k.grow);
    const grid = (of: readonly Block[]): [number[], number[]] => [cuts(of.flatMap((k) => [k.plan.x - k.grow, k.plan.x + k.plan.w + k.grow, k.plan.x + WALL_IN, k.plan.x + k.plan.w - WALL_IN])), cuts(of.flatMap((k) => [k.plan.z - k.grow, k.plan.z + k.plan.d + k.grow, k.plan.z + WALL_IN, k.plan.z + k.plan.d - WALL_IN]))];
    const zoneOf = ({ outline: [p] }: Shape): Zone => house.yardAt(p![0], p![1]);
    for (const y of cuts(blocks.filter((k) => k.hangs).map((k) => k.y0))) {
      const own = blocks.filter((k) => k.hangs && Math.abs(k.y0 - y) < 1e-3), others = blocks.filter((k) => k.y0 < y - 1e-3 && k.y1 > y + 1e-3), [xs, zs] = grid([...own, ...others]), { part } = b;
      if (own.some((k) => this.hung(k))) b.part = PART.lid;
      for (const shape of trace(xs, zs, (x, z) => own.some((k) => covers(k, x, z)) && !others.some((k) => covers(k, x, z)))) flat(b, b.batch(zoneOf(shape), { finish: 'cedar', color: house.palette.style.key === 'modern' ? house.palette.wall : '#9a7a58' }), y, shape, false);
      b.part = part;
    }
    for (const k of blocks) {
      if (k.part === 'wall' || k.grow <= WALL_OUT) continue;
      const above = blocks.filter((o) => o !== k && o.y0 < k.y1 + 0.02 && o.y1 > k.y1 + 0.02), twins = blocks.slice(0, blocks.indexOf(k)).filter((o) => o.part !== 'wall' && Math.abs(o.y1 - k.y1) < 0.02), [xs, zs] = grid([k, ...above, ...twins]);
      // It is cut where doors go down through it.
      const ways = house.holes.filter((h) => h.run.level === k.level && h.sill < k.y1 - 0.02 && h.head > k.y1).map((h) => [wallPoint(h.run, h.at - h.w / 2, 0), wallPoint(h.run, h.at + h.w / 2, 0, k.grow + 0.01)] as const), way = (x: number, z: number): boolean => ways.some(([p, q]) => (x - p[0]) * (x - q[0]) < 0 && (z - p[2]) * (z - q[2]) < 0);
      for (const shape of trace(cuts([...xs, ...ways.flatMap(([p, q]) => [p[0], q[0]])]), cuts([...zs, ...ways.flatMap(([p, q]) => [p[2], q[2]])]), (x, z) => covers(k, x, z) && !way(x, z) && ![...above, ...twins].some((o) => covers(o, x, z)))) flat(b, b.batch(zoneOf(shape), this.surfaceOf(k, 'S', k.plan.x, k.y1 - 0.01)), k.y1, shape, true, { bake: false });
    }
    // What closes the walls under the roof comes off with it.
    const { part } = b;
    b.part = PART.lid;
    for (const y of cuts(blocks.filter((k) => k.part === 'wall').map((k) => k.y1))) {
      const own = blocks.filter((k) => k.part === 'wall' && Math.abs(k.y1 - y) < 1e-3), above = blocks.filter((k) => k.y0 < y + 0.02 && k.y1 > y + 0.02), [xs, zs] = grid([...own, ...above]);
      // A wall that is only raised around a window in a gable has the rest of its storey behind it.
      const wide = (k: Block): readonly Block[] => (house.spec.asDrawn && k.level.spec.knee !== undefined ? blocks.filter((o) => o.part === 'wall') : own);
      const inside = (x: number, z: number): boolean => own.some((k) => [-1, 1].every((i) => [-1, 1].every((j) => wide(k).some((o) => o.level === k.level && contains(o.plan, x + i * (WALL_IN - 1e-3), z + j * (WALL_IN - 1e-3))))));
      // A window that goes up into a gable cuts them in two.
      const ways = house.holes.filter((h) => h.sill < y - 1e-3 && h.head > y && intoGable(house.spec.roofs ?? [], h) && own.some((k) => k.level === h.run.level)).map((h): Rect => { const p = wallPoint(h.run, h.at - h.w / 2, 0, -0.3), q = wallPoint(h.run, h.at + h.w / 2, 0, 0.3); return { x: Math.min(p[0], q[0]), z: Math.min(p[2], q[2]), w: Math.abs(p[0] - q[0]), d: Math.abs(p[2] - q[2]) }; });
      // A window that is taller than the storey goes up through it.
      const panes = house.holes.filter((h) => goesOn(house, h) && h.sill < y - 0.02 && h.head > y && own.some((k) => k.level === h.run.level)).map((h) => [wallPoint(h.run, h.at - h.w / 2, 0, -WALL_IN - 0.01), wallPoint(h.run, h.at + h.w / 2, 0, WALL_OUT + 0.02)] as const), pane = (x: number, z: number): boolean => panes.some(([p, q]) => (x - p[0]) * (x - q[0]) < 0 && (z - p[2]) * (z - q[2]) < 0);
      const [us, vs] = [cuts([...xs, ...ways.flatMap((r) => [r.x, r.x + r.w]), ...panes.flatMap(([p, q]) => [p[0], q[0]])]), cuts([...zs, ...ways.flatMap((r) => [r.z, r.z + r.d]), ...panes.flatMap(([p, q]) => [p[2], q[2]])])];
      for (const shape of trace(us, vs, (x, z) => own.some((k) => covers(k, x, z)) && !above.some((k) => covers(k, x, z)) && !inside(x, z) && !pane(x, z) && !ways.some((r) => contains(r, x, z)))) flat(b, b.batch(SKY, { finish: 'stucco', color: house.palette.trim }), y - 0.004, shape, true, { bake: false });
    }
    b.part = part;
  }
}

/** Where the base course of a storey ends, which on a slope counts from its floor. */
export function courseTop(house: House, { spec: { plinth }, floor }: WallHole['run']['level']): number { return plinth ? (house.land && floor < -0.3 ? floor : 0) + (plinth.h ?? (floor > 0.05 ? 0 : 0.45)) : 0; }
/** How far a hole's surroundings stand in front of the wall: the depth of a base course around a door. */
export function courseAt(house: House, hole: WallHole): { top: number; proud: number } | null {
  const { spec, floor } = hole.run.level, { plinth } = spec, top = courseTop(house, hole.run.level);
  return plinth && top > hole.sill + 0.02 && top > floor && house.levels.length > 0 ? { top, proud: plinth.proud ?? 0.04 } : null;
}

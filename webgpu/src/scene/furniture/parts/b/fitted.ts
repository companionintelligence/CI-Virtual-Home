import type { Surface } from '../../../geometry/MeshBuilder';
import type { House, HouseRoom } from '../../../house/context';
import { holesIn, lookOf } from '../../../house/shell/inside';
import { Interior, type Panel } from '../../../house/shell/interior';
import { trimOf } from '../../../house/shell/joinery';
import { OUTWARD, type WallHole } from '../../../house/walls';
import type { PlanItem } from '../../../plan';
import type { Side } from '../../../schema/HomeSpec';
import type { Storey } from '../../../walls';
import type { PlacedItem, RoomPalette } from '../../kit';
import { Spot, storeysIn, wallBehind, type Listed, type Settler } from '../c/settle';
import { counterSurface, counterThickness, edgeOf, sinkIn, TOP, type SinkCut } from './joinery';
import { pickOf } from './shapes';

/** What carries a worktop; what stands in one row with it; and what a worktop is run up to. */
export const TOPPED = /^(counter-run|sink-run|corner-run|dishwasher|counter-filler)$/, ROW = /^(counter-run|sink-run|corner-run|dishwasher|counter-filler|range)$/, MEETS = /^(counter-run|sink-run|corner-run|dishwasher|counter-filler|range|fridge|tall-cabinet|pantry)$/;
/** The widest gap a worktop is carried across, how high tiles reach where no cupboard hangs, how high a worktop turns up against a wall without tiles, and how far it covers a finished back, in metres. */
const REACH = 0.36, LINE = 1.45, LIP = 0.06, BACKED = 0.04;
/** Lumens a metre of the strips of light under cupboards. */
const STRIP = 380;
/** Glazes that suit a style's cupboards. */
const GLAZES: Record<RoomPalette['style'], readonly string[]> = {
  modern: ['#eceae4', '#dcdad3'], scandi: ['#f1efe9', '#e3e7e3'], 'mid-century': ['#e9e3d3', '#d3dbca'], industrial: ['#e4e1da', '#d3d1cb'], tropical: ['#dfe9e2', '#e9ebe2'],
  farmhouse: ['#f2efe6', '#e7e6dc'], cottage: ['#f1ede2', '#dde5da'], craftsman: ['#ddd6c2', '#cdd3bf'], mediterranean: ['#eadfc7', '#cfdcd4'],
};
/** Walls that are tiled over a worktop; the others keep their own face. */
const PLAIN: ReadonlySet<string> = new Set(['paint', 'plaster', 'wallpaper']);

/** A piece on the grid of the house: the side it faces, where it starts and ends along its wall, and the lines of its back and front. */
interface Unit { item: PlanItem; side: Side; from: number; to: number; back: number; front: number }
/** The sides a piece faces at 0, 90, 180 and 270 degrees. */
const SIDES: readonly Side[] = ['S', 'E', 'N', 'W'];
const alongX = (side: Side): boolean => side === 'S' || side === 'N', outOf = (side: Side): number => { const n = OUTWARD[side]; return n[0] + n[2]; };
const opposite = (side: Side): Side => SIDES[(SIDES.indexOf(side) + 2) % 4]!;
/** A place on the grid: `along` a wall, on a line `across` from it, facing `side`. */
const spotOf = (side: Side, along: number, across: number): Spot => new Spot(alongX(side) ? [along, across] : [across, along], SIDES.indexOf(side) * 90);
/** The way a wall looks that ends a row of units facing `side`, at its end toward `s`. */
const endWall = (side: Side, s: 1 | -1): Side => (alongX(side) ? (s > 0 ? 'W' : 'E') : s > 0 ? 'N' : 'S');

function unitOf(item: PlanItem): Unit | null {
  const quarter = Math.round(item.turn / 90), side = SIDES[((quarter % 4) + 4) % 4]!, [w, , d] = item.size, u = alongX(side) ? item.at[0] : item.at[2], v = alongX(side) ? item.at[2] : item.at[0];
  return Math.abs(item.turn - quarter * 90) > 1 ? null : { item, side, from: u - w / 2, to: u + w / 2, back: v - outOf(side) * d / 2, front: v + outOf(side) * d / 2 };
}
/** What a piece covers of the floor, seen along `side`'s wall: from and to along it, and across it. */
function shadow(item: PlanItem, side: Side): readonly [number, number, number, number] {
  const a = item.turn * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), x = (item.size[0] * c + item.size[2] * s) / 2, z = (item.size[0] * s + item.size[2] * c) / 2, [X, , Z] = item.at;
  return alongX(side) ? [X - x, X + x, Z - z, Z + z] : [Z - z, Z + z, X - x, X + x];
}
const overlap = (a0: number, a1: number, b0: number, b1: number): number => Math.min(a1, b1) - Math.max(a0, b0);

/** Units that stand side by side against one line, in rows. */
function rowsOf(units: readonly Unit[]): Unit[][] {
  const left = [...units], rows: Unit[][] = [];
  while (left.length) {
    const row = [left.shift()!];
    for (let i = 0; i < left.length; i++) { const o = left[i]!; if (row.some((r) => o.side === r.side && Math.abs(o.back - r.back) < 0.12 && overlap(r.from, r.to, o.from, o.to) > -0.02)) { row.push(o); left.splice(i, 1); i = -1; } }
    rows.push(row);
  }
  return rows;
}

/** The inside walls of one storey: its faces, and the holes in the outer ones. */
class Walls {
  private readonly panels: readonly Panel[]; private readonly holes: readonly WallHole[]; private readonly beside: number; private readonly below: number;
  constructor(house: House, room: HouseRoom) {
    const interior = new Interior(house, room.level), { casing, windows } = trimOf(house);
    this.panels = [...interior.panels()]; this.holes = interior.holes(); this.beside = windows ? casing.w + 0.03 : 0.004; this.below = windows ? 0.1 : 0.02;
  }

  /** The holes in the wall behind a face, with their trim: from, to, bottom and top. */
  holesIn(facing: Side, at: number): (readonly [number, number, number, number])[] { return holesIn(this.holes, { facing, at }).map((h) => [h.at - h.w / 2 - this.beside, h.at + h.w / 2 + this.beside, h.sill - this.below, h.head] as const); }
  at(facing: Side, at: number, u: number, y: number): Panel | undefined { return this.panels.find((p) => p.facing === facing && Math.abs(p.at - at) < 1e-3 && u > p.u0 - 1e-3 && u < p.u1 + 1e-3 && y > p.y0 && y < p.y1); }
  /** Whether wall stands all along a stretch at a height, without a hole. */
  whole(facing: Side, at: number, from: number, to: number, y: number): boolean {
    const holes = this.holesIn(facing, at);
    return [0, 0.25, 0.5, 0.75, 1].every((k) => { const u = from + (to - from) * k; return this.at(facing, at, u, y) !== undefined && !holes.some(([a, z, low, high]) => u > a && u < z && y > low && y < high); });
  }
  /** The lines of the faces that look to a side somewhere along a stretch, at a height. */
  lines(facing: Side, from: number, to: number, y: number): number[] { return [...new Set(this.panels.filter((p) => p.facing === facing && p.y0 < y && p.y1 > y && overlap(p.u0, p.u1, from, to) > 0.004).map((p) => p.at))]; }
  /** The line of the nearest of them to `v`, if it is within `reach`. */
  near(facing: Side, v: number, from: number, to: number, y: number, reach: number): number | null {
    const at = this.lines(facing, from, to, y).reduce((best, l) => (Math.abs(l - v) < Math.abs(best - v) ? l : best), Infinity);
    return Math.abs(at - v) <= reach ? at : null;
  }
}

/** A room with worktops. */
class Kitchen {
  constructor(private readonly house: House, private readonly room: HouseRoom, private readonly walls: Walls | null) {}

  private get standing(): PlanItem[] { return this.house.items.filter((i) => i.zone === this.room.zone && i.at[1] < this.room.floor + 0.3 && i.size[1] > 0.05); }
  private units(types: RegExp): Unit[] { return this.standing.filter((i) => types.test(i.type)).map(unitOf).filter((u) => u !== null); }
  /** What hangs at the height of a cupboard over a worktop. */
  private hung(type: string): Unit[] { const { floor } = this.room; return this.house.items.filter((i) => i.zone === this.room.zone && i.type === type && i.at[1] > floor + 1.2 && i.at[1] < floor + 1.85).map(unitOf).filter((u) => u !== null); }
  /** Whether a window lies behind what hangs on a wall. */
  private overWindow({ side, from, to, back, item }: Unit): boolean {
    const y = item.at[1] + 0.3, at = this.walls?.near(side, back, from, to, y, 0.12) ?? null;
    return at !== null && this.walls!.holesIn(side, at).some(([a, z, low, high]) => overlap(a, z, from, to) > 0.1 && y > low && y < high);
  }
  private listed(item: PlanItem): PlacedItem {
    const away = (at: readonly [number, number]): number => Math.hypot(at[0] - item.at[0], at[1] - item.at[2]);
    return ((this.room.spec.items ?? []).filter((i) => i.type === item.type).sort((p, q) => away(p.at) - away(q.at))[0] as PlacedItem | undefined) ?? { type: item.type };
  }
  /** What the worktop over a unit is listed as: its own, or that of the nearest in its row that names one. */
  private topOf(unit: Unit, row: readonly Unit[]): unknown {
    const away = (u: Unit): number => Math.abs(u.from + u.to - unit.from - unit.to);
    return [...row].sort((p, q) => away(p) - away(q)).map((u) => this.listed(u.item).top).find((t) => typeof t === 'string');
  }
  private surfaceOf(unit: Unit, row: readonly Unit[]): Surface { return counterSurface({ item: { type: 'worktop', top: this.topOf(unit, row) }, palette: this.room.palette }); }

  /** Stands a piece `w` by `d` against a line of the grid, its middle at `along`. */
  private put(s: Settler, item: PlacedItem, [w, d]: readonly [number, number], side: Side, along: number, back: number, base: number): PlanItem {
    const { house, room } = this, spot = spotOf(side, along, back + outOf(side) * d / 2), listed: Listed = { ...item, w, d, at: spot.at, rot: spot.turn };
    s.put(room, listed, spot, base, `${house.spec.id}:${room.zone}:${item.type}:${along.toFixed(2)}`);
    return house.items[house.items.length - 1]!;
  }

  /** Carries worktops across the gaps to the next unit, or to the wall they end at. */
  closeGaps(s: Settler): void {
    const { room, walls } = this, y = room.floor + TOP, here = this.standing, units = this.units(MEETS);
    // Cupboards set the look of a filler before a dishwasher does.
    const hosts = units.filter((u) => TOPPED.test(u.item.type)).sort((p, q) => Number(p.item.type === 'dishwasher') - Number(q.item.type === 'dishwasher'));
    for (const host of hosts) for (const e of [-1, 1] as const) {
      const { item, side, back, front } = host, end = e > 0 ? host.to : host.from, low = Math.min(back, front), high = Math.max(back, front);
      let gap = REACH;
      for (const { item: o } of units) {
        const [a0, a1, c0, c1] = shadow(o, side);
        if (o !== item && overlap(low, high, c0, c1) > (high - low) * 0.6 && (e > 0 ? a1 > end + 0.002 : a0 < end - 0.002)) gap = Math.min(gap, e > 0 ? a0 - end : end - a1);
      }
      const facing = endWall(side, e);
      for (const at of walls?.lines(facing, low, high, y) ?? []) {
        const away = (at - end) * e, middle = (at + end) / 2, half = Math.max(0, Math.abs(away) / 2 - 0.01), behind = walls!.near(side, back, middle - half - 0.01, middle + half + 0.01, y - 0.5, 0.1);
        if (away > -0.02 && away < gap && behind !== null && walls!.whole(facing, at, low + 0.03, high + 0.1, y - 0.5) && walls!.whole(facing, at, low + 0.03, high, y) && walls!.whole(side, behind, middle - half, middle + half, y - 0.5)) gap = away;
      }
      if (gap < 0.004 || gap >= REACH) continue;
      const from = e > 0 ? end : end - gap, to = from + gap;
      if (here.some((o) => { const [a0, a1, c0, c1] = shadow(o, side); return !MEETS.test(o.type) && overlap(from, to, a0, a1) > 0.01 && overlap(low, high, c0, c1) > 0.02; })) continue;
      const inLine = units.some((u) => u.side === side && Math.abs(e > 0 ? u.from - to : u.to - from) < 0.02), { color, finish } = this.listed(item);
      const placed = unitOf(this.put(s, { type: 'counter-filler', bare: true, blank: !inLine, top: this.topOf(host, units.filter((u) => u.side === side)), color: finish === undefined && item.type !== 'dishwasher' ? color : undefined }, [gap, item.size[2]], side, (from + to) / 2, back, item.at[1]));
      if (placed) units.push(placed);
    }
  }

  /** Lays one worktop over the units of a row that stand side by side, and closes the back of a row that stands in the open. */
  layTops(s: Settler): void {
    for (const row of rowsOf(this.units(ROW))) {
      const { side, back, item: { at: [, base] } } = row[0]!, open = this.inTheOpen(row), reach = open ? BACKED : 0, way = side === 'S' || side === 'W' ? 1 : -1, sorted = [...row].sort((p, q) => p.from - q.from), front = (u: Unit): number => (u.back - back) * outOf(side) + u.item.size[2] / 2 + edgeOf(u.item.size[2]);
      const lay = (units: readonly Unit[]): void => {
        const from = units[0]!.from, to = units[units.length - 1]!.to, middle = (from + to) / 2, surface = this.surfaceOf(units[0]!, row), rear = Math.min(...units.map((u) => (u.back - back) * outOf(side))) - reach, h = counterThickness(surface);
        const cuts = units.filter((u) => u.item.type === 'sink-run').map((u): SinkCut => { const { at: _, ...cut } = sinkIn(u.item.size[0], this.room.palette.style); return { ...cut, at: ((u.from + u.to) / 2 - middle) * way, back: cut.back + (u.back - back) * outOf(side) - rear }; });
        this.put(s, { type: 'worktop', h, cuts, free: open, top: this.topOf(units[0]!, row) }, [to - from, Math.max(...units.map(front)) - rear], side, middle, back + rear * outOf(side), base + TOP - h);
      };
      let run: Unit[] = [];
      for (const u of sorted) {
        const last = run[run.length - 1], joins = last && u.from - last.to < 0.02 && Math.abs(front(u) - front(last)) < 0.03 && this.topOf(u, row) === this.topOf(last, row);
        if (run.length && !(joins && u.item.type !== 'range')) { lay(run); run = []; }
        if (u.item.type !== 'range') run.push(u);
        // Behind a range that stands in the open the worktops on both sides are joined.
        else if (open) { const h = counterThickness(this.surfaceOf(u, row)); this.put(s, { type: 'worktop', h, free: true, top: this.topOf(u, row) }, [u.to - u.from, reach], side, (u.from + u.to) / 2, back - reach * outOf(side), base + TOP - h); }
      }
      if (run.length) lay(run);
      if (!open) continue;
      const from = sorted[0]!.from, to = Math.max(...row.map((u) => u.to)), host = row.find((u) => u.item.type.endsWith('-run')) ?? row[0]!;
      this.put(s, { type: 'counter-back', top: this.topOf(host, row), color: this.listed(host.item).color }, [to - from, BACKED], opposite(side), (from + to) / 2, back, base);
    }
  }
  /** Whether a row shows its back: no wall is right behind most of it, and nothing as high as itself. */
  private inTheOpen(row: readonly Unit[]): boolean {
    const { walls, room, standing } = this, { side, back } = row[0]!, from = Math.min(...row.map((u) => u.from)), to = Math.max(...row.map((u) => u.to)), n = 6;
    if (!walls && room.indoor) return false;
    const backed = Array.from({ length: n }, (_, i) => from + (to - from) * (i + 0.5) / n).filter((u) => (walls && walls.near(side, back, u - 0.01, u + 0.01, room.floor + 0.5, 0.16) !== null) || standing.some((o) => { const [a0, a1, c0, c1] = shadow(o, side), v = back - outOf(side) * 0.04; return o.size[1] > 0.8 && u > a0 && u < a1 && v > c0 && v < c1; }));
    return backed.length * 2 < n;
  }

  /** Tiles plain walls over the worktops up to the cupboards or the hood, or carries the stone up; elsewhere the worktop turns up a little against the wall. */
  finishWalls(walls: Walls, storeys: readonly Storey[]): void {
    const { house: { b, random }, room } = this, { part } = b, { floor, zone, palette } = room, units = this.units(ROW), uppers = this.hung('upper-cabinets'), hung = [...uppers, ...this.hung('range-hood')], host = units.find((u) => TOPPED.test(u.item.type)), stone = host && this.surfaceOf(host, units);
    const slab = (palette.style === 'modern' || palette.style === 'mid-century') && (stone?.finish === 'marble' || stone?.finish === 'honedStone') ? stone : null;
    const cooks = units.some((u) => u.item.type === 'range' || u.item.type === 'sink-run'), cladding: Surface = slab ?? { finish: 'tile', color: pickOf(GLAZES[palette.style], random(`splash:${zone}`)()) }, line = uppers.length ? Math.min(...uppers.map((u) => u.item.at[1])) : floor + LINE;
    interface Band { from: number; to: number; y0: number; y1: number; surface: Surface; thick: number; /** The worktop's own edge, not part of the wall. */ lip: boolean }
    /** Finishes a stretch of wall over the unit that stands at each point of it. */
    const cover = (side: Side, at: number, from: number, to: number, unitAt: (u: number) => Unit | undefined): void => {
      const holes = walls.holesIn(side, at), over = hung.filter((u) => u.side === side && Math.abs(u.back - at) < 0.12), bands: Band[] = [];
      const stops = [from, to, ...[...holes, ...over.map((u) => [u.from, u.to]), ...units.filter((u) => u.side === side).map((u) => [u.from, u.to])].flatMap(([p, q]) => [p!, q!])].filter((u) => u >= from - 1e-6 && u <= to + 1e-6).sort((p, q) => p - q);
      for (const [i, z] of stops.slice(1).entries()) {
        const a = stops[i]!, u = (a + z) / 2, unit = unitAt(u), panel = z - a > 1e-4 ? walls.at(side, at, u, floor + TOP + 0.03) : undefined, open = holes.filter(([p, q, , head]) => u > p && u < q && head > floor + TOP), sill = Math.min(...open.map(([, , low]) => low));
        if (!unit || !panel || sill < floor + TOP + 0.03) continue;
        const range = unit.item.type === 'range', lids = over.filter((o) => u > o.from && u < o.to).map((o) => o.item.at[1] + 0.02), tiled = cooks && PLAIN.has(lookOf(this.house, panel).kind);
        if (!tiled && range) continue;
        const next: Band = tiled ? { from: a, to: z, y0: floor + (range ? 0.88 : TOP - 0.001), y1: Math.min(lids.length ? Math.max(...lids) : line, sill, panel.y1), surface: cladding, thick: slab ? 0.012 : 0.008, lip: false } : { from: a, to: z, y0: floor + TOP - 0.001, y1: Math.min(floor + TOP + LIP, sill), surface: this.surfaceOf(unit, units.filter((o) => o.side === unit.side)), thick: 0.018, lip: true }, last = bands[bands.length - 1];
        if (next.y1 - next.y0 < 0.03) continue;
        if (last && Math.abs(last.to - a) < 1e-4 && Math.abs(last.y0 - next.y0) < 1e-3 && Math.abs(last.y1 - next.y1) < 1e-3 && last.surface.finish === next.surface.finish && last.surface.color === next.surface.color) last.to = z; else bands.push(next);
      }
      for (const { from: a, to: z, y0, y1, surface, thick, lip } of bands) {
        b.part = lip ? part : wallBehind(storeys, spotOf(side, (a + z) / 2, at), y0, y1);
        const n = Math.min(at + outOf(side) * thick, at - outOf(side) * 0.004), f = Math.max(at + outOf(side) * thick, at - outOf(side) * 0.004);
        b.box(b.batch(zone, surface, 'surface', false), alongX(side) ? [a, y0, n] : [n, y0, a], alongX(side) ? [z, y1, f] : [f, y1, z], { occlude: false, bevel: lip ? 0.002 : 0, skip: ['B', opposite(side)] });
      }
      b.part = part;
    };
    for (const row of rowsOf(units)) {
      const { side, back } = row[0]!, from = Math.min(...row.map((r) => r.from)), to = Math.max(...row.map((r) => r.to)), at = walls.near(side, back, from, to, floor + TOP, 0.07);
      if (at === null) continue;
      cover(side, at, from, to, (u) => row.find((r) => u > r.from - 0.02 && u < r.to + 0.02));
      // Around the corner it goes on to the worktop's front edge.
      for (const s of [-1, 1] as const) {
        const end = s > 0 ? to : from, facing = endWall(side, s), tip = row.find((r) => Math.abs((s > 0 ? r.to : r.from) - end) < 1e-6)!, low = Math.min(at, tip.front), high = Math.max(at, tip.front), beside = walls.near(facing, end, low, high, floor + TOP, 0.02);
        if (beside === null || tip.item.type === 'range' || units.some((o) => o.side === facing && Math.abs(o.back - beside) < 0.12 && overlap(o.from, o.to, low, high) > 0.05)) continue;
        cover(facing, beside, low + (tip.front < at ? 0.02 : 0), high - (tip.front < at ? 0 : 0.02), () => tip);
      }
    }
  }

  /** Slim strips of light under the cupboards that hang over a worktop. */
  light(storeys: readonly Storey[]): void {
    const { house: { b, luminaires }, room: { zone } } = this, { part } = b, tops = this.units(TOPPED), wasSmall = b.small, metal = b.batch(zone, { finish: 'aluminium' }, 'surface', false), opal = b.batch(zone, { finish: 'porcelain', color: '#fff6e6' }, 'shade', false), plain = { bake: false, occlude: false } as const;
    b.small = true;
    for (const upper of this.hung('upper-cabinets')) {
      if (this.overWindow(upper)) continue;
      const { item, side, from, to, back } = upper;
      const under = tops.filter((t) => t.side === side && Math.abs(t.back - back) < 0.15 && overlap(t.from, t.to, from, to) > 0.2), a = Math.max(from, Math.min(...under.map((t) => t.from))) + 0.05, z = Math.min(to, Math.max(...under.map((t) => t.to))) - 0.05, long = z - a, y = item.at[1], v = back + outOf(side) * 0.17, n = Math.max(1, Math.round(long / 0.6));
      if (!(long > 0.2)) continue;
      b.part = wallBehind(storeys, spotOf(side, (from + to) / 2, back), y, y + item.size[1]);
      b.place(alongX(side) ? [(a + z) / 2, y, v] : [v, y, (a + z) / 2], item.turn, () => {
        b.box(metal, [-long / 2, -0.007, -0.009], [long / 2, 0, 0.009], { ...plain, skip: ['T'] });
        b.box(opal, [-long / 2 + 0.004, -0.0095, -0.0065], [long / 2 - 0.004, -0.007, 0.0065], { ...plain, skip: ['T'] });
      });
      for (let i = 0; i < n; i++) { const u = a + long * (i + 0.5) / n; luminaires.push({ zone, kind: 'dome', position: alongX(side) ? [u, y - 0.045, v] : [v, y - 0.045, u], lumens: Math.round(STRIP * long / n), facing: [0, -1, 0] }); }
    }
    b.small = wasSmall; b.part = part;
  }
}

/** Every room with worktops, with the walls of its storey; those of an attic slope and are left alone. */
function* kitchensOf(house: House): Generator<{ kitchen: Kitchen; walls: Walls | null }> {
  const walls = new Map<string, Walls>();
  for (const room of house.rooms) {
    if (!house.items.some((i) => i.zone === room.zone && TOPPED.test(i.type))) continue;
    const around = room.indoor && room.level.spec.knee === undefined ? walls.get(room.level.id) ?? new Walls(house, room) : null;
    if (around) walls.set(room.level.id, around);
    yield { kitchen: new Kitchen(house, room, around), walls: around };
  }
}
/** Makes one kitchen of the units a home lists for it, once they stand: no gaps between them, one worktop over each row, and backs on what stands free. */
export function joinKitchens(s: Settler): void { for (const { kitchen } of kitchensOf(s.house)) { kitchen.closeGaps(s); kitchen.layTops(s); } }
/** Tiles the walls over worktops and lights them, once the cupboards hang. */
export function finishKitchens(house: House): void { const storeys = storeysIn(house); for (const { kitchen, walls } of kitchensOf(house)) { if (walls) kitchen.finishWalls(walls, storeys); kitchen.light(storeys); } }

import type { Surface, Vec3 } from '../../geometry/MeshBuilder';
import { bottom, right, type HomeSpec, type OpeningSpec, type RoomSpec, type Side } from '../../schema/HomeSpec';
import { fillOpening } from './openings';
import { inside, NEAR, plaster, tieHoles, type Build } from './kit';

const OUTER = 0.3, INNER = 0.14;
/** Thickness of the floors. */
export const SLAB = 0.36;

export interface Wall { axis: 'x' | 'z'; line: number; from: number; to: number; /** Rooms on the lower and higher side of the line. */ sides: readonly [RoomSpec | null, RoomSpec | null]; joins: [boolean, boolean] }

/** Turns room rectangles into walls: every shared edge once, split where the rooms on either side change. */
export function findWalls(rooms: readonly RoomSpec[]): Wall[] {
  const lines = new Map<string, { axis: 'x' | 'z'; line: number; spans: { from: number; to: number; room: RoomSpec; high: boolean }[] }>();
  const put = (axis: 'x' | 'z', line: number, from: number, to: number, room: RoomSpec, high: boolean): void => {
    const key = `${axis}${line.toFixed(3)}`, entry = lines.get(key) ?? { axis, line, spans: [] };
    entry.spans.push({ from, to, room, high });
    lines.set(key, entry);
  };
  for (const room of rooms) {
    const r = room.rect;
    put('x', r.z, r.x, right(r), room, true); put('x', bottom(r), r.x, right(r), room, false);
    put('z', r.x, r.z, bottom(r), room, true); put('z', right(r), r.z, bottom(r), room, false);
  }
  const walls: Wall[] = [];
  for (const { axis, line, spans } of lines.values()) {
    const cuts = [...new Set(spans.flatMap((s) => [s.from, s.to]).map((v) => Math.round(v * 1000) / 1000))].sort((a, b) => a - b), onLine: Wall[] = [];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const from = cuts[i]!, to = cuts[i + 1]!, half = (from + to) / 2;
      const at = (high: boolean): RoomSpec | null => spans.find((s) => s.high === high && s.from < half && s.to > half)?.room ?? null;
      const sides = [at(false), at(true)] as const, last = onLine[onLine.length - 1];
      if (!sides[0] && !sides[1]) continue;
      if (last && Math.abs(last.to - from) < NEAR && last.sides[0] === sides[0] && last.sides[1] === sides[1]) last.to = to;
      else onLine.push({ axis, line, from, to, sides, joins: [last !== undefined && Math.abs(last.to - from) < NEAR, false] });
    }
    onLine.forEach((w, i) => { w.joins[1] = onLine[i + 1]?.joins[0] ?? false; });
    walls.push(...onLine);
  }
  return walls;
}

/** Height at which the roof over a room begins. */
export function roofOver(spec: HomeSpec, room: RoomSpec): number {
  const x = room.rect.x + room.rect.w / 2, z = room.rect.z + room.rect.d / 2, roof = spec.roofs.find((r) => inside(r.rect, x, z));
  return spec.ceilingHeight + 0.02 + (roof?.raise ?? 0);
}

const UPRIGHT = new Set(['oak', 'whiteOak', 'walnut', 'cedar']), BARE = new Set(['tile', 'squareTile', 'boardConcrete', 'concrete', 'travertine', 'honedStone', 'marble']);

export function buildWall(h: Build, wall: Wall): void {
  const { spec, b } = h, { axis, line, sides } = wall, exterior = !sides[0] || !sides[1], half = (exterior ? OUTER : INNER) / 2, indoor = (sides[0] ?? sides[1])!, ceiling = spec.ceilingHeight, top = exterior ? roofOver(spec, indoor) : ceiling + 0.02;
  const from = wall.from - (wall.joins[0] ? 0 : half), to = wall.to + (wall.joins[1] ? 0 : half);
  const at = (along: number, y: number, across: number): Vec3 => (axis === 'x' ? [along, y, line + across] : [line + across, y, along]);
  const holes = spec.openings.filter((o) => { const [along, across] = axis === 'x' ? o.at : [o.at[1], o.at[0]]; return Math.abs(across - line) < NEAR && along > wall.from && along < wall.to; })
    .map((o) => { const along = axis === 'x' ? o.at[0] : o.at[1], full = o.kind === 'slider' && o.transom; return { spec: o, a: along - o.width / 2, b: along + o.width / 2, low: o.kind === 'window' ? o.sill : 0, high: full ? ceiling - 0.06 : o.kind === 'window' ? o.sill + o.height : o.height }; })
    .sort((p, q) => p.a - q.a);

  // Solid stretches: piers between openings, and the parts above and below each one.
  const solids: { a: number; b: number; low: number; high: number }[] = [];
  let cursor = from;
  for (const o of holes) {
    solids.push({ a: cursor, b: o.a, low: -Infinity, high: Infinity }, { a: o.a, b: o.b, low: o.high, high: Infinity });
    if (o.low > 0) solids.push({ a: o.a, b: o.b, low: -Infinity, high: o.low }); else if (exterior) solids.push({ a: o.a, b: o.b, low: -Infinity, high: -0.002 });
    cursor = o.b;
  }
  solids.push({ a: cursor, b: to, low: -Infinity, high: Infinity });

  ([-1, 1] as const).forEach((sign, index) => {
    const room = sides[index], side: Side = axis === 'x' ? (sign > 0 ? 'N' : 'S') : sign > 0 ? 'W' : 'E';
    const middle = (wall.from + wall.to) / 2, [ox, , oz] = at(middle, 0, sign * (half + 0.4)), zone = room ? room.id : h.outdoorZone(ox, oz);
    const surface = room ? room.accents.find((a) => a.side === side)?.surface ?? room.walls : outsideSurface(spec, wall);
    const batch = b.batch(zone, surface), floor = room ? 0 : -SLAB, head = room ? ceiling : top, upright = UPRIGHT.has(surface.finish), skirted = room && !BARE.has(surface.finish);
    /** Runs `build` facing this side of the wall, with x along it from the left end of a stretch. */
    const face = (a: number, c: number, build: (length: number) => void): void => {
      const flip = axis === 'x' ? sign < 0 : sign > 0;
      b.place(at(flip ? c : a, 0, sign * half), axis === 'x' ? (sign > 0 ? 0 : 180) : sign > 0 ? 90 : 270, () => build(c - a));
    };
    for (const s of solids) {
      const y0 = Math.max(floor, s.low), y1 = Math.min(head, s.high);
      if (y1 - y0 < 0.004 || s.b - s.a < 0.004) continue;
      face(s.a, s.b, (long) => {
        b.quad(batch, [0, y0, 0], [long, 0, 0], [0, y1 - y0, 0], { upright });
        if (surface.finish === 'boardConcrete') tieHoles(b, zone, [0, Math.max(0, y0), long, y1], 0);
        // A square skirting board.
        if (skirted && y0 === 0 && y1 > 0.3) b.box(b.batch(room.id, plaster), [0, 0, 0], [long, 0.09, 0.012], { bevel: 0.003, skip: ['N', 'B'], occlude: false });
        // A dark bead ends the render above the paving.
        if (!room && y0 < 0 && y1 > 0.3 && surface.finish !== 'boardConcrete') b.box(b.batch(zone, spec.steel), [0, -0.01, 0], [long, 0.045, 0.006], { skip: ['N', 'B', 'E', 'W'], bake: false, occlude: false });
      });
    }
    // Reveals: each side lines its own half of the opening's thickness.
    for (const o of holes) {
      const y0 = Math.max(floor, o.low), tall = o.high - y0;
      face(o.a, o.b, (wide) => {
        b.quad(batch, [0, y0, 0], [0, 0, -half], [0, tall, 0], { upright }); b.quad(batch, [wide, y0, -half], [0, 0, half], [0, tall, 0], { upright });
        b.quad(batch, [0, o.high, -half], [wide, 0, 0], [0, 0, half]);
        if (o.low > 0) b.quad(batch, [0, o.low, 0], [wide, 0, 0], [0, 0, -half]);
      });
    }
  });
  for (const s of solids) {
    const y0 = Math.max(-SLAB, s.low), y1 = Math.min(top, s.high);
    if (y1 - y0 < 0.004 || s.b - s.a < 0.004) continue;
    b.occluder(at(s.a, y0, -half), at(s.b, y1, half));
    if (y1 > 0.3 && y0 < 1.9) b.collider(at(s.a, y0, -half), at(s.b, y1, half));
  }
  for (const o of holes) fillOpening(h, wall, o.spec as OpeningSpec, { a: o.a, b: o.b, low: o.low, high: o.high, half });
}

function outsideSurface(spec: HomeSpec, wall: Wall): Surface {
  const middle = (wall.from + wall.to) / 2;
  for (const { from, to, surface } of spec.exteriorAccents) {
    const [line0, line1, a, z] = wall.axis === 'x' ? [from[1], to[1], from[0], to[0]] : [from[0], to[0], from[1], to[1]];
    if (Math.abs(line0 - wall.line) < NEAR && Math.abs(line1 - wall.line) < NEAR && middle > Math.min(a, z) && middle < Math.max(a, z)) return surface;
  }
  return spec.exterior;
}

import type { BalconyFeature, PorchFeature, Side } from '../../house/types';
import { PIECES } from '../../furniture/registry';
import { type Hole, type Room, type Thing, together } from './home';
import { TOWARD, ahead, at, lengthwise, lineOf, mm, OPPOSITE, spanOf, type Corners } from './measure';
import type { Garden } from './garden';
import type { Stairs } from './stairs';

/** A roof over a door with a floor under it: `w` metres wide with the door in its middle, or `from` and `to` along the wall. */
export function porch(door: Hole, depth = 1.6, { w = 2.4, from = door.at - w / 2, to = door.at + w / 2, ...look }: { w?: number } & Partial<Omit<PorchFeature, 'type' | 'side' | 'depth'>> = {}): PorchFeature {
  const { room, side } = door, { home } = room;
  if (to - from < 1.2 || depth < 1.1) home.problem(`the porch before ${room.name} is ${mm(to - from)} by ${depth} m; two people and a pram need 1.2 by 1.1`);
  if (door.at - door.w / 2 < from || door.at + door.w / 2 > to) home.problem(`the porch before ${room.name} does not cover its door`);
  // A window that is half under a roof looks like a mistake.
  for (const o of room.storey.rooms.flatMap((r) => r.holes)) if (o.side === side && Math.abs(lineOf(o.room.box, side) - lineOf(room.box, side)) < 0.02) for (const edge of [from, to]) if (edge > o.at - o.w / 2 + 0.02 && edge < o.at + o.w / 2 - 0.02) home.problem(`the porch before ${room.name} ends in the middle of a window or door of ${o.room.name}`);
  const made: PorchFeature = { type: 'porch', level: room.storey.id, side, from: mm(from), to: mm(to), depth, roof: 'shed', steps: true, ...look };
  home.feature(made);
  return made;
}

/** A balcony before a room, as wide as the room or from `from` to `to`; a door of the room has to lead out to it. `kind: 'loggia'` cuts it into the house. */
export function balcony(room: Room, side: Side, depth = 1.5, { kind = 'balcony', from, to, rail = 'metal', ...look }: { kind?: 'balcony' | 'loggia' } & Partial<Omit<BalconyFeature, 'type' | 'side' | 'depth'>> = {}): BalconyFeature {
  const [a, z] = spanOf(room.box, side), x0 = from ?? a + 0.1, x1 = to ?? z - 0.1;
  if (!room.holes.some((h) => h.side === side && h.sill < 0.1 && h.at - h.w / 2 >= x0 - 0.02 && h.at + h.w / 2 <= x1 + 0.02)) room.problem(`its balcony has no door: outside('${side}', ...) comes first`);
  if (depth < 1.3) room.problem(`its balcony is ${depth} m deep; a table with two chairs needs 1.3 m`);
  const made: BalconyFeature = { type: kind, level: room.storey.id, side, from: mm(x0), to: mm(x1), depth, rail, ...look };
  room.home.feature(made);
  return made;
}

/** A store for food: open shelves along the walls given, with the way between them kept. */
export function pantry(room: Room, sides: readonly Side[] = ['N'], { d = 0.32, h = 2, color }: { d?: number; h?: number; color?: string } = {}): Thing[] {
  const deep = (s: Side): number => { const { x0, z0, x1, z1 } = room.inner; return lengthwise(s) ? z1 - z0 : x1 - x0; }, facing = sides.filter((s) => sides.includes(({ N: 'S', S: 'N', E: 'W', W: 'E' } as const)[s]));
  for (const s of sides) { const free = deep(s) - d * (facing.includes(s) ? 2 : 1); if (free < 0.75) { room.problem(`shelves on ${facing.length > 0 ? 'both sides' : `the ${s} side`} leave ${mm(free)} m to stand in; 0.75 m are needed`); break; } }
  const group = together();
  return sides.flatMap((s, i) => {
    // The later rows end where the first one stands.
    const { x0, z0, x1, z1 } = room.inner, across = lengthwise(s), [a, z] = across ? [x0, x1] : [z0, z1], low = across ? 'W' : 'N', high = across ? 'E' : 'S', from = a + (sides.slice(0, i).includes(low) ? d + 0.05 : 0.04), to = z - (sides.slice(0, i).includes(high) ? d + 0.05 : 0.04), n = Math.max(1, Math.round((to - from) / 1)), w = (to - from) / n;
    return Array.from({ length: n }, (_, k) => room.by(s, at(mm(from + w * (k + 0.5))), 'open-shelving', { w: mm(w - 0.02), d, h, ...(color && { color }) }, group));
  });
}

/** What the space under a stair is for: a desk where one can sit upright, low shelves, or a bench to put shoes on. `side` is where one stands before it. */
export function underStairs(stairs: Stairs, side: Side, use: 'desk' | 'shelves' | 'bench' = 'shelves', extra: Record<string, unknown> = {}): Thing | null {
  const { from: room } = stairs, need = { desk: 1.35, shelves: 0.95, bench: 1.25 }[use], free = stairs.under(need), across = lengthwise(side), deep = { desk: 0.6, shelves: 0.38, bench: 0.42 }[use];
  const [a, z] = free ? across ? [free.x0, free.x1] : [free.z0, free.z1] : [0, 0], wide = Math.min(z - a - 0.06, { desk: 1.3, shelves: 1.5, bench: 1.2 }[use]);
  if (!free || wide < 0.6) { room.problem(`under the stairs there is no place ${need} m high and 0.6 m wide for a ${use}`); return null; }
  // Against the wall behind the stair, or flush with the open side where there is none.
  const wall = stairs.side === OPPOSITE[side], line = lineOf(free, wall ? stairs.side : side), out = (side === 'S' || side === 'E' ? 1 : -1) * (wall ? 1 : -1), v = mm(line + out * (deep / 2 + 0.05)), middle = mm((a + z) / 2), p = across ? [middle, v] as const : [v, middle] as const, rot = TOWARD[side], group = together();
  const type = { desk: 'writing-desk', shelves: 'cube-storage', bench: 'storage-bench' }[use], made = room.put(type, p, rot, { w: mm(wide), d: deep, ...(use === 'shelves' && { h: 0.76, cols: Math.max(1, Math.round(wide / 0.4)) }), ...extra }, group);
  if (use === 'desk') { room.put('task-chair', ahead(p, rot, deep / 2 + 0.28), rot + 180, {}, group); room.on(made, 'desk-lamp', wide / 2 - 0.2, -0.12); room.on(made, 'open-laptop', 0, 0); }
  return made;
}

/** A chair that rides up a straight stair along its wall, waiting at the foot; `folded` false when somebody is about to sit down. There have to be 0.65 m before the first step for it. */
export function stairLift(stairs: Stairs, extra: Record<string, unknown> = {}): Thing | null {
  const { from: room, side, climbs, foot, going, risers, riser } = stairs;
  if (stairs.runs.length !== 1) { room.problem('a stair lift with a straight rail needs a straight stair'); return null; }
  const run = mm((risers - 1) * going), w = mm(run + 0.9), rot = TOWARD[OPPOSITE[side]], up = (TOWARD[climbs] - rot + 360) % 360 === 90 ? 'right' : 'left', d = 0.4, middle = ahead(foot, TOWARD[climbs], w / 2 - 0.64), line = lineOf(room.inner, side), off = (side === 'S' || side === 'E' ? -1 : 1) * (d / 2 + 0.005);
  return room.put('stair-lift', lengthwise(side) ? [mm(middle[0]), mm(line + off)] : [mm(line + off), mm(middle[1])], rot, { w, d, h: mm(risers * riser + 0.4), run, rise: mm(risers * riser), risers, up, ...extra });
}

/** How much room a thing to play on needs around it: before and behind it, and at its sides. */
const AROUND: Readonly<Record<string, readonly [number, number]>> = { 'swing-set': [1.6, 0.5], sandbox: [0.6, 0.6], monkeybars: [1.2, 1], hammock: [0.6, 0.3], slide: [1, 0.6], trampoline: [1, 1], 'play-house': [0.8, 0.4] };
/** Things to play on in a part of the garden, side by side along its longer way, each with the room that it needs. The first ones go in first; what no longer fits is said. */
export function playground(garden: Garden, corners: Corners, things: readonly string[] = ['swing-set', 'sandbox'], { ground }: { ground?: string | false } = {}): void {
  const [x0, z0, x1, z1] = corners, along = x1 - x0 >= z1 - z0, long = along ? x1 - x0 : z1 - z0, deep = along ? z1 - z0 : x1 - x0;
  const sizes = things.map((type) => { const size = PIECES[type]!.size, [front, side] = AROUND[type] ?? [0.8, 0.6]; return { type, w: size[0] + side * 2, d: size[2] + front * 2 }; }), taken = sizes.reduce((n, s) => n + s.w, 0);
  if (taken > long + 0.01 || sizes.some((s) => s.d > deep + 0.01)) { garden.home.problem(`the playground of ${mm(x1 - x0)} by ${mm(z1 - z0)} m is too small for ${things.join(', ')}: they need ${mm(taken)} by ${mm(Math.max(...sizes.map((s) => s.d)))} m`); return; }
  if (ground) garden.terrace(corners, { surface: ground });
  let u = (long - taken) / 2;
  for (const { type, w } of sizes) {
    const v = u + w / 2, p = along ? [mm(x0 + v), mm((z0 + z1) / 2)] as const : [mm((x0 + x1) / 2), mm(z0 + v)] as const, rot = along ? 0 : 90;
    garden.put(type, p, rot);
    u += w;
  }
}

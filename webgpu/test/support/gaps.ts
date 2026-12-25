import { buildScene, HOURS } from '../../scripts/light/scene';
import { LAND, Tracer } from '../../scripts/light/tracer';
import type { HomePlan, PlanRoom } from '../../src/scene/plan';

type Point = [number, number, number];
/** A crack in the shell of a room: daylight gets in there without passing a pane or an open doorway. */
export interface Gap { room: string; side: string; min: Point; max: Point; /** Rays that got through, and those of them that lead to the sun. */ rays: number; sun: number; /** One of the places it shines on. */ on: Point }

const SIDES = ['west wall', 'east wall', 'floor', 'ceiling', 'north wall', 'south wall'];
const LOOKS = 40, GOLDEN = 2.399963229728653;

/** Looks out from every third texel of the rooms' surfaces, all around and toward the sun, and follows what reaches the open back to where it left the last room. */
export function gapsOf(plan: HomePlan, every = 3): Gap[] {
  const scene = buildScene({ ...plan, plants: [] }), tracer = new Tracer(scene), { at, facing, texels, suns, flags } = scene, rooms = plan.rooms.filter((r) => r.indoor), found = new Map<string, Gap>();
  const within = ({ box: { min, max } }: PlanRoom, p: readonly number[], more: number): boolean => p.every((v, k) => v > min[k]! - more && v < max[k]! + more);
  const roomAt = (p: readonly number[], more: number): PlanRoom | undefined => rooms.find((r) => within(r, p, more));

  /** Where a ray from inside a room leaves the last of the rooms it goes through; null when that is an open doorway. */
  const exit = (start: PlanRoom, o: Point, d: Point): { room: PlanRoom; at: Point; side: number } | null => {
    let room = start, from = 0;
    for (let turns = 0; ; turns++) {
      const { min, max } = room.box, ways = d.map((v, k) => (v === 0 ? Infinity : ((v > 0 ? max[k]! : min[k]!) - o[k]!) / v)), way = Math.max(from, Math.min(...ways)), axis = ways.indexOf(Math.min(...ways)), q = o.map((v, k) => v + d[k]! * way) as Point;
      const next = turns < 12 ? [0.08, 0.16, 0.24, 0.32, 0.45, 0.6].map((s) => ({ s, room: rooms.find((r) => r !== room && within(r, q.map((v, k) => v + d[k]! * s), 0.01)) })).find((n) => n.room) : undefined;
      if (next?.room) { from = way + next.s; room = next.room; continue; }
      const open = plan.openings.some((g) => g.rooms.includes(room.id) && Math.abs((q[0] - g.center[0]) * g.normal[0] + (q[2] - g.center[2]) * g.normal[2]) < 0.6 && Math.abs((q[0] - g.center[0]) * g.normal[2]) + Math.abs((q[2] - g.center[2]) * g.normal[0]) < g.halfWidth + 0.12);
      return open ? null : { room, at: q, side: axis * 2 + (d[axis]! > 0 ? 1 : 0) };
    }
  };

  const look = (room: PlanRoom, o: Point, d: Point, salt: number, sun: boolean): void => {
    if (tracer.nearest(...o, ...d, 1e4, salt) && (flags[tracer.triangle]! & LAND) === 0) return;
    if (tracer.pass(...o, ...d, tracer.triangle >= 0 ? tracer.distance : 1e4) < 0.97) return;
    const out = exit(room, o, d);
    if (!out) return;
    const key = `${out.room.id}|${out.side}|${out.at.map((v) => Math.round(v / 0.8)).join()}`, known = found.get(key);
    if (known) { known.rays++; if (sun) known.sun++; out.at.forEach((v, k) => { known.min[k] = Math.min(known.min[k]!, v); known.max[k] = Math.max(known.max[k]!, v); }); }
    else found.set(key, { room: `${out.room.id} ${out.room.name}`, side: SIDES[out.side]!, min: [...out.at], max: [...out.at], rays: 1, sun: sun ? 1 : 0, on: [...o] });
  };

  // The garden's side of a wall may lie within a room's box, in a recess of the house. Daylight belongs there.
  const { slots, width } = scene, charts = new Int32Array(texels.length), garden = new Uint8Array(slots.length / 4);
  for (let c = 1; c < garden.length; c++) for (let y = 0; y < slots[c * 4 + 3]!; y++) { const from = (slots[c * 4 + 1]! + y) * width + slots[c * 4]!; charts.fill(c, from, from + slots[c * 4 + 2]!); }
  for (const { ranges, indices, occlusion } of plan.batches) for (const { zone, start, count } of ranges) if (plan.rooms[zone]?.indoor !== true) for (let i = start; i < start + count; i++) { const v = indices[i]! * 2; garden[charts[Math.floor(occlusion[v + 1]! / 65535 * plan.atlas.height) * width + Math.floor(occlusion[v]! / 65535 * plan.atlas.width)]!] = 1; }

  for (let i = 0; i < texels.length; i += every) {
    const p = texels[i]!;
    if (p < 0 || Math.floor(i / width) % every !== 0 || garden[charts[i]!]) continue;
    const o = [at[p * 3]!, at[p * 3 + 1]!, at[p * 3 + 2]!] as Point, room = roomAt(o, 0.005);
    if (!room) continue;
    const n = [facing[p * 3]!, facing[p * 3 + 1]!, facing[p * 3 + 2]!] as Point, side: Point = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = [side[1] * n[2] - side[2] * n[1], side[2] * n[0] - side[0] * n[2], side[0] * n[1] - side[1] * n[0]], long = Math.hypot(...u);
    const a = u.map((v) => v / long), b = [n[1] * a[2]! - n[2] * a[1]!, n[2] * a[0]! - n[0] * a[2]!, n[0] * a[1]! - n[1] * a[0]!];
    for (let r = 0; r < LOOKS; r++) {
      const flat = Math.sqrt((r + 0.5) / LOOKS), up = Math.sqrt(1 - flat * flat), turn = r * GOLDEN + i, x = flat * Math.cos(turn), y = flat * Math.sin(turn);
      look(room, o, [0, 1, 2].map((k) => a[k]! * x + b[k]! * y + n[k]! * up) as Point, p + r, false);
    }
    for (let h = 0; h < HOURS.length; h++) {
      const s = [suns[h * 3]!, suns[h * 3 + 1]!, suns[h * 3 + 2]!] as Point;
      if (s[1] > 0.01 && s[0] * n[0] + s[1] * n[1] + s[2] * n[2] > 0.02) look(room, o, s, p, true);
    }
  }
  // Neighboring pieces of one crack are one.
  const gaps = [...found.values()].filter((g) => g.rays >= 3), whole: Gap[] = [];
  for (const gap of gaps.sort((p, q) => q.rays - p.rays)) {
    const same = whole.find((w) => w.room === gap.room && w.side === gap.side && gap.min.every((v, k) => v < w.max[k]! + 0.9 && gap.max[k]! > w.min[k]! - 0.9));
    if (!same) { whole.push(gap); continue; }
    same.rays += gap.rays; same.sun += gap.sun;
    gap.min.forEach((v, k) => { same.min[k] = Math.min(same.min[k]!, v); same.max[k] = Math.max(same.max[k]!, gap.max[k]!); });
  }
  return whole.sort((p, q) => q.rays - p.rays);
}

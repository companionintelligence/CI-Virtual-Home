import type { Aabb, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { whoseIs, type HouseRoom } from '../../../house/context';
import { PIECES } from '../../registry';
import { LOOSE, supple } from './common';
import { Settler, Spot, meet, type Standing } from './settle';

/** Heights over the floor of the middle of a socket and of a switch, half the size of their plate, and metres from a door to its switch. */
const SOCKET = 0.32, SWITCH = 1.08, PLATE: Vec2 = [0.036, 0.058], BESIDE = [0.17, 0.22, 0.3, 0.4, 0.52] as const;
/** Lamps with a plug, those of them that stand on the floor, how far a lead goes to a wall, and how near the back of a table its lamp stands. */
const LAMPS = /^(?!wall-|pendant-).*-lamp$/, REACH = 0.95, DROP = 0.42;

/** A plate on the wall behind a spot, facing it. */
function plate({ house: { b } }: Settler, room: HouseRoom, wall: Spot, y: number, kind: 'socket' | 'switch' | 'plug'): void {
  const white = b.batch(room.zone, { finish: 'plastic', color: '#efede7' }), dark = b.batch(room.zone, { finish: 'plastic', color: '#24231f' }), [w, h] = PLATE;
  b.place([wall.at[0], y, wall.at[1]], wall.turn, () => {
    b.box(white, [-w, -h, 0], [w, h, 0.005], { bake: false, bevel: 0.0018, skip: ['N'] });
    if (kind === 'switch') { b.place([0, 0, 0.0052], 0, () => b.box(white, [-0.0165, -0.033, -0.002], [0.0165, 0.033, 0.003], { ...LOOSE, skip: ['N'] }), { pitch: 4 }); return; }
    for (const c of [-0.022, 0.022]) { b.box(white, [-0.017, c - 0.014, 0.004], [0.017, c + 0.014, 0.0068], { ...LOOSE, skip: ['N'] }); for (const e of [-0.0062, 0.0062]) b.quad(dark, [e - 0.0011, c - 0.0015, 0.00705], [0.0022, 0, 0], [0, 0.008, 0], { bake: false }); }
    if (kind === 'plug') b.box(dark, [-0.012, -0.033, 0.006], [0.012, -0.011, 0.028], { ...LOOSE, bevel: 0.003, skip: ['N'] });
  });
}

/** Where a plate has flat, bare wall behind it that nothing stands or hangs before, looking from a spot `from` metres before the wall's middle. */
function bare(s: Settler, room: HouseRoom, spot: Spot, y: number, reach: number): Spot | null {
  const wall = s.backing(room, spot, 2 * PLATE[0] + 0.03, y - PLATE[1] - 0.012, y + PLATE[1] + 0.012, { from: 0, reach, whole: 1 });
  if (!wall || wall.uneven > 0.003 || wall.rail > 0) return null;
  const at = spot.moved(0, -wall.back), box = at.moved(0, 0.05).box(2 * PLATE[0], 0.09, y - PLATE[1], y + PLATE[1]);
  return taken(s, room, box) || onDoor(s, room, at) ? null : at;
}
/** The leaf of a shut door is as flat and bare as a wall, and yet nobody screws a plate to it. */
const onDoor = (s: Settler, room: HouseRoom, { at }: Spot): boolean => s.doorsOf(room).some(({ from, to, line, long }) => { const [along, across] = long ? [at[1], at[0]] : at; return Math.abs(across - line) < 0.35 && along > from - PLATE[0] && along < to + PLATE[0]; });
const taken = (s: Settler, room: HouseRoom, box: Aabb, but?: Standing): boolean => s.standing.some((o) => o !== but && o.room.level === room.level && PIECES[o.type]?.mount !== 'rug' && meet(o.box, box)) || s.unpacked.some((o) => meet(o, box));

/** A switch beside the door that a room is entered by. */
function switches(s: Settler, room: HouseRoom): void {
  for (const { from, to, line, long } of s.doorsOf(room)) for (const off of BESIDE) for (const end of [1, -1] as const) {
    const along = end > 0 ? to + off : from - off, side = Settler.inside(room, long ? [line + 0.3, (from + to) / 2] : [(from + to) / 2, line + 0.3]) ? 1 : -1, before = line + side * 0.3;
    const spot = new Spot(long ? [before, along] : [along, before], long ? (side > 0 ? 90 : 270) : side > 0 ? 0 : 180), at = Settler.inside(room, spot.at) ? bare(s, room, spot, room.floor + SWITCH, 0.4) : null;
    if (at) { plate(s, room, at, room.floor + SWITCH, 'switch'); return; }
  }
}
/** Two sockets low on different walls, where the furniture leaves them in sight. */
function sockets(s: Settler, room: HouseRoom): void {
  const { x, z, w, d } = room.bounds, y = room.floor + SOCKET;
  let left = Math.min(2, Math.round(w * d / 7));
  for (const [turn, cx, cz, long] of [[0, x + w / 2, z, w], [90, x, z + d / 2, d], [180, x + w / 2, z + d, w], [270, x + w, z + d / 2, d]] as const) for (const share of [0.3, -0.34, 0.06]) {
    if (left <= 0) return;
    const at = bare(s, room, new Spot([cx, cz], turn).moved(long * share, 0.35), y, 0.5);
    if (at) { plate(s, room, at, y, 'socket'); left--; break; }
  }
}

/** The lead of a lamp: from its foot over the floor to a socket, or over the back edge of the table and down behind it. */
function lead(s: Settler, lamp: Standing): void {
  const { room, spot, size: [w, , d], box } = lamp, { b } = s.house, brush = b.batch(room.zone, { finish: 'rubber', color: '#26231f' }), r = 0.0027, foot = Math.min(0.12, Math.min(w, d) * 0.28), y = box.min[1] + r + 0.0005;
  if ((PIECES[lamp.type]?.mount ?? 'floor') === 'floor') {
    const ways = [spot.turn, spot.turn + 90, spot.turn + 270, spot.turn + 180].flatMap((turn) => { const out = new Spot(spot.at, turn), wall = bare(s, room, out.moved(0.09, 0), room.floor + SOCKET, REACH); return wall ? [{ out, far: -out.from(wall.at)[1] }] : []; }).filter(({ out, far }) => far > 0.1 && !taken(s, room, out.moved(0.05, -far / 2).box(0.1, far, y, y + 0.02), lamp)).sort((p, q) => p.far - q.far)[0];
    if (!ways) return;
    const { out, far } = ways, up = room.floor + SOCKET - 0.022 - y;
    plate(s, room, new Spot(out.to(0.09, -far), out.turn), room.floor + SOCKET, 'plug');
    b.place([out.at[0], y, out.at[1]], out.turn, () => b.tube(brush, supple([[0, 0.006, -foot * 0.8], [0.004, 0, -foot - 0.03], [-0.03, 0, -foot - (far - foot) * 0.4], [0.06, 0, -far + Math.min(0.09, far * 0.3)], [0.088, 0.05, -far + 0.034], [0.09, up * 0.6, -far + 0.038], [0.09, up, -far + 0.026]] as Vec3[], b.segments(4, 2)), r, { segments: 5, caps: false }));
    return;
  }
  const host = s.standing.filter((o) => o.room === room && (PIECES[o.type]?.mount ?? 'floor') === 'floor' && Math.abs(o.box.min[1] + o.size[1] - box.min[1]) < 0.03 && Math.abs(o.spot.from(spot.at)[0]) < o.size[0] / 2 && Math.abs(o.spot.from(spot.at)[1]) < o.size[2] / 2).sort((p, q) => p.size[0] * p.size[2] - q.size[0] * q.size[2])[0];
  if (!host) return;
  // Only where a wall is close behind, so that the rest of it is out of sight.
  const [u, v] = host.spot.from(spot.at), far = v + host.size[2] / 2, out = new Spot(spot.at, host.spot.turn), wall = s.behind(room, out.moved(0, -far + 0.01), box.min[1] - 0.12, 0.2);
  if (far < foot + 0.035 || far > DROP || Math.abs(u) > host.size[0] / 2 - 0.05 || wall === null || wall < 0.019 || taken(s, room, out.moved(0, -(far + foot) / 2).box(0.05, far - foot, y + 0.001, y + 0.02), lamp)) return;
  // It has to lie on the top: one with a rim or with round corners has none there.
  if (![0.012, 0.03].every((in_) => { const at = s.rest(room, out.moved(0, -far + in_), [[0, 0]], 0.004, box.min[1], { up: 0.02, down: 0.02, roam: 0 }); return at !== null && Math.abs(at.y - box.min[1]) < 0.003; })) return;
  b.place([out.at[0], y, out.at[1]], out.turn, () => b.tube(brush, supple([[0, 0.004, -foot * 0.7], ...(far > foot + 0.09 ? [[0.006, 0, -foot - 0.02], [0.014, 0, -far + 0.04]] as Vec3[] : []), [0.012, 0, -far + 0.012], [0.012, -0.012, -far - 0.0062], [0.012, -0.2, -far - 0.0065]] satisfies Vec3[], b.segments(3, 2)), r, { segments: 5, caps: false }));
}

/** What every lived-in room has and nobody looks at: a switch by the door, a socket or two, and the leads of its lamps. */
export function wire(s: Settler): void {
  for (const lamp of [...s.standing]) if (lamp.room.indoor && LAMPS.test(lamp.type) && whoseIs(lamp.room.spec) !== 'others') lead(s, lamp);
  // No socket goes where water splashes.
  for (const room of new Set(s.standing.map((o) => o.room))) if (room.indoor && whoseIs(room.spec) !== 'others') { switches(s, room); if (!/bath|shower|toilet|powder|\bwc\b|sauna|pool|spa\b/i.test(room.name)) sockets(s, room); }
}

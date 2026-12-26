import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { HouseRoom } from '../../../house/context';
import { PIECES } from '../../registry';
import { CASE, DISPLAY, INLET, isFinish, onCase, type CorePose } from './companion';
import { HOLE } from './workplace';
import { LOOSE, supple } from './common';
import { Settler, Spot, sizeOf, type Backing, type Listed, type Standing } from './settle';
import { eased, offCloth } from './standing';

/** The home's Core as its file describes it. */
interface Hero {
  level: string; at: Vec2; rot?: number; device?: string; pose?: string; surface?: string; surfaceColor?: string; shelfHeight?: number; shelfWidth?: number;
  desk?: { style?: string; color?: string; w?: number }; monitor?: string; chair?: string | { kind?: string; pose?: string };
}
/** What the Core stands on, and where. */
export interface HeroPlace { room: HouseRoom; spot: Spot; surface: string; base: Standing | null; core: Standing }

/** What a home file's word for a surface is in the catalog. */
const NAMES: Record<string, string> = { credenza: 'media-credenza', island: 'kitchen-island', console: 'console-table', counter: 'counter-run' };
const [W, H] = CASE;

/** Sets up the home's own Core with what it stands on, its screen, chair and cables. */
export function placeHero(s: Settler): HeroPlace | null {
  const { house } = s, hero = house.spec.hero as Hero | undefined;
  if (!hero?.at) return null;
  const level = house.level(hero.level), turn = hero.rot ?? 0, room = house.roomAt(level.id, hero.at[0], hero.at[1]) ?? level.rooms[0];
  if (!room) { house.problem('furniture: no room for the Core'); return null; }
  const surface = hero.surface ?? 'desk', pose: CorePose = hero.pose === 'upright' ? 'upright' : 'prone', finish = isFinish(hero.device) ? hero.device : 'chalk', seed = (what: string): string => `${house.spec.id}:hero:${what}`, start = new Spot(hero.at, turn), floor = s.floorUnder(room, start, 0.6, 0.4, room.floor) ?? room.floor;
  const core: Listed = { type: 'companion-core', at: hero.at, finish, pose, ...(finish === 'strix' ? { w: 0.24, h: 0.08, d: 0.24 } : pose === 'upright' ? { w: H, h: W } : {}) }, size = sizeOf(core, PIECES['companion-core']!), foot = footprint(size);
  /** Puts a piece against the wall behind it, or where it is when there is none within reach. */
  const against = (item: Listed, gap: number, reach: number): Standing | null => {
    const [w, h, d] = sizeOf(item, PIECES[item.type]!), free = s.freed(room, start, w, d, floor, h), back = s.pressed(room, free.spot, free.w, d, floor + 0.3, floor + Math.min(0.7, h * 0.9), reach)[3], fitted: Listed = free.w === w ? item : { ...item, w: free.w };
    const size: Vec3 = [free.w, h, d], none = (): boolean => false, at = eased(s, { room, item }, back > -Infinity ? free.spot.moved(0, back + gap) : free.spot, size, floor, none);
    return s.put(room, fitted, offCloth(s, { room, item }, at, size, floor, none), floor, seed(item.type));
  };

  if (surface === 'none') {
    const alone = s.put(room, core, start, floor, seed('core'));
    return alone && done(s, room, start, surface, null, alone);
  }
  if (surface === 'shelf') {
    const up = floor + (hero.shelfHeight ?? 0.8), d = 0.26, { w, off, wall } = shelfWall(s, room, start, hero.shelfWidth ?? 0.9, size[0], up), at = start.moved(off, (wall ? -wall.back : -0.4) + d / 2 + 0.0005);
    // A mantelpiece at that height is shelf enough.
    const ledge = s.rest(room, at, foot, size[1], up, { up: 0.12, down: 0.12, roam: 0.14 }), whole = ledge?.held === foot.length ? ledge : null, top = whole?.y ?? up;
    const base = whole ? null : s.put(room, { type: 'core-shelf', at: at.at, w, d, color: hero.surfaceColor }, at, top - PIECES['core-shelf']!.size[1], seed('shelf')), placed = s.put(room, core, whole?.spot ?? at.moved(-off, 0.008), top, seed('core'));
    if (!placed) return null;
    // A few books at its side, clear of the vents.
    const books = new Spot(placed.spot.to(-Math.min(w / 2 - 0.15, 0.31), -0.003), turn + 4), pile: Listed = { type: 'book-stack', at: books.at, w: 0.23, d: 0.17, h: 0.1 };
    if (w >= 0.84 && s.rest(room, books, footprint([0.23, 0.1, 0.17]), 0.1, top, { up: 0.02, down: 0.02, roam: 0 })?.held === 9) s.put(room, pile, books, top, seed('books'));
    if (whole) {
      const u = size[0] / 2 + 0.05, v = -d / 2 + 0.022, [x, z] = at.to(u, v), { b } = house;
      b.lathe(b.batch(room.zone, { finish: 'rubber', color: '#1b1b1d' }), [x, top, z], [[0.014, 0], [0.0135, 0.0018], [0.009, 0.0022], [0.009, 0.0004], [0, 0.0004]], 20, 50);
      cord(s, room, at, placed, pose, size, top, [u, top - 0.003, v], [[u - 0.004, top + 0.02, v + 0.002]]);
    } else { const u = size[0] / 2 + 0.09 - off; socket(s, room, at, [u, -d / 2], top + 0.075); cord(s, room, at, placed, pose, size, top, [u, top + 0.075, -d / 2 + 0.012], []); }
    return done(s, room, at, surface, base, placed);
  }

  const desk = surface === 'desk', { desk: own = {} } = hero, type = desk ? 'core-desk' : NAMES[surface] ?? surface;
  if (!PIECES[type]) { house.problem(`furniture: nothing builds the Core's "${surface}"`); return null; }
  const base = against(desk ? { type, at: hero.at, style: own.style ?? 'walnut', w: own.w ?? 1.6, color: own.color } : { type, at: hero.at, color: hero.surfaceColor }, desk ? 0.018 : 0.012, desk ? 0.2 : 0.14);
  if (!base) return null;
  const { spot } = base, [w, h, d] = base.size, monitor = desk ? hero.monitor ?? 'curved' : 'none', edge = w / 2 - size[0] / 2 - 0.04;
  // The first place from the usual one outward where the Core stands level on what the piece really has for a top.
  const sides = desk ? [Math.min(0.55, edge)] : surface === 'credenza' ? [0.4, 0.55, 0.25, -0.4] : [0.3, 0.15, -0.3, -0.15, 0, 0.45, -0.45, 0.6, -0.6], depths = desk ? [-0.06] : [0, -0.05, 0.05, -0.1, 0.1], spots = depths.flatMap((v) => sides.filter((u) => Math.abs(u) <= edge + 1e-6).map((u) => spot.moved(u, v)));
  let rest = null;
  for (const at of spots.length ? spots : [spot]) { const found = s.rest(room, at, foot, size[1] + 0.06, floor + h, { roam: 0, up: 0.5, down: 0.5 }); if (found && (!rest || found.held > rest.held)) rest = found; if (rest?.held === foot.length) break; }
  rest ??= { spot: spots[0] ?? spot, y: floor + h, held: 0 };
  if (rest.held < foot.length) house.problem(`furniture: the Core does not stand level on the ${type}`);
  const placed = s.put(room, core, rest.spot, rest.y, seed('core'));
  if (!placed) return null;
  if (monitor !== 'none') {
    const flat = monitor === 'flat', beside = spot.from(rest.spot.at)[0] - size[0] / 2, at = spot.moved(flat ? Math.min(0, beside - 0.44) : w < 1.45 ? beside - 0.44 : -0.16, -0.13);
    s.put(room, flat ? { type: 'core-monitor', at: at.at, shape: 'flat', w: 0.61, h: 0.5 } : { type: 'core-monitor', at: at.at, shape: 'curved' }, at, rest.y, seed('monitor'));
    lead(s, room, spot, placed, pose, size, rest.y, spot.from(at.at));
  }
  if (desk) {
    const chair = typeof hero.chair === 'string' ? { kind: hero.chair } : hero.chair ?? {}, asked = chair.kind ?? 'task', here = spot.to(0, d / 2 + 0.3),
      // A desk with a screen has a light chair pushed under it, unless one is listed there.
      bare = asked === 'none' && monitor !== 'none' && !(room.spec.items ?? []).some((i) => /chair|stool/.test(i.type) && Math.hypot(i.at[0] - here[0], i.at[1] - here[1]) < 0.9), kind = bare ? 'shell-chair' : asked, how = bare ? 'tucked' : 'pose' in chair ? chair.pose : undefined;
    if (kind !== 'none') {
      const lounge = kind === 'lounge', seat = lounge ? 'club-chair' : kind === 'task' ? 'task-chair' : kind, out = how === 'tucked' ? d / 2 + 0.3 : how === 'turned' ? d / 2 + (lounge ? 0.75 : 0.6) : d / 2 + 0.4, seatAt = (far: number): Spot => new Spot(spot.to(how === 'turned' ? -0.25 : 0, far), turn + 180 + (how === 'turned' ? -35 : 0));
      if (!PIECES[seat]) house.problem(`furniture: nothing builds the Core's chair "${kind}"`);
      else {
        const [cw, ch, cd] = sizeOf({ type: seat }, PIECES[seat]!);
        let far = out;
        // Further under the desk where a stair comes up behind it.
        while (far > d / 2 + 0.12 && s.overHole(room, seatAt(far), cw + 0.4, cd + 0.4)) far -= 0.06;
        const free = s.freed(room, seatAt(far), cw, cd, floor, ch, { shrink: false });
        s.put(room, { type: seat, at: free.spot.at }, free.spot, s.floorUnder(room, free.spot, cw, cd, floor) ?? floor, seed(seat));
      }
    }
  }
  wire(s, room, base, placed, pose, size, rest.y, floor, desk);
  return done(s, room, spot, surface, base, placed);
}

/** The wall behind the Core's shelf and how wide the shelf is: on a pier it is cut to the wall there and hung `off` to one side, so that the Core keeps its place. */
function shelfWall(s: Settler, room: HouseRoom, start: Spot, wide: number, core: number, up: number): { w: number; off: number; wall: Backing | null } {
  const behind = (off: number, w: number, whole = 0): Backing | null => s.backing(room, start.moved(off, 0), w, up - 0.1, up + 0.3, { from: 0.3, reach: 1.1, whole }), wall = behind(0, wide);
  if (wall && wall.whole < 0.96) for (let w = wide; w > 0.44; w -= 0.04) for (let u = 0; u <= (w - core) / 2 - 0.02; u += 0.03) for (const off of u ? [u, -u] : [0]) { const cut = behind(off, w / 0.94, 1); if (cut) return { w, off, wall: cut }; }
  return { w: wide, off: 0, wall };
}

const footprint = ([w, , d]: Vec3): Vec2[] => [[0, 0], ...([[1, 1], [-1, 1], [-1, -1], [1, -1], [1, 0], [0, 1], [-1, 0], [0, -1]] as const).map(([x, z]): Vec2 => [x * w * 0.49, z * d * 0.49])];

function done(s: Settler, room: HouseRoom, spot: Spot, surface: string, base: Standing | null, core: Standing): HeroPlace {
  const [x, z] = core.spot.at;
  s.house.anchors.push({ id: 'core', zone: room.zone, at: [x, (core.box.min[1] + core.box.max[1]) / 2, z], facing: core.spot.dir(0, 1) });
  return { room, spot, surface, base, core };
}

/** A double socket on the wall, `u` across from a spot with the wall's face at `v`. */
function socket({ house: { b } }: Settler, room: HouseRoom, spot: Spot, [u, v]: Vec2, y: number): void {
  const [x, z] = spot.to(u, v), plate = b.batch(room.zone, { finish: 'plastic', color: '#efede7' }), slot = b.batch(room.zone, { finish: 'plastic', color: '#24231f' });
  b.place([x, y, z], spot.turn, () => {
    b.box(plate, [-0.036, -0.058, 0], [0.036, 0.058, 0.005], { bake: false, bevel: 0.0018, skip: ['N'] });
    for (const c of [-0.022, 0.022]) { b.box(plate, [-0.017, c - 0.014, 0.004], [0.017, c + 0.014, 0.0068], { ...LOOSE, bevel: 0.001, skip: ['N'] }); for (const e of [-0.0062, 0.0062]) b.quad(slot, [e - 0.0011, c - 0.0015, 0.00705], [0.0022, 0, 0], [0, 0.008, 0], { bake: false }); }
    b.box(slot, [-0.012, -0.033, 0.006], [0.012, -0.011, 0.028], { ...LOOSE, bevel: 0.003, skip: ['N'] });
  });
}

/** Its power cord, from the inlet over `by` to a socket, all in the frame of `spot` with heights as they are in the house. */
function cord({ house: { b } }: Settler, room: HouseRoom, spot: Spot, core: Standing, pose: CorePose, size: Vec3, y: number, to: Vec3, by: readonly Vec3[]): void {
  const inlet = core.size[0] === 0.24 ? [0, 0.03, -size[2] / 2] as const : onCase(INLET, pose), [ix, iz] = spot.from(core.spot.to(inlet[0], inlet[2])), high = y + inlet[1], low = y + 0.0032, black = b.batch(room.zone, { finish: 'rubber', color: '#1b1b1d' });
  b.place([spot.at[0], 0, spot.at[1]], spot.turn, () => {
    b.box(black, [ix - 0.0095, high - 0.0075, iz - 0.021], [ix + 0.0095, high + 0.0075, iz + 0.001], { ...LOOSE, bevel: 0.003 });
    const first = by[0] ?? to, side = Math.sign(first[0] - ix) || 1;
    b.tube(black, supple([[ix, high, iz - 0.018], [ix, high - 0.003, iz - 0.03], [ix + side * 0.012, Math.max(low, high - 0.024), iz - 0.044], ...by, to], b.segments(5, 3)), 0.0032, { segments: 6 });
  });
}

/** The lead from the Core along the desk to the back of its screen, which stands at `u`, `v` of the desk. */
function lead({ house: { b } }: Settler, room: HouseRoom, spot: Spot, core: Standing, pose: CorePose, size: Vec3, y: number, [u, v]: Vec2): void {
  const [x, up, z] = core.size[0] === 0.24 ? [0.05, 0.034, -size[2] / 2] as const : onCase(DISPLAY, pose), [ix, iz] = spot.from(core.spot.to(x, z)), high = y + up, low = y + 0.0095, black = b.batch(room.zone, { finish: 'rubber', color: '#1b1b1d' }), [pw, ph] = pose === 'upright' ? [0.0045, 0.0095] : [0.0095, 0.0045], to = u + 0.11;
  b.place([spot.at[0], 0, spot.at[1]], spot.turn, () => {
    b.box(black, [ix - pw, high - ph, iz - 0.026], [ix + pw, high + ph, iz + 0.001], { ...LOOSE, bevel: 0.002 }); b.box(black, [to - 0.0095, y + 0.224, v - 0.066], [to + 0.0095, y + 0.233, v - 0.038], { ...LOOSE, bevel: 0.002 });
    b.tube(black, supple([[ix, high, iz - 0.024], [ix, high - 0.002, iz - 0.036], [ix + Math.sign(to - ix) * 0.02, Math.max(low, high - 0.02), iz - 0.052], [(ix + to) / 2, low, iz - 0.066], [to + 0.05, low, v - 0.12], [to + 0.012, y + 0.07, v - 0.108], [to, y + 0.2, v - 0.094], [to, y + 0.2285, v - 0.064]], b.segments(5, 3)), 0.0027, { segments: 6 });
  });
}

/** Leads the cord down behind the furniture to a socket low on the wall, or to one let into the top where there is no wall. */
function wire(s: Settler, room: HouseRoom, base: Standing, core: Standing, pose: CorePose, size: Vec3, y: number, floor: number, desk: boolean): void {
  const { spot, size: [, , d] } = base, [cu, cv] = spot.from(core.spot.at), low = y + 0.0032, wall = s.behind(room, new Spot(spot.to(0, -d / 2 + 0.01), spot.turn), floor + 0.32, 0.3), at = Math.max(-0.3, cu - 0.2);
  if (wall === null) {
    // Let into the top beside it.
    const u = cu > 0 ? cu - size[0] / 2 - 0.09 : cu + size[0] / 2 + 0.09, v = Math.max(-d / 2 + 0.06, cv - 0.06), [x, z] = spot.to(u, v), { b } = s.house;
    b.lathe(b.batch(room.zone, { finish: 'brushedSteel' }), [x, y, z], [[0.034, 0], [0.033, 0.002], [0.027, 0.0022], [0, 0.0022]], 24, 50); b.box(b.batch(room.zone, { finish: 'rubber', color: '#1b1b1d' }), [x - 0.012, y + 0.002, z - 0.012], [x + 0.012, y + 0.026, z + 0.012], { ...LOOSE, bevel: 0.003 });
    cord(s, room, spot, core, pose, size, y, [u, y + 0.027, v], [[u + (cu - u) * 0.5, low, cv - size[2] / 2 - 0.045], [u + (cu - u) * 0.12, y + 0.034, v - 0.028]]); return;
  }
  const face = -d / 2 + 0.01 - wall, foot = floor + 0.32, back = -d / 2 - Math.max(0.0045, (-d / 2 - face) / 2), hole: Vec2 = desk ? [HOLE[0], -d / 2 + HOLE[1]] : [at, back];
  if (desk) {
    socket(s, room, spot, [at, face], foot);
    cord(s, room, spot, core, pose, size, y, [at, foot - 0.018, face + 0.026], [[hole[0] + (cu - hole[0]) * 0.55, low, Math.min(cv - size[2] / 2 - 0.05, hole[1] + 0.03)], [hole[0] + 0.03, low, hole[1]], [hole[0], y - 0.012, hole[1]], [hole[0] - 0.01, y - 0.16, hole[1] - 0.012], [at + 0.03, foot + 0.05, face + 0.07], [at, foot - 0.012, face + 0.055]]);
  } else cord(s, room, spot, core, pose, size, y, [at, y - 0.09, back], [[at + (cu - at) * 0.4, low, Math.max(-d / 2 + 0.02, cv - size[2] / 2 - 0.05)], [at + 0.01, low, -d / 2 + 0.012], [at, y - 0.012, back]]);
}

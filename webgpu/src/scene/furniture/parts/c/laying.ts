import type { Vec2 } from '../../../geometry/MeshBuilder';
import { whoseIs, type HouseRoom } from '../../../house/context';
import { seeded } from '../../../noise';
import { PIECES, hashOf } from '../../registry';
import { RISES } from '../o/desks';
import { consensus } from './probe';
import { Settler, Spot, meet, sizeOf, type Listed, type Standing } from './settle';

/** What may lie on a kind of top, and how much of it has to be free to call for something. */
interface Use {
  on: RegExp; /** In some rooms only. */ where?: RegExp; things: readonly string[];
  /** Metres left free that ask for something, and metres each thing gets. */ free: number; each: number;
  /** Along the back edge, or scattered about the middle. */ back?: boolean; /** Only when nothing at all is on it. */ bare?: boolean; most?: number;
}

const POTS = ['vase', 'book-stack', 'candle-trio', 'ceramic-bowl', 'jade-plant', 'sculpture', 'flower-jug', 'table-clock', 'tray-vignette', 'orchid', 'succulent-tray', 'terrarium'] as const;
/** The first that fits a top and its room holds. What comes first in a list is taken more often. */
const USES: readonly Use[] = [
  { on: /table$/, where: /chess|game/i, things: ['chess-set'], free: 0.6, each: 2, bare: true, most: 1 },
  { on: /^worktop$/, where: /laundry|scullery|utility|mud/i, things: ['towel-stack', 'canister-trio', 'aloe-pot', 'tea-towel', 'bread-bin'], free: 0.75, each: 0.95, back: true },
  { on: /^worktop$/, where: /bar|game|den|wine|cellar|lounge/i, things: ['wine-for-two', 'water-set', 'oil-pair', 'fruit-bowl', 'plate-stack', 'vase'], free: 0.75, each: 0.8, back: true },
  { on: /^worktop$/, things: ['utensil-crock', 'kettle-and-mug', 'cutting-board-set', 'canister-trio', 'fruit-bowl', 'bread-bin', 'oil-pair', 'herb-pots', 'toaster', 'plate-stack', 'coffee-maker', 'tea-towel'], free: 0.75, each: 0.85, back: true },
  { on: /^(breakfast-bar|kitchen-island|bar-table)$/, where: /bar|wine|cellar|terrace|lounge/i, things: ['wine-for-two', 'fruit-bowl', 'water-set'], free: 0.55, each: 0.9 },
  { on: /^(breakfast-bar|kitchen-island|bar-table|kitchen-cart)$/, things: ['fruit-bowl', 'post-pile', 'cutting-board-set', 'flower-jug', 'water-set', 'plate-stack', 'coffee-for-two', 'herb-pots'], free: 0.75, each: 0.85 },
  { on: /^bistro-table$/, things: ['coffee-for-two', 'wine-for-two', 'flower-jug'], free: 0.5, each: 1, bare: true, most: 1 },
  { on: /(dining|farmhouse|trestle)-table$/, things: ['flower-jug', 'fruit-bowl', 'candle-trio', 'centerpiece', 'water-set'], free: 0.95, each: 0.9 },
  { on: /^kids-table$/, things: ['crayon-set'], free: 0.5, each: 1, bare: true, most: 1 },
  { on: /^(coffee-table|round-coffee-table|trunk-coffee-table|octagonal-table)$/, things: ['tray-vignette', 'book-stack', 'ceramic-bowl', 'flower-jug', 'succulent-tray', 'coffee-for-two', 'candle-set'], free: 0.55, each: 0.6, bare: true, most: 2 },
  { on: /^(side-table|nesting-tables|drum-table|drum-nightstand|bedside-table|nightstand|bedside-cabinet)$/, things: ['side-set', 'book-stack', 'ceramic-bowl', 'candle-set', 'succulent-tray'], free: 0.3, each: 1, bare: true, most: 1 },
  { on: /dresser$|^chest-of-drawers$/, where: /kid|nursery|boy|girl|child|play/i, things: ['teddy-bear', 'book-stack', 'towel-stack', 'building-blocks'], free: 0.6, each: 0.65 },
  { on: /dresser$|^chest-of-drawers$/, things: ['dresser-set', 'vase', 'book-stack', 'candle-trio', 'jade-plant', 'sculpture'], free: 0.6, each: 0.65 },
  { on: /^(cube-storage|low-bookshelf)$/, where: /kid|nursery|boy|girl|child|play/i, things: ['building-blocks', 'book-stack', 'teddy-bear', 'succulent-tray'], free: 0.6, each: 0.95, bare: true },
  { on: /^(cube-storage|low-bookshelf)$/, where: /garage|store$|carport|cellar/i, things: [], free: 9, each: 9 },
  { on: /^(cube-storage|low-bookshelf)$/, where: /mud|laundry|utility|closet|dressing|wardrobe|entry|hall/i, things: ['towel-stack', 'post-pile', 'book-stack', 'jade-plant', 'ceramic-bowl'], free: 0.6, each: 1.1, bare: true },
  { on: /^(cube-storage|low-bookshelf)$/, things: POTS, free: 0.6, each: 0.95, bare: true },
  { on: /^(sideboard|console-table|demilune-console|shoe-cabinet)$/, where: /mud|entry|hall|foyer|vestibule|porch/i, things: ['post-pile', 'vase', 'ceramic-bowl', 'table-clock', 'succulent-tray', 'jade-plant'], free: 0.7, each: 0.75 },
  { on: /^(sideboard|console-table|demilune-console|media-credenza|sofa-table)$/, things: POTS, free: 0.7, each: 0.75 },
];
/** All that a table of a neighbor's flat, seen through a window or from high above, is laid with. */
const PASSED: Use = { on: /(coffee|dining|farmhouse)-table$|^(kitchen-island|breakfast-bar|writing-desk)$/, things: ['ceramic-bowl', 'book-stack', 'candle-set'], free: 0.4, each: 1, bare: true, most: 1 };
/** What says the same twice in one room. */
const KIN: Record<string, string> = { 'kettle-and-mug': 'kettle', 'ceramic-bowl': 'fruit-bowl', centerpiece: 'fruit-bowl', 'cutting-board-set': 'fruit-bowl', 'flower-jug': 'vase', bouquet: 'vase', 'candle-set': 'candles', 'candle-trio': 'candles', candelabra: 'candles', 'terrarium': 'succulent-tray', 'fern': 'jade-plant', 'aloe-pot': 'jade-plant' };
const kinOf = (type: string): string => KIN[type] ?? type;
/** Metres the Core keeps free on both sides of a row and at least all around, how near two of a kind may be, and the height above a floor at which people look down on a top. */
const AIR = 0.17, NEAR = 0.08, APART = 3.2, LEVEL: Vec2 = [0.3, 1.35];
/** What stays below a television that hangs over it. */
const LOW = 0.15;
/** Height of the grates of a stove. */
const GRATE = 0.918;

const mountOf = (type: string): string => PIECES[type]?.mount ?? 'floor';
/** What stands on a piece, and where each begins and ends along it. */
export function laden(s: Settler, host: Standing, top: number): { o: Standing; from: number; to: number }[] {
  const [w, , d] = host.size, { spot } = host;
  return s.standing.flatMap((o) => {
    const { min, max } = o.box;
    if (o === host || mountOf(o.type) !== 'top' || o.type === 'worktop' || min[1] < top - 0.03 || min[1] > top + 0.2) return [];
    const [u, v] = spot.from([(min[0] + max[0]) / 2, (min[2] + max[2]) / 2]), x = (max[0] - min[0]) / 2, z = (max[2] - min[2]) / 2, wide = Math.abs(spot.right[0]) * x + Math.abs(spot.right[1]) * z, deep = Math.abs(spot.ahead[0]) * x + Math.abs(spot.ahead[1]) * z, air = o.type === 'companion-core' ? AIR : 0;
    return Math.abs(u) < w / 2 + wide - 0.02 && Math.abs(v) < d / 2 + deep - 0.02 ? [{ o, from: u - wide - air, to: u + wide + air }] : [];
  }).sort((p, q) => p.from - q.from);
}
/** Where an island `w` wide has its hob and its sink, along it. */
const cooking = (w: number): { from: number; to: number }[] => { const hob = -Math.min(0.4, w * 0.2), sink = Math.min(0.45, w * 0.22); return [{ from: hob - 0.36, to: hob + 0.36 }, { from: sink - 0.24, to: sink + 0.24 }]; };
/** The height most of a piece's top has. */
export function topOf(s: Settler, { type, room, spot, size: [w, h, d], box }: Standing): number | null {
  const about = Math.min(box.min[1] + (type === 'standing-desk' && h > RISES.standing ? RISES.standing : h), box.max[1]);
  const heights = [-0.4, -0.2, 0, 0.2, 0.4].flatMap((u) => [-0.32, 0, 0.32].flatMap((v) => s.rest(room, spot.moved(u * w, v * d), [[0, 0]], 0.01, about, { up: 0.05, down: 0.2, roam: 0 })?.y ?? []));
  return consensus(heights, 0.004, about)?.value ?? null;
}

/** Sets a thing down whole and clear of everything, within `roam` metres of a spot. */
export function lay(s: Settler, room: HouseRoom, type: string, at: Spot, top: number, seed: string, roam: number, more: Partial<Listed> = {}): Standing | null {
  const item: Listed = { ...more, type, at: at.at }, size = sizeOf(item, PIECES[type]!), [w, h, d] = size, foot = s.footOf(room, item, seed), core = s.standing.find((o) => o.type === 'companion-core' && o.room === room);
  const papers = s.standing.filter((o) => o.room === room && mountOf(o.type) === 'top' && Math.abs(o.box.min[1] - top) < 0.012 && o.box.max[1] - o.box.min[1] < 0.035);
  /** Whether something is in its way, with so much air around it, or it comes too near the Core, or would lie on a paper. */
  const crowded = (spot: Spot, y: number, air: number): boolean => (core !== undefined && meet(spot.box(w, d, y, y + h), core.box, -NEAR)) || papers.some((o) => meet(spot.box(w, d, -99, 99), o.box, 0.004)) || s.struck(room, spot, w + air, d + air, y + 0.008, y + h, true);
  const found = s.rest(room, at, foot, 0.02, top, { up: 0.03, down: 0.03, roam, crowd: (spot, y) => (crowded(spot, y, 0.025) ? 1.2 : 0) });
  if (!found || found.held < foot.length || Math.abs(found.y - top) > 0.006 || crowded(found.spot, found.y, 0)) return null;
  return s.put(room, item, found.spot, found.y, seed);
}

/** A desk that shows no sign of work gets a notebook, a pen and something to drink, on the side its Core or its lamp leaves free. */
function work(s: Settler, host: Standing, top: number, random: () => number): void {
  const [w, , d] = host.size, on = laden(s, host, top), [tw, , td] = PIECES['desk-things']!.size, x = w / 2 - tw / 2 - 0.04, z = Math.min(0.1, d / 2 - td / 2 - 0.03);
  if (on.some(({ o }) => /desk-set|paper|drawing|side-set/.test(o.type))) return;
  const middle = on.some(({ o }) => /monitor|laptop|core/.test(o.type)) ? [] : [0], sides = [...middle, -x, -x + 0.07, x, x - 0.07, x - 0.14];
  const laid = sides.some((u) => lay(s, host.room, 'desk-things', new Spot(host.spot.to(u, z), host.spot.turn), top, `${host.seed}:work`, 0.06, { variant: Math.floor(random() * 3) }));
  if (!laid) for (const u of [-1, 1]) if (lay(s, host.room, 'desk-cup', new Spot(host.spot.to(u * (w / 2 - 0.11), -d / 2 + 0.13), host.spot.turn), top, `${host.seed}:cup`, 0.1)) break;
  if (on.length === 0) lay(s, host.room, 'book-stack', new Spot(host.spot.to((random() < 0.5 ? -1 : 1) * (w / 2 - 0.2), -d / 2 + 0.15), host.spot.turn + 8), top, `${host.seed}:books`, 0.1);
}

/** Now and then a pan is left on a stove, on one of the burners in front, its handle turned aside. */
function stove(s: Settler, { room, spot, size: [w, , d], box, seed }: Standing): void {
  const random = seeded(hashOf(`${seed}:pan`)), [pw, ph, pd] = PIECES['pan-on-hob']!.size, side = random() < 0.5 ? -1 : 1, top = box.min[1] + GRATE, turn = side * (16 + random() * 22), at = spot.moved(side * w * 0.3, d * 0.19);
  if (random() > 0.6 || w > 1.3 || s.standing.some((o) => o.room === room && mountOf(o.type) === 'top' && meet(o.box, spot.box(w, d, top - 0.03, top + 0.3)))) return;
  // The middle of the pan is over the burner, not the middle of pan and handle.
  const lies = new Spot(at.at, spot.turn + (side > 0 ? turn : 180 + turn)).moved(0.09, 0);
  if (!s.struck(room, lies, pw * 0.8, pd * 0.8, top + 0.012, top + ph, true)) s.put(room, { type: 'pan-on-hob', at: lies.at, rot: lies.turn }, lies, top, `${seed}:pan`);
}

/** Lays small things on tops that the house file leaves bare: where people live, a worktop, a table or a sideboard is seldom empty. Those whose seeds are in `leave` stay as they are. */
export function dress(s: Settler, leave: ReadonlySet<string> = new Set()): void {
  for (const host of s.standing.filter((o) => o.type === 'range' && o.room.indoor && whoseIs(o.room.spec) !== 'others')) stove(s, host);
  for (const host of s.standing.filter((o) => !leave.has(o.seed) && (mountOf(o.type) === 'floor' || o.type === 'worktop') && !o.room.zone.startsWith('yard-'))) {
    const { room, type, seed, spot, size: [w, , d] } = host, passed = whoseIs(room.spec) === 'others', use = (passed ? [PASSED] : USES).find((q) => q.on.test(type) && (!q.where || q.where.test(room.name))), desk = !passed && /^(core|writing|standing)-desk$/.test(type), top = use || desk ? topOf(s, host) : null;
    if (top === null || top - room.floor < LEVEL[0] || top - room.floor > LEVEL[1]) continue;
    const random = seeded(hashOf(`${seed}:laid`));
    if (!use) { work(s, host, top, random); continue; }
    const on: { from: number; to: number }[] = [...laden(s, host, top), ...(type === 'kitchen-island' ? cooking(w) : [])].sort((p, q) => p.from - q.from);
    if (use.bare && on.length > 0) continue;
    const under = s.standing.some((o) => o.type === 'wall-tv' && o.room === room && Math.abs(spot.from(o.spot.at)[0]) < (w + o.size[0]) / 2 && Math.abs(spot.from(o.spot.at)[1]) < 0.6), edge = Math.min(0.05, w * 0.04), order = use.things.map((thing, i) => ({ thing, k: random() + i * 0.08 })).sort((p, q) => p.k - q.k).map((q) => q.thing);
    let from = -w / 2 + edge, count = 0;
    for (const { from: start, to } of [...on, { from: w / 2 - edge, to: Infinity }]) {
      const long = start - from, n = long < (type === 'kitchen-island' ? 0.24 : use.free) ? 0 : Math.min((use.most ?? 9) - count, Math.max(1, Math.round(long / use.each)));
      for (let i = 0; i < n; i++) {
        const u = from + long * (i + 0.5) / n + (random() - 0.5) * Math.min(0.12, long / n * 0.2), slot = long / n;
        for (const thing of order) {
          const [tw, th, td] = PIECES[thing]!.size;
          if (tw > slot - 0.05 || td > d - 0.03 || (under && th > LOW) || s.standing.some((o) => o.room === room && (o.type === thing || (kinOf(o.type) === kinOf(thing) && Math.hypot(...spot.from(o.spot.at)) < APART && mountOf(o.type) === 'top')))) continue;
          const v = use.back ? -d / 2 + td / 2 + 0.05 : (random() - 0.5) * Math.max(0, Math.min(0.2, d - td - 0.16)), turn = spot.turn + (use.back ? 0 : random() < 0.5 ? 180 : 0) * (d > 0.6 ? 1 : 0) + (random() - 0.5) * 14;
          if (lay(s, room, thing, new Spot(spot.to(u, v), turn), top, `${seed}:laid:${count}`, Math.min(0.3, slot / 2 - tw / 2 + 0.06))) { count++; break; }
        }
      }
      from = Math.max(from, to);
    }
  }
}


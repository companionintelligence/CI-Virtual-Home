import type { Brush, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { distanceToOutline, insideOutline } from '../../../landscape/outline';
import type { BoatHouse, Jetty } from '../../parts';
import { blend, woodFinish } from '../../surfaces';
import { float } from '../boat';
import type { Entry, Garden } from '../garden';
import { stand } from '../paving';
import { gap, mix, slab, toward } from '../shapes';
import { bar, withHouse } from '../structures';
import type { Water } from '../water';
import type { World } from '../world';
import { buildCover } from './cover';
import { buildHighBridge } from './crossing';
import { buildSailboat } from './riverside';
import { buildBoat, HEMP, RUBBER, tyre } from './craft';
import { buildFerry, buildLandingStage, buildLockGate, buildMoored } from './haven';
import { alongLine, boarded, framed, LOOSE, mixed, pierced, type Cut } from './kit';

/** What a part needs to know of the water: how high it lies at a place, or null on land, and where the bed is. */
interface Lake { at(x: number, z: number): number | null; bed(x: number, z: number): number }
const BUILDERS: Readonly<Record<string, (g: Garden, entry: Entry, lake: Lake) => void>> = { jetty: buildJetty, 'boat-house': buildBoatHouse, sailboat: (g, entry, lake) => buildSailboat(g, entry, lake.at(...entry.item.at!)),
  boat: (g, entry, lake) => buildBoat(g, entry, lake.at(...entry.item.at!)), ferry: (g, entry, lake) => buildFerry(g, entry, lake.at(...entry.item.at!)), moored: buildMoored, 'landing-stage': buildLandingStage, 'lock-gate': buildLockGate, 'high-bridge': buildHighBridge };
export const isAfloat = (type: string): boolean => Object.hasOwn(BUILDERS, type);

/** Landing stages and boat houses, once the land knows where its water lies. */
export function buildWaterside(world: World, waters: readonly Water[]): void {
  const { g } = world, pond = (x: number, z: number): Water | undefined => waters.find((w) => insideOutline(w.outline, x, z));
  const lake: Lake = { at: (x, z) => world.waterAt(x, z) ?? pond(x, z)?.surface ?? null, bed: (x, z) => { const p = pond(x, z); return p ? p.surface - 0.9 : world.ground(x, z); } };
  for (const entry of g.entries) if (isAfloat(entry.item.type)) try { withHouse(g, entry.item, () => BUILDERS[entry.item.type]!(g, entry, lake)); } catch (error) { g.problem(`${entry.item.type} ${entry.i} cannot be built: ${error instanceof Error ? error.message : String(error)}`); }
}

/** Takes the reeds and grasses of a shore away again where they would grow through a stage, a boat house or a bridge. */
export function clearWaterside({ entries, hard, house }: Garden): void {
  // Nothing grows in the way of a crane.
  for (const { item } of entries) if (item.type === 'dock-crane' && item.at) { const [x, z] = item.at, r = 0.3 * (item.h ?? 24), clear = house.plants.filter((p) => Math.hypot(p.x - x, p.z - z) > r); house.plants.splice(0, house.plants.length, ...clear); }
  const ids = new Set(entries.filter(({ item }) => isAfloat(item.type) || item.type === 'footbridge').map(({ i }) => i)), built = hard.filter((h) => ids.has(h.i)).map((h) => h.outline);
  if (built.length === 0) return;
  const free = house.plants.filter((p) => !built.some((o) => insideOutline(o, p.x, p.z) || distanceToOutline(o, p.x, p.z) < 0.12));
  house.plants.splice(0, house.plants.length, ...free);
}

const BOARD = 0.036, GREY = '#94836c', PILE = '#5d5143';
/** Boards across a stretch of deck from x0 to x1, on beams that show at its edges. */
function deckOf(g: Garden, tone: () => Brush, beam: Brush, x0: number, x1: number, half: number, y: number): void {
  const { b } = g, n = Math.max(1, Math.round((x1 - x0) / 0.145));
  for (let k = 0; k < n; k++) b.box(tone(), [mix(x0, x1, k / n) + 0.003, y - BOARD, -half], [mix(x0, x1, (k + 1) / n) - 0.003, y, half], { ...LOOSE, bevel: 0.004, upright: true });
  for (const z of [-half + 0.07, 0, half - 0.07]) b.box(beam, [x0 + 0.02, y - BOARD - 0.17, z - 0.035], [x1 - 0.02, y - BOARD - 0.001, z + 0.035], { bevel: 0.004, occlude: false });
  b.occluder([x0, y - BOARD - 0.05, -half], [x1, y - 0.004, half]);
}
/** A driven pile, weathered pale at its cut top and dark where the water keeps it wet. */
function pile(g: Garden, zone: string, color: string, x: number, z: number, top: number, foot: number, water: number | null, r = 0.09): void {
  const { b } = g, wood = b.batch(zone, { finish: woodFinish(color), color }), line = water === null ? foot : Math.min(top - 0.02, water + 0.16);
  b.cylinder(wood, [x, line, z], [x, top, z], r, { segments: b.segments(14, 8), bevel: 0.008 });
  if (line > foot) b.cylinder(b.batch(zone, { finish: woodFinish(color), color: blend(color, '#1a211b', 0.6) }), [x, foot, z], [x, line, z], r + 0.002, { segments: b.segments(14, 8), bevel: 0 });
}

/** The boards of a landing stage lie a step over the bank it starts from; on a level lot that is the lot. */
const overBank = (g: Garden, [x, z]: Vec2): number => (g.house.land ? g.standAt(x, z) : g.grade) + 0.16;

function buildJetty(g: Garden, { item, i }: Entry, lake: Lake): void {
  const { b, house } = g, { from, to, w = 1.8, head, color = GREY, piles = PILE, ladder = true, ropes = false, tyres = false, boat, boatColor = '#4f6a6b' } = item as unknown as Jetty, long = gap(from, to), mid = toward(from, to, 0.5), zone = house.yardAt(mid[0], mid[1]), random = g.random(i, 'jetty'), turn = alongLine(from, to);
  const end = lake.at(...toward(from, to, 0.98));
  if (long < 2) { g.problem(`jetty ${i} is ${long.toFixed(1)} m long`); return; }
  if (end === null) { g.problem(`jetty ${i} ends on land`); return; }
  const y = item.y === undefined ? overBank(g, from) : g.up(item.y), tone = mixed(b, zone, { finish: 'decking', color }, random, 0.12), beam = b.batch(zone, { finish: woodFinish(piles), color: piles }), half = w / 2, back = head ? long - head.d : long, wide = head ? head.w / 2 : half;
  const local = (x: number, z: number): Vec2 => { const p = toward(from, to, x / long), n: Vec2 = [-(to[1] - from[1]) / long, (to[0] - from[0]) / long]; return [p[0] + n[0] * z, p[1] + n[1] * z]; };
  const strip = (x0: number, x1: number, h: number): Vec2[] => [local(x0, h), local(x1, h), local(x1, -h), local(x0, -h)];
  const iron = b.batch(zone, { finish: 'blackMetal', color: '#3b3d3e' }), zinc = b.batch(zone, { finish: 'brushedSteel', color: '#a3a8aa' }), tall: Vec3[][] = [[], []];
  b.place([from[0], 0, from[1]], turn, () => {
    deckOf(g, tone, beam, 0, back, half, y);
    if (head) deckOf(g, tone, beam, back, long, wide, y);
    // Pairs of piles with a beam across, closer than a step over the water and set into the bank on land.
    const count = Math.max(1, Math.round(back / 2.5)), bents: [x: number, h: number][] = [...Array.from({ length: head ? count : count + 1 }, (_, k): [number, number] => [mix(0.25, back - 0.2, k / count), half]), ...(head ? [[back + 0.2, wide], [long - 0.2, wide]] as [number, number][] : [])];
    bents.forEach(([x, h], k) => {
      const water = lake.at(...local(x, 0)), high = water !== null && (k % 2 === 0 || h > half || k === bents.length - 1);
      b.box(beam, [x - 0.05, y - BOARD - 0.33, -h + 0.02], [x + 0.05, y - BOARD - 0.171, h - 0.02], { bevel: 0.004, occlude: false });
      for (const s of [-1, 1]) {
        // Tall ones stand outside the boards, for a hand and a rope.
        const z = s * (high ? h + 0.075 : h - 0.12), p = local(x, z), foot = Math.min(lake.bed(...p), y - 0.4) - 0.4, top = high ? y + 0.82 : y - BOARD - 0.002;
        pile(g, zone, piles, x, z, top, foot, water);
        if (!high) continue;
        b.cylinder(iron, [x, top - 0.13, z], [x, top - 0.1, z], 0.094, { segments: 14, bevel: 0.002 });
        b.collider([x - 0.09, y, z - 0.09], [x + 0.09, top, z + 0.09]);
        if (h === half) tall[s < 0 ? 0 : 1]!.push([x, top - 0.2, z]);
        if (tyres && water !== null) { const rubber = b.batch(zone, RUBBER), out = z + s * 0.17, low = Math.min(y - 0.38, water + 0.42); tyre(b, rubber, [x, low, out], 0.29, 0.16, 18); b.tube(b.batch(zone, HEMP, 'surface', false), [[x, low + 0.2, out], [x, y + 0.2, z + s * 0.098], [x, y + 0.24, z]], 0.01, { segments: 5 }); }
      }
      if (h > half) for (const z of [-half, half]) if (h - half > 1.2) pile(g, zone, piles, x, z, y - BOARD - 0.33, Math.min(lake.bed(...local(x, z)), y - 0.4) - 0.4, water);
    });
    if (ropes) { const hemp = b.batch(zone, { finish: 'linen', color: '#b7a27a' }, 'surface', false); for (const row of tall) for (let k = 0; k + 1 < row.length; k++) { const p = row[k]!, q = row[k + 1]!; b.tube(hemp, Array.from({ length: 13 }, (_, j): Vec3 => { const t = j / 12; return [mix(p[0], q[0], t), p[1] - 0.24 * 4 * t * (1 - t) * Math.min(1, (q[0] - p[0]) / 4), p[2]]; }), 0.014, { segments: 6 }); } }
    for (const s of [-1, 1]) b.place([long - (head ? head.d / 2 : 0.9), y, s * (wide - 0.1)], 0, () => { b.box(iron, [-0.04, 0, -0.025], [0.04, 0.045, 0.025], { ...LOOSE, bevel: 0.004 }); b.tube(iron, [[-0.13, 0.066, 0], [-0.06, 0.055, 0], [0.06, 0.055, 0], [0.13, 0.066, 0]], 0.014, { segments: 7, smooth: 2 }); });
    if (ladder) {
      const z = -wide + 0.55, low = Math.max(lake.bed(...local(long, 0)) + 0.1, end - 0.95);
      // Its handrails rise out of the boards and bend over the edge.
      const hoop = Array.from({ length: 11 }, (_, k): Vec2 => { const t = Math.PI * k / 10; return [long - 0.17 - 0.25 * Math.cos(t), y + 0.55 + 0.25 * Math.sin(t)]; });
      for (const s of [-0.21, 0.21]) b.tube(zinc, [[long - 0.42, y - 0.001], ...hoop, [long + 0.08, low]].map(([x, v]): Vec3 => [x!, v!, z + s]), 0.019, { segments: 9 });
      for (let v = y - 0.16; v > low + 0.05; v -= 0.27) b.box(zinc, [long + 0.045, v - 0.012, z - 0.21], [long + 0.115, v + 0.012, z + 0.21], { ...LOOSE, bevel: 0.004 });
    }
  });
  stand(g, { outline: strip(0, back, half), holes: [] }, y, 0.25);
  if (head) stand(g, { outline: strip(back, long, wide), holes: [] }, y, 0.25);
  g.take('deck', strip(0, back, half), i);
  if (head) g.take('deck', strip(back, long, wide), i);
  if (!boat) return;
  const s = boat === 'right' ? 1 : -1, length = 3.6, x = Math.max(length / 2 + 0.3, back - length / 2 - 0.35), at = local(x, s * (half + 0.28 + 0.66)), water = lake.at(...at), bow = local(x + length / 2 - 0.25, s * (half + 0.28 + 0.66));
  if (water === null) { g.problem(`the boat of jetty ${i} lies on land`); return; }
  float(g, { i, at, turn: turn + 1.5 * s, length, beam: 1.28, color: boatColor, seats: [-0.95, 0.1, 1].map((v) => ({ at: v, color: '#a98a62' })) }, water);
  // A slack line holds it to a cleat.
  const cleat = local(x + length / 2 - 0.1, s * (half - 0.1));
  b.tube(b.batch(zone, { finish: 'linen', color: '#c9b992' }, 'surface', false), Array.from({ length: 9 }, (_, k): Vec3 => { const t = k / 8; return [mix(bow[0], cleat[0], t), mix(water + 0.42, y + 0.03, t) - 0.1 * 4 * t * (1 - t), mix(bow[1], cleat[1], t)]; }), 0.009, { segments: 5 });
}

function buildBoatHouse(g: Garden, { item, i }: Entry, lake: Lake): void {
  const { b, house } = g, { at, rot = 0, w = 4.8, d = 7, h = 2.3, pitch = 40, color = '#7d3b2e', trim = '#ece6d8', finish = 'shingle', roofColor, boat = true, boatColor = '#d8d2c0' } = item as unknown as BoatHouse, zone = house.yardAt(at[0], at[1]), random = g.random(i, 'boathouse'), turn = rot - 90, half = w / 2, far = d / 2;
  const a = turn * Math.PI / 180, local = (x: number, z: number): Vec2 => [at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a)], y = item.y === undefined ? overBank(g, local(-far - 0.3, 0)) : g.up(item.y), water = lake.at(...local(far - 0.3, 0)) ?? null;
  if (water === null) { g.problem(`boat-house ${i} has no water at its front`); return; }
  if (w < 3.6 || d < 5) { g.problem(`boat-house ${i} is too small for a boat: ${w} by ${d} m`); return; }
  const T = 0.09, walk = 0.95, slip = half - T - walk, back = -far + T + 1.5, board = b.batch(zone, boarded(color)), white = b.batch(zone, boarded(trim)), inside = b.batch(zone, { finish: 'plywood', color: '#a98d66' }), stud = b.batch(zone, { finish: woodFinish('#8f7450'), color: '#8f7450' }), tone = mixed(b, zone, { finish: 'decking', color: GREY }, random, 0.12), beam = b.batch(zone, { finish: woodFinish(PILE), color: PILE });
  const eave = y + h, tan = Math.tan(pitch * Math.PI / 180), ridge = eave + half * tan, low = y - 0.3, rise = y - Math.min(house.land ? y - 0.16 : g.grade, lake.bed(...local(-far - 0.5, 0)));
  b.place([at[0], 0, at[1]], turn, () => {
    // Walkways on three sides of the water inside.
    deckOf(g, tone, beam, -far + T, back, half - T, y);
    for (const s of [-1, 1]) b.place([0, 0, s * (half - T - walk / 2)], 0, () => deckOf(g, tone, beam, back, far, walk / 2, y));
    for (const x of [-far + 0.2, mix(-far, far, 0.36), mix(-far, far, 0.7), far - 0.12]) for (const z of [-half + 0.1, half - 0.1, ...(x > back ? [-slip - 0.1, slip + 0.1] : [])]) pile(g, zone, PILE, x, z, y - BOARD - 0.171, Math.min(lake.bed(...local(x, z)), y - 0.4) - 0.4, lake.at(...local(x, z)));
    const wall = (x: number, z: number, way: number, long: number, cuts: readonly Cut[]): void => b.place([x, 0, z], way, () => {
      pierced(b, board, long, low, eave, T, cuts, { reveal: white, inside });
      // Battens over the joints of its boards, studs inside.
      const free = (u: number, r: number): [number, number][] => { const c = cuts.find((q) => Math.abs(u - q.at) < q.w / 2 + r); return c ? [[low, c.sill - (c.sill > low + 0.4 ? 0.09 : 0)], [c.head + 0.09, eave]] : [[low, eave]]; };
      for (let k = 1, n = Math.round(long / 0.28); k < n; k++) for (const [p, q] of free(long * k / n, 0.1)) if (q - p > 0.05) b.box(board, [long * k / n - 0.018, p, T / 2 - 0.001], [long * k / n + 0.018, q, T / 2 + 0.018], { ...LOOSE, skip: ['N', 'T'], bevel: 0.002, upright: true });
      for (let k = 0, n = Math.round(long / 0.62); k <= n; k++) for (const [p, q] of free(mix(0.03, long - 0.03, k / n), 0.03)) if (q - Math.max(p, y) > 0.05) b.box(stud, [mix(0.03, long - 0.03, k / n) - 0.022, Math.max(p, y), -T / 2 - 0.085], [mix(0.03, long - 0.03, k / n) + 0.022, q, -T / 2 + 0.001], { ...LOOSE, skip: ['S', 'T', 'B'], upright: true });
      for (const c of cuts) {
        const x0 = c.at - c.w / 2, x1 = c.at + c.w / 2, over = c.sill;
        for (const [p, q] of [[[x0 - 0.085, over - (c.sill > low + 0.4 ? 0.085 : 0)], [x0, c.head + 0.085]], [[x1, over - (c.sill > low + 0.4 ? 0.085 : 0)], [x1 + 0.085, c.head + 0.085]], [[x0, c.head], [x1, c.head + 0.085]], ...(c.sill > low + 0.4 ? [[[x0, c.sill - 0.085], [x1, c.sill]] as [Vec2, Vec2]] : [])] as [Vec2, Vec2][]) b.box(white, [p[0], p[1], T / 2 - 0.001], [q[0], q[1], T / 2 + 0.024], { ...LOOSE, skip: ['N'], bevel: 0.003 });
        if (c.sill <= low + 0.4) continue;
        // A small window of four panes.
        b.quad(b.batch(zone, { finish: 'gloss', color: '#131b18' }, 'glass', false), [x0, c.sill, 0], [c.w, 0, 0], [0, c.head - c.sill, 0], LOOSE);
        for (const [p, q] of [[[x0, c.sill], [x0 + 0.04, c.head]], [[x1 - 0.04, c.sill], [x1, c.head]], [[x0, c.sill], [x1, c.sill + 0.04]], [[x0, c.head - 0.04], [x1, c.head]], [[c.at - 0.011, c.sill], [c.at + 0.011, c.head]], [[x0, (c.sill + c.head) / 2 - 0.011], [x1, (c.sill + c.head) / 2 + 0.011]]] as [Vec2, Vec2][]) b.box(white, [p[0], p[1], -0.022], [q[0], q[1], 0.022], { ...LOOSE, bevel: 0.002 });
      }
    });
    const pane = (u: number): { at: number; w: number; sill: number; head: number } => ({ at: u, w: 0.8, sill: y + 1.15, head: y + 1.95 }), door = { at: half, w: 0.95, sill: y, head: y + 2.03 };
    wall(-far, half - T / 2, 0, d, [pane(d * 0.3), pane(d * 0.66)]);
    wall(far, -half + T / 2, 180, d, [pane(d * 0.34), pane(d * 0.7)]);
    wall(-far + T / 2, -half, -90, w, [{ ...door, sill: low, head: door.head }]);
    // The front is open between two posts, under a boarded gable.
    for (const z of [-half + 0.09, half - 0.09]) { b.box(white, [far - 0.18, low, z - 0.09], [far, eave, z + 0.09], { bevel: 0.006, upright: true }); b.collider([far - 0.18, y, z - 0.09], [far, eave, z + 0.09]); }
    b.box(white, [far - 0.17, eave - 0.24, -half + 0.18], [far - 0.01, eave, half - 0.18], { ...LOOSE, bevel: 0.005 });
    for (const [x, out] of [[far - 0.05, 1], [-far + T / 2, -1]] as const) {
      const tri = (o: number): Vec3[] => [[x + o, eave, half], [x + o, eave, -half], [x + o, ridge, 0]];
      b.polygon(board, out > 0 ? tri(0.045) : tri(-T / 2).reverse(), {}); b.polygon(inside, out > 0 ? tri(-0.045).reverse() : tri(T / 2), {});
      b.occluder([x - 0.03, eave, -half * 0.5], [x + 0.03, eave + (ridge - eave) * 0.5, half * 0.5]);
      for (let k = 1, n = Math.round(w / 0.28); k < n; k++) { const z = -half + w * k / n, top = ridge - Math.abs(z) * tan - 0.06; if (top > eave + 0.1) { const face = x + out * (out > 0 ? 0.045 : T / 2); b.box(board, [Math.min(face - out * 0.001, face + out * 0.018), eave, z - 0.018], [Math.max(face - out * 0.001, face + out * 0.018), top, z + 0.018], { ...LOOSE, bevel: 0.002, upright: true }); } }
    }
    for (const x of [-far, far]) for (const s of [-1, 1]) if (x < 0) b.box(white, [x - 0.022, low, s * half - (s > 0 ? 0.09 : 0.022)], [x + 0.09, eave, s * half + (s > 0 ? 0.022 : 0.09)], { ...LOOSE, bevel: 0.004, upright: true });
    const over = 0.32, line: Vec2[] = [[-half - over, eave - over * tan + 0.05], [0, ridge + 0.05], [half + over, eave - over * tan + 0.05]];
    buildCover(house, zone, { line, x0: -far - 0.3, x1: far + 0.45, thick: 0.1, finish, color: roofColor, frame: trim, rafter: '#8f7450', gutter: 'none' }, random);
    // Ties from wall to wall keep it from spreading.
    for (const x of [mix(-far, far, 0.33), mix(-far, far, 0.66)]) bar(b, stud, [x, eave - 0.06, -half + T], [x, eave - 0.06, half - T], 0.07, 0.14);
    // A step before it where the bank falls away.
    if (rise > 0.12) deckOf(g, tone, beam, -far - 0.42, -far - 0.03, 0.6, y - rise / 2);
    // The door in the back stands open, flat against the wall outside.
    b.place([-far - 0.05, y, door.w / 2 + 0.09], -90, () => {
      const n = 7, plank = b.batch(zone, boarded(trim));
      for (let k = 0; k < n; k++) b.box(plank, [door.w * k / n + 0.002, 0.03, -0.014], [door.w * (k + 1) / n - 0.002, 2, 0.014], { ...LOOSE, bevel: 0.003, upright: true });
      for (const v of [0.35, 1.65]) { b.box(plank, [0.05, v - 0.06, -0.036], [door.w - 0.05, v + 0.06, -0.014], { ...LOOSE, bevel: 0.003 }); b.box(b.batch(zone, framed('#2b2d2e')), [-0.03, v - 0.02, -0.042], [door.w * 0.6, v + 0.02, -0.036], LOOSE); }
    });
  });
  const strip = (x0: number, x1: number, z0: number, z1: number): Vec2[] => [local(x0, z1), local(x1, z1), local(x1, z0), local(x0, z0)];
  for (const s of [strip(-far, back, -half + T, half - T), strip(back, far, -half + T, -slip), strip(back, far, slip, half - T)]) stand(g, { outline: s, holes: [] }, y, 0.25);
  if (rise > 0.12) stand(g, { outline: strip(-far - 0.42, -far + T, -0.6, 0.6), holes: [] }, y - rise / 2, 0.25);
  g.take('deck', slab([at[0], at[1]], d + 0.6, w + 0.5, turn), i);
  if (boat && lake.at(...local(0.4, 0)) !== null) float(g, { i, at: local(Math.min(0.9, far - 2.2), 0.08), turn: turn + 1, length: Math.min(4.2, d - 2.4), beam: Math.min(1.4, 2 * slip - 0.5), color: boatColor, seats: [-0.95, 0.1, 1].map((v) => ({ at: v, color: '#a98a62' })) }, water);
}

import type { Brush, MeshBuilder, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { Rect } from '../../schema/HomeSpec';
import type { House } from '../context';
import { buildPlatform, buildSteps, clearOf, footOf, under, type Deck } from '../features/platform';
import { porchesOf } from '../features/porch';
import { WALL_OUT } from '../metric';
import { part } from '../shell/joinery';
import { railLook } from '../stairs/looks';
import { buildRail } from '../stairs/rails';
import { blend, claddingSurface, lightnessOf, woodFinish } from '../surfaces';
import type { Stoop } from '../types';
import { FACING, OUTWARD, lengthwise, wallPoint, type WallHole } from '../walls';
import type { Front } from './front';

/** A landing before a door, in plan: `deep` metres out from the wall's line. */
interface Landing { door: WallHole; w: number; deep: number; /** Its top. */ y: number; deck: Deck; brick: string | null; rail: Stoop['rail']; /** Height of the ground its steps come down to. */ base: number }

/** What one stands on before a door at a distance from the wall, or null where nothing lies there yet. */
function floorAt(house: House, door: WallHole, out: number): number | null {
  const [x, , z] = wallPoint(door.run, door.at, 0, WALL_OUT + out), porch = porchesOf(house).find((p) => p.side === door.run.side && Math.abs(p.line - door.run.line) < 0.5 && door.at > p.from && door.at < p.to && out < p.depth - WALL_OUT && Math.abs(p.y - door.sill) < 0.4);
  // On a slope the level of the lot is no floor: the ground there has a height of its own.
  const { lot, asDrawn } = house.spec, sloping = house.land !== null && house.land !== undefined && asDrawn === true;
  const tops = house.walkable.filter(({ rect: r, y, rise }) => !rise && !(sloping && y === house.grade && r.w >= lot.w && r.d >= lot.d) && y < door.sill + 0.03 && x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d).map((w) => w.y);
  return porch ? porch.y : tops.length > 0 ? Math.max(...tops) : null;
}

/** Height of the ground one steps on right outside a door. */
function groundBefore(house: House, door: WallHole): number { const [x, , z] = wallPoint(door.run, door.at, 0, WALL_OUT + 0.4); return house.landAt(x, z); }
/** Height of the ground that steps reach from a landing `deep` metres before a door; `level` where the lot is. */
function footBefore(house: House, { hole }: Pick<Front, 'hole'>, level: number, deep = WALL_OUT + 0.72): number { return house.land ? footOf(house, hole.run.side, wallPoint(hole.run, hole.at, hole.sill - 0.018, deep)) : level; }

/** Metres that a door on a slope may lie over the ground before it and still get a flight of steps. */
const CLIMB = 2.4;

/** Whether a footbridge of the garden comes to a door at the height of its sill. */
const bridged = (house: House, { run, at, sill }: WallHole): boolean => {
  const [x, , z] = wallPoint(run, at, 0, 0.5);
  return (house.spec.site ?? []).some((i) => { const { type, from, to, y } = i as unknown as { type: string; from?: Vec2; to?: Vec2; y?: number }; return type === 'footbridge' && (y === undefined || Math.abs(y - sill) < 0.35) && [from, to].some((p) => p !== undefined && Math.hypot(p[0] - x, p[1] - z) < 1.3); });
};
/** Whether steps of the garden already climb to a door on a slope: what stands before it is then a flight that ends at its sill. */
const climbed = (house: House, { run, at, sill }: WallHole): boolean => {
  const [x, , z] = wallPoint(run, at, 0, WALL_OUT + 0.4);
  return house.walkable.some(({ rect: r, y, rise }) => {
    if (!rise || !(x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d) || Math.abs(Math.max(y, rise.y1) - sill) > 0.2) return false;
    return y + (rise.y1 - y) * (rise.axis === 'x' ? (x - r.x) / r.w : (z - r.z) / r.d) > sill - 0.45;
  });
};
/** The way in: a stoop with its steps, a mat and the number, and a step before every other door that opens above the ground. */
export function buildEntries(house: House, fronts: readonly Front[]): void {
  const { stoop } = house.spec.entry;
  for (const f of fronts) {
    const { hole } = f, asked = hole.entry ? stoop : undefined;
    if (hole.kind === 'window' || hole.kind === 'glass' || hole.kind === 'garage' || !f.fit.walk) continue;
    const ground = groundBefore(house, hole), floor = floorAt(house, hole, 0.4);
    // What lies deeper than the ground is not before the door but inside the slope, such as the floor of a storey further down.
    let y = floor !== null && house.land && floor < ground - 0.1 ? null : floor;
    // A bridge or a flight of the garden that ends at the door is the way in, and nothing else leads down from there.
    if (bridged(house, hole) || (house.land && !asked && climbed(house, hole))) y = null;
    else if (asked) y = land(house, stoopOf(house, hole, asked));
    else if (hole.sill - ground < (house.land && hole.kind === 'door' ? CLIMB : 1.4) && hole.sill - (y ?? ground) > 0.2) y = land(house, stepOf(house, f, y ?? footBefore(house, f, ground)));
    else if (y === null && hole.sill - ground < 0.2) y = doorstep(f, Math.min(ground, hole.sill - 0.075));
    if (!hole.entry) continue;
    if (y !== null && hole.sill - y < 0.2) mat(f, y);
    number(f);
  }
}

const masonryOf = (color: string): Surface => ({ finish: 'concrete', color: blend(color, '#6d6a64', 0.22) });
/** Stone is cut in slabs, or laid as slate where it is strongly colored. */
const stoneOf = (color: string): Surface => { const n = Number.parseInt(color.slice(1), 16), rgb = [n >> 16, (n >> 8) & 255, n & 255]; return { finish: Math.max(...rgb) - Math.min(...rgb) > 60 && rgb[2]! > rgb[0]! ? 'slate' : 'honedStone', color }; };
/** What a landing is made of, by what the design asks for. */
export function deckFor(house: House, material: Stoop['material'], color: string | undefined): { deck: Deck; brick: string | null } {
  switch (material ?? 'concrete') {
    case 'timber': { const own = color ?? '#8a6a4a', wood: Surface = { finish: woodFinish(own), color: own }, dark = blend(own, '#1c1611', 0.35); return { deck: { kind: 'boards', top: { finish: 'decking', color: own }, edge: wood, base: { finish: woodFinish(dark), color: dark } }, brick: null }; }
    case 'stone': { const own = color ?? '#cfc8bb', cut = stoneOf(own); return { deck: { kind: 'tiles', top: cut.finish === 'slate' ? cut : { finish: 'pavers', color: own }, edge: cut, base: house.palette.cladding === 'brick' && cut.finish !== 'slate' ? claddingSurface('brick', house.palette.wall) : cut.finish === 'slate' ? { finish: 'squareTile', color: own } : masonryOf(own) }, brick: null }; }
    case 'brick': { const own = color ?? '#8f4d3a'; return { deck: { kind: 'tiles', top: { finish: 'brickPaver', color: own }, edge: { finish: 'brick', color: own }, base: { finish: 'brick', color: own } }, brick: own }; }
    case 'concrete': { const own = color ?? '#b5afa3'; return { deck: { kind: 'slab', top: { finish: 'concrete', color: own }, edge: { finish: 'concrete', color: own }, base: masonryOf(own) }, brick: null }; }
  }
}
function stoopOf(house: House, door: WallHole, s: Stoop): Landing {
  return { door, w: s.w ?? door.w + 0.9, deep: Math.max(s.depth ?? 1.2, WALL_OUT + 0.45), y: door.sill - 0.018, rail: s.rail, base: footBefore(house, { hole: door }, house.grade, Math.max(s.depth ?? 1.2, WALL_OUT + 0.45)), ...deckFor(house, s.material, s.color) };
}
/** A small landing where a door would open onto a drop. */
function stepOf(house: House, { hole, fit, room }: Front, ground: number): Landing {
  const timber = fit.boarded && lightnessOf(house.palette.trim) < 0.97, own = house.spec.entry.stoop;
  return { door: hole, w: hole.w + 2 * Math.min(0.22, room.left, room.right), deep: WALL_OUT + 0.72, y: hole.sill - 0.018, rail: house.land && hole.sill - ground > 0.65 ? timber ? 'timber' : 'metal' : undefined, base: ground, ...deckFor(house, own?.material ?? (timber ? 'timber' : 'concrete'), own?.color) };
}

/** Builds a landing and what leads down from it, and returns the height one stands at. */
function land(house: House, { door, w, deep, y, deck, brick, rail, base }: Landing): number {
  const { b } = house, { side, line } = door.run, across = lengthwise(side) === 'x', out = OUTWARD[side][0] + OUTWARD[side][2], near = Math.min(line, line + out * deep), area: Rect = across ? { x: door.at - w / 2, z: near, w, d: deep } : { x: near, z: door.at - w / 2, w: deep, d: w };
  const { rects, edges } = clearOf(house, [area], y), front = line + out * deep, at: Vec3 = across ? [door.at, y, front] : [front, y, door.at];
  if (rects.length === 0) { house.problem(`facade: no ground for the stoop at ${door.at.toFixed(1)} on ${door.run.level.id} ${side}`); return y; }
  buildPlatform(house, rects, edges, y, deck, { base: under(house, rects), upright: across });
  const { run, n, going, riser } = y - base > 0.2 ? buildSteps(house, { side, at, w, base, deck }) : { run: 0, n: 1, going: 0.31, riser: y - base };
  b.place(at, FACING[side], () => {
    if (brick) for (let k = 0; k < n; k++) rowlock(house, b.batch(door.yard, { finish: 'concrete', color: '#a79e90' }), brick, w, -k * riser, k * going);
    if (!rail) return;
    const own = typeof rail === 'object' ? rail : {}, look = railLook(house, (own.style ?? rail) === 'timber' ? 'timber' : 'metal', own.color, 0.95), x = w / 2 - 0.07;
    for (const s of [-1, 1]) {
      buildRail(b, door.yard, look, { from: [s * x, 0, WALL_OUT - deep + 0.05], to: [s * x, 0, -0.07], posts: [false, true], outdoors: true });
      if (n > 1) buildRail(b, door.yard, look, { from: [s * x, -(n - 1) * riser, run - 0.07], to: [s * x, 0, -0.07], posts: [true, false], steps: { going, riser }, outdoors: true });
    }
  });
  return y;
}
/** Bricks on edge along a nose: their tops at `y`, their faces at `z`. */
function rowlock(house: House, mortar: Brush, color: string, w: number, y: number, z: number): void {
  const { b } = house, random = house.random(`rowlock ${y.toFixed(2)}`), n = Math.max(3, Math.round((w + 0.04) / 0.075)), step = (w + 0.04) / n, x0 = -w / 2 - 0.02, tones = [color, blend(color, '#2b1a14', 0.15), blend(color, '#d9a688', 0.14), blend(color, '#6b3a2b', 0.18)], front = z + 0.032;
  b.box(mortar, [x0 + 0.02, y - 0.096, front - 0.2], [x0 + n * step - 0.02, y + 0.0035, front - 0.004], { skip: ['N', 'B'], bake: false, occlude: false });
  for (let i = 0; i < n; i++) part(b, b.batch(mortar.batch.zone, { finish: 'concrete', color: tones[Math.floor(random() * 4)]! }), [x0 + i * step + 0.0045, y - 0.1, front - 0.205], [x0 + (i + 1) * step - 0.0045, y + 0.005 + random() * 0.0015, front + random() * 0.002], { skip: ['N', 'B'], bevel: 0.0025 });
}

/** One slab on the ground under a door that opens a single step above it. */
function doorstep(f: Front, ground: number): number {
  const { b, house, hole, half, room, fit: { yard } } = f, y = ground + 0.055, deep = 0.62, x0 = -half - Math.min(0.14, room.left), x1 = half + Math.min(0.14, room.right), foot = ground - hole.sill;
  f.build(() => part(b, b.batch(yard, { finish: 'honedStone', color: '#b3aca0' }), [x0, foot - 0.08, 0.004], [x1, foot + 0.055, deep], { skip: ['N', 'B'], bevel: 0.008 }));
  const [p, q] = [f.point(x0, 0, 0), f.point(x1, 0, deep)];
  house.walkable.push({ rect: { x: Math.min(p[0], q[0]), z: Math.min(p[2], q[2]), w: Math.abs(q[0] - p[0]), d: Math.abs(q[2] - p[2]) }, y });
  return y;
}

/** A coir mat before the door. */
function mat(f: Front, y: number): void {
  const { b, hole, half, fit: { yard } } = f, w = Math.min(half * 0.9, 0.45), top = y - hole.sill, z = 0.09, d = 0.45;
  f.build(() => {
    const was = b.small; b.small = true;
    part(b, b.batch(yard, { finish: 'cork', color: '#8a6a43' }), [-w, top, z], [w, top + 0.016, z + d], { skip: ['B'], bevel: 0.004 });
    const line = b.batch(yard, { finish: 'cork', color: '#33291f' }), i = 0.035, t = 0.016, h = top + 0.0165;
    for (const [x0, z0, x1, z1] of [[-w + i, z + i, w - i, z + i + t], [-w + i, z + d - i - t, w - i, z + d - i], [-w + i, z + i + t, -w + i + t, z + d - i - t], [w - i - t, z + i + t, w - i, z + d - i - t]] as const) b.quad(line, [x0, h, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1], { bake: false });
    b.small = was;
  });
}

const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, n = 7): Vec2[] => Array.from({ length: n + 1 }, (_, i): Vec2 => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
/** Strokes of the digits in a box 0.6 wide and 1 high. None turns back on itself: the inside of such a corner would fold over. */
const DIGITS: readonly (readonly (readonly Vec2[])[])[] = [
  [arc(0.3, 0.5, 0.24, 0.44, 90, 450, 16)],
  [[[0.1, 0.78], [0.33, 0.94], [0.33, 0.06]]],
  [[...arc(0.3, 0.69, 0.23, 0.25, 165, -35, 8), [0.07, 0.06], [0.55, 0.06]]],
  [arc(0.29, 0.73, 0.21, 0.21, 150, -90, 8), arc(0.29, 0.29, 0.24, 0.23, 90, -150, 9)],
  [[[0.42, 0.06], [0.42, 0.94], [0.05, 0.3], [0.56, 0.3]]],
  [[[0.5, 0.94], [0.14, 0.94], [0.11, 0.51]], arc(0.29, 0.33, 0.24, 0.27, 138, -145, 11)],
  [[[0.44, 0.94], [0.2, 0.64], ...arc(0.3, 0.3, 0.23, 0.24, 160, 520, 15)]],
  [[[0.06, 0.94], [0.54, 0.94], [0.22, 0.06]]],
  [arc(0.3, 0.72, 0.19, 0.22, -90, 270, 13), arc(0.3, 0.28, 0.24, 0.22, 90, 450, 14)],
  [[[0.16, 0.06], [0.4, 0.36], ...arc(0.3, 0.7, 0.23, 0.24, -20, 340, 15)]],
];
const NUMBERS = [4, 7, 9, 12, 16, 21, 24, 27, 31, 35, 38, 42, 46, 47, 52, 56, 58, 63, 64, 71, 73, 75] as const;

/** The number of the house by its door: loose figures on a plain house, a plaque on others. */
function number(f: Front): void {
  const { b, house, h, room, reach, lamps, sleek, fit: { yard }, random } = f, drawn = NUMBERS[Math.floor(random() * NUMBERS.length)]!, value = String(house.spec.number ?? drawn), size = sleek ? 0.15 : 0.085, w = value.length * size * 0.72 + (sleek ? 0 : 0.05), tall = sleek ? size : 0.15;
  const beside = (['left', 'right'] as const).flatMap((side) => f.flank(side, w + 0.06) ?? []).sort((p, q) => q.free - p.free)[0], lamp = lamps.find((l) => l[1] < h);
  // Under the lamp, on one cladding if it finds one there.
  const under = lamp ? lamp[1] - 0.24 - tall / 2 : 0, drop = lamp && lamp[2] === 0 ? [0, 0.03, -0.03, -0.06, -0.09, -0.12, -0.15].find((d) => f.plain(lamp[0], under + d, w, tall)) ?? 0 : 0;
  // A large one painted on the same wall says it already.
  if ((house.spec.features as readonly { type: string; level?: string; side?: string }[] | undefined ?? []).some((p) => p.type === 'wall-number' && p.level === f.hole.run.level.id && p.side === f.hole.run.side)) return;
  const at: Vec2 | null = lamp ? [lamp[0], under + drop] : beside ? [beside.way * (beside.from + Math.min(0.12 + w / 2, beside.free / 2)), 1.56] : room.above - reach.above > tall + 0.06 && lamps.length === 0 ? [0, h + reach.above + 0.04 + tall / 2] : null;
  if (!at) return;
  const dark = lightnessOf(f.wall.color ?? '#a08070') > 0.32, metal: Surface = sleek ? (dark ? { finish: 'blackMetal', color: '#1d2022' } : { finish: 'brushedSteel' }) : { finish: 'gloss', color: '#f3eee0' };
  f.build(() => b.place([at[0], at[1], lamp?.[2] ?? 0], 0, () => {
    const was = b.small; b.small = true;
    let z = 0.006;
    if (!sleek) {
      const plate = b.batch(yard, { finish: 'gloss', color: blend(house.palette.accent, '#16202a', 0.62) }), x = Math.max(w / 2, 0.095);
      part(b, plate, [-x, -tall / 2, 0], [x, tall / 2, 0.01], { skip: ['N'], bevel: 0.003 });
      b.sweep(b.batch(yard, { finish: 'brass' }), [[0, 0], [0, 0.0022], [0.003, 0.0022], [0.003, 0]], [[x - 0.012, -tall / 2 + 0.009, 0.01], [x - 0.012, tall / 2 - 0.012, 0.01], [-x + 0.009, tall / 2 - 0.012, 0.01], [-x + 0.009, -tall / 2 + 0.009, 0.01]], { closed: true, up: [0, 0, 1] });
      z = 0.01;
    }
    digits(b, b.batch(yard, metal), value, size, z, sleek ? 0.008 : 0.003);
    b.small = was;
  }));
}
/** Figures as strokes of flat bar, standing `t` off `z`. */
export function digits(b: MeshBuilder, brush: Brush, value: string, size: number, z: number, t: number): void {
  const step = size * 0.72, half = size * 0.062;
  [...value].forEach((c, i) => {
    const x = (i - value.length / 2) * step + size * 0.06, at = ([u, v]: Vec2): Vec3 => [x + u * size, (v - 0.5) * size, z];
    for (const stroke of DIGITS[Number(c)]!) { const first = stroke[0]!, last = stroke[stroke.length - 1]!, closed = Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-3; b.sweep(brush, [[-half, 0], [-half, t], [half, t], [half, 0]], (closed ? stroke.slice(0, -1) : stroke).map(at), { up: [0, 0, 1], closed }); }
  });
}

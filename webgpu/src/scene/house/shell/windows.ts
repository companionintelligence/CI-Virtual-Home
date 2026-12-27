import type { Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { contains, type House } from '../context';
import { METRIC } from '../../../core/units';
import { WALL_OUT } from '../metric';
import { isTerrace, roofsOf, within } from '../roofs/model';
import { wallPoint, type WallHole } from '../walls';
import { cornerWindow } from './cornerWindows';
import { cased, hangDoor, hangGarage, leafOf } from './doors';
import { DEEP, blind, casing, fitOf, inFrame, lineHole, sillInside, sillOutside, type Fit } from './holes';
import { foldingWall } from './folding';
import { bar, loopUnder, muntins, part, rim, small, type Grid, type Head } from './joinery';
import { markOf, type Outside } from './outside';
import { isRound, roundWindow } from './rounds';

/** Glass darkens what lies behind it a little; a light color would lie on it like haze. */
export const GLASS: Surface = { finish: 'gloss', color: '#131b18' };
const GASKET: Surface = { finish: 'rubber', color: '#1c1e1f' };
/** Openings taller than this are divided at door height. */
const TALL = METRIC.doorHeight + 0.24;

/** A pane between two gaskets, with its muntins on both sides. `deep` is how far the sash around it stands out. */
export function glaze({ b, hole, yard, zone, frame }: Pick<Fit, 'b' | 'hole' | 'yard' | 'zone' | 'frame'>, x0: number, x1: number, y0: number, head: Head, z: number, deep: number, grid: Grid): void {
  const loop = loopUnder(b, head, x0, x1, y0), inner = loopUnder(b, head.inset(0.006), x0 + 0.006, x1 - 0.006, y0 + 0.006), w = x1 - x0, spring = Math.min(head.at(x0), head.at(x1));
  const flat = (points: readonly Vec2[], at: number, back: boolean): Vec3[] => { const out = points.map(([x, y]): Vec3 => [x, y, at]); return back ? out.reverse() : out; };
  b.polygon(b.batch(hole.beyond ? zone : yard, GLASS, 'glass', false), flat(loop, z, false), { bake: false });
  for (const [side, back] of [[yard, false], [zone, true]] as const) {
    const at = z + (back ? -0.004 : 0.004), brush = b.batch(side, frame), { xs, ys } = muntins(grid, w, spring - y0), m = 0.011, tip = Math.max(0.012, deep - 0.005);
    b.polygon(b.batch(side, GASKET), flat(loop, at, back), { bake: false, holes: [flat(inner, at, back)] });
    for (const x of xs) bar(b, brush, [x0 + x - m, y0, back ? z - tip : z + 0.002], [x0 + x + m, head.at(x0 + x) - (head.rise > 0 ? 0.004 : 0), back ? z - 0.002 : z + tip], back ? 'back' : 'front', true);
    for (const y of ys) bar(b, brush, [x0, y0 + y - m, back ? z - tip + 0.001 : z + 0.002], [x1, y0 + y + m, back ? z - 0.002 : z + tip - 0.001], back ? 'back' : 'front', false);
    if (head.rise > 0 && grid !== 'none') bar(b, brush, [x0, spring - m, back ? z - tip : z + 0.002], [x1, spring + m, back ? z - 0.002 : z + tip], back ? 'back' : 'front', false);
  }
}
/** A framed pane: a sash, or a sliding panel. */
export function sash(fit: Pick<Fit, 'b' | 'hole' | 'yard' | 'zone' | 'frame'>, x0: number, x1: number, y0: number, head: Head, { width, z, deep, grid = 'none', foot = width }: { width: number; z: number; deep: number; grid?: Grid; /** Height of its bottom rail. */ foot?: number }): void {
  const { b, yard, zone, frame } = fit, loop = loopUnder(b, head, x0, x1, y0), front = b.batch(yard, frame), back = b.batch(zone, frame);
  rim(b, front, loop, width, z, z + deep, 'front'); rim(b, back, loop, width, z - deep, z, 'back');
  if (foot > width) { bar(b, front, [x0 + width, y0 + width - 0.002, z], [x1 - width, y0 + foot, z + deep], 'front', false); bar(b, back, [x0 + width, y0 + width - 0.002, z - deep], [x1 - width, y0 + foot, z], 'back', false); }
  glaze(fit, x0 + width, x1 - width, y0 + foot, head.inset(width), z, deep, grid);
}

/** The outer frame of a hole, and posts or rails across it. */
export function frameHole({ b, w, head, mid, yard, zone, frame }: Fit, width: number, { open = false, deep = DEEP }: { open?: boolean; deep?: number } = {}): void {
  const loop = loopUnder(b, head, -w / 2, w / 2, 0);
  rim(b, b.batch(yard, frame), loop, width, mid, mid + deep, 'front', { open }); rim(b, b.batch(zone, frame), loop, width, mid - deep, mid, 'back', { open });
}
export function division({ b, mid, yard, zone, frame }: Fit, x0: number, x1: number, y0: number, y1: number, upright: boolean, deep = DEEP - 0.003): void {
  bar(b, b.batch(yard, frame), [x0, y0, mid], [x1, y1, mid + deep], 'front', upright); bar(b, b.batch(zone, frame), [x0, y0, mid - deep], [x1, y1, mid], 'back', upright);
}
const span = (count: number, x0: number, x1: number, post: number): [number, number][] => { const each = (x1 - x0 - post * (count - 1)) / count; return Array.from({ length: count }, (_, i): [number, number] => [x0 + i * (each + post), x0 + i * (each + post) + each]); };

/** A catch on the inside of a sash's stile. */
function catchAt({ b, zone, house }: Fit, x: number, y: number, z: number): void {
  small(b, b.batch(zone, house.palette.metal), (metal) => {
    part(b, metal, [x - 0.012, y - 0.045, z - 0.008], [x + 0.012, y + 0.045, z], { skip: ['S'], bevel: 0.002 });
    part(b, metal, [x - 0.008, y - 0.11, z - 0.032], [x + 0.008, y + 0.012, z - 0.018], { bevel: 0.003 });
    part(b, metal, [x - 0.006, y - 0.006, z - 0.02], [x + 0.006, y + 0.006, z - 0.006], { skip: ['S', 'N'] });
  });
}

/** Metres that sheets of glass come in: no wider, and no longer. */
const SHEET = [3.21, 9] as const;
/** How many sheets side by side an opening asks for, each in one piece from sill to head. */
function panesOf({ house, w, h, hole }: Fit): number | undefined {
  const panes = hole.opening?.panes;
  if (panes === undefined) return undefined;
  const count = Math.max(1, Math.round(panes)), wide = (w - 0.084 - 0.05 * (count - 1)) / count;
  if (Math.min(wide, h) > SHEET[0] || Math.max(wide, h) > SHEET[1]) house.problem(`window at ${hole.run.side} ${hole.at}: a sheet of ${wide.toFixed(1)} by ${h.toFixed(1)} m is larger than glass is made, give it more panes`);
  return count;
}
function window(fit: Fit): void {
  const { house, b, w, h, head, mid, hole } = fit, grid = hole.opening?.grid ?? 'none', key = house.palette.style.key, f = 0.042, post = 0.05, x0 = -w / 2 + f, x1 = w / 2 - f, top = head.inset(f);
  const sliding = key === 'cottage' || key === 'farmhouse' || key === 'craftsman', hung = sliding && head.rise === 0 && h > 0.85, plain = key === 'modern' || key === 'industrial';
  const told = panesOf(fit), count = told ?? Math.max(1, hung ? Math.round(w / 0.95 - 0.15) : plain ? Math.round(w / 1.6 - 0.1) : Math.round(w / 0.95 - 0.2)), lights = span(count, x0, x1, post);
  // A pair of sashes shares the panes of the whole window.
  const each = grid === '2x2' ? '2x1' : grid === '2x4' ? '2x2' : grid;
  frameHole(fit, f);
  lights.forEach(([a, z], i) => {
    if (i > 0) division(fit, a - post, a, f - 0.001, Math.min(top.at(a - post), top.at(a)) + 0.004, true);
    if (hung && !told && h > z - a) {
      const half = (f + h - f) / 2;
      sash(fit, a, z, half - 0.02, top, { width: 0.042, z: mid + 0.017, deep: 0.016, grid: each });
      sash(fit, a, z, f, headLevel(half + 0.02), { width: 0.042, z: mid - 0.017, deep: 0.016, grid: each, foot: 0.06 });
      small(b, b.batch(fit.zone, house.palette.metal), (metal) => part(b, metal, [(a + z) / 2 - 0.03, half + 0.02, mid - 0.033], [(a + z) / 2 + 0.03, half + 0.034, mid - 0.008], { bevel: 0.003 }));
      return;
    }
    const still = plain ? count > 1 && i < count - 1 || w > 1.5 && count === 1 || head.rise > 0 : count > 2 && i > 0 && i < count - 1;
    if (still || told) { sash(fit, a, z, f, top, { width: 0.016, z: mid - 0.004, deep: 0.026, grid }); return; }
    sash(fit, a, z, f, top, { width: plain ? 0.036 : 0.046, z: mid - 0.003, deep: 0.034, grid });
    const latch = i % 2 === 0 ? z - 0.02 : a + 0.02;
    catchAt(fit, latch, f + Math.min((h - 2 * f) * 0.45, Math.max(0.2, 1.25 - (hole.sill - hole.run.level.floor))), mid - 0.037);
  });
}
export const headLevel = (y: number): Head => ({ rise: 0, at: () => y, inset: (by) => headLevel(y - by) });

/** Glass from the floor up, in a slim frame. */
function glassWall(fit: Fit): void {
  const { w, h, head, mid, hole } = fit, grid = hole.opening?.grid ?? 'none', f = 0.045, post = 0.05, told = panesOf(fit), lights = span(told ?? Math.max(1, Math.round(w / 1.3 - 0.08)), -w / 2 + f, w / 2 - f, post), split = METRIC.doorHeight - (hole.sill - hole.run.level.floor), divided = !told && h > TALL - 0.06 && head.rise === 0 && w > 0.9;
  frameHole(fit, f, { deep: 0.055 });
  lights.forEach(([a, z], i) => {
    if (i > 0) division(fit, a - post, a, f, head.inset(f).at(a), true, 0.052);
    if (divided) {
      division(fit, a, z, split - post / 2, split + post / 2, false, 0.05);
      sash(fit, a, z, split + post / 2, head.inset(f), { width: 0.012, z: mid, deep: 0.03 });
      sash(fit, a, z, f, headLevel(split - post / 2), { width: 0.012, z: mid, deep: 0.03, grid });
    } else sash(fit, a, z, f, head.inset(f), { width: 0.012, z: mid, deep: 0.03, grid });
  });
}

/** Sliding panels on two tracks. Where they open onto a floor, one of them stands open. */
function slider(fit: Fit): void {
  const { house, b, w, h, head, mid, hole, yard, zone, frame } = fit, { opening, run, at } = hole, f = 0.045, x0 = -w / 2 + f, x1 = w / 2 - f, high = h > TALL ? METRIC.doorHeight : h - f, lap = 0.055, grid = opening?.grid ?? 'none';
  const count = w < 2.7 ? 2 : w < 3.9 ? 3 : 4, wide = (x1 - x0 + lap * (count - 1)) / count, still = house.random(`slider:${run.level.id}:${run.side}:${at}`)() < 0.5, moves = count === 2 ? [still ? 0 : 1] : count === 3 ? [1] : [1, 2];
  frameHole(fit, f, { deep: 0.06 });
  if (h > TALL) { division(fit, x0, x1, high, high + 0.05, false, 0.058); sash(fit, x0, x1, high + 0.05, head.inset(f), { width: 0.012, z: mid, deep: 0.03 }); }
  const rail = b.batch(yard, { finish: 'aluminium', color: '#9a9c9e' });
  for (const z of [-0.026, 0.026]) part(b, rail, [x0, f, mid + z - 0.003], [x1, f + 0.012, mid + z + 0.003], { skip: ['B', 'E', 'W'] });
  for (let i = 0; i < count; i++) {
    const slides = moves.includes(i), z = mid + (slides ? -0.026 : 0.026), away = count === 4 ? (i === 1 ? -1 : 1) : i === 0 ? 1 : i === count - 1 ? -1 : still ? 1 : -1, shift = slides && w >= 1.5 && opening?.open !== false ? away * (wide - 0.16) : 0, a = x0 + i * (wide - lap) + shift;
    sash(fit, a, a + wide, f + 0.008, headLevel(high - 0.002), { width: 0.052, z, deep: 0.02, foot: 0.085, grid });
    if (!slides) continue;
    // The pull sits on the stile that meets the frame when the panel is shut.
    const x = away > 0 ? a + 0.026 : a + wide - 0.026;
    small(b, b.batch(zone, frame), (metal) => { part(b, metal, [x - 0.01, 0.92, z - 0.052], [x + 0.01, 1.22, z - 0.036], { bevel: 0.004 }); for (const y of [0.95, 1.17]) part(b, metal, [x - 0.007, y, z - 0.04], [x + 0.007, y + 0.02, z - 0.018], { skip: ['S', 'N'] }); });
    small(b, b.batch(yard, frame), (pull) => part(b, pull, [x - 0.012, 0.98, z + 0.018], [x + 0.012, 1.16, z + 0.024], { skip: ['N'] }));
  }
}

const near = ({ sill }: WallHole, y: number): boolean => Math.abs(y - sill) < 0.6;
/** A place on the ground just outside a hole. */
const before = ({ run, at }: WallHole): [number, number] => { const [x, , z] = wallPoint(run, at, 0, WALL_OUT + 0.4); return [x, z]; };
/** Whether a door high up has nothing to step out on: no deck, stairs or balcony at its foot, and no roof that is there to be out on. */
export function overDrop(house: House, hole: WallHole): boolean {
  const { run, at, w, sill } = hole;
  if (hole.beyond || hole.entry || sill < house.landAt(...before(hole)) + 1 || (hole.kind !== 'slider' && (hole.kind !== 'door' || leafOf(hole) === 'none'))) return false;
  const decks = (house.spec.features ?? []).flatMap((f) => ((f.type === 'balcony' || f.type === 'terrace' || f.type === 'loggia') && f.level === run.level.id ? [f] : []));
  return [-0.3, 0, 0.3].every((u) => {
    const t = at + u * w, [x, , z] = wallPoint(run, t, 0, WALL_OUT + 0.4);
    return !decks.some((f) => (f.rect ? contains(f.rect, x, z) : f.side === run.side && t > Math.min(f.from ?? 0, f.to ?? 0) && t < Math.max(f.from ?? 0, f.to ?? 0))) && !house.walkable.some(({ rect, y, rise }) => contains(rect, x, z) && (near(hole, y) || (rise !== undefined && near(hole, rise.y1)))) && !roofsOf(house).some((m) => within(m.over, x, z) && near(hole, m.top(x, z)) && isTerrace(house, m));
  });
}
/** Keeps people in at such a door: with bars set between its jambs, or by a solid leaf that stays shut where only a roof lies behind it. */
function guard({ house, b, w, mid, out, yard, hole, frame }: Fit): void {
  if (!overDrop(house, hole)) return;
  const brush = b.batch(yard, frame), z = (mid + 0.06 + out) / 2, x0 = -w / 2, n = Math.ceil(w / 0.11), foot = wallPoint(hole.run, hole.at, 0, WALL_OUT + 0.4);
  b.collider([x0, 0, z - 0.02], [-x0, 1.1, z + 0.02]);
  if (['single', 'double'].includes(leafOf(hole)) && roofsOf(house).some((m) => within(m.over, foot[0], foot[2]) && near(hole, m.top(foot[0], foot[2])))) return;
  for (const [y0, y1] of [[0.09, 0.115], [1.06, 1.1]] as const) part(b, brush, [x0, y0, z - 0.014], [-x0, y1, z + 0.014], { skip: ['E', 'W'], bevel: 0.002 });
  for (let i = 1; i < n; i++) part(b, brush, [x0 + w * i / n - 0.006, 0.114, z - 0.006], [x0 + w * i / n + 0.006, 1.061, z + 0.006], { skip: ['T', 'B'], upright: true });
}

/** Closes a hole in an outside wall with its window, door, sliding panels or glass, and lines it on both sides. */
export function fillHole(house: House, outside: Outside, hole: WallHole): void {
  const { kind, run, at, w, sill, head } = hole, { b } = house, { part } = b;
  // A bay lines its own opening.
  if (kind === 'bay') return;
  const fit = fitOf(house, hole);
  // One in a bay goes with the bay.
  if (!hole.beyond && house.runs.includes(run)) b.part = markOf(house, run.side, run.line, [at - w / 2, at + w / 2], sill, head);
  if (kind === 'door') hangDoor(fit, outside);
  inFrame(fit, () => guard(fit));
  if (kind !== 'door') closeHole(fit, outside);
  b.part = part;
}
/** Everything in a hole that is no door. */
function closeHole(fit: Fit, outside: Outside): void {
  const { house, hole } = fit, { kind } = hole;
  if (isRound(hole)) { roundWindow(fit, outside); return; }
  if (hole.turns) { cornerWindow(fit, outside); return; }
  lineHole(fit, outside, true);
  sillOutside(fit); sillInside(fit, true);
  inFrame(fit, () => { if (kind === 'garage') hangGarage(fit); else if (kind === 'slider') (hole.opening?.folding ? foldingWall : slider)(fit); else if (kind === 'glass') glassWall(fit); else window(fit); });
  if (cased(house, hole)) casing(fit, 'in', kind === 'window' ? 0 : hole.sill - hole.run.level.floor);
  if (hole.beyond) casing(fit, 'out');
  blind(fit);
}

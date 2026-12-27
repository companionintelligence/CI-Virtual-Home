import type { Vec2 } from '../../geometry/MeshBuilder';
import type { House } from '../context';
import { WALL_OUT } from '../metric';
import { leafOf } from '../shell/doors';
import { wallPoint, type WallHole } from '../walls';
import type { Garden } from './garden';
import { box, cornersOf, grownRect, slab } from './shapes';

/** Metres under a floor to which the hill is dug away inside a storey. */
const BED = 0.5;
/** How far ground may stand over the sill of a window, and of a door, before it lies under ground. */
const SILL = 0.02, STEP = 0.1;

/** Digs the hill away wherever a storey stands in it: its walls hold the ground from then on. */
export function digStoreys({ house }: Garden): void {
  if (!house.land) return;
  for (const { floor, spec: { footprint } } of house.levels) for (const r of footprint) {
    if (highestIn(r, (x, z) => house.landAt(x, z)) > floor - 0.12) house.cuts.push({ outline: cornersOf(grownRect(r, WALL_OUT - 0.03)), y: floor - BED, bank: 0 });
  }
}
function highestIn({ x, z, w, d }: { x: number; z: number; w: number; d: number }, at: (x: number, z: number) => number): number {
  const n = Math.max(1, Math.ceil(w)), m = Math.max(1, Math.ceil(d));
  let high = -Infinity;
  for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) high = Math.max(high, at(x + w * i / n, z + d * k / m));
  return high;
}

const NAMES: Readonly<Record<WallHole['kind'], string>> = { window: 'window', glass: 'glass wall', bay: 'bay', door: 'door', slider: 'sliding door', garage: 'garage door' } as Readonly<Record<WallHole['kind'], string>>;
/** Tells of openings that a slope makes useless: windows and doors with earth before them, and doors that lead out into the air. Call it when all decks, steps and stoops are there. */
export function checkOpenings(house: House): void {
  if (!house.land) return;
  for (const h of house.holes) {
    if (h.beyond || h.run.level.spec.knee !== undefined) continue;
    const spots = [-0.4, 0, 0.4].map((t): Vec2 => { const [x, , z] = wallPoint(h.run, h.at + t * h.w, 0, WALL_OUT + 0.25); return [x, z]; });
    if (spots.some(([x, z]) => house.levels.some((l) => l.floor < h.head && l.top > h.sill && l.spec.footprint.some((r) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d)))) continue;
    const ground = Math.max(...spots.map((p) => house.landAt(...p))), name = `the ${NAMES[h.kind] ?? h.kind} at ${h.at.toFixed(1)} in the ${h.run.side} wall of ${h.run.level.id}`, walks = h.kind !== 'window' && h.kind !== 'glass' && h.kind !== 'bay';
    if (ground > h.sill + (walks ? STEP : SILL)) { house.problem(`site: ${name} lies ${(ground - h.sill).toFixed(1)} m under ground`); continue; }
    if (!walks || leafOf(h) === 'none') continue;
    // The open ground is asked for its height; what is listed for the whole lot is only the level of its street.
    const [x, , z] = wallPoint(h.run, h.at, 0, WALL_OUT + 0.4), under = Math.max(house.landAt(x, z), ...house.walkable.filter(({ rect: r, y, rise }) => r.w < house.spec.lot.w && x > r.x - 0.02 && x < r.x + r.w + 0.02 && z > r.z - 0.02 && z < r.z + r.d + 0.02 && Math.max(y, rise?.y1 ?? y) < h.sill + 0.12).map(({ y, rise }) => Math.max(y, rise?.y1 ?? y)));
    if (h.sill - under > 0.35 && (h.entry || h.kind === 'garage' || h.kind === 'door')) house.problem(`site: ${name} ends ${(h.sill - under).toFixed(1)} m up in the air`);
  }
}

/** Stone under something that stands level where the ground does not: as deep as the lowest ground there. Returns the height it stands at. */
export function levelled(g: Garden, [x, z]: Vec2, w: number, d: number, turn: number, y: number): number {
  const { b, house } = g;
  // On a terrace over a storey it stands level already, whatever the hill does beside the house.
  if (!g.slopes(x, z, y) || house.levels.some((l) => l.spec.footprint.some((r) => x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d))) return y;
  const foot = slab([x, z], w * 0.92, d * 0.92, turn), heights = foot.map(([px, pz]) => house.landAt(px, pz)), high = Math.max(y, ...heights), low = Math.min(y, ...heights);
  if (high - low < 0.03 || Math.max(w, d) > 4) return y;
  const top = high + 0.03, brush = b.batch(house.yardAt(x, z), { finish: 'honedStone', color: '#a9a294' });
  b.place([x, 0, z], turn, () => b.box(brush, [-w / 2 - 0.04, low - 0.12, -d / 2 - 0.04], [w / 2 + 0.04, top, d / 2 + 0.04], { bevel: 0.012, skip: ['B'], bake: false }));
  house.walkable.push({ rect: box(slab([x, z], w, d, turn)), y: top });
  return top;
}

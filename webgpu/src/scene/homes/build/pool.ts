import type { Surface, Vec3 } from '../../geometry/MeshBuilder';
import { blend } from '../../house/surfaces';
import { outlineOf } from '../../landscape/outline';
import type { WaterPlan } from '../../plan';
import { bottom, right, type HomeSpec, type Rect, type Side } from '../../schema/HomeSpec';
import { COURT, facing, inside, OPPOSITE, OUTWARD, sideOf, SIDES, split, tieHoles, type Build } from './kit';
import { slabOf, solid } from './grounds';

/** Thickness of the weir wall, whose top lies just under the water, and the width of the channel that catches what runs over it. */
export const WEIR = 0.3, CHANNEL = 0.62, LIP = 0.24;
const SURFACE = -0.07;

/** A tiled basin. On its infinity edge the water runs over a tiled wall into a channel of pebbles behind a concrete lip. */
export function buildPool(h: Build, p: NonNullable<HomeSpec['pool']>): WaterPlan {
  const { b, spec } = h, { rect, depth, infinityEdge, tile } = p, floor = -depth, shell = b.batch(COURT, tile, 'pool', false), tone = tile.color ?? '#7fa9ad', band = b.batch(COURT, { ...tile, color: blend(tone, '#1f4450', 0.5) }, 'pool', false), concrete: Surface = { finish: 'boardConcrete', ...(spec.palette.concrete ? { color: spec.palette.concrete } : {}) };
  b.quad(shell, [rect.x, floor, bottom(rect)], [rect.w, 0, 0], [0, 0, -rect.d]);
  for (const side of SIDES) {
    const over = side === infinityEdge, top = over ? SURFACE - 0.006 : -0.04, line = SURFACE - 0.13;
    facing(h, rect, side, 0, (run) => {
      b.quad(shell, [run / 2, floor, 0], [-run, 0, 0], [0, line - floor, 0]); b.quad(band, [run / 2, line, 0], [-run, 0, 0], [0, top - line, 0], { bake: false });
      b.occluder([-run / 2, floor - 0.2, 0], [run / 2, over ? SURFACE - 0.02 : -0.05, 0.2]);
      if (over) weir(h, run, floor, tile, tone, concrete); else if (!met(spec, rect, side)) rim(h, rect, side, run, floor, concrete);
    });
  }
  const steps = OPPOSITE[infinityEdge] === 'N' || OPPOSITE[infinityEdge] === 'S' ? 'W' : 'N';
  treads(h, rect, steps, floor, tile, tone);
  return { kind: 'pool', outline: outlineOf(rect), surface: SURFACE, floor, lights: lamps(h, rect, OPPOSITE[infinityEdge], floor, p.lights), weir: infinityEdge, zone: COURT };
}
/** Whether paving at the pool's own height lies along the whole side. */
const met = (spec: HomeSpec, rect: Rect, side: Side): boolean => { const { at: [x, z], run } = sideOf(rect, side), [nx, , nz] = OUTWARD[side].normal; return [-0.49, 0, 0.49].every((t) => { const px = x + nx * 0.05 + Math.abs(nz) * run * t, pz = z + nz * 0.05 + Math.abs(nx) * run * t; return [...spec.terraces.filter((o) => Math.abs(o.y) < 0.05), ...spec.rooms].some((o) => inside(o.rect, px, pz, 0.01)); }); };

/** In the frame of the infinity edge: +X along it, +Z away from the pool. */
function weir({ b }: Build, run: number, floor: number, tile: Surface, tone: string, concrete: Surface): void {
  const wet = b.batch(COURT, { ...tile, color: blend(tone, '#22383c', 0.45) }), wall = b.batch(COURT, concrete), l = run / 2, bed = SURFACE - 0.84, lip = SURFACE - 0.55, deep = floor - 1.6;
  b.box(wet, [-l, bed - 0.1, 0], [l, SURFACE - 0.006, WEIR], { skip: ['N', 'B'], bevel: 0.012, occlude: false });
  b.quad(b.batch(COURT, { finish: 'gravel', color: '#5a5f61' }), [-l, bed, WEIR + CHANNEL], [run, 0, 0], [0, 0, -CHANNEL]);
  b.box(wall, [-l - LIP, deep, WEIR + CHANNEL], [l + LIP, lip, WEIR + CHANNEL + LIP], { skip: ['B'], bevel: 0.01, collide: true });
  for (const s of [-1, 1]) b.box(wall, [s > 0 ? l : -l - LIP, deep, -0.02], [s > 0 ? l + LIP : -l, lip, WEIR + CHANNEL], { skip: ['B', 'S', 'N'], bevel: 0.01 });
  b.place([0, 0, WEIR + CHANNEL + LIP], 0, () => tieHoles(b, COURT, [-l - LIP, lip - 0.7, l + LIP, lip], 0));
}

/** Coping and a concrete wall where no terrace meets the pool. */
function rim(h: Build, rect: Rect, side: Side, run: number, floor: number, concrete: Surface): void {
  const { b, spec } = h, random = h.random(`rim:${side}`), stone = solid(spec.terraces[0]?.surface ?? { finish: 'travertine' });
  split(run, 1.2, (p, q) => b.box(b.batch(COURT, slabOf(stone, random)), [-run / 2 + p + 0.0015, -0.045, -0.03], [-run / 2 + q - 0.0015, 0.004, 0.4], { bevel: 0.005 }));
  b.box(b.batch(COURT, concrete), [-run / 2, floor - 1, 0], [run / 2, -0.046, 0.36], { skip: ['B', 'N', 'T'] });
  const { at: [x, z] } = sideOf(rect, side), [nx, , nz] = OUTWARD[side].normal, across = side === 'N' || side === 'S';
  h.walkable.push({ rect: across ? { x: x - run / 2, z: side === 'N' ? z - 0.4 : z, w: run, d: 0.4 } : { x: nx < 0 ? x - 0.4 : x, z: z - run / 2 + nz, w: 0.4, d: run }, y: 0 });
}

/** Broad steps down into the water at the end of a side next to the terrace. */
function treads(h: Build, rect: Rect, side: Side, floor: number, tile: Surface, tone: string): void {
  const { b } = h, deep = SURFACE - floor, n = Math.max(2, Math.round(deep / 0.31)), going = 0.34, pale = b.batch(COURT, { ...tile, color: blend(tone, '#ffffff', 0.14) }, 'pool', false), nose = b.batch(COURT, { ...tile, color: blend(tone, '#1f4450', 0.7) }, 'pool', false);
  facing(h, rect, OPPOSITE[side], 0, (run, across) => {
    // Seen from inside the pool, going down toward +Z from the side opposite.
    const wide = Math.min(run - 0.02, 2.2), x0 = side === 'W' ? run / 2 - wide : -run / 2, x1 = x0 + wide;
    if (across < n * going + 1.5) return;
    for (let k = 0; k < n; k++) {
      const y = SURFACE - deep * (k + 1) / (n + 1), low = k === n - 1 ? floor : SURFACE - deep * (k + 2) / (n + 1), z = -across + going * (k + 1);
      b.quad(pale, [x0, y, z - 0.05], [wide, 0, 0], [0, 0, 0.05 - going]); b.quad(nose, [x0, y, z], [wide, 0, 0], [0, 0, -0.05], { bake: false }); b.quad(pale, [x0, low, z], [wide, 0, 0], [0, y - low, 0]);
      const x = side === 'W' ? x0 : x1;
      if (wide < run - 0.1) b.quad(pale, side === 'W' ? [x, floor, z - going] : [x, floor, z], [0, 0, side === 'W' ? going : -going], [0, y - floor, 0], { bake: false });
    }
  });
}

/** Lamps in the wall, each behind a lens in a steel ring. */
function lamps(h: Build, rect: Rect, side: Side, floor: number, count: number): Vec3[] {
  const { b } = h, out: Vec3[] = [], y = Math.max(floor + 0.3, SURFACE - 0.6);
  facing(h, rect, side, 0, (run) => {
    for (let i = 0; i < count; i++) {
      const x = run * ((i + 0.5) / count - 0.5);
      b.along([x, y, 0], [x, y, -1], () => {
        b.lathe(b.batch(COURT, { finish: 'brushedSteel' }, 'surface', false), [0, 0, 0], [[0.11, 0], [0.108, 0.012], [0.085, 0.014]], 18);
        b.lathe(b.batch(COURT, { finish: 'gloss' }, 'lens', false), [0, 0, 0], [[0.086, 0.011], [0, 0.016]], 16);
      });
      out.push(b.toWorld([x, y, -0.25]));
    }
  });
  return out;
}
export const poolReach = (rect: Rect, edge: Side): Rect => {
  const by = WEIR + CHANNEL + LIP;
  return edge === 'S' ? { ...rect, d: rect.d + by } : edge === 'N' ? { ...rect, z: rect.z - by, d: rect.d + by } : edge === 'E' ? { ...rect, w: rect.w + by } : { x: rect.x - by, z: rect.z, w: right(rect) - rect.x + by, d: rect.d };
};

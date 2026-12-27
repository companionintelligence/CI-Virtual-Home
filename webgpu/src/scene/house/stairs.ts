import { PIECES } from '../furniture/registry';
import type { Vec2 } from '../geometry/MeshBuilder';
import type { Rect } from '../schema/HomeSpec';
import { contains, type House, type HouseLevel } from './context';
import { buildStair } from './stairs/flights';
import { guardLevel, railColorOf, railOf } from './stairs/guards';
import { planHoles } from './stairs/holes';
import { railLook, stairLook, type StairLook } from './stairs/looks';
import { planStairs, type StairPlan } from './stairs/plan';
import { framing } from './surfaces';

/** Stairs, the railings around every hole in a floor, and the railings a storey lists. */
export function buildStairs(house: House): void {
  const looks = new Map<StairPlan, StairLook>();
  for (const plan of planStairs(house)) { const rail = railLook(house, railOf(house, plan), railColorOf(house, plan)), { handrail } = plan.spec, look = stairLook(plan, handrail ? { ...rail, hand: framing(handrail, false) } : rail); looks.set(plan, look); buildStair(house, plan, look); }
  for (const level of house.levels) { guardLevel(house, level, looks); slideRugs(house, level); }
}

/** Rugs drawn where a stair comes up now are slid off its opening, together with those that lie on them. */
function slideRugs(house: House, level: HouseLevel): void {
  const holes = planHoles(house, level);
  if (holes.length === 0) return;
  for (const { bounds, spec } of level.rooms) {
    const rugs = (spec.items ?? []).flatMap((item) => { const def = PIECES[item.type], a = (item.rot ?? 0) * Math.PI / 180, w = item.w ?? (item.r ? item.r * 2 : def?.size[0] ?? 0), d = item.d ?? (item.r ? item.r * 2 : def?.size[2] ?? 0); return def?.mount === 'rug' ? [{ item: item as { at: Vec2 }, r: item.r ?? 0, x: (Math.abs(w * Math.cos(a)) + Math.abs(d * Math.sin(a))) / 2, z: (Math.abs(w * Math.sin(a)) + Math.abs(d * Math.cos(a))) / 2 }] : []; }).sort((p, q) => q.x * q.z - p.x * p.z);
    rugs.forEach((rug, i) => {
      const [x, z] = rug.item.at, clear = (u: number, v: number): boolean => holes.every((h) => { const dx = Math.max(h.x - u, u - h.x - h.w), dz = Math.max(h.z - v, v - h.z - h.d); return rug.r > 0 ? Math.hypot(Math.max(0, dx), Math.max(0, dz)) > rug.r + 0.05 : dx > rug.x + 0.05 || dz > rug.z + 0.05; });
      if (clear(x, z)) return;
      for (let far = 0.05; far < 1.8; far += 0.05) for (let k = 0; k < 16; k++) {
        const dx = far * Math.cos(k * Math.PI / 8), dz = far * Math.sin(k * Math.PI / 8);
        if (!contains(bounds, x + dx - rug.x, z + dz - rug.z) || !contains(bounds, x + dx + rug.x, z + dz + rug.z) || !clear(x + dx, z + dz)) continue;
        for (const { item } of rugs.slice(i)) if (Math.abs(item.at[0] - x) < rug.x && Math.abs(item.at[1] - z) < rug.z) item.at = [item.at[0] + dx, item.at[1] + dz];
        return;
      }
    });
  }
}

/** Holes in a storey's floor: over the stairs that climb to it, over double-height rooms below, and the ones its spec lists. They do not overlap. */
export const floorHoles = (house: House, level: HouseLevel): Rect[] => planHoles(house, level).map((h) => ({ ...h }));

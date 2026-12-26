import { DataUtils } from 'three/webgpu';
import type { LightField } from '../light/LightField';
import { FINISHES, SPECS } from '../rendering/materials/finishes';
import type { HomePlan } from './plan';
import { finishPart } from './walls';

type Rgb = readonly [number, number, number];
/** The largest surfaces of a room are enough to tell the color of its light. */
const SPOTS = 160;

/**
 * The average color of what each room is made of. A probe sees a room's light times this, so dividing by it leaves the light: an estimate for homes whose light has not
 * been computed beforehand.
 */
export function roomPaint(plan: HomePlan): Rgb[] {
  const sums = plan.rooms.map(() => [1e-6, 1e-6, 1e-6]);
  for (const { kind, positions: p, normals, tints, indices } of plan.batches) if (kind === 'surface' || kind === 'floor') for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i]!, sum = sums[tints[a * 4 + 3]! & 63];
    if (!sum) continue;
    const b = indices[i + 1]! * 3, c = indices[i + 2]! * 3, x = p[a * 3]!, y = p[a * 3 + 1]!, z = p[a * 3 + 2]!, ex = p[b]! - x, ey = p[b + 1]! - y, ez = p[b + 2]! - z, fx = p[c]! - x, fy = p[c + 1]! - y, fz = p[c + 2]! - z, area = Math.hypot(ey * fz - ez * fy, ez * fx - ex * fz, ex * fy - ey * fx);
    const own = tints[a * 4 + 3]! & 64 ? null : SPECS[FINISHES[finishPart(normals[a * 4 + 3]!)]!].color;
    for (let k = 0; k < 3; k++) sum[k]! += area * Math.min(0.92, (tints[a * 4 + k]! / 255) ** 2 * 4 * (own?.[k] ?? 1));
  }
  return sums as unknown as Rgb[];
}

/**
 * The color a gray card would show in each room, read from the light computed beforehand. A probe sees the room itself, so an oak floor and beige walls look like
 * warm light to it, and the camera would turn the garden outside blue to make up for them.
 */
export class RoomWhite {
  private readonly rooms: { texels: Uint32Array; areas: Float32Array }[];
  private readonly colors: (Rgb | null)[];
  private readonly lights: (Rgb | null)[];

  constructor(plan: HomePlan, private readonly field: LightField) {
    const { width, height, shadeRow } = plan.atlas, found = plan.rooms.map((): { texel: number; area: number }[] => []);
    for (const { kind, positions, tints, occlusion, indices } of plan.batches) {
      if (kind !== 'surface' && kind !== 'floor') continue;
      for (let i = 0; i < indices.length; i += 3) {
        const list = found[tints[indices[i]! * 4 + 3]! & 63], corners = [indices[i]!, indices[i + 1]!, indices[i + 2]!] as const, middle = (k: number, size: number): number => corners.reduce((sum, v) => sum + occlusion[v * 2 + k]!, 0) / 3 / 65535 * size - 0.5, y = Math.round(middle(1, height));
        if (!list || corners.some((v) => occlusion[v * 2 + 1]! / 65535 * height > shadeRow)) continue;
        const [e, f] = [1, 2].map((c) => [0, 1, 2].map((k) => positions[corners[c]! * 3 + k]! - positions[corners[0] * 3 + k]!)) as [number[], number[]];
        list.push({ texel: y * width + Math.round(middle(0, width)), area: Math.hypot(e[1]! * f[2]! - e[2]! * f[1]!, e[2]! * f[0]! - e[0]! * f[2]!, e[0]! * f[1]! - e[1]! * f[0]!) });
      }
    }
    this.rooms = found.map((list) => { const most = list.sort((a, b) => b.area - a.area).slice(0, SPOTS); return { texels: Uint32Array.from(most, (s) => s.texel), areas: Float32Array.from(most, (s) => s.area) }; });
    this.colors = this.rooms.map(() => null);
    this.lights = this.rooms.map(() => null);
  }

  /** Reads the light again after it has been mixed. */
  measure(): void {
    const { map } = this.field;
    this.rooms.forEach(({ texels, areas }, room) => {
      const sum = [0, 0, 0], spots: { level: number; area: number }[] = [];
      let all = 0;
      texels.forEach((texel, i) => {
        const [r, g, b] = [0, 1, 2].map((k) => DataUtils.fromHalfFloat(map[texel * 4 + k]!)) as unknown as Rgb, level = 0.2126 * r + 0.7152 * g + 0.0722 * b, area = areas[i]!;
        // Each spot counts by its size and not by its brightness, or one sunlit patch would speak for the room.
        if (level > 1e-3) { [r, g, b].forEach((c, k) => { sum[k]! += c / level * area; }); spots.push({ level, area }); all += area; }
      });
      // Half of the room is brighter. In a mean the walls behind cupboards and the floor under beds, which nobody sees, would count as much as those in view.
      let below = 0;
      const middle = spots.sort((a, b) => a.level - b.level).find(({ area }) => (below += area) >= all / 2)?.level ?? 0;
      this.colors[room] = sum[1]! > 0 ? sum as unknown as Rgb : null;
      this.lights[room] = all > 0 ? sum.map((c) => c / all * middle) as unknown as Rgb : null;
    });
  }

  of(room: number): Rgb | null { return this.colors[room] ?? null; }

  /** Lux on the walls, floor and ceiling of a room at this hour, as a light meter held against them would read, without the sun's own rays. */
  light(room: number): Rgb | null { return this.lights[room] ?? null; }
}

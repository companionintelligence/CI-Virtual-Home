import type { Surface, Vec3, Zone } from '../../geometry/MeshBuilder';
import { lightnessOf, woodFinish } from '../surfaces';
import type { Garden } from './garden';

export type RailStyle = 'glass' | 'metal' | 'timber' | 'cable' | 'colonial';
export interface RailSpec { style: RailStyle; color?: string | undefined }
const COLORS: Record<RailStyle, string> = { glass: '#2b2d30', metal: '#2b2d30', timber: '#6b5440', cable: '#2b2d30', colonial: '#f1efe9' };
const metal = (color: string): Surface => (lightnessOf(color) > 0.55 ? { finish: 'gloss', color } : { finish: 'blackMetal', color });

/** A spec's `rail` in one shape, or null for none. */
export function railOf(rail: unknown, fallback: RailStyle = 'metal', color?: string): RailSpec | null {
  if (rail === undefined || rail === null || rail === false || rail === 'none') return null;
  if (rail === true) return { style: fallback, color };
  if (typeof rail === 'string') return { style: rail as RailStyle, color };
  const own = rail as { style?: RailStyle; color?: string };
  return { style: own.style ?? fallback, color: own.color ?? color };
}

/** A guard rail along points at floor height; it may climb. Posts stand at every corner and evenly between. */
export function buildRail({ b }: Garden, zone: Zone, path: readonly Vec3[], { style, color = COLORS[style] }: RailSpec, { height = 1, collide = true, ends = true }: { height?: number; collide?: boolean; ends?: boolean } = {}): void {
  const wood = style === 'timber' || style === 'colonial', frame: Surface = wood ? (style === 'colonial' || lightnessOf(color) > 0.7 ? { finish: 'paintedWood', color } : { finish: woodFinish(color), color }) : metal(color), brush = b.batch(zone, frame), small = b.small;
  const pitch = style === 'cable' ? 1.3 : style === 'glass' ? 1.45 : 1.7, thick = style === 'colonial' ? 0.1 : style === 'timber' ? 0.085 : 0.045;
  for (let i = 0; i + 1 < path.length; i++) {
    const p = path[i]!, q = path[i + 1]!, dx = q[0] - p[0], dz = q[2] - p[2], run = Math.hypot(dx, dz);
    if (run < 0.03) continue;
    const turn = Math.atan2(-dz, dx) * 180 / Math.PI, climb = (q[1] - p[1]) / run, n = Math.max(1, Math.round(run / pitch)), at = (s: number): number => climb * s, last = i + 2 === path.length;
    b.place(p, turn, () => {
      const bar = (y: number, half: number, tall: number, from = 0, to = run, soft = 0.006): void => {
        // Its section stands square to the slope, its height is plumb, as the posts are.
        const c = Math.min(soft, half * 0.7, tall * 0.45);
        b.sweep(brush, [[-half, 0], [-half, tall - c], [-half + c, tall], [half - c, tall], [half, tall - c], [half, 0]], [[from, at(from) + y, 0], [to, at(to) + y, 0]]);
      };
      const post = (s: number, tall: number): void => {
        const h = thick / 2, y = at(s);
        b.box(brush, [s - h, y - 0.02, -h], [s + h, y + tall, h], { bevel: wood ? 0.005 : 0.003, bake: false, occlude: false, skip: ['B'] });
        if (style === 'colonial') { b.box(brush, [s - h - 0.012, y + tall, -h - 0.012], [s + h + 0.012, y + tall + 0.022, h + 0.012], { bevel: 0.006, bake: false, occlude: false }); b.box(brush, [s - h - 0.01, y - 0.02, -h - 0.01], [s + h + 0.01, y + 0.09, h + 0.01], { bevel: 0.006, bake: false, occlude: false, skip: ['B'] }); }
        else if (!wood) b.box(brush, [s - 0.05, y - 0.004, -0.05], [s + 0.05, y + 0.008, 0.05], { bevel: 0.002, bake: false, occlude: false, skip: ['B'] });
      };
      for (let k = i === 0 && !ends ? 1 : 0; k < (last && ends ? n + 1 : n); k++) post(run * k / n, style === 'colonial' ? height + 0.06 : style === 'timber' ? height - 0.03 : height - 0.012);
      if (style === 'glass') {
        const pane = b.batch(zone, { finish: 'gloss', color: '#dfeae6' }, 'glass', false), rim = b.batch(zone, { finish: 'gloss', color: '#8fb0a6' }, 'surface', false);
        for (let k = 0; k < n; k++) {
          const s0 = run * k / n + thick / 2 + 0.018, s1 = run * (k + 1) / n - thick / 2 - 0.018, y0 = 0.09, y1 = height - 0.07;
          if (s1 - s0 < 0.05) continue;
          b.polygon(pane, [[s0, at(s0) + y0, 0], [s1, at(s1) + y0, 0], [s1, at(s1) + y1, 0], [s0, at(s0) + y1, 0]], { bake: false });
          // The cut edge of the glass, green and bright.
          for (const [u, v] of [[s0, 1], [s1, -1]] as const) b.polygon(rim, v > 0 ? [[u, at(u) + y0, -0.005], [u, at(u) + y0, 0.005], [u, at(u) + y1, 0.005], [u, at(u) + y1, -0.005]] : [[u, at(u) + y0, 0.005], [u, at(u) + y0, -0.005], [u, at(u) + y1, -0.005], [u, at(u) + y1, 0.005]], { bake: false });
          for (const u of [s0, s1]) for (const y of [y0 + 0.12, y1 - 0.12]) b.box(brush, [u - 0.03, at(u) + y - 0.022, -0.012], [u + 0.03, at(u) + y + 0.022, 0.012], { bevel: 0.003, bake: false, occlude: false });
        }
        bar(height - 0.03, 0.022, 0.03);
      } else if (style === 'cable') {
        for (let c = 1; c <= 8; c++) { const y = height * c / 9; b.tube(b.batch(zone, { finish: 'brushedSteel' }, 'surface', false), [[0, at(0) + y, 0], [run, at(run) + y, 0]], 0.003, { segments: 5, caps: false }); }
        bar(height - 0.04, 0.03, 0.04);
      } else {
        const colonial = style === 'colonial', wide = colonial ? 0.032 : wood ? 0.034 : 0.013, count = Math.max(1, Math.round(run / (wood ? 0.125 : 0.112))), low = colonial ? 0.09 : 0.08, top = height - (wood ? 0.07 : 0.03);
        b.small = true;
        const picket = b.batch(zone, frame, 'surface', style !== 'metal');
        for (let k = 0; k < count; k++) {
          const s = run * (k + 0.5) / count, h = wide / 2;
          if (Math.abs(s * n / run - Math.round(s * n / run)) * run / n < thick / 2 + h) continue;
          b.box(picket, [s - h, at(s) + low + 0.02, -h], [s + h, at(s) + top, h], { skip: ['T', 'B'], bake: false, occlude: false });
        }
        b.small = small;
        bar(low, colonial ? 0.03 : wood ? 0.028 : 0.014, colonial ? 0.05 : wood ? 0.045 : 0.03);
        if (wood) { bar(height - 0.075, 0.024, 0.045); bar(height - 0.032, colonial ? 0.04 : 0.055, colonial ? 0.045 : 0.032, 0, run, colonial ? 0.014 : 0.006); }
        else { bar(height - 0.035, 0.014, 0.02); bar(height - 0.014, 0.024, 0.014, 0, run, 0.004); }
      }
      if (collide) { const lo = Math.min(0, at(run)), hi = Math.max(0, at(run)); if (Math.abs(climb) < 0.02) b.collider([0, 0, -0.05], [run, height, 0.05]); else for (let k = 0; k < 4; k++) b.collider([run * k / 4, Math.max(lo, Math.min(at(run * k / 4), at(run * (k + 1) / 4))), -0.04], [run * (k + 1) / 4, Math.min(hi, Math.max(at(run * k / 4), at(run * (k + 1) / 4))) + height, 0.04]); }
    });
  }
}

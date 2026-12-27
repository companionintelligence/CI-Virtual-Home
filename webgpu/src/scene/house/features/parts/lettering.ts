import type { Vec3 } from '../../../geometry/MeshBuilder';
import { canWrite, strokesOf } from '../../../prints/words';
import type { House } from '../../context';
import { WALL_OUT } from '../../metric';
import type { WallText } from '../../parts';
import { markOf } from '../../shell/outside';
import { onWall, runAt, wallPoint } from '../../walls';

/** One line of a sign writer's capitals, painted on the wall itself. */
export function buildWallText(house: House, f: WallText): void {
  const { b } = house, { size = 0.4, y = 3, color = '#8b9aa6', text } = f, level = house.level(f.level), run = runAt(house.runs, level, f.side, f.at, f.edge), what = `wall text "${text}" at ${f.side} ${f.at}`;
  if (!text.trim() || !canWrite(text)) { house.problem(`${what}: it holds a sign that cannot be written`); return; }
  if (!run) { house.problem(`${what}: no wall there`); return; }
  const { wide, strokes } = strokesOf(text), half = wide * size / 2, low = level.floor + y - size / 2, thick = size * 0.075;
  const hole = house.holes.find((h) => h.run.side === run.side && Math.abs(h.run.line - run.line) < 0.05 && Math.abs(h.at - f.at) < h.w / 2 + half + 0.04 && h.sill < low + size + 0.04 && h.head > low - 0.04);
  if (hole) { house.problem(`${what} runs over the ${hole.kind} at ${hole.at.toFixed(2)}`); return; }
  if (f.at - half < run.from - WALL_OUT || f.at + half > run.to + WALL_OUT) { house.problem(`${what} runs over the end of its wall`); return; }
  const [x, , z] = wallPoint(run, f.at, 0, WALL_OUT + 0.6), brush = b.batch(house.yardAt(x, z), { finish: 'paint', color }, 'surface', false), { part } = b;
  b.part = markOf(house, f.side, run.line, [f.at - half, f.at + half], low, low + size);
  onWall(b, run, f.at, low + size / 2, WALL_OUT + 0.0015, () => {
    for (const stroke of strokes) {
      const path = stroke.map(([u, v]): readonly [number, number] => [(u - wide / 2) * size, (v - 0.5) * size]), n = path.length;
      if (n === 1) { const [px, py] = path[0]!; b.polygon(brush, [[px - thick, py - thick, 0], [px + thick, py - thick, 0], [px + thick, py + thick, 0], [px - thick, py + thick, 0]], { bake: false }); continue; }
      // To the left of each point, as far as half the stroke is wide there, so that corners close.
      const side = path.map((c, i): readonly [number, number] => {
        const a = path[Math.max(0, i - 1)]!, e = path[Math.min(n - 1, i + 1)]!, unit = (p: readonly [number, number], q: readonly [number, number]): [number, number] | null => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return l > 1e-6 ? [(q[0] - p[0]) / l, (q[1] - p[1]) / l] : null; };
        const d = unit(a, c) ?? unit(c, e) ?? [1, 0], g = unit(c, e) ?? d, m = [-(d[1] + g[1]), d[0] + g[0]] as const, l = Math.hypot(...m) || 1, k = thick / Math.max(0.5, Math.abs((m[0] * -d[1] + m[1] * d[0]) / l));
        return [m[0] / l * k, m[1] / l * k];
      });
      for (let i = 0; i + 1 < n; i++) { const at = (k: number, e: number): Vec3 => [path[k]![0] + side[k]![0] * e, path[k]![1] + side[k]![1] * e, 0]; b.polygon(brush, [at(i, -1), at(i + 1, -1), at(i + 1, 1), at(i, 1)], { bake: false }); }
    }
  });
  b.part = part;
}

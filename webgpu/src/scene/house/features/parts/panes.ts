import type { Vec3 } from '../../../geometry/MeshBuilder';
import type { House } from '../../context';
import { WALL_OUT } from '../../metric';
import type { ColdWindow } from '../../parts';
import { markOf } from '../../shell/outside';
import { LOOSE } from '../../site/parts/kit';
import { onWall, runAt } from '../../walls';

/** Behind the pane of a window: a second one, the damp between them, and a strip of cold light over what stands there. */
export function buildColdWindow(house: House, f: ColdWindow): void {
  const { b } = house, { mist = 0.6, light = true } = f, level = house.level(f.level), run = runAt(house.runs, level, f.side, f.at, f.edge), what = `cold window at ${f.side} ${f.at}`, hole = run && house.holes.find((h) => h.run === run && Math.abs(h.at - f.at) < h.w / 2 && (h.kind === 'window' || h.kind === 'glass'));
  if (!run || !hole) { house.problem(`${what}: no window or glass wall there for it`); return; }
  if (!hole.room) { house.problem(`${what}: no room behind it`); return; }
  const zone = hole.room.zone, half = hole.w / 2 - 0.03, h = hole.head - hole.sill, high = Math.min(1, Math.max(0, mist)) * (h - 0.1), { part } = b, edge = b.batch(zone, { finish: 'aluminium', color: '#8e9496' }), rubber = b.batch(zone, { finish: 'rubber', color: '#1c1e1f' });
  b.part = markOf(house, f.side, run.line, [hole.at - half, hole.at + half], hole.sill, hole.head);
  onWall(b, run, hole.at, hole.sill, WALL_OUT, () => {
    // The outer pane sits in the middle of the wall; this one stands a hand behind it.
    const z = -0.245, y0 = 0.035, y1 = h - 0.035, n = Math.max(1, Math.ceil(half * 2 / 1.6)), post = 0.028;
    for (const [p, q] of [[[-half, y0 - 0.03], [half, y0]], [[-half, y1], [half, y1 + 0.03]], [[-half, y0], [-half + 0.03, y1]], [[half - 0.03, y0], [half, y1]]] as const) b.box(edge, [p[0], p[1], z - 0.02], [q[0], q[1], z + 0.02], { ...LOOSE, bevel: 0.003 });
    for (let k = 1; k < n; k++) { const x = -half + 2 * half * k / n; b.box(edge, [x - post / 2, y0, z - 0.018], [x + post / 2, y1, z + 0.018], { ...LOOSE, bevel: 0.002 }); }
    b.quad(b.batch(zone, { finish: 'gloss', color: '#131b18' }, 'glass', false), [-half + 0.03, y0, z], [half * 2 - 0.06, 0, 0], [0, y1 - y0, 0], { bake: false });
    b.box(rubber, [-half + 0.03, y0, z + 0.006], [half - 0.03, y0 + 0.012, z + 0.018], LOOSE);
    if (high > 0.05) {
      // The damp lies on the cold side, thickest at the foot. The material reads metres along the pane and the share of its height.
      const { batch, tint } = b.batch(hole.yard, { finish: 'gloss', color: '#e4eceb' }, 'mist', false), normal = b.directionToWorld([0, 0, 1]), along = b.directionToWorld([1, 0, 0]), x0 = -half + 0.03, x1 = half - 0.03, id = ([[x0, y0, 0], [x1, y0, 0], [x1, y0 + high, 1], [x0, y0 + high, 1]] as const).map(([x, y, v]) => { const p = b.toWorld([x, y, z + 0.007] as Vec3); return batch.vertex(p[0], p[1], p[2], ...normal, ...along, 1, x - x0, v, tint, 0, 0, 0); }) as [number, number, number, number];
      batch.triangle(id[0], id[1], id[2]); batch.triangle(id[0], id[2], id[3]);
      // Water that has run down stands along the sill.
      const drop = b.batch(zone, { finish: 'gloss', color: '#dfe9e5' }, 'glass', false), random = house.random(`drops ${f.side} ${f.at}`);
      for (let k = 0; k < half * 16; k++) { const x = x0 + (x1 - x0) * random(), r = 0.004 + random() * 0.007; b.ellipsoid(drop, [x, 0.004, -0.19 - random() * 0.03], [r * 1.4, r * 0.5, r], { segments: 8 }); }
    }
    if (light) {
      b.box(edge, [-half + 0.05, h - 0.075, z - 0.12], [half - 0.05, h - 0.04, z - 0.04], { ...LOOSE, bevel: 0.004 }); b.box(b.batch(zone, { finish: 'gloss', color: '#f3f6ee' }, 'led', false), [-half + 0.07, h - 0.081, z - 0.1], [half - 0.07, h - 0.074, z - 0.06], LOOSE);
      for (const x of half > 0.9 ? [-half * 0.5, half * 0.5] : [0]) house.luminaires.push({ zone, kind: 'pendant', position: b.toWorld([x, h - 0.14, z - 0.16]), lumens: 750, facing: [0, -1, 0] });
    }
  });
  b.part = part;
}

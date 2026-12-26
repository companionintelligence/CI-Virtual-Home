// A whole office: ?office=<id>, one of the list in src/scene/office. &room=<name or zone> stands in a room, &stop=desk|table|studio|server where a story is told.
import { bring } from '../src/scene/furniture/things';
import { OFFICES, planOffice } from '../src/scene/office';
import { query, stage } from './stage';

await bring('all');

type At = [number, number, number];
const id = query.get('office') ?? OFFICES[0]!.id, t0 = performance.now(), plan = planOffice(id), planned = Math.round(performance.now() - t0);
const wanted = query.get('room')?.toLowerCase(), room = wanted ? plan.rooms.find((r) => r.indoor && (r.id === wanted || r.name.toLowerCase().includes(wanted))) : undefined, stop = plan.anchors.find((a) => a.id === query.get('stop'));
let { eye, target: at } = plan.viewpoint as { eye: At; target: At };
if (room) {
  // From one corner toward the opposite one; &turn=1..3 picks another corner.
  const { min, max } = room.box, corner = Number(query.get('turn') ?? 0), x = corner % 2 === 0 ? 0 : 1, z = corner < 2 ? 1 : 0, along = (a: number, b: number, t: number): number => a + (b - a) * t;
  eye = [along(min[0], max[0], x ? 0.9 : 0.1), min[1] + 1.55, along(min[2], max[2], z ? 0.9 : 0.1)]; at = [along(min[0], max[0], x ? 0.2 : 0.8), min[1] + 0.95, along(min[2], max[2], z ? 0.2 : 0.8)];
  // Clear of what stands in that corner, and with nothing tall right in front of the lens.
  const [x0, y, z0] = eye, clear = (px: number, pz: number, gap: number): boolean => px > min[0] + 0.3 && px < max[0] - 0.3 && pz > min[2] + 0.3 && pz < max[2] - 0.3 && !plan.items.some(({ at: [cx, cy, cz], size: [w, h, d], turn }) => {
    const a = turn * Math.PI / 180, c = Math.abs(Math.cos(a)), t = Math.abs(Math.sin(a));
    return cy + h > y - 0.35 && cy < y + 0.2 && Math.abs(px - cx) < (w * c + d * t) / 2 + gap && Math.abs(pz - cz) < (w * t + d * c) / 2 + gap;
  }) && !plan.colliders.some((c) => c.max[1] > y - 0.35 && c.min[1] < y + 0.2 && px > c.min[0] - gap && px < c.max[0] + gap && pz > c.min[2] - gap && pz < c.max[2] + gap);
  const open = (px: number, pz: number): boolean => { const far = Math.hypot(at[0] - px, at[2] - pz); return clear(px, pz, 0.3) && [0.4, 0.8, 1.2, 1.6].every((s) => s > far || clear(px + (at[0] - px) * s / far, pz + (at[2] - pz) * s / far, 0.1)); };
  for (let i = 0; i < 900; i++) { const r = 0.1 * Math.sqrt(i), a = i * 2.39996, px = x0 + Math.cos(a) * r, pz = z0 + Math.sin(a) * r; if (open(px, pz)) { eye = [px, y, pz]; break; } }
}
if (stop) { const { facing: [x, , z], at: [cx, y, cz] } = stop, far = Number(query.get('far') ?? 2.4), a = Math.atan2(x, z) + 0.5; at = [cx, y, cz]; eye = [cx + Math.sin(a) * far, y + 0.55, cz + Math.cos(a) * far]; }
if (plan.problems.length > 0) console.info(`${plan.problems.length} problems\n${[...new Set(plan.problems)].slice(0, 20).join('\n')}`);
await stage(plan, { eye, at, preset: 'bright-midday' }, { planned, problems: plan.problems.length, charts: `${plan.atlas.width}x${plan.atlas.height}`, rooms: plan.rooms.length, stops: plan.anchors.map((a) => a.id).join(' ') });

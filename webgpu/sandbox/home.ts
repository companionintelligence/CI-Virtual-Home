// A whole home. ?house=<id> shows one of the site's homes (public/homes); without it, the default hillside residence. &room=<name or zone> stands in a room; &turn=1..3 picks another corner of it.
import { loadLight, type LightField } from '../src/light/LightField';
import type { HousePlan } from '../src/scene/house/planHouse';
import type { HomePlan } from '../src/scene/plan';
import { bring } from '../src/scene/furniture/things';
import { planPlace } from '../src/scene/planPlace';
import { query, stage, type View } from './stage';

await bring('all');

/** Planned as the site does it, so that light computed beforehand fits. */
async function fetchPlan(id: string | null): Promise<HousePlan> {
  const answer = planPlace(id ? { kind: 'house', source: await (await fetch(`../homes/${id}.json`)).json(), options: {} } : { kind: 'coastal', options: {} });
  if (!answer.ok) throw new Error(answer.message);
  return { ...answer.plan, problems: answer.problems };
}

/** The light computed beforehand for this very state of the home; ?live works it out while drawing instead. */
async function fetchLight(plan: HomePlan): Promise<LightField | null> {
  if (query.has('live')) return null;
  const { homes } = await fetch('../light/index.json').then((r) => r.json(), () => ({ homes: {} })) as { homes: Record<string, string> }, file = homes[plan.id], light = file ? await loadLight(`../light/${file}`, plan) : null;
  console.info(light ? 'light computed beforehand' : file ? 'the light on file belongs to another state of this home' : 'no light on file');
  return light;
}

/** Where to stand in a plan: outside, or with `wanted` in a corner of that room, looking at the opposite one. */
function viewOf(plan: HomePlan, wanted: string | undefined, corner: number): View {
  const room = wanted ? plan.rooms.find((r) => r.indoor && (r.id === wanted || r.name.toLowerCase().includes(wanted))) : undefined;
  if (!room) return { eye: plan.viewpoint.eye as [number, number, number], at: plan.viewpoint.target as [number, number, number] };
  const { min, max } = room.box, x = corner % 2 === 0 ? 0 : 1, z = corner < 2 ? 1 : 0, along = (a: number, b: number, t: number): number => a + (b - a) * t;
  return { eye: [along(min[0], max[0], x ? 0.9 : 0.1), min[1] + 1.55, along(min[2], max[2], z ? 0.9 : 0.1)], at: [along(min[0], max[0], x ? 0.2 : 0.8), min[1] + 0.95, along(min[2], max[2], z ? 0.2 : 0.8)] };
}

const id = query.get('house'), t0 = performance.now(), plan = await fetchPlan(id), planned = Math.round(performance.now() - t0), { problems } = plan;
if (problems.length > 0) console.info(`${problems.length} problems\n${[...new Set(problems)].slice(0, 12).join('\n')}`);
const lab = await stage(plan, { ...viewOf(plan, query.get('room')?.toLowerCase(), Number(query.get('turn') ?? 0)), ...(id ? { preset: 'bright-midday' as const } : {}) },
  { planned, problems: problems.length, charts: `${plan.atlas.width}x${plan.atlas.height}`, rooms: plan.rooms.length }, await fetchLight(plan));
/** For scripts: what each view on a walk around and through a home costs. Always the same walk, so that two versions can be compared. */
Object.assign(window, { walk: async (house: string | null) => {
  const next = await fetchPlan(house), { eye, target } = next.viewpoint, away = Math.hypot(eye[0] - target[0], eye[2] - target[2]), start = Math.atan2(eye[2] - target[2], eye[0] - target[0]);
  await lab.visit(next, viewOf(next, undefined, 0), await fetchLight(next));
  const views: { name: string; view: View }[] = Array.from({ length: 8 }, (_, i) => { const a = start + i * Math.PI / 4; return { name: `outside ${i * 45}`, view: { eye: [target[0] + Math.cos(a) * away, eye[1], target[2] + Math.sin(a) * away], at: target as [number, number, number] } }; });
  for (const room of next.rooms) if (room.indoor && room.box.max[0] - room.box.min[0] > 1.6 && room.box.max[2] - room.box.min[2] > 1.6) for (const corner of [0, 3]) views.push({ name: `${room.name || room.id} ${corner}`, view: viewOf({ ...next, rooms: [room] }, room.id, corner) });
  const costs = [];
  for (const { name, view } of views) costs.push({ name, ...(await lab.measure(next, view)) });
  return costs;
} });
/** For scripts: shows another home, or another room of it. */
Object.assign(window, { visit: async (house: string | null, room?: string, corner = 0) => { const next = await fetchPlan(house); return lab.visit(next, viewOf(next, room, corner), await fetchLight(next)); } });

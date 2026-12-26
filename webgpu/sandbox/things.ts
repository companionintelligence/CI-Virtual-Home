// Single things to be judged from all sides, for scripts/things.mjs. `window.wanted` holds the items as a home would list them, ?quality=1 how finely curves are drawn. Each stands on the floor, at a
// wall, on a stand or under a ceiling of its own; `window.look(i, view)` turns the camera to it, `view` being the turn and the height in degrees, and how much of it is to fill the picture.
import type { PlacedItem } from '../src/scene/furniture/kit';
import { PIECES, placeItem } from '../src/scene/furniture/registry';
import { bring } from '../src/scene/furniture/things';
import { MeshBuilder, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type HomePlan, type Luminaire, type PlanItem, type PlanRoom } from '../src/scene/plan';
import { query, stage } from './stage';

/** Metres between two, so that none is in the picture of another. */
const APART = 16, CEILING = 2.6, STAND = 0.75;
const spec = { id: 'things', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Things', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
const wanted = JSON.parse(query.get('items') ?? '[]') as PlacedItem[], zone = 'room', b = new MeshBuilder(Number(query.get('quality') ?? 1)), luminaires: Luminaire[] = [], placed: PlanItem[] = [], across = Math.ceil(Math.sqrt(wanted.length));
await bring('all');

const things = wanted.map((item, i) => {
  const def = PIECES[item.type];
  if (!def) throw new Error(`There is no ${item.type}`);
  const { size, mount = 'floor', mountY } = def, r = item.r ?? 0, [w, h, d] = [item.w ?? (r * 2 || size[0]), item.h ?? size[1], item.d ?? (r * 2 || size[2])], x = (i % across) * APART, z = Math.floor(i / across) * APART, wall = mount === 'wall' || mount === 'front', top = mount === 'top';
  const back = z - d / 2 - (wall ? 0 : 0.3), ceiling = item.ceiling === undefined ? Math.max(CEILING, h + 0.1) : Number(item.ceiling), free = item.free === true;
  if (!free) b.box(b.batch(zone, { finish: 'paint', color: '#dedad0' }), [x - 5, 0, back - 0.1], [x + 5, Math.max(5, h + 2), back], { skip: ['B'] });
  b.quad(b.batch(zone, { finish: 'oak', color: '#a98a63' }, 'floor', false), [x - 5, 0, z + 7], [10, 0, 0], [0, 0, free ? -12 : back - z - 7]);
  if (top) b.box(b.batch(zone, { finish: 'oak', color: '#7d6248' }), [x - Math.max(w, 0.3) / 2 - 0.06, 0, z - Math.max(d, 0.3) / 2 - 0.06], [x + Math.max(w, 0.3) / 2 + 0.06, STAND, z + Math.max(d, 0.3) / 2 + 0.06], { skip: ['B'], bevel: 0.004 });
  if (mount === 'ceiling') b.box(b.batch(zone, { finish: 'paint', color: '#e8e5dd' }), [x - w / 2 - 0.4, ceiling, z - d / 2 - 0.3], [x + w / 2 + 0.4, ceiling + 0.05, z + d / 2 + 0.4]);
  placeItem({ b, zone, level: 'l1', item, at: [x, z], floor: top ? STAND : 0, turn: 0, palette, ceiling, seed: `${item.type}${i}`, luminaires, items: placed });
  const y0 = top ? STAND : wall ? (item.y as number | undefined) ?? mountY ?? 1.2 : mount === 'ceiling' ? ceiling - h : 0;
  return { type: item.type, mount, size: [w, h, d] as Vec3, center: [x, y0 + h / 2, z] as Vec3 };
});
const far = across * APART, room: PlanRoom = { id: zone, name: 'Things', indoor: false, level: 0, box: { min: [-8, 0, -8], max: [far, 8, far] }, capture: [0, 1.6, 4] };
const plan: HomePlan = {
  id: 'things', name: 'Things', seed: 1, ...packBatches(b, [room], { texelsPerMetre: 24 }), rooms: [room], openings: [], luminaires, glazing: [], colliders: b.colliders, occluders: b.occluders, walkable: [], waters: [], plants: [], grass: [], bounds: { min: [-9, 0, -9], max: [far, 6, far] },
  ground: { kind: 'lot', seed: 1, w: far * 2, d: far * 2, cover: 'gravel', context: 'suburb', street: null, grade: 0, cuts: [{ outline: [[-9, -9], [far, -9], [far, far], [-9, far]], y: -0.3, bank: 1 }] }, items: placed, anchors: [], viewpoint: { eye: [0, 1.6, 4], target: [0, 0.5, 0] },
};
export interface ThingView { turn: number; up: number; /** Share of the picture it fills; above 1 only a part is seen. */ fill?: number; /** Where to look, as shares of its size from its middle. */ to?: Vec3; /** Metres from that point instead of `fill`. */ away?: number }
const viewOf = ({ size: [w, h, d], center }: typeof things[number], { turn, up, fill = 0.9, to = [0, 0, 0], away }: ThingView): { eye: Vec3; at: Vec3 } => {
  const a = turn * Math.PI / 180, e = up * Math.PI / 180, lens = Math.tan(15 * Math.PI / 180), aspect = innerWidth / innerHeight, wide = Math.abs(Math.cos(a)) * w + Math.abs(Math.sin(a)) * d, deep = Math.abs(Math.sin(a)) * w + Math.abs(Math.cos(a)) * d, tall = h * Math.cos(e) + deep * Math.abs(Math.sin(e));
  const at: Vec3 = [center[0] + to[0] * w, center[1] + to[1] * h, center[2] + to[2] * d], l = away ?? Math.max(wide / 2 / lens / aspect, tall / 2 / lens) / fill + deep / 2 * Math.cos(e);
  return { eye: [at[0] + Math.sin(a) * Math.cos(e) * l, Math.max(0.06, at[1] + Math.sin(e) * l), at[2] + Math.cos(a) * Math.cos(e) * l], at };
};
const lab = await stage(plan, { ...viewOf(things[0]!, { turn: 25, up: 15 }), preset: 'overcast-morning' }, { things: things.length }), { camera } = lab;
Object.assign(window, { things, look: async (i: number, view: ThingView) => {
  const { eye, at } = viewOf(things[i]!, view);
  camera.fov = 30; camera.near = 0.03; camera.updateProjectionMatrix(); camera.position.set(...eye); camera.lookAt(...at);
  for (let n = 0; n < 12; n++) { lab.frame(); if (n > 8) await new Promise(requestAnimationFrame); }
} });

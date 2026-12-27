// Every piece of furniture and equipment by itself, for the catalogue of scripts/pieces.mjs. ?group=seating&from=0&count=30. Each stands in a corner of its own, on the floor, at a wall, on a stand
// or under a ceiling; `window.pieces` tells its name, size and the options it reads, and `window.look(i)` turns the camera to it.
import { PIECES, placeItem } from '../src/scene/furniture/registry';
import type { PieceSet, PlacedItem } from '../src/scene/furniture/kit';
import { architecture } from '../src/scene/furniture/architecture';
import { bathroom } from '../src/scene/furniture/bathroom';
import { beds } from '../src/scene/furniture/beds';
import { core } from '../src/scene/furniture/core';
import { decor } from '../src/scene/furniture/decor';
import { greenery } from '../src/scene/furniture/greenery';
import { hobby } from '../src/scene/furniture/hobby';
import { kids } from '../src/scene/furniture/kids';
import { kitchen } from '../src/scene/furniture/kitchen';
import { lamps } from '../src/scene/furniture/lamps';
import { office } from '../src/scene/furniture/office';
import { outdoor } from '../src/scene/furniture/outdoor';
import { seating } from '../src/scene/furniture/seating';
import { staged } from '../src/scene/furniture/staged';
import { storage } from '../src/scene/furniture/storage';
import { tables } from '../src/scene/furniture/tables';
import { textiles } from '../src/scene/furniture/textiles';
import { HOUSEHOLD } from '../src/scene/furniture/household';
import { bring, things } from '../src/scene/furniture/things';
import { wallArt } from '../src/scene/furniture/wallArt';
import { MeshBuilder, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type HomePlan, type Luminaire, type PlanItem, type PlanRoom } from '../src/scene/plan';
import { query, stage } from './stage';

// The household and the things of single lives are fetched when a home asks for them; the catalogue asks for all of them.
await bring('all');
const brought = (household: boolean): PieceSet => Object.fromEntries(Object.entries(things).filter(([type]) => Object.hasOwn(HOUSEHOLD, type) === household));
const GROUPS: Record<string, PieceSet> = { seating, tables, beds, storage, kitchen, bathroom, lamps, textiles, decor, wallArt, greenery, kids, hobby, office, outdoor, core, architecture, staged, household: brought(true), things: brought(false) };
/** What every piece reads, or the planner writes. */
const COMMON = new Set(['type', 'at', 'rot', 'w', 'd', 'h', 'r', 'y', 'dk', 'then', 'toJSON', 'room', 'zone', 'faces', 'crook']);
/** Metres between two pieces, so that none is in the picture of another. */
const APART = 14, CEILING = 2.6, STAND = 0.75;

interface Entry { group: string; type: string; /** Which of several it is. */ n?: number }
const spec = { id: 'pieces', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Pieces', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
/** The things that come in several kinds, chosen by `n`: every kind after the first, up to where the first comes again. */
function variants(): Entry[] {
  const drawn = (type: string, n: number): { size: number; asked: boolean } => {
    const b = new MeshBuilder(1);
    let asked = false;
    try { placeItem({ b, zone: 'room', level: 'l1', item: new Proxy<PlacedItem>({ type, n }, { get: (own, key) => { asked ||= key === 'n'; return Reflect.get(own, key) as unknown; } }), at: [0, 0], floor: 0, turn: 0, palette, ceiling: 2.6, seed: type, luminaires: [], items: [] }); } catch { return { size: -1, asked }; }
    return { size: [...b.batches.values()].reduce((sum, m) => { let k = m.indexCount; for (let i = 0; i < m.indexCount; i += 7) k += Math.abs(m.positions[m.indices[i]! * 3]!) + Math.abs(m.positions[m.indices[i]! * 3 + 1]!); return sum + k; }, 0), asked };
  };
  return Object.keys(staged).flatMap((type) => { const first = drawn(type, 1), out: Entry[] = []; if (first.asked) for (let n = 2; n <= 24; n++) { const { size } = drawn(type, n); if (size < 0 || Math.abs(size - first.size) < 1e-6) break; out.push({ group: 'variants', type, n }); } return out; });
}
const group = query.get('group') ?? 'seating', all: Entry[] = group === 'variants' ? variants() : Object.keys(GROUPS[group]!).map((type) => ({ group, type }));
const from = Number(query.get('from') ?? 0), chosen = all.slice(from, from + Number(query.get('count') ?? 30));
const b = new MeshBuilder(1), luminaires: Luminaire[] = [], placed: PlanItem[] = [], across = Math.ceil(Math.sqrt(chosen.length)), zone = 'room';

const pieces = chosen.map(({ type, n, ...rest }, i) => {
  const { size: [w, h, d], mount = 'floor', mountY } = PIECES[type]!, x = (i % across) * APART, z = Math.floor(i / across) * APART, wall = mount === 'wall' || mount === 'front', top = mount === 'top', read = new Set<string>();
  // What a piece asks of its item are its options.
  const item = new Proxy<PlacedItem>({ type, ...(n && { n }) }, { get: (own, key) => { if (typeof key === 'string' && !COMMON.has(key)) read.add(key); return Reflect.get(own, key) as unknown; } }), back = z - d / 2 - (wall ? 0 : 0.35);
  b.box(b.batch(zone, { finish: 'paint', color: '#e4e0d7' }), [x - 4.5, 0, back - 0.1], [x + 4.5, 5.5, back], { skip: ['B'] });
  b.quad(b.batch(zone, { finish: 'concrete', color: '#b9b4aa' }, 'floor', false), [x - 4.5, 0, z + 6.5], [9, 0, 0], [0, 0, back - z - 6.5]);
  if (top) b.box(b.batch(zone, { finish: 'paint', color: '#cfcbc2' }), [x - Math.max(w, 0.3) / 2 - 0.05, 0, z - Math.max(d, 0.3) / 2 - 0.05], [x + Math.max(w, 0.3) / 2 + 0.05, STAND, z + Math.max(d, 0.3) / 2 + 0.05], { skip: ['B'], bevel: 0.004 });
  let fault = '';
  try { if (!placeItem({ b, zone, level: 'l1', item, at: [x, z], floor: top ? STAND : 0, turn: 0, palette, ceiling: CEILING, seed: type, luminaires, items: placed })) fault = 'not built'; } catch (error) { fault = String(error); }
  const own = placed[placed.length - 1], at = own && own.type === type && Math.abs(own.at[0] - x) < 1 ? own : null, y0 = mount === 'ceiling' ? CEILING - h : at ? at.at[1] : top ? STAND : wall ? mountY ?? 1.2 : 0;
  return { ...rest, type, ...(n && { n }), mount, size: [w, h, d], options: [...read].sort(), fault, center: [x, y0 + h / 2, z] as Vec3 };
});
const far = across * APART, room: PlanRoom = { id: zone, name: 'Pieces', indoor: false, level: 0, box: { min: [-8, 0, -8], max: [far, 8, far] }, capture: [0, 1.6, 4] };
const plan: HomePlan = {
  id: 'pieces', name: 'Pieces', seed: 1, ...packBatches(b, [room], { texelsPerMetre: 24 }), rooms: [room], openings: [], luminaires, glazing: [], colliders: b.colliders, occluders: b.occluders, walkable: [], waters: [], plants: [], grass: [],
  ground: { kind: 'lot', seed: 1, w: far * 2, d: far * 2, cover: 'gravel', context: 'suburb', street: null, grade: 0, cuts: [{ outline: [[-9, -9], [far, -9], [far, far], [-9, far]], y: -0.3, bank: 1 }] }, items: placed, anchors: [], bounds: { min: [-8, 0, -8], max: [far, 6, far] }, viewpoint: { eye: [0, 1.6, 4], target: [0, 0.5, 0] },
};
/** From the front, a little from the side and from above, as near as the whole of it can be seen. */
const viewOf = ({ size: [w, h, d], center: [x, y, z], mount }: typeof pieces[number]): { eye: Vec3; at: Vec3 } => {
  const lens = Math.tan(15 * Math.PI / 180), aspect = innerWidth / innerHeight, wide = w * 0.88 + d * 0.5, tall = h * 0.95 + d * 0.38, away = Math.max(wide / 2 / lens / aspect, tall / 2 / lens, 0.45) * 1.16 + d / 2, turn = (mount === 'wall' || mount === 'front' ? 18 : 29) * Math.PI / 180, up = (mount === 'ceiling' ? -6 : mount === 'rug' ? 42 : 19) * Math.PI / 180;
  return { eye: [x + Math.sin(turn) * Math.cos(up) * away, Math.max(0.15, y + Math.sin(up) * away), z + Math.cos(turn) * Math.cos(up) * away], at: [x, y, z] };
};
const first = viewOf(pieces[0]!), lab = await stage(plan, { ...first, preset: 'overcast-morning' }, { pieces: pieces.length });
const camera = lab.camera;
Object.assign(window, { pieces, left: all.length - from - pieces.length, look: async (i: number) => {
  const { eye, at } = viewOf(pieces[i]!);
  camera.fov = 30; camera.updateProjectionMatrix(); camera.position.set(...eye); camera.lookAt(...at);
  for (let n = 0; n < 10; n++) { lab.frame(); if (n > 6) await new Promise(requestAnimationFrame); }
} });

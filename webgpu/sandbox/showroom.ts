// Furniture and finishes on their own. ?types=sectional,armchair&style=cottage&turn=25 or &items=[{"type":"rug","pattern":"kilim"}]; ?finishes=brick,oak&color=%23c9bfae shows materials.
// &near looks at small things from close by: those for tables lie on one long top, &gap (0.12) apart, and the picture is filled with them.
// Pieces stand in rows of &cols in front of a wall, wall pieces hang on it, small things stand on a plinth. &gap=metres between them, &zoom=1.5 moves closer.
import { placeItem, PIECES } from '../src/scene/furniture/registry';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { MeshBuilder, type Finish, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { roomPalette, housePalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room, StyleKey } from '../src/scene/house/types';
import { packBatches, type HomePlan, type Luminaire, type PlanItem, type PlanRoom } from '../src/scene/plan';
import { query, stage } from './stage';

const style = (query.get('style') ?? 'modern') as StyleKey, spec = { id: 'showroom', styleKey: style, palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Showroom', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
const items: PlacedItem[] = query.has('items') ? JSON.parse(query.get('items')!) as PlacedItem[] : (query.get('types') ?? '').split(',').filter(Boolean).map((type) => ({ type })), finishes = (query.get('finishes') ?? '').split(',').filter(Boolean) as Finish[];
const b = new MeshBuilder(1), luminaires: Luminaire[] = [], placed: PlanItem[] = [], zone = 'room', near = query.has('near'), gap = Number(query.get('gap') ?? (near ? 0.12 : 0.5)), turn = Number(query.get('turn') ?? 0), missing: string[] = [];
const count = Math.max(items.length, finishes.length), columns = Number(query.get('cols') ?? Math.ceil(Math.sqrt(count * 1.8)));
let x = 0, z = 0, deepest = 0, widest = 0, tallest = 0.4;
const next = (i: number, w: number, d: number): { x: number; z: number } => {
  if (i > 0 && i % columns === 0) { x = 0; z += deepest + gap; deepest = 0; }
  const slot = { x: x + w / 2, z: z + d / 2 };
  x += w + gap; deepest = Math.max(deepest, d); widest = Math.max(widest, x - gap);
  return slot;
};
items.forEach((item, i) => {
  const def = PIECES[item.type], [dw, dh, dd] = def?.size ?? [0.5, 0.5, 0.5], w = item.w ?? (item.r ? item.r * 2 : dw), d = item.d ?? (item.r ? item.r * 2 : dd), h = item.h ?? dh, wall = def?.mount === 'wall' || def?.mount === 'front', top = def?.mount === 'top', at = next(i, Math.max(w, top ? 0.4 : 0.3), wall ? 0.4 : Math.max(d, top ? 0.4 : 0.3));
  if (top && !near) b.box(b.batch(zone, { finish: 'paint', color: '#d9d6d0' }), [at.x - Math.max(w, 0.36) / 2 - 0.02, 0, at.z - Math.max(d, 0.36) / 2 - 0.02], [at.x + Math.max(w, 0.36) / 2 + 0.02, 0.75, at.z + Math.max(d, 0.36) / 2 + 0.02], { skip: ['B'], bevel: 0.004 });
  if (wall) b.box(b.batch(zone, { finish: 'paint', color: '#e9e5dc' }), [at.x - w / 2 - gap / 2, 0, at.z - d / 2 - 0.1], [at.x + w / 2 + gap / 2, 3, at.z - d / 2], { skip: ['B'] });
  if (!placeItem({ b, zone, level: 'l1', item, at: [at.x, at.z], floor: top ? 0.75 : 0, turn: wall ? 0 : turn, palette, ceiling: 3, seed: `${item.type}:${i}`, luminaires, items: placed })) missing.push(item.type);
  tallest = Math.max(tallest, def?.mount === 'ceiling' ? 3 : (top ? 0.75 : wall ? 1.4 : 0) + h);
});
finishes.forEach((finish, i) => {
  const at = next(i, 1.7, 0.9), brush = b.batch(zone, { finish, color: query.get('color') ?? undefined });
  b.box(brush, [at.x - 0.85, 0, at.z - 0.35], [at.x + 0.35, 1.2, at.z - 0.25], { bevel: 0.004 });
  b.ellipsoid(brush, [at.x + 0.6, 0.25, at.z - 0.05], [0.25, 0.25, 0.25], { segments: 48 });
  b.roundedBox(brush, [at.x - 0.75, 0, at.z], [at.x - 0.2, 0.32, at.z + 0.4], 0.05);
  b.cylinder(brush, [at.x + 0.12, 0, at.z + 0.2], [at.x + 0.12, 0.5, at.z + 0.2], 0.1, { segments: 32 });
  tallest = Math.max(tallest, 1.2);
});
z += deepest;
const onTop = items.some((item) => PIECES[item.type]?.mount === 'top');
if (near && onTop) b.box(b.batch(zone, { finish: (query.get('top') ?? 'oak') as Finish }), [-0.25, 0, -0.2], [widest + 0.25, 0.75, z + 0.2], { skip: ['B'], bevel: 0.006 });
const floor = b.batch(zone, { finish: (query.get('floor') ?? 'concrete') as Finish, color: query.get('floor') ? undefined : '#b9b4aa' }, 'floor', false), room: PlanRoom = { id: zone, name: 'Showroom', indoor: false, level: 0, box: { min: [-6, 0, -3], max: [widest + 6, 6, z + 8] }, capture: [widest / 2, 1.6, z + 2.5] };
b.quad(floor, [-6, 0, z + 8], [widest + 12, 0, 0], [0, 0, -(z + 11)]);
b.quad(b.batch(zone, { finish: 'paint', color: '#cfcac0' }), [-6, 0, -3], [widest + 12, 0, 0], [0, 3.6, 0]);
const plan: HomePlan = {
  id: 'showroom', name: 'Showroom', seed: 1, ...packBatches(b, [room], { texelsPerMetre: 32 }), rooms: [room], openings: [], luminaires, glazing: [], colliders: b.colliders, occluders: b.occluders, walkable: [], waters: [], plants: [], grass: [],
  ground: { kind: 'lot', seed: 1, w: 60, d: 60, cover: 'gravel', context: 'suburb', street: null, grade: 0, cuts: [{ outline: [[-7, -4], [widest + 7, -4], [widest + 7, z + 9], [-7, z + 9]], y: -0.3, bank: 1 }] }, items: placed, anchors: [], bounds: { min: [-6, 0, -3], max: [widest + 6, 4, z + 6] }, viewpoint: { eye: [0, 1.6, 4], target: [0, 0.5, 0] },
};
const zoom = Number(query.get('zoom') ?? 1), low = near && onTop ? 0.75 : near && items.every((item) => ['wall', 'front'].includes(PIECES[item.type]?.mount ?? '')) ? 1.2 : 0, high = near ? tallest - low : tallest;
const reach = near ? Math.max(widest / 1.8, high * 1.6, z * 0.95) / zoom : Math.max((widest + 0.3) / 1.85, tallest * 1.05, z * 0.62) / zoom + z * 0.3, middle: Vec3 = near ? [widest / 2, low + high * 0.45, z / 2] : [widest / 2, tallest * 0.42, z * 0.45];
await stage(plan, { eye: [middle[0] + reach * 0.18, middle[1] + reach * (near ? 0.75 : 0.5), z * 0.45 + reach * 1.05], at: middle as [number, number, number], preset: 'bright-midday' }, { pieces: placed.length, ...(missing.length > 0 ? { missing } : {}), triangles3d: plan.batches.reduce((n, p) => n + p.indices.length / 3, 0), batches: plan.batches.length });

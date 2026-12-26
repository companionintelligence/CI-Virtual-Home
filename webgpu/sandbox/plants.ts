// Plants on their own. ?species=oak,birch shows each in a row near the camera, once more in the middle distance and once far off; without it, a kind: &kind=tree|shrub|flower|groundcover|grass|climber|hedge.
// &one=1 leaves only the near row, &gap=metres, &zoom=1.5 moves closer, &cover=lawn|gravel sets the ground. Climbers get a wall.
import { climberOver } from '../src/scene/foliage/climbing';
import { hedgeAlong, plantOf, SPECIES, speciesInfo, type SpeciesName } from '../src/scene/foliage/species';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { seeded } from '../src/scene/noise';
import { packBatches, type HomePlan, type Plant, type PlanRoom } from '../src/scene/plan';
import { query, stage } from './stage';

const kind = query.get('kind') ?? 'tree', names = (query.get('species')?.split(',') ?? Object.keys(SPECIES).filter((name) => speciesInfo(name as SpeciesName).kind === kind && name !== 'hedge-end')) as SpeciesName[];
const random = seeded(5), plants: Plant[] = [], b = new MeshBuilder(1), zone = 'yard', gap = Number(query.get('gap') ?? 0.4), wall = b.batch(zone, { finish: 'stucco' });
const rows = query.has('one') ? [0] : [0, 1, 2], tallest = Math.max(...names.map((n) => speciesInfo(n).height)), widest = Math.max(...names.map((n) => speciesInfo(n).spread));
let wide = 0;
for (const row of rows) {
  // Far rows hold each plant several times, as gardens do.
  const z = [0, -Math.max(9, tallest * 3.2), -Math.max(26, tallest * 8)][row]!;
  let x = 0;
  for (const name of names) {
    const info = speciesInfo(name), w = name === 'hedge' ? 3 : info.kind === 'climber' ? 2 : info.spread, at = x + w / 2;
    if (name === 'hedge') plants.push(...hedgeAlong([[x, z], [x + w, z]], { height: 1.2, width: 0.6 }), ...hedgeAlong([[x, z + 1.2], [x + w, z + 1.2]], { height: 0.45, width: 0.35, seed: 4 }));
    else if (info.kind === 'climber') { b.box(wall, [x, 0, z - 0.2], [x + w, 2.4, z]); plants.push(...climberOver(name, [x + w, z], [x, z], { y: 0, height: 2, seed: x * 7 })); } else plants.push({ ...plantOf(name, { x: at, z }, random), height: info.height * (row === 0 ? 1 : 0.9 + random() * 0.2), ...(info.aquatic && name === 'water-lily' ? { y: 0.02 } : {}) });
    x += w + gap;
  }
  wide = Math.max(wide, x - gap);
}
const room: PlanRoom = { id: zone, name: 'Yard', indoor: false, level: 0, box: { min: [-20, 0, -80], max: [wide + 20, 12, 40] }, capture: [wide / 2, 1.6, 6] };
b.box(b.batch(zone, { finish: 'concrete' }), [-3, 0, 3], [-2.6, 0.4, 3.4]);
const reach = Math.max(wide / 1.8, tallest * 1.02, widest) / Number(query.get('zoom') ?? 1);
const plan: HomePlan = {
  id: 'plants', name: 'Plants', seed: 1, ...packBatches(b, [room], { texelsPerMetre: 16 }), prints: [], rooms: [room], openings: [], luminaires: [], glazing: [], colliders: [], occluders: [], walkable: [], waters: [], plants,
  grass: query.get('cover') === 'gravel' ? [] : [{ outline: [[-20, -60], [wide + 20, -60], [wide + 20, 30], [-20, 30]], holes: [], height: 0.05, density: 1, kind: 'lawn' }],
  ground: { kind: 'lot', seed: 1, w: 200, d: 200, cover: query.get('cover') === 'gravel' ? 'gravel' : 'lawn', context: 'suburb', street: null, grade: 0, cuts: [] }, items: [], anchors: [], bounds: { min: [-2, 0, -Math.max(9, tallest * 3.2) - 4], max: [wide + 2, tallest * 1.1, 4] }, viewpoint: { eye: [0, 1.6, 4], target: [0, 0.5, 0] },
};
await stage(plan, { eye: [wide / 2, Math.max(1.1, Math.min(1.7, tallest * 0.9)), reach * 1.05 + widest / 2], at: [wide / 2, tallest * 0.45, 0], preset: 'bright-midday' }, { plants: plants.length, names: names.join() });

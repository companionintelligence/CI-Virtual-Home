import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { plantOf, type SpeciesName } from '../../../foliage/species';
import type { CropRows } from '../../parts';
import type { Entry, Garden } from '../garden';
import { mix, slab } from '../shapes';

/** What a row grows, how tall and wide each plant is, how far apart they stand and how much room the row takes. */
const CROPS: Readonly<Record<CropRows['crops'][number], { species: SpeciesName; h: number; r: number; apart: number; room: number }>> = {
  beans: { species: 'runner-bean', h: 2.15, r: 0.23, apart: 0.3, room: 0.7 }, tomatoes: { species: 'cane-tomato', h: 1.65, r: 0.26, apart: 0.5, room: 0.7 }, leeks: { species: 'leek', h: 0.5, r: 0.2, apart: 0.19, room: 0.36 },
  lettuce: { species: 'lettuce', h: 0.2, r: 0.15, apart: 0.29, room: 0.36 }, dahlias: { species: 'dahlia', h: 0.95, r: 0.38, apart: 0.6, room: 0.75 }, herbs: { species: 'rosemary', h: 0.4, r: 0.2, apart: 0.36, room: 0.42 }, hollyhocks: { species: 'hollyhock', h: 1.8, r: 0.32, apart: 0.5, room: 0.6 },
};

/** Vegetables in rows in the open ground, each on its own low ridge, with a string from peg to peg. The rows run along the part's own x and follow the ground. */
export function buildCropRows(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, w = 4, crops, young = 0, box = 0 } = item as unknown as CropRows, a = rot * Math.PI / 180, random = g.random(i, 'rows');
  if (!Array.isArray(crops) || crops.length === 0 || crops.some((c) => !Object.hasOwn(CROPS, c))) { g.problem(`crop-rows ${i}: crops can be ${Object.keys(CROPS).join(', ')}`); return; }
  const close = box > 0 ? 0.75 : 1, deep = crops.reduce((sum, c) => sum + CROPS[c].room * close, box > 0 ? 0 : 0.2), world = (x: number, z: number): Vec2 => [at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a)], y = (p: Vec2): number => g.standAt(p[0], p[1], item.y) + (box > 0 ? box - 0.09 : 0), zone = house.yardAt(at[0], at[1]);
  const soil = b.batch(zone, { finish: 'soil', color: '#43331f' }), cane = b.batch(zone, { finish: 'pine', color: '#a98d57' }), wood = b.batch(zone, { finish: 'oak', color: '#7b654a' }), string = b.batch(zone, { finish: 'canvas', color: '#cfc2a0' }), label = b.batch(zone, { finish: 'paintedWood', color: '#e6e0d0' });
  let z = -deep / 2 + (box > 0 ? 0 : 0.1);
  crops.forEach((crop, k) => {
    const { species, h, r } = CROPS[crop], apart = CROPS[crop].apart * close, room = CROPS[crop].room * close, mid = z + room / 2, long = w - 0.3, n = Math.max(2, Math.round(long / apart)), cells = Math.max(6, Math.round(w / 0.22)), tall = crop === 'beans', ridge = 0.075;
    // The ridge, crumbled and never quite straight; between two of them one walks.
    b.grid(soil, cells, 8, (u, v): Vec3 => { const edge = Math.min(1, u * cells / 1.5, (1 - u) * cells / 1.5), p = world((u - 0.5) * w, z + v * room), s = Math.sin(Math.PI * v), rough = v > 0 && v < 1 ? (random() - 0.5) * 0.022 : 0; return [p[0], y(p) - 0.03 + (0.045 + ridge * Math.pow(s, 1.4) + rough) * edge, p[1]]; });
    for (let j = 0; j < n; j++) {
      if (random() < 0.05 && !tall) continue;
      const [px, pz] = world(mix(-long / 2, long / 2, (j + 0.5) / n) + (random() - 0.5) * 0.03, mid + (random() - 0.5) * 0.03), grown = 1 - young * 0.6;
      house.plants.push(plantOf(species, { x: px, z: pz, y: y([px, pz]) + ridge - 0.01 }, random, { height: h * grown * (0.88 + random() * 0.2), radius: r * grown * (0.9 + random() * 0.18) }));
    }
    const end = (x: number): Vec3 => { const p = world(x, mid); return [p[0], y(p), p[1]]; }, [e, f] = [end(-w / 2 + 0.05), end(w / 2 - 0.05)];
    if (tall) {
      // A cane along the top that all poles are tied to, and a strut at each end against the wind.
      const up = h * (1 - young * 0.6) * 0.9 + 0.05, [p, q] = [[e[0], e[1] + up, e[2]], [f[0], f[1] + up, f[2]]] as [Vec3, Vec3]; b.cylinder(cane, p, q, 0.011, { segments: 7 });
      for (const [foot, top, s] of [[e, p, 1], [f, q, -1]] as const) { b.cylinder(wood, [foot[0], foot[1] - 0.3, foot[2]], [top[0], top[1] + 0.06, top[2]], 0.022, { segments: 7 }); if (box > 0) continue; const side = world(s * (-w / 2 + 0.05) , mid + 0.75), low = y(side); b.cylinder(cane, [side[0], low - 0.1, side[1]], [mix(foot[0], top[0], 0.8), mix(foot[1], top[1], 0.8), mix(foot[2], top[2], 0.8)], 0.012, { segments: 6 }); }
    } else {
      for (const o of [e, f]) b.cylinder(wood, [o[0], o[1] - 0.12, o[2]], [o[0], o[1] + 0.24, o[2]], 0.013, { segments: 6 });
      if (k % 2 === 0) b.tube(string, Array.from({ length: 9 }, (_, j): Vec3 => { const t = j / 8, p = world(mix(-w / 2 + 0.05, w / 2 - 0.05, t), mid); return [p[0], y(p) + 0.2 - 0.02 * Math.sin(Math.PI * t), p[1]]; }), 0.0016, { segments: 4 });
    }
    // A label of white wood at the head of the row.
    { const p = world(-w / 2 + 0.14, mid + 0.07); b.place([p[0], y(p) + 0.05, p[1]], rot + (random() - 0.5) * 30, () => b.box(label, [-0.02, -0.08, -0.003], [0.02, 0.16, 0.003], { bake: false, occlude: false, bevel: 0.0015 }), { pitch: (random() - 0.5) * 12 }); }
    z += room;
  });
  const outline = slab(at, w, deep, rot);
  if (box > 0) {
    const boards = b.batch(zone, { finish: 'oak', color: '#8a745a' }), floor = g.standAt(at[0], at[1], item.y), T = 0.032, x = w / 2, d = deep / 2;
    b.place([at[0], floor, at[1]], rot, () => { for (const s of [-1, 1]) { b.box(boards, [-x - T, 0, s > 0 ? d : -d - T], [x + T, box, s > 0 ? d + T : -d], { bevel: 0.004, skip: ['B'] }); b.box(boards, [s > 0 ? x : -x - T, 0, -d + 0.001], [s > 0 ? x + T : -x, box, d - 0.001], { bevel: 0.004, skip: ['B', 'N', 'S'] }); } b.collider([-x - T, 0, -d - T], [x + T, 1.2, d + T]); });
    g.take('object', outline, i); return;
  }
  g.beds.push(item.y === undefined ? { outline, y: 0.01, lies: true, tone: undefined } : { outline, y: y(at), tone: undefined }); g.take('object', outline, i);
}

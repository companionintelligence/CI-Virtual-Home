import type { Brush, Surface, Vec2 } from '../../geometry/MeshBuilder';
import { LAWN_COLOR, plantOf, type SpeciesName } from '../../foliage/species';
import type { Site } from './neighbours';
import { CAR_COLORS, distantCar } from '../../furniture/parts/d/car';
import { plotGarden } from './plots';
import { BACK_ROW, FAR_ROW, PAVEMENT } from './quarters';
import { gap, overlapping } from './shapes';
import { farLamp } from './street';
import { SKY, WALK_Y, type World } from './world';

/** An open plot between the houses, in the street's frame. */
export interface Park { x0: number; x1: number; z0: number; z1: number; /** Bays for the cars of the houses around it instead of lawn and trees. */ cars?: boolean }
/** Width of the lane behind the houses of a row. */
const ALLEY = 4.4;

/** What lies between the buildings of a city: front gardens behind railings, walled yards, the lane that serves them, small parks, and lawns around the taller blocks. */
export function buildCityGround(world: World, sites: readonly Site[], parks: readonly Park[]): void {
  const { g, front, street } = world, { b, house, grade } = g, random = house.random('city');
  const of = (surface: Surface): Brush => b.batch(SKY, surface, 'surface', false), lawn = of({ finish: 'lawn', color: LAWN_COLOR }), slabs = of({ finish: 'sidewalk', tint: '#d9d6d0' }), pavers = of({ finish: 'pavers', color: '#9a8f82' }), gravel = of({ finish: 'gravel', color: '#a79b86' }), stone = of({ finish: 'concrete', color: '#9b9992' }), brick = of({ finish: 'brick', color: '#80604f' }), iron = of({ finish: 'blackMetal', color: '#25292b' }), timber = of({ finish: 'cedar', color: '#6f5a45' });
  const plain = { bake: false, occlude: false } as const, sheet = (to: Brush, x0: number, x1: number, z0: number, z1: number, y: number): void => { if (x1 - x0 > 0.05 && z1 - z0 > 0.05) b.quad(to, [x0, y, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1], { bake: false }); };
  /** A plot with a stone edge around it, its ground a hand's width over the road. */
  const plot = (to: Brush, x0: number, x1: number, z0: number, z1: number, y = 0.11): void => {
    sheet(to, x0 + 0.14, x1 - 0.14, z0 + 0.14, z1 - 0.14, y - 0.012);
    for (const [a, c, e, f] of [[x0, x1, z0, z0 + 0.14], [x0, x1, z1 - 0.14, z1], [x0, x0 + 0.14, z0 + 0.14, z1 - 0.14], [x1 - 0.14, x1, z0 + 0.14, z1 - 0.14]] as const) b.box(stone, [a, -0.05, e], [c, y, f], { ...plain, skip: ['B'] });
  };
  const tree = (p: Vec2, kinds: readonly SpeciesName[], tall: number, y: number): void => { const kind = kinds[Math.floor(random() * kinds.length)]!; if (gap(p, world.sight[0]) > 10 && world.clearView(p, tall * 0.26 + 3)) house.plants.push(plantOf(kind, { x: p[0], z: p[1], y }, random, { height: tall * (0.8 + random() * 0.4) })); };

  for (const { plan, at, turn, row } of sites) {
    if (plan.kind !== 'town' || row === 'shore' || row === 'quarter') continue;
    const a = turn * Math.PI / 180, [, lz] = world.local(at), out = (x: number, z: number): Vec2 => [at[0] + x * Math.cos(a) + z * Math.sin(a), at[1] - x * Math.sin(a) + z * Math.cos(a)], near = Math.hypot(...at) < 46, half = plan.w / 2, back = -plan.d / 2;
    const ahead = row === 'near' ? front - lz - plan.d / 2 : row === 'far' && street ? lz - front - street.end - plan.d / 2 : lz - plan.d / 2 + front + BACK_ROW - PAVEMENT, behind = row === 'near' ? lz - plan.d / 2 + front : row === 'back' ? -front - ALLEY - lz - plan.d / 2 : front + (street?.end ?? 0) + FAR_ROW - lz - plan.d / 2;
    // The home's own lot is closed along its edge already.
    const beside = (s: number): boolean => row === 'near' && Math.abs(Math.abs(world.local(out(s * half, 0))[0]) - world.half) < 0.7;
    b.place([at[0], grade, at[1]], turn, () => {
      if (ahead > 0.6) {
        // Shops open onto the pavement; the others keep a strip of green behind a railing.
        sheet(plan.shop ? slabs : pavers, -half, half, plan.d / 2, plan.d / 2 + ahead, WALK_Y - 0.002);
        if (!plan.shop) for (const [x0, x1] of [[-half + 0.12, plan.door.x - 0.8], [plan.door.x + 0.8, half - 0.12]] as const) {
          if (x1 - x0 < 0.8) continue;
          const z = plan.d / 2 + ahead - 0.2;
          b.box(stone, [x0, 0, z - 0.09], [x1, 0.22, z + 0.09], { ...plain, skip: ['B'] });
          if (near) {
            for (const y of [0.34, 0.98]) b.box(iron, [x0, y, z - 0.012], [x1, y + 0.03, z + 0.012], plain);
            for (let x = x0 + 0.07; x < x1; x += 0.13) b.box(iron, [x - 0.008, 0.22, z - 0.008], [x + 0.008, 1.1, z + 0.008], { ...plain, skip: ['B'] });
          }
          if (near || random() < 0.5) for (let x = x0 + 0.45; x < x1 - 0.2; x += 0.78 + random() * 0.2) { const p = out(x, plan.d / 2 + ahead * 0.48); house.plants.push(plantOf(random() < 0.75 ? 'boxwood' : 'topiary-ball', { x: p[0], z: p[1], y: grade }, random, { height: 0.62 + random() * 0.2 })); }
        }
      }
      // Ground under the house, for when it makes way: the yard goes on between its walls to a low one along the pavement.
      const tall = 1.75 + random() * 0.3, close = Math.hypot(...at) < 31 && row !== 'far';
      if (close) {
        sheet(lawn, -half + 0.06, half - 0.06, back, plan.d / 2 - 0.06, 0.028);
        for (const s of [-1, 1]) if (!beside(s)) { const x = s * (half - 0.16); b.box(brick, [x - 0.055, 0, back], [x + 0.055, tall, plan.d / 2 - 0.1], { ...plain, skip: ['B'] }); b.box(stone, [x - 0.08, tall, back], [x + 0.08, tall + 0.05, plan.d / 2 - 0.1], { ...plain, skip: ['B'] }); }
        for (const [x0, x1] of [[-half + 0.2, plan.door.x - 0.6], [plan.door.x + 0.6, half - 0.2]] as const) if (x1 - x0 > 0.3) { b.box(brick, [x0, 0, plan.d / 2 - 0.36], [x1, 0.62, plan.d / 2 - 0.16], { ...plain, skip: ['B'] }); b.box(stone, [x0, 0.62, plan.d / 2 - 0.39], [x1, 0.68, plan.d / 2 - 0.13], { ...plain, skip: ['B'] }); }
        plotGarden(b, { ...plan, w: plan.w - 0.5, d: plan.d - 0.7 }, house.random(`plot:${at[0].toFixed(1)},${at[1].toFixed(1)}`));
      }
      if (behind < 1.6) return;
      const deep = behind - 0.12, green = random();
      sheet(green < 0.5 ? lawn : green < 0.8 ? pavers : gravel, -half, half, back - deep, back, 0.03);
      if (green < 0.5) sheet(slabs, -half + 0.2, half - 0.2, back - 1.9, back, 0.05);
      if (row === 'far' && Math.hypot(...at) > 70) return;
      for (const s of [-1, 1]) if (!beside(s)) { const x = s * (half - 0.055); b.box(brick, [x - 0.055, 0, back - deep], [x + 0.055, tall, back], { ...plain, skip: ['B'] }); b.box(stone, [x - 0.08, tall, back - deep], [x + 0.08, tall + 0.05, back], { ...plain, skip: ['B'] }); }
      // The gate to the lane.
      const door = (random() - 0.5) * (plan.w - 2.6);
      for (const [x0, x1] of [[-half, door - 0.5], [door + 0.5, half]] as const) { b.box(brick, [x0, 0, back - deep - 0.11], [x1, tall, back - deep + 0.11], { ...plain, skip: ['B'] }); b.box(stone, [x0, tall, back - deep - 0.15], [x1, tall + 0.06, back - deep + 0.15], { ...plain, skip: ['B'] }); }
      b.box(timber, [door - 0.5, 0.04, back - deep - 0.03], [door + 0.5, tall - 0.12, back - deep + 0.02], { ...plain, upright: true });
    });
    if (behind > 4 && row !== 'far' && random() < 0.6) tree(out((random() - 0.5) * plan.w * 0.6, back - behind * 0.6), ['birch', 'maple', 'cherry', 'apple'], 4.6, grade);
    if (behind > 1.6 && row !== 'far' && near) for (let k = 0; k < 3; k++) { const p = out((random() < 0.5 ? -1 : 1) * (half - 0.7), back - 1.2 - random() * (behind - 2)); house.plants.push(plantOf(random() < 0.5 ? 'viburnum' : 'hydrangea', { x: p[0], z: p[1], y: grade }, random)); }
  }

  for (const { x0, x1, z0, z1, cars } of parks) {
    const [px, pz] = world.at((x0 + x1) / 2, (z0 + z1) / 2), w = (x1 - x0) / 2, d = (z1 - z0) / 2, r = world.rect(x0, x1, z0, z1);
    if (world.wet([px, pz], 3) || sites.some((s) => overlapping(s.plot, r, -0.1))) continue;
    if (cars) { const random = house.random(`hedge:${px.toFixed(1)},${pz.toFixed(1)}`); b.place([px, grade, pz], world.turn, () => courtyard(w, d, Math.hypot(px, pz), house.random(`court:${px.toFixed(1)},${pz.toFixed(1)}`))); for (let v = -0.9; v < 0.95; v += 1.3 / d) for (const u of [-1, 1]) { const p = world.at((x0 + x1) / 2 + u * (w - 0.42), (z0 + z1) / 2 + v * d); if (random() < 0.85) house.plants.push(plantOf(random() < 0.7 ? 'boxwood' : 'viburnum', { x: p[0], z: p[1], y: grade + 0.06 }, random, { height: 0.7 + random() * 0.4 })); } continue; }
    b.place([px, grade, pz], world.turn, () => { plot(lawn, -w, w, -d, d); sheet(gravel, -0.8, 0.8, -d + 0.14, d - 0.14, 0.112); });
    const c = (u: number, v: number): Vec2 => world.at((x0 + x1) / 2 + u * w, (z0 + z1) / 2 + v * d);
    if (Math.hypot(px, pz) < 60) house.grass.push({ outline: [c(-0.94, -0.95), c(0.94, -0.95), c(0.94, 0.95), c(-0.94, 0.95)], holes: [[c(-1 / w, -0.95), c(1 / w, -0.95), c(1 / w, 0.95), c(-1 / w, 0.95)]], y: grade + 0.098, height: 0.06, density: 0.8, kind: 'lawn' });
    for (const [u, v] of [[-0.6, -0.55], [0.62, -0.1], [-0.55, 0.45], [0.6, 0.6]] as const) tree(c(u + (random() - 0.5) * 0.2, v + (random() - 0.5) * 0.2), ['linden', 'birch', 'maple'], 6.5, grade + 0.08);
    for (let v = -0.8; v < 0.85; v += 1.5 / d) for (const u of [-0.9, 0.9]) { const p = c(u, v); if (random() < 0.8) house.plants.push(plantOf(random() < 0.6 ? 'boxwood' : 'viburnum', { x: p[0], z: p[1], y: grade + 0.06 }, random, { height: 0.6 + random() * 0.35 })); }
  }

  // The lane: a gutter of setts down its middle, and what waits there for the morning.
  if (sites.some((s) => s.row === 'back' && s.plan.kind === 'town')) {
    const setts = of({ finish: 'cobble', color: '#7f7b74' }), [ax, az] = world.at(0, -front - ALLEY / 2);
    b.place([ax, grade, az], world.turn, () => {
      sheet(setts, -96, 96, -0.24, 0.24, 0.012);
      for (let x = -40 + random() * 8; x < 42; x += 7 + random() * 9) bin(x, (random() < 0.5 ? -1 : 1) * (ALLEY / 2 - 0.5));
    });
  }

  /** Bays on both sides of a way through, planted strips inside a curb, and the bins of the houses around. */
  function courtyard(w: number, d: number, away: number, random: () => number): void {
    const paint = of({ finish: 'paint', color: '#c9c7c0' }), soil = of({ finish: 'mulch', color: '#40332a' }), bays = w > 6.4 ? [-1, 1] as const : [1] as const;
    for (const s of [-1, 1]) { sheet(soil, Math.min(s * w, s * (w - 0.84)), Math.max(s * w, s * (w - 0.84)), -d, d, 0.09); b.box(stone, [Math.min(s * (w - 0.84), s * (w - 0.98)), -0.05, -d], [Math.max(s * (w - 0.84), s * (w - 0.98)), 0.12, d], { ...plain, skip: ['B'] }); }
    for (const s of bays) for (let z = -d + 1.4; z < d - 1.2; z += 2.6) {
      const x = s * (w - 0.98);
      sheet(paint, Math.min(x, x - s * 4.8), Math.max(x, x - s * 4.8), z - 0.05, z + 0.05, 0.022);
      if (z + 2.6 < d - 1.1 && random() < 0.66) b.place([x - s * 2.55, 0.012, z + 1.3 + (random() - 0.5) * 0.2], random() < 0.7 ? s * 90 : s * -90, () => distantCar(b, SKY, Math.floor(random() * 3), CAR_COLORS[Math.floor(random() * CAR_COLORS.length)]!, away));
    }
    for (let k = 0; k < 3; k++) bin(-w + 1.5 + k * 0.72, -d + 0.6);
    farLamp(b, [w - 0.42, 0.09, -d + 2.4], 4.6);
  }

  function bin(x: number, z: number): void {
    const body = of({ finish: 'plastic', color: ['#2f4436', '#3a3d40', '#2c3a52', '#5a4632'][Math.floor(random() * 4)]! }), tyre = of({ finish: 'rubber', color: '#1d1d1e' });
    b.place([x, 0, z], (z > 0 ? 180 : 0) + (random() - 0.5) * 16, () => {
      b.mesh(body, [[-0.24, 0.06, 0.22], [0.24, 0.06, 0.22], [0.24, 0.06, -0.24], [-0.24, 0.06, -0.24], [-0.29, 0.98, 0.31], [0.29, 0.98, 0.31], [0.29, 0.98, -0.3], [-0.29, 0.98, -0.3]], [[0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7], [4, 5, 6], [4, 6, 7]], 20);
      b.box(body, [-0.305, 0.98, -0.34], [0.305, 1.035, 0.335], { ...plain, bevel: 0.012 });
      for (const s of [-1, 1]) b.cylinder(tyre, [s * 0.24, 0.1, -0.26], [s * 0.3, 0.1, -0.26], 0.1, { segments: 10 });
    });
  }
}

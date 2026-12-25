import type { SpeciesName } from '../../foliage/species';
import type { Brush, MeshBuilder, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { seeded } from '../../noise';
import type { Dwelling } from './dwelling';
import { SKY, type World } from './world';

export interface YardLook {
  /** Metres from the middle of the house to its line at the street. */ walk: number; /** Metres of level ground behind it. */ deep: number; /** 1 or -1: the side toward the lot, 0 when it is not beside it. */ flank: -1 | 0 | 1;
  dry: boolean; warm: boolean; /** Whether no tree stands within `r` of a place. */ free(x: number, z: number, r: number): boolean; plant(species: SpeciesName, x: number, z: number, height: number): void;
}

/** What people keep around a house next door: beds along its walls, a terrace with a table under a parasol, a shed or a trampoline, the letterbox at the walk. The frame is that of the house, its front toward +z. */
export function yardOf(b: MeshBuilder, plan: Dwelling, { walk, deep, flank, dry, warm, free, plant }: YardLook, random: () => number): void {
  const { w, d, garage, door, porch, gable } = plan, of = (surface: Surface): Brush => b.batch(SKY, surface, 'surface', false), plain = { bake: false, occlude: false } as const;
  const sheet = (to: Brush, x0: number, x1: number, z0: number, z1: number, y: number): void => { if (x1 - x0 > 0.05 && z1 - z0 > 0.05) b.quad(to, [x0, y, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1], { bake: false }); };
  const stone = of({ finish: 'concrete', color: dry ? '#b98f6c' : '#a39e94' }), mulch = of(dry ? { finish: 'gravel', color: '#a98a6b' } : { finish: 'mulch', color: '#43352b' }), timber = of({ finish: 'cedar', color: '#7d6448' }), steel = of({ finish: 'blackMetal', color: '#3a3d3f' });
  /** Dug ground inside an edge of stone, with what grows in it. */
  const bed = (x0: number, x1: number, z0: number, z1: number, grown: readonly SpeciesName[], step: number): void => {
    if (x1 - x0 < 0.5 || z1 - z0 < 0.5) return;
    sheet(mulch, x0, x1, z0, z1, 0.032);
    for (const [a, c, e, f] of [[x0 - 0.09, x1 + 0.09, z1, z1 + 0.09], [x0 - 0.09, x1 + 0.09, z0 - 0.09, z0], [x0 - 0.09, x0, z0, z1], [x1, x1 + 0.09, z0, z1]] as const) b.box(stone, [a, -0.03, e], [c, 0.075, f], { ...plain, skip: ['B'] });
    if (grown.length === 0) return;
    const along = x1 - x0 > z1 - z0, long = Math.max(x1 - x0, z1 - z0);
    for (let s = 0.4 + random() * 0.3; s < long - 0.3; s += step * (0.75 + random() * 0.5)) { const v = 0.35 + random() * 0.3; plant(grown[Math.floor(random() * grown.length)]!, along ? x0 + s : x0 + (x1 - x0) * v, along ? z0 + (z1 - z0) * v : z0 + s, 0.45 + random() * 0.75); }
  };
  const shrubs: readonly SpeciesName[] = dry ? ['agave', 'yucca', 'dry-grass'] : warm ? ['lavender', 'rosemary', 'boxwood'] : ['hydrangea', 'boxwood', 'viburnum', 'juniper'];
  // Along the front, between the ways in; the shrubs there come with the house.
  const taken = [[door.x - 1.25, door.x + 1.25], ...(porch ? [[porch.from - 0.3, porch.to + 0.3]] : []), ...(gable ? [[gable.x - gable.w / 2 - 0.1, gable.x + gable.w / 2 + 0.1]] : [])].sort((p, q) => p[0]! - q[0]!) as [number, number][];
  let x = -w / 2 + 0.1;
  for (const [from, to] of [...taken, [w / 2 - 0.1, w / 2]] as const) { if (from - x > 0.9) bed(x, from, d / 2 + 0.12, d / 2 + 1.15, [], 1); x = Math.max(x, to); }
  if (flank !== 0 && !(garage && garage.side === flank)) {
    // Beside the wall toward the lot, clear of the side door and what stands next to it.
    const x0 = flank > 0 ? w / 2 + 0.1 : -w / 2 - 1.05; bed(x0, x0 + 0.95, d / 2 - 0.55 * d, d / 2 - 0.2, shrubs, 0.95);
    // Slabs from the front to the side door.
    for (let z = d / 2 + 0.2; z > -d * 0.36; z -= 0.72) { const c = flank * (w / 2 + 1.62) + (random() - 0.5) * 0.1; sheet(stone, c - 0.3, c + 0.3, z - 0.27, z + 0.27, 0.028); }
  }
  if (walk - d / 2 > 3) {
    // The letterbox by the walk to the door.
    const px = door.x + 1.05, pz = walk - 0.32, body = of({ finish: 'gloss', color: ['#2b3336', '#7c2f2a', '#dcd8cd', '#2f4a5c'][Math.floor(random() * 4)]! });
    b.box(timber, [px - 0.045, 0, pz - 0.045], [px + 0.045, 1.04, pz + 0.045], { ...plain, skip: ['B', 'T'], upright: true });
    b.box(body, [px - 0.09, 1.04, pz - 0.24], [px + 0.09, 1.2, pz + 0.24], plain); b.cylinder(body, [px, 1.2, pz - 0.24], [px, 1.2, pz + 0.24], 0.09, { segments: 8 });
  }
  if (dry && walk - d / 2 > 4.4) {
    // A court of raked gravel behind a low wall, with boulders among cactus.
    const z1 = walk - 0.7, wall = of({ finish: 'stucco', color: '#b98d69' }), cap = of({ finish: 'terracotta', color: '#a4623f' }), rock = of({ finish: 'rock', color: '#a98c72' }), x0 = -w / 2 - 1.4, x1 = w / 2 + 1.4, drive = garage ? garage.side * (w + garage.w) / 2 : 0, open: (readonly [number, number])[] = [[door.x - 1.05, door.x + 1.05], ...(garage ? [[drive - garage.w * 0.42 - 0.35, drive + garage.w * 0.42 + 0.35] as const] : [])].sort((p, q) => p[0] - q[0]) as [number, number][];
    sheet(of({ finish: 'gravel', color: '#c0a07e' }), x0, x1, d / 2 + 1.2, z1, 0.01);
    let from = x0;
    for (const [a, c] of [...open, [x1, x1]] as const) {
      const to = Math.min(a, x1);
      if (to - from > 0.6) { b.box(wall, [from, -0.1, z1 - 0.13], [to, 0.82, z1 + 0.13], { ...plain, skip: ['B', 'T'], upright: true }); b.box(cap, [from - 0.05, 0.82, z1 - 0.18], [to + 0.05, 0.88, z1 + 0.18], { ...plain, skip: ['B'] }); }
      from = Math.max(from, c);
    }
    for (let k = 0; k < 7; k++) {
      const px = x0 + 0.8 + random() * (x1 - x0 - 1.6), pz = d / 2 + 2 + random() * Math.max(0.2, z1 - d / 2 - 3.2), r = 0.28 + random() * 0.42;
      if (open.some(([a, c]) => px > a - 0.7 && px < c + 0.7)) continue;
      if (k % 2) b.place([px, -0.06, pz], random() * 360, () => b.lathe(rock, [0, 0, 0], [[r, 0], [r * 0.92, r * 0.42], [r * 0.5, r * 0.78], [0, r * 0.84]], 7, 30), { pitch: (random() - 0.5) * 16 });
      else plant((['saguaro', 'prickly-pear', 'agave', 'yucca'] as const)[Math.floor(random() * 4)]!, px, pz, 0.7 + random() * 1.3);
    }
  }
  const back = -d / 2;
  if (deep > 3.4) {
    const c = (flank !== 0 ? flank : random() < 0.5 ? -1 : 1) * w * 0.16, half = 2.3, out = Math.min(3.6, deep - 0.6), paving = of(dry || warm ? { finish: 'terracotta', color: '#b07a58' } : { finish: 'pavers', color: '#a39787' });
    sheet(paving, c - half, c + half, back - out, back + 0.02, 0.04); for (const [a, e, f, h] of [[c - half - 0.1, c + half + 0.1, back - out - 0.1, back - out], [c - half - 0.1, c - half, back - out, back], [c + half, c + half + 0.1, back - out, back]] as const) b.box(stone, [a, -0.03, f], [e, 0.06, h], { ...plain, skip: ['B'] });
    // A table with four chairs under a parasol, or folded beside it.
    const cx = c + (random() - 0.5) * 1.4, cz = back - out * 0.55, cloth = of({ finish: 'canvas', color: ['#d9d2c1', '#8c4a3a', '#5f7472', '#c9a65a'][Math.floor(random() * 4)]! }), seat = of({ finish: 'oak', color: '#8f7350' });
    b.place([cx, 0.04, cz], random() * 40, () => {
      b.box(seat, [-0.72, 0.7, -0.44], [0.72, 0.735, 0.44], plain); for (const s of [-1, 1]) b.box(steel, [s * 0.56 - 0.03, 0, -0.34], [s * 0.56 + 0.03, 0.7, 0.34], { ...plain, skip: ['T', 'B'] });
      for (const [px, pz, turn] of [[-0.36, 0.78, 180], [0.36, 0.78, 180], [-0.36, -0.78, 0], [0.4, -0.86, 14]] as const) b.place([px, 0, pz], turn, () => { b.box(seat, [-0.23, 0.42, -0.22], [0.23, 0.455, 0.22], plain); b.box(seat, [-0.23, 0.455, -0.24], [0.23, 0.86, -0.21], plain); for (const s of [-1, 1]) b.box(steel, [s * 0.2 - 0.018, 0, -0.2], [s * 0.2 + 0.018, 0.42, 0.2], { ...plain, skip: ['T', 'B'] }); });
      b.cylinder(steel, [0, 0, 0], [0, 2.42, 0], 0.025, { segments: 6, caps: false }); b.lathe(cloth, [0, 0, 0], [[0.04, 2.42], [1.42, 1.94], [1.45, 1.84], [1.45, 1.98], [0.04, 2.46]], 8, 20);
    });
  }
  if (deep > 7) {
    const s = flank !== 0 ? flank : random() < 0.5 ? -1 : 1, spots: readonly (readonly [number, number])[] = [[s * (w / 2 - 1.2), back - deep + 1.9], [-s * (w / 2 - 1.2), back - deep + 1.9], [0, back - deep + 2]], roll = random();
    const spot = spots.find(([px, pz]) => free(px, pz, 2.6)), other = spots.find((q) => q !== spot && free(...q, 2.4));
    if (spot) shed(b, spot, s * (random() < 0.5 ? 90 : 0), dry || warm ? '#a98a68' : roll < 0.4 ? '#76695a' : roll < 0.7 ? '#5f6f68' : '#8c8375', timber);
    if (other && roll < 0.45 && !dry) b.place([other[0], 0, other[1]], 0, () => {
      // A trampoline: a dark sheet on springs inside a blue pad.
      b.lathe(of({ finish: 'canvas', color: '#33507a' }), [0, 0, 0], [[1.55, 0.72], [1.55, 0.76], [1.24, 0.76]], 14, 20); b.lathe(steel, [0, 0, 0], [[1.24, 0.74], [0, 0.74]], 14, 20); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; b.box(steel, [Math.cos(a) * 1.5 - 0.025, 0, Math.sin(a) * 1.5 - 0.025], [Math.cos(a) * 1.5 + 0.025, 0.72, Math.sin(a) * 1.5 + 0.025], { ...plain, skip: ['T', 'B'] }); }
    });
    else if (other) bed(other[0] - 1.6, other[0] + 1.6, other[1] - 0.6, other[1] + 0.6, dry ? ['prickly-pear', 'yucca', 'agave'] : shrubs, 0.7);
  }
}

/** A garden shed under a roof with two slopes, its door toward +z. */
function shed(b: MeshBuilder, [x, z]: readonly [number, number], turn: number, color: string, timber: Brush): void {
  const wall = b.batch(SKY, { finish: 'boardAndBatten', color }, 'surface', false), roof = b.batch(SKY, { finish: 'roofShingle', color: '#4b4a49' }, 'surface', false), trim = b.batch(SKY, { finish: 'paint', color: '#ddd8cb' }, 'surface', false), w = 1.25, d = 1, h = 1.95, top = 2.55, over = 0.14, low = h - over * (top - h) / d, plain = { bake: false } as const;
  b.place([x, 0, z], turn, () => {
    b.box(wall, [-w, 0, -d], [w, h, d], { ...plain, occlude: false, upright: true, skip: ['T', 'B'] });
    for (const s of [-1, 1]) { const e: Vec3[] = [[s * w, h, d], [s * w, h, -d], [s * w, top, 0]]; b.polygon(wall, s > 0 ? e : e.reverse(), { bake: false, upright: true }); const slope: Vec3[] = [[-w - over, low, s * (d + over)], [w + over, low, s * (d + over)], [w + over, top + 0.03, 0], [-w - over, top + 0.03, 0]]; b.polygon(roof, s > 0 ? slope : slope.reverse(), plain); b.box(trim, [-w - over, low - 0.09, Math.min(s * (d + over - 0.02), s * (d + over))], [w + over, low, Math.max(s * (d + over - 0.02), s * (d + over))], { ...plain, occlude: false }); }
    b.box(timber, [-0.45, 0.05, d], [0.45, 1.82, d + 0.03], { ...plain, occlude: false, upright: true, skip: ['N', 'B'] });
  });
}

/**
 * A kitchen garden on the ground that a house next door stands on: beds in timber frames between gravel paths, with a shed at the back. It is lower than the rooms above it,
 * so nobody sees it until the house makes way for the view into the home; then the plot is a place and not a hole. The frame is that of the house, its front toward +z.
 */
export function plotGarden(b: MeshBuilder, { w, d }: Dwelling, random: () => number): void {
  const of = (surface: Surface): Brush => b.batch(SKY, surface, 'surface', false), gravel = of({ finish: 'gravel', color: '#a99c86' }), timber = of({ finish: 'cedar', color: '#7d6448' }), soil = of({ finish: 'mulch', color: '#40332a' }), felt = of({ finish: 'membrane', color: '#57585a' }), greens = ['#5b7340', '#6f8148', '#4c6a42', '#87904f'].map((color) => of({ finish: 'moss', color }));
  const x1 = w / 2 - 0.35, z1 = d / 2 - 0.45, open = { bake: false, occlude: false } as const, sheet = (to: Brush, a: number, c: number, e: number, f: number, y: number): void => b.quad(to, [a, y, f], [c - a, 0, 0], [0, 0, e - f], { bake: false });
  sheet(gravel, -0.6, 0.6, -d / 2, d / 2, 0.045); sheet(gravel, -x1, x1, -0.5, 0.5, 0.048);
  /** A row of greens, each a low rosette with leaves that rise and fall around its heart. Baked light would be that inside the house above it. */
  const row = (to: Brush, a: number, c: number, v: number, tall: number): void => {
    const own = seeded(Math.round((a * 31 + v * 57 + tall * 91) * 100)), r = 0.2 + tall * 0.18, n = Math.max(1, Math.round((c - a) / (r * 2.1))), points: Vec3[] = [], triangles: [number, number, number][] = [];
    for (let i = 0; i < n; i++) {
      const x = a + (i + 0.4 + own() * 0.2) / n * (c - a), z = v + 0.15 + own() * 0.06, long = r * (0.86 + own() * 0.28), high = 0.05 + tall * (0.45 + own() * 0.4), turn = own() * 6.283, o = points.length;
      points.push([x, 0.33 + high * 0.55, z]);
      for (let k = 0; k < 6; k++) { const way = turn + (k + own() * 0.3) / 6 * 6.283, tip = k % 2 === 0; points.push([x + Math.cos(way) * long * (tip ? 1.05 : 0.62), 0.335 + high * (tip ? 0.3 : 0.95), z + Math.sin(way) * long * (tip ? 1.05 : 0.62)]); triangles.push([o, o + 1 + (k + 1) % 6, o + 1 + k]); }
    }
    b.mesh(to, points, triangles, 80, { bake: false });
  };
  const shed = random() < 0.5 ? -1 : 1, rows = Math.max(1, Math.floor((z1 - 0.8) / 1.9)), deep = (z1 - 0.8) / rows - 0.55;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < rows; k++) {
    const a = 0.95, c = x1, near = 0.8 + k * (deep + 0.55), [p0, p1] = sx > 0 ? [a, c] : [-c, -a], [q0, q1] = sz > 0 ? [near, near + deep] : [-near - deep, -near];
    if (sx === shed && sz < 0 && k === rows - 1 && c - a > 1.8) {
      // The shed takes the last bed on its side.
      const e = Math.max(q0, q1 - 1.9);
      b.box(timber, [p0, 0, q0], [p1, 1.95, Math.max(e + 1.4, q1)], { ...open, upright: true, skip: ['B', 'T'] }); b.quad(felt, [p0 - 0.12, 1.96, Math.max(e + 1.4, q1) + 0.12], [p1 - p0 + 0.24, 0, 0], [0, 0.3, q0 - Math.max(e + 1.4, q1) - 0.24], { bake: false });
      continue;
    }
    b.box(timber, [p0, 0, q0], [p1, 0.34, q1], { ...open, skip: ['B', 'T'] }); sheet(soil, p0, p1, q0, q1, 0.33);
    for (let v = q0 + 0.12; v < q1 - 0.3; v += 0.48) { const tall = 0.12 + random() * 0.32, gap = random() * 0.5; row(greens[Math.floor(random() * greens.length)]!, p0 + 0.12 + gap, p1 - 0.12, v, tall); }
  }
}

/** Vines on the open slopes around a home on a hill, row above row along the slope, bare earth between them. Returns the ground they take, as rounds. */
export function vineyards(world: World): [x: number, z: number, r: number][] {
  const { g, half, front, ground } = world, { b, house } = g, random = house.random('vines'), taken: [number, number, number][] = [], wood = b.batch(SKY, { finish: 'cedar', color: '#7f6a52' }, 'surface', false), step = 5.5, e = 3;
  for (const [across, deep] of [[half + 21, 27], [-half - 24, 29], [2, 36], [half + 58, 52], [-half - 64, 56]] as const) {
    const [cx, cz] = world.at(across + (random() - 0.5) * 8, -front - deep - random() * 6), level = Math.atan2(ground(cx + e, cz) - ground(cx - e, cz), ground(cx, cz + e) - ground(cx, cz - e)) + Math.PI / 2, dx = Math.sin(level), dz = Math.cos(level), rows = 9 + Math.floor(random() * 4), long = 4 + Math.floor(random() * 2);
    let grown = false;
    for (let k = 0; k < rows; k++) for (let i = 0; i < long; i++) {
      const u = (k - (rows - 1) / 2) * 2.7, v = (i - long / 2 + (k % 2) * 0.3) * step, on = (t: number): Vec2 => [cx + dz * u + dx * t, cz - dx * u + dz * t], p = on(v), q = on(v + step), h0 = ground(...p), h1 = ground(...q), tall = 1.35 + random() * 0.35, tone = 0.88 + random() * 0.24;
      if (!world.room(p, 1.6) || !world.room(q, 1.6) || Math.abs(h1 - h0) > 1) continue;
      house.plants.push({ species: 'vine-row', x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, y: (h0 + h1) / 2 - 0.05, height: tall, spread: 1, turn: Math.atan2(-dz, dx) * 180 / Math.PI + (random() < 0.5 ? 180 : 0), tone, leaf: random() < 0.5 ? '#55682f' : '#626f38' });
      b.box(wood, [p[0] - 0.04, h0 - 0.1, p[1] - 0.04], [p[0] + 0.04, h0 + tall + 0.05, p[1] + 0.04], { bake: false, occlude: false, skip: ['T', 'B'] });
      grown = true;
    }
    if (grown) taken.push([cx, cz, Math.max(rows * 1.35, long * step / 2) + 1.5]);
  }
  return taken;
}

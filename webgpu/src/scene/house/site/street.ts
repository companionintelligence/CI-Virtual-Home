import type { Brush, MeshBuilder, Surface, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { mixFor, plantOf, speciesInfo, type Mix, type SpeciesName } from '../../foliage/species';
import { CAR_COLORS, distantCar } from '../../furniture/parts/d/car';
import { placeItem } from '../../furniture/registry';
import { pavingOf } from './paving';
import { offsetLine, type Outline } from './shapes';
import { lamplight } from './lamplight';
import { CROWN_Y, GUTTER_Y, REACH, SKY, WALK_Y, type Apron, type World } from './world';

type Profile = readonly (readonly [z: number, y: number])[];
/** Metres over which a curb drops to a drive. */
const DROP = 0.9;

/** Something set into the road: a line, a bar of a crossing, a patch where it was dug up. */
interface Mark { x0: number; x1: number; z0: number; z1: number; brush: Brush }
/** Width of a lane for parked cars, gutter included. */
export const PARKING = 2.3;

/** Covers a strip with bands along x, each mark in its place in the surface, so that nothing lies on top of it and flickers. Later marks win. */
function pave(marks: readonly Mark[], lines: readonly number[], ground: Brush, lay: (to: Brush, x0: number, x1: number, z0: number, z1: number) => void): void {
  const xs = [...new Set([-REACH, REACH, ...marks.flatMap((m) => [m.x0, m.x1])])].sort((p, q) => p - q);
  let since = xs[0]!, held: readonly Mark[] = [];
  const draw = (to: number): void => {
    if (to - since < 1e-4) return;
    const zs = [...new Set([...lines, ...held.flatMap((m) => [m.z0, m.z1])])].filter((z) => z >= lines[0]! - 1e-6 && z <= lines[lines.length - 1]! + 1e-6).sort((p, q) => p - q);
    for (let k = 0; k + 1 < zs.length; k++) { const c = (zs[k]! + zs[k + 1]!) / 2; if (zs[k + 1]! - zs[k]! > 1e-4) lay(held.findLast((m) => m.z0 < c && m.z1 > c)?.brush ?? ground, since, to, zs[k]!, zs[k + 1]!); }
  };
  xs.slice(0, -1).forEach((x, k) => {
    const c = (x + xs[k + 1]!) / 2, now = marks.filter((m) => m.x0 < c && m.x1 > c);
    if (now.length === held.length && now.every((m, i) => m === held[i])) return;
    draw(x); since = x; held = now;
  });
  draw(REACH);
}

/** Patches and trenches where the road was opened and closed again, each by another crew. */
function repairs(world: World, mark: (x0: number, x1: number, z0: number, z1: number, to: Brush) => void, [z0, z1]: readonly [number, number]): void {
  const random = world.g.house.random('road'), tone = (tint: string): Brush => world.g.b.batch(SKY, { finish: 'asphalt', tint }, 'surface', false), tones = ['#c4c2bf', '#d2d0cc', '#e6e4e0', '#b2b0ad'].map(tone), n = world.city ? 11 : 5;
  for (let k = 0; k < n; k++) {
    const to = tones[Math.floor(random() * tones.length)]!, x = (random() + random() - 1) * 66, trench = random() < 0.3, w = trench ? 0.6 + random() * 0.35 : 1.4 + random() * 5.5, d = 0.7 + random() * 1.7, z = z0 + 0.3 + random() * (z1 - z0 - d - 0.6);
    if (trench) mark(x, x + w, z0, z1, to); else mark(x, x + w, z, z + d, to);
  }
}

/** Lids over shafts in the road, grates in the gutters, and seams of tar over old cracks. */
function covers(world: World, height: (z: number) => number, [r0, r1]: readonly [number, number]): void {
  const { g: { b, house } } = world, random = house.random('covers'), wasSmall = b.small;
  b.small = true;
  const iron = b.batch(SKY, { finish: 'blackMetal', color: '#4c4b49' }, 'surface', false), dark = b.batch(SKY, { finish: 'soil', color: '#141312' }, 'surface', false), tar = b.batch(SKY, { finish: 'rubber', color: '#2b2a29' }, 'surface', false), middle = (r0 + r1) / 2;
  for (let k = 0; k < 4; k++) {
    const x = -34 + k * 20 + random() * 10, z = middle + (random() < 0.5 ? -1 : 1) * (0.9 + random() * 0.8), y = height(z);
    b.lathe(iron, [x, y - 0.01, z], [[0.37, 0], [0.37, 0.013], [0.33, 0.014], [0.328, 0.009], [0.322, 0.009], [0.32, 0.014], [0, 0.014]], 26, 20);
    for (let j = -4; j <= 4; j++) { const l = Math.sqrt(Math.pow(0.29, 2) - Math.pow(j * 0.064, 2)); b.box(iron, [x - l, y + 0.004, z + j * 0.064 - 0.011], [x + l, y + 0.008, z + j * 0.064 + 0.011], { bake: false, occlude: false, skip: ['B'] }); }
  }
  for (const near of [true, false]) for (let x = -33 + random() * 6; x < 40; x += 26) {
    const z = near ? r0 + 0.03 : r1 - 0.41, y = GUTTER_Y + 0.012;
    b.box(iron, [x - 0.02, y - 0.02, z - 0.01], [x + 0.62, y + 0.006, z + 0.39], { bake: false, occlude: false, skip: ['B'] });
    b.quad(dark, [x, y + 0.0085, z + 0.37], [0.6, 0, 0], [0, 0, -0.36], { bake: false });
    for (let k = 0; k < 11; k++) b.box(iron, [x + 0.018 + k * 0.053, y + 0.008, z + 0.01], [x + 0.046 + k * 0.053, y + 0.02, z + 0.37], { bake: false, occlude: false, skip: ['B'] });
  }
  for (let k = 0; k < (world.city ? 8 : 5); k++) {
    let x = (random() + random() - 1) * 40, z = r0 + 0.8 + random() * (r1 - r0 - 1.6);
    const way = random() < 0.65 ? (random() - 0.5) * 0.24 : Math.PI / 2 + (random() - 0.5) * 0.3;
    const line: Vec2[] = [[x, z]];
    for (let i = 0, a = way; i < 14 + random() * 14; i++) { a += (way - a) * 0.3 + (random() - 0.5) * 0.62; x += Math.cos(a) * 0.3; z += Math.sin(a) * 0.3; if (z < r0 + 0.5 || z > r1 - 0.5) break; line.push([x, z]); }
    if (line.length < 4) continue;
    const l = offsetLine(line, 0.01 + random() * 0.007), r = offsetLine(line, -0.01 - random() * 0.007);
    for (let i = 0; i + 1 < line.length; i++) b.polygon(tar, [l[i]!, r[i]!, r[i + 1]!, l[i + 1]!].map(([px, pz]): Vec3 => [px, height(pz) + 0.004, pz]), { bake: false });
  }
  b.small = wasSmall;
}

/** The street the lot stands on, both sidewalks, and everything that stands along them. */
export function buildStreet(world: World, across: readonly Apron[]): void {
  const { street, g } = world;
  if (!street) return;
  const { b, house, grade } = g, { lane } = street, { city, crossing } = world, ramps: Apron[] = crossing === null ? [] : [true, false].map((near) => ({ from: crossing - 1.5, to: crossing + 1.5, near })), aprons = [...world.aprons, ...across, ...ramps], paint = '#d9d6cb';
  const brush = (surface: Surface): Brush => b.batch(SKY, surface, 'surface', false), asphalt = brush({ finish: 'asphalt' }), pan = brush({ finish: 'concrete', color: '#a9a69e' }), line = brush({ finish: 'paint', color: paint }), drive = brush({ finish: 'concrete', color: '#b3b0a7' });
  const paved = pavingOf(street.paving.material, street.paving.color, true), walk = brush(paved);
  /** A strip that runs along the street, one piece for each stretch, its section given from the lot outward. */
  const extrude = (to: Brush, x0: number, x1: number, section: Profile, end: Profile = section): void => {
    for (let k = 0; k + 1 < section.length; k++) {
      const p = section[k]!, q = section[k + 1]!, r = end[k]!, s = end[k + 1]!;
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-4 && Math.hypot(r[0] - s[0], r[1] - s[1]) < 1e-4) continue;
      b.polygon(to, [[x0, q[1], q[0]], [x1, s[1], s[0]], [x1, r[1], r[0]], [x0, p[1], p[0]]], { bake: false });
    }
  };
  /** Stretches of the street a side's drives leave whole. */
  const between = (near: boolean, wider: number): [number, number][] => {
    const out: [number, number][] = [];
    let x = -REACH;
    for (const a of aprons.filter((q) => q.near === near).sort((p, q) => p.from - q.from)) { if (a.from - wider > x) out.push([x, a.from - wider]); x = Math.max(x, a.to + wider); }
    if (x < REACH) out.push([x, REACH]);
    return out;
  };
  /** Where a drive crosses the verge, wider by `flare` at the curb. */
  const crossingOf = ({ from, to }: Apron, near: boolean, flare: number): Outline => { const [top, back] = near ? street.verge : [street.farVerge[1], street.farVerge[0]]; return ([[from, top], [to, top], [to + flare, back], [from - flare, back]] as const).map(([x, z]) => world.at(x, world.front + z)); };
  const [r0, r1] = street.road, middle = (r0 + r1) / 2, gutter = lane ? 0 : 0.42, edge = GUTTER_Y + 0.02, half = 0.055;
  // The camber falls faster toward the gutters.
  const across6 = [0, 0.33, 0.66, 1].map((t) => r0 + gutter + (middle - r0 - gutter) * t), levels = [...across6, ...across6.slice(0, 3).reverse().map((z) => 2 * middle - z)].map((z) => { const t = (z - middle) / (middle - r0 - gutter); return [z, CROWN_Y + ((lane ? -0.1 : edge) - CROWN_Y) * t * t] as const; });
  /** Height of the road, straight between the lines of its section, so that whatever is set into it lies flush. */
  const height = (z: number): number => { const k = Math.max(1, levels.findIndex(([q]) => q >= z - 1e-6)), [z0, y0] = levels[k - 1]!, [z1, y1] = levels[k]!; return y0 + (y1 - y0) * (z - z0) / (z1 - z0); };
  const marks: Mark[] = [], mark = (x0: number, x1: number, z0: number, z1: number, to: Brush): void => { marks.push({ x0: Math.max(-REACH, x0), x1: Math.min(REACH, x1), z0, z1, brush: to }); };
  if (!lane) repairs(world, mark, [r0 + gutter, r1 - gutter]);
  const random = house.random('parked');
  for (let x = -REACH; x < REACH; x += 9) mark(x, x + 3, middle - half, middle + half, line);
  if (city) {
    // Bays for parked cars on both sides, and a crossing beside the lot.
    for (const [z0, z1] of [[r0 + gutter, r0 + PARKING], [r1 - PARKING, r1 - gutter]] as const) for (let x = -78.4; x < 80; x += 5.6) mark(x, x + 0.1, z0, z1, line);
    if (world.crossing !== null) {
      const c = world.crossing;
      mark(c - 7.6, c + 7.6, r0 + gutter, r1 - gutter, asphalt);
      for (let z = r0 + gutter + 0.28; z + 0.5 < r1 - gutter; z += 1) mark(c - 1.5, c + 1.5, z, z + 0.5, line);
      mark(c - 3.1, c - 2.75, r0 + PARKING, middle, line); mark(c + 2.75, c + 3.1, middle, r1 - PARKING, line);
    }
  }
  world.alongStreet((grade) => b.place([world.at(0, world.front)[0], grade, world.at(0, world.front)[1]], world.turn, () => {
    pave(marks, levels.map(([z]) => z), asphalt, (to, x0, x1, z0, z1) => extrude(to, x0, x1, [[z0, height(z0)], [z1, height(z1)]]));
    if (!lane) covers(world, height, [r0, r1]);
    if (city) for (const near of [true, false]) for (let x = -78.4; x < 77; x += 5.6) {
      // Neighbours' cars in the bays, but none before the home, its view, a drive or the crossing.
      const z = near ? (r0 + gutter + r0 + PARKING) / 2 : (r1 - gutter + r1 - PARKING) / 2, at = x + 2.85, clear = Math.abs(at) > world.half + 6 && world.clearView(world.at(at, world.front + z), 3) && !(world.crossing !== null && Math.abs(at - world.crossing) < 8) && !aprons.some((a) => a.near === near && at > a.from - 3.2 && at < a.to + 3.2);
      if (random() < 0.45 || !clear) continue;
      b.place([at + (random() - 0.5) * 0.5, height(z) + 0.004, z + (random() - 0.5) * 0.12], near ? -90 : 90, () => distantCar(b, SKY, Math.floor(random() * 3), CAR_COLORS[Math.floor(random() * CAR_COLORS.length)]!, Math.abs(at)));
    }
    for (const near of [true, false]) {
      const s = near ? 1 : -1, curb = near ? street.curb : street.farCurb, verge = near ? street.verge : street.farVerge, footway = near ? street.walk : street.farWalk, back = near ? curb[0] : curb[1], face = near ? curb[1] : curb[0], order = (p: Profile): Profile => (near ? p : [...p].reverse());
      if (lane) { extrude(brush({ finish: 'gravel', color: '#9d917c' }), -REACH, REACH, order([[back, 0.012], [face, -0.1]]));
        // On a slope a drive is laid with care, up to the shoulder of the lane.
        if (house.land) for (const q of aprons) if (q.near === near) extrude(brush({ finish: 'gravel', color: '#a89c86' }), q.from, q.to, order([[near ? verge[0] : verge[1], 0.05], [back, 0.014]]));
        continue;
      }
      // Curb and gutter in one pour: a rounded nose, a face that leans back, and the pan that carries the water.
      const lip = (y: number): Profile => order([[back, y - 0.12], [back, y], [face - s * 0.05, y], [face - s * 0.018, y - 0.007], [face - s * 0.004, y - 0.03], [face + s * 0.012, GUTTER_Y], [face + s * gutter, edge]]), whole = lip(0.012), low = lip(GUTTER_Y + 0.03);
      for (const [x0, x1] of between(near, DROP)) for (let x = x0; x < x1 - 1e-3; x += 60) extrude(pan, x, Math.min(x1, x + 60), whole);
      for (const a of aprons.filter((q) => q.near === near)) {
        extrude(pan, a.from - DROP, a.from, whole, low); extrude(pan, a.from, a.to, low); extrude(pan, a.to, a.to + DROP, low, whole);
        // The drive climbs over the verge to the walk; its wings close the slope.
        const top = near ? verge[0] : verge[1], c = GUTTER_Y + 0.03, slope: Vec3[] = [[a.from, WALK_Y + 0.006, top], [a.to, WALK_Y + 0.006, top], [a.to, c, back], [a.from, c, back]];
        b.polygon(drive, near ? [...slope].reverse() : slope, { bake: false });
        for (const [x, w] of [[a.from, -DROP], [a.to, DROP]] as const) { const wing: Vec3[] = [[x, WALK_Y + 0.006, top], city ? [x, WALK_Y, back] : [x + w, 0.012, back], [x, c, back]]; b.polygon(drive, (near ? w < 0 : w > 0) ? wing : [...wing].reverse(), { bake: false }); }
        house.cuts.push({ outline: crossingOf(a, near, city ? 0 : DROP), y: world.level((a.from + a.to) / 2) - 0.4, bank: 0 });
        if (footway) b.box(drive, [a.from, -0.06, Math.min(...footway)], [a.to, WALK_Y + 0.006, Math.max(...footway)], { bake: false, occlude: false, skip: ['B'] });
      }
      if (!footway) continue;
      const [w0, w1] = footway, cuts = between(near, 0);
      if (!city) { for (const [x0, x1] of cuts) extrude(walk, x0, x1, [[w0, -0.06], [w0, WALK_Y - 0.004], [w0 + 0.006, WALK_Y], [w1 - 0.006, WALK_Y], [w1, WALK_Y - 0.004], [w1, -0.06]]); continue; }
      // In a city the pavement runs to the curb: a line of dressed stone where private ground begins, slabs to walk on, and setts along the road.
      const stone = brush({ finish: 'concrete', color: '#8f8d88' }), setts = brush({ finish: 'cobble', color: '#85827c' }), [v0, v1] = verge, t = 0.16;
      for (const [x0, x1] of cuts) for (const [to, z0, z1] of near ? [[stone, w0, w0 + t], [walk, w0 + t, w1], [setts, v0, v1]] as const : [[setts, v0, v1], [walk, w0, w1 - t], [stone, w1 - t, w1]] as const) extrude(to, x0, x1, [...(z0 === (near ? w0 : v0) ? [[z0, -0.06]] as const : []), [z0, WALK_Y], [z1, WALK_Y], ...(z1 === (near ? v1 : w1) ? [[z1, -0.06]] as const : [])]);
    }
  }));
  for (const strip of [street.walk, street.farWalk]) if (strip) world.strip(-46, 46, world.front + strip[0], world.front + strip[1], WALK_Y);
  for (const strip of [street.verge, street.farVerge]) world.strip(-46, 46, world.front + strip[0], world.front + strip[1], 0);
  world.strip(-46, 46, world.front + street.curb[0], world.front + street.farCurb[1], (CROWN_Y + GUTTER_Y) / 2);
  if (!lane && !world.city && house.spec.lot.ground !== 'desert') for (const strip of [street.verge, street.farVerge]) house.grass.push({ outline: [[-60, strip[0]], [60, strip[0]], [60, strip[1]], [-60, strip[1]]].map(([x, z]) => world.at(x!, world.front + z!)) as Outline, holes: aprons.filter((a) => a.near === (strip === street.verge)).map((a) => crossingOf({ ...a, from: a.from - 0.08, to: a.to + 0.08 }, a.near, DROP)), ...(!house.land && { y: grade }), height: 0.06, density: 0.7, kind: 'lawn' });
  furnish(world, aprons);
}

const AVENUE: Readonly<Record<string, readonly SpeciesName[]>> = { desert: ['olive', 'fan-palm'], waterfront: ['linden', 'maple'], hillside: ['olive', 'cypress'], rural: ['oak', 'linden'], forest: ['birch', 'spruce'] };

/** Trees, lamps and the smaller things along both sides. */
function furnish(world: World, aprons: readonly Apron[]): void {
  const { g, front, city, crossing } = world, street = world.street!, { b, house } = g, random = house.random('street'), lamps: { x: number; near: boolean }[] = [], kinds = AVENUE[world.context] ?? ['linden', 'maple', 'oak'], main = kinds[Math.floor(random() * kinds.length)]!;
  const offDrive = (x: number, near: boolean, by: number): boolean => !aprons.some((a) => a.near === near && x > a.from - by && x < a.to + by);
  const line = (near: boolean, inset = 0): number => { const [a, z] = near ? street.verge : street.farVerge; return front + (near ? z - inset : a + inset); };
  if (!street.lane) for (const near of [true, false]) for (let x = -96 + random() * 14 + (near ? 0 : 18); x < 110; x += 34 + random() * 6) {
    const at = [0, 1.5, -1.5, 3, -3, 5, -5, 8, -8, 11, -11].map((d) => x + d).find((v) => offDrive(v, near, 1.4) && !world.framed(world.at(v, line(near, 0.5)), 1.8));
    if (at !== undefined) { lamps.push({ x: at, near }); lamp(world, at, line(near, 0.5), near); }
  }
  const strips = city ? plantedStrips(world, (x, near, by) => offDrive(x, near, by), lamps, main) : [];
  // A row on each side, one species for the whole street.
  if (!street.lane) for (const near of [true, false]) for (let x = -150 + random() * 8; x < 150; x += (city ? 9.5 : 11.5) + random() * 4.5) {
    const tree = random() < 0.85 ? main : kinds[Math.floor(random() * kinds.length)]!, tall = (tree === 'maple' ? 6 : tree === 'cypress' ? 7 : tree === 'fan-palm' ? 6 : 8) * (0.85 + random() * 0.35), z = (near ? street.verge[0] + street.verge[1] : street.farVerge[0] + street.farVerge[1]) / 2 + front, p = world.at(x, z), skip = random() < (world.context === 'desert' ? 0.55 : 0.1);
    if (skip || strips.some((q) => q.near === near && x > q.from - 4 && x < q.to + 4) || !offDrive(x, near, 1.6) || !world.clearView(p, 3.2) || lamps.some((l) => l.near === near && Math.abs(l.x - x) < 3.6)) continue;
    house.plants.push(plantOf(tree, { x: p[0], z: p[1], y: world.level(x) }, random, { height: tall }));
    if (city) b.place([p[0], world.level(x), p[1]], world.turn, () => { const soil = b.batch(SKY, { finish: 'soil', color: '#4a4038' }, 'surface', false), steel = b.batch(SKY, { finish: 'blackMetal', color: '#3a3c3e' }, 'surface', false); b.quad(soil, [-0.55, WALK_Y + 0.004, 0.55], [1.1, 0, 0], [0, 0, -1.1], { bake: false }); for (const [x0, x1, z0, z1] of [[-0.6, 0.6, -0.6, -0.54], [-0.6, 0.6, 0.54, 0.6], [-0.6, -0.54, -0.54, 0.54], [0.54, 0.6, -0.54, 0.54]] as const) b.box(steel, [x0, 0, z0], [x1, WALK_Y + 0.014, z1], { bake: false, occlude: false, skip: ['B'] }); });
  }
  const wanted = house.spec.lot.streetFurniture as readonly string[] | 'none' | undefined, list = Array.isArray(wanted) ? wanted : wanted === 'none' ? [] : city ? ['bike-rack', 'bench', 'hydrant', 'bollard', 'bin'] : [];
  if (list.length === 0) return;
  let n = 0;
  for (let x = -58 + random() * 8; x < 60; x += 8 + random() * 6) {
    const kind = list[n % list.length]!, reach = kind === 'bollard' || kind === 'bike-rack' ? 1.4 : 1, at = city ? [0, 1, -1, 2, -2, 3, -3].map((d) => x + d).find((v) => clear(v, reach)) : clear(x, reach) ? x : undefined;
    if (at === undefined) continue;
    n++;
    const p = world.at(at, line(true, city ? 0.7 : 0.3)), y = world.level(at) + (city ? WALK_Y : 0);
    // In a lawn the feet stand a little in the ground.
    b.place([p[0], city ? y : y - 0.022, p[1]], world.turn, () => PIECES[kind]?.(world));
    if (!PIECES[kind]) g.problem(`the street has no "${kind}"`);
    // Two or three of the stands near the lot are in use.
    if (kind === 'bike-rack' && Math.abs(at) < 34) [-0.62, 0.18, 0.98].forEach((off, k) => { if (random() < 0.7) { const q = world.at(at + off, line(true, 0.75)); b.roughly(0.45, () => placeItem({ b, zone: SKY, level: '', item: { type: 'bicycle', color: ['#2f5a6b', '#7a2e2a', '#c9b98f', '#2b2f31'][Math.floor(random() * 4)]! }, at: q, floor: y, turn: world.turn + (k % 2 ? 180 : 0) + (random() - 0.5) * 8, palette: g.palette, ceiling: 9, seed: `street:bike:${n}:${k}`, luminaires: house.luminaires, items: [] })); } });
  }
  function clear(x: number, reach: number): boolean { const p = world.at(x, line(true, 0.7)); return offDrive(x, true, 1.2 + reach) && (crossing === null || Math.abs(x - crossing) > 2 + reach) && !strips.some((q) => q.near && x > q.from - reach && x < q.to + reach) && !lamps.some((l) => l.near && Math.abs(l.x - x) < 0.6 + reach) && !house.plants.some((q) => Math.hypot(q.x - p[0], q.z - p[1]) < 1.6); }
}

/** Beds along the curb of a city street near the lot: a low stone edge, grasses and shrubs, and a tree in each. */
function plantedStrips(world: World, offDrive: (x: number, near: boolean, by: number) => boolean, lamps: readonly { x: number; near: boolean }[], tree: SpeciesName): { from: number; to: number; near: boolean }[] {
  const { g, front, crossing } = world, street = world.street!, { b, house } = g, random = house.random('strips'), out: { from: number; to: number; near: boolean }[] = [], stone = b.batch(SKY, { finish: 'concrete', color: '#9b9992' }, 'surface', false), soil = b.batch(SKY, { finish: 'mulch', color: '#3f3129' }, 'surface', false);
  const mix = mixFor(['modern', 'meadow', 'woodland'][Math.floor(random() * 3)]!)!, weigh = (list: Mix['mid']): SpeciesName => { let t = random() * list.reduce((sum, [, w]) => sum + w, 0); return (list.find(([, w]) => (t -= w) <= 0) ?? list[0]!)[0]; };
  for (const near of [true, false]) for (let x = -56 + random() * 4; x < 56;) {
    const long = 4.6 + random() * 2.6, from = x, to = x + long, verge = near ? street.verge : street.farVerge, z0 = front + verge[0] + (near ? 0.12 : 0.3), z1 = front + verge[1] - (near ? 0.3 : 0.12);
    x = to + 2.3 + random() * 1.6;
    if (random() < 0.12 || ![0, 0.25, 0.5, 0.75, 1].every((t) => { const v = from + long * t; return offDrive(v, near, 1.1) && (crossing === null || Math.abs(v - crossing) > 3); }) || lamps.some((l) => l.near === near && l.x > from - 0.4 && l.x < to + 0.4)) continue;
    out.push({ from, to, near });
    const [cx, cz] = world.at((from + to) / 2, (z0 + z1) / 2), w = long / 2, d = (z1 - z0) / 2, y = world.level((from + to) / 2) + WALK_Y;
    b.place([cx, y, cz], world.turn, () => {
      for (const [a, c, e, f] of [[-w, w, -d, -d + 0.1], [-w, w, d - 0.1, d], [-w, -w + 0.1, -d + 0.1, d - 0.1], [w - 0.1, w, -d + 0.1, d - 0.1]] as const) b.box(stone, [a, -0.05, e], [c, 0.11, f], { bevel: 0.008, bake: false, occlude: false, skip: ['B'] });
      b.quad(soil, [-w + 0.1, 0.07, d - 0.1], [2 * w - 0.2, 0, 0], [0, 0, -2 * d + 0.2], { bake: false });
    });
    const back = weigh(mix.mid), low = weigh(mix.front), info = [back, low].map((s) => speciesInfo(s).spread);
    for (const [row, species, z] of [[0, back, z0 + d * 0.72], [1, low, z0 + d * 1.42]] as const) for (let v = from + 0.4; v < to - 0.3; v += Math.max(0.42, info[row]! * 0.86) * (0.85 + random() * 0.3)) {
      if (Math.abs(v - (from + to) / 2) < 0.34) continue;
      const p = world.at(v, z + (random() - 0.5) * 0.14);
      house.plants.push(plantOf(random() < 0.86 ? species : weigh(mix.mid), { x: p[0], z: p[1], y: y + 0.06 }, random, { height: speciesInfo(species).height * (0.7 + random() * 0.25) }));
    }
    const p = world.at((from + to) / 2, (z0 + z1) / 2);
    if (world.clearView(p, 4.2)) house.plants.push(plantOf(tree, { x: p[0], z: p[1], y: y + 0.05 }, random, { height: (tree === 'maple' ? 6 : 7.6) * (0.85 + random() * 0.3) }));
  }
  return out;
}

function lamp(world: World, x: number, z: number, near: boolean): void {
  const { b, palette } = world.g, grade = world.level(x), [px, pz] = world.at(x, z), old = world.city || world.context === 'waterfront';
  const above = old ? 3.7 : 5.9;
  // Its light lies on the street, also where that climbs.
  world.alongStreet((y) => b.place([px, y, pz], world.turn + (near ? 0 : 180), () => lamplight(b, [0, WALK_Y + 0.03, old ? 0 : 1.2], [above, 0, 0], [0, 0, -above], old ? '#dedede' : '#c4c4c4')));
  // Visitors pass the lanterns on their own side of the street close by.
  if (old && near && Math.abs(x) < 34) { b.roughly(0.6, () => placeItem({ b, zone: SKY, level: '', item: { type: 'street-lamp', h: 4.1 }, at: [px, pz], floor: grade, turn: world.turn, palette, ceiling: 9, seed: 'street:lamp', luminaires: [], items: [] })); b.place([px, grade + 3.58, pz], 0, () => b.lathe(b.batch(SKY, { finish: 'gloss', color: '#f4e2c0' }, 'lens', false), [0, 0, 0], [[0.075, 0.02], [0.105, 0.26], [0.02, 0.3]], 7, 20)); return; }
  b.place([px, grade, pz], world.turn + (near ? 0 : 180), () => {
    const iron = b.batch(SKY, { finish: 'blackMetal', color: old ? '#23282a' : '#5b6063' }, 'surface', false), glow = b.batch(SKY, { finish: 'gloss', color: '#f4e2c0' }, 'lens', false);
    b.lathe(iron, [0, 0, 0], [[0.13, 0], [0.13, 0.05], [0.09, 0.09], [0.085, 0.5], [0.055, 0.62], [0.05, old ? 3.4 : 5.6]], 10);
    if (old) {
      // A post lantern: a glazed cage under a cap.
      b.lathe(iron, [0, 3.4, 0], [[0.05, 0], [0.12, 0.04], [0.12, 0.07], [0.03, 0.08]], 8, 20);
      b.lathe(glow, [0, 3.49, 0], [[0.02, 0], [0.105, 0.02], [0.135, 0.34], [0.02, 0.36]], 8, 20);
      b.lathe(iron, [0, 3.84, 0], [[0.18, 0], [0.18, 0.02], [0.07, 0.14], [0.03, 0.17], [0.03, 0.23], [0, 0.26]], 8, 20);
      for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; b.cylinder(iron, [Math.cos(a) * 0.12, 3.47, Math.sin(a) * 0.12], [Math.cos(a) * 0.15, 3.86, Math.sin(a) * 0.15], 0.009, { segments: 4 }); }
    } else {
      b.tube(iron, [[0, 5.55, 0], [0, 5.85, 0.12], [0, 5.98, 0.5], [0, 6, 1.1]], 0.035, { segments: 7, smooth: 4 });
      b.box(iron, [-0.11, 5.97, 0.95], [0.11, 6.05, 1.55], { bevel: 0.02, bake: false, occlude: false });
      b.box(glow, [-0.085, 5.955, 1.02], [0.085, 5.972, 1.48], { bake: false, occlude: false });
    }
  });
}

/** A lantern on a post for the streets behind and for yards, with its light on the ground, in few faces. */
export function farLamp(b: MeshBuilder, [x, y, z]: Vec3, tall = 4.2): void {
  const iron = b.batch(SKY, { finish: 'blackMetal', color: '#23282a' }, 'surface', false), glow = b.batch(SKY, { finish: 'gloss', color: '#f4e2c0' }, 'lens', false), plain = { bake: false, occlude: false } as const;
  b.box(iron, [x - 0.045, y, z - 0.045], [x + 0.045, y + tall - 0.36, z + 0.045], { ...plain, skip: ['B', 'T'] });
  b.box(glow, [x - 0.12, y + tall - 0.36, z - 0.12], [x + 0.12, y + tall, z + 0.12], { ...plain, skip: ['T'] });
  b.box(iron, [x - 0.18, y + tall, z - 0.18], [x + 0.18, y + tall + 0.07, z + 0.18], plain);
  lamplight(b, [x, y + 0.03, z], [tall - 0.2, 0, 0], [0, 0, 0.2 - tall], '#c8c8c8');
}

const PIECES: Readonly<Record<string, (world: World) => void>> = {
  bench: ({ g: { b } }) => {
    const wood = b.batch(SKY, { finish: 'oak', color: '#8a6844' }, 'surface', false), iron = b.batch(SKY, { finish: 'blackMetal', color: '#2b2f31' }, 'surface', false);
    for (const z of [-0.2, -0.09, 0.02, 0.13]) b.box(wood, [-0.85, 0.43, z - 0.045], [0.85, 0.465, z + 0.045], { bevel: 0.006, bake: false, occlude: false });
    for (const [y, z] of [[0.58, -0.27], [0.7, -0.3], [0.82, -0.33]] as const) b.box(wood, [-0.85, y - 0.045, z - 0.016], [0.85, y + 0.045, z + 0.016], { bevel: 0.006, bake: false, occlude: false });
    for (const x of [-0.7, 0.7]) { b.tube(iron, [[x, 0, 0.17], [x, 0.4, 0.17], [x, 0.41, -0.22], [x, 0.88, -0.36]], 0.018, { segments: 6 }); b.tube(iron, [[x, 0, -0.32], [x, 0.41, -0.22]], 0.018, { segments: 6 }); }
  },
  hydrant: ({ g: { b } }) => {
    const red = b.batch(SKY, { finish: 'gloss', color: '#a5322a' }, 'surface', false);
    b.lathe(red, [0, 0, 0], [[0.15, 0], [0.15, 0.04], [0.105, 0.06], [0.1, 0.46], [0.14, 0.48], [0.14, 0.52], [0.115, 0.54], [0.1, 0.64], [0.05, 0.7], [0.03, 0.71], [0.03, 0.75], [0, 0.755]], 14, 30);
    b.cylinder(red, [-0.17, 0.4, 0], [0.17, 0.4, 0], 0.05, { segments: 8, bevel: 0.008 }); b.cylinder(red, [0, 0.38, 0], [0, 0.38, 0.17], 0.065, { segments: 8, bevel: 0.008 });
  },
  bollard: ({ g: { b } }) => { const steel = b.batch(SKY, { finish: 'blackMetal', color: '#3b4042' }, 'surface', false); for (const x of [-1.1, 0, 1.1]) b.lathe(steel, [x, 0, 0], [[0.085, 0], [0.085, 0.03], [0.055, 0.05], [0.055, 0.78], [0.07, 0.8], [0.07, 0.84], [0.05, 0.88], [0, 0.9]], 12, 30); },
  bin: ({ g: { b } }) => {
    const steel = b.batch(SKY, { finish: 'blackMetal', color: '#33393a' }, 'surface', false), slat = b.batch(SKY, { finish: 'oak', color: '#7d5f42' }, 'surface', false);
    b.lathe(steel, [0, 0, 0], [[0.15, 0], [0.15, 0.03], [0.2, 0.05], [0.2, 0.09]], 14, 30); b.lathe(steel, [0, 0.8, 0], [[0.215, 0], [0.225, 0.02], [0.225, 0.07], [0.12, 0.13], [0.11, 0.13], [0.11, 0.02]], 16, 30);
    for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * Math.PI; b.place([Math.sin(a) * 0.205, 0.07, Math.cos(a) * 0.205], a * 180 / Math.PI, () => b.box(slat, [-0.034, 0, -0.01], [0.034, 0.73, 0.01], { bake: false, occlude: false, upright: true })); }
  },
  'bike-rack': ({ g: { b } }) => { const steel = b.batch(SKY, { finish: 'brushedSteel' }, 'surface', false); for (const x of [-0.8, 0, 0.8]) b.tube(steel, [[x, 0, -0.3], [x, 0.62, -0.3], [x, 0.8, -0.14], [x, 0.8, 0.14], [x, 0.62, 0.3], [x, 0, 0.3]], 0.024, { segments: 8, smooth: 2 }); },
};

import type { Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { hedgeAlong, plantOf, type SpeciesName } from '../../../foliage/species';
import { hashOf } from '../../../furniture/registry';
import type { Espalier, Orchard, Pleached, TerraceBeds, Topiary } from '../../parts';
import { woodFinish } from '../../surfaces';
import type { Entry, Garden } from '../garden';
import { foliage } from '../planting';
import { stand } from '../paving';
import { facing } from '../raised';
import { along, disc, gap, lengthOf, mix, slab, turned, wound, type Outline } from '../shapes';
import { heap } from '../soil';
import { bar } from '../structures';
import { alongLine, LOOSE } from './kit';

const BARK: Surface = { finish: 'bark', color: '#7b6a58' };
/** A clipped body of leaves along a line, `y` its underside. */
function clipped(g: Garden, i: number, line: Outline, y: number, height: number, width: number, leaf: string | undefined, key: string): void {
  g.house.plants.push(...hedgeAlong(line, { height, width, y, leaf, seed: hashOf(`${g.house.spec.id}:trained:${i}:${key}`) }));
}
/** A stem that grew up from the ground and is never quite straight. */
const stem = (x: number, z: number, y0: number, y1: number, random: () => number): Vec3[] => [0, 0.35, 0.7, 1].map((t): Vec3 => [x + (random() - 0.5) * 0.03 * Math.sin(t * Math.PI), mix(y0, y1, t), z + (random() - 0.5) * 0.03 * Math.sin(t * Math.PI)]);

export function buildEspalier(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { from, to, h = 2, shape = 'tiers', apart = shape === 'fan' ? 3 : 2.4, tree = 'apple', fruit = tree === 'pear' ? '#a3a040' : tree === 'fig' ? '#5a3e52' : '#b8402e', old = 0.3, wires = false } = item as unknown as Espalier, long = gap(from, to), n = Math.max(1, Math.round(long / apart)), wide = long / n, random = g.random(i, 'espalier'), tiers = (item.tiers as number | undefined) ?? Math.max(2, Math.round((h - 0.35) / 0.42)), y = g.standAt((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, item.y), zone = house.yardAt((from[0] + to[0]) / 2, (from[1] + to[1]) / 2);
  // Trained wood is young and cut every year: smooth gray bark on the arms, a little coarser at the foot.
  const bark = b.batch(zone, { finish: 'concrete', color: tree === 'fig' ? '#8f8a7c' : '#7d7060' }), knots = b.batch(zone, { finish: 'concrete', color: '#5d5146' }, 'surface', false), iron = b.batch(zone, { finish: 'brushedSteel', color: '#9b9d9a' }, 'surface', false), red = b.batch(zone, { finish: 'gloss', color: fruit }, 'surface', false), turn = alongLine(from, to), levels = Array.from({ length: tiers }, (_, k) => 0.42 + (h - 0.42 - 0.12) * k / Math.max(1, tiers - 1));
  const kind: SpeciesName = tree === 'fig' ? 'fig-spur' : 'spur', thick = 1 + old * 1.1, moss = b.batch(zone, { finish: 'moss', color: '#6d7a45' }, 'surface', false);
  const leaf = (x: number, v: number): void => { const [px, py, pz] = b.toWorld([x, v - 0.05, 0.05 + random() * 0.03]); house.plants.push({ ...plantOf(kind, { x: px, z: pz, y: py }, random, { height: (tree === 'fig' ? 0.29 : 0.25) * (0.85 + random() * 0.4) }), held: true }); };
  // An apple is round, a pear has a neck and hangs longer, a fig is small and points up.
  const bears = ([x, v, z]: Vec3): void => { if (tree === 'fig') { b.ellipsoid(red, [x, v + 0.09, z - 0.03], [0.019, 0.025, 0.019], { segments: 8 }); return; } b.ellipsoid(red, [x, v, z], [0.034, 0.032, 0.034], { segments: 8 }); if (tree === 'pear') b.ellipsoid(red, [x + 0.003, v + 0.025, z], [0.0245, 0.036, 0.0245], { segments: 7 }); };
  b.place([from[0], y, from[1]], turn, () => {
    for (const v of levels) b.cylinder(iron, [0.02, v + 0.02, -0.03], [long - 0.02, v + 0.02, -0.03], 0.0025, { segments: 4, bevel: 0, caps: false });
    if (wires) for (let k = 0; k <= n; k++) { const x = k * wide; bar(b, b.batch(zone, { finish: woodFinish('#8a7355'), color: '#8a7355' }), [x, -0.3, -0.03], [x, h + 0.08, -0.03], 0.08, 0.08, { up: [0, 0, 1] }); }
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5) * wide, arm = wide / 2 - 0.12;
      const limb = (path: Vec3[], thin: number): void => {
        const r = thin * (0.75 + thick * 0.25); b.tube(bark, path, r, { segments: 7, smooth: 4, taper: (t) => (1 - 0.6 * t) * (1 + 0.07 * Math.sin(t * 31 + thin * 900)) });
        const l = path.slice(1).reduce((sum, p, j) => sum + Math.hypot(p[0] - path[j]![0], p[1] - path[j]![1]), 0);
        for (let s = 0.12; s < l; s += (tree === 'fig' ? 0.17 : 0.135) + random() * 0.06) {
          let left = s, j = 0;
          while (j < path.length - 2 && left > Math.hypot(path[j + 1]![0] - path[j]![0], path[j + 1]![1] - path[j]![1])) { left -= Math.hypot(path[j + 1]![0] - path[j]![0], path[j + 1]![1] - path[j]![1]); j++; }
          const p = path[j]!, q = path[j + 1]!, t = left / (Math.hypot(q[0] - p[0], q[1] - p[1]) || 1), at: Vec3 = [mix(p[0], q[0], t), mix(p[1], q[1], t), 0];
          if (at[1] < 0.3) continue;
          leaf(at[0], at[1]); if (random() < old * 0.8) b.ellipsoid(knots, [at[0], at[1] + 0.012, 0.012], [r * 1.15, r * 1.1, r * 1.2], { segments: 6 });
          if (random() < 0.4) bears([at[0] + (random() - 0.5) * 0.12, at[1] - 0.04 - random() * 0.05, 0.1 + random() * 0.04]);
        }
      };
      if (shape === 'fan') {
        b.tube(bark, [[x + 0.02, -0.08, 0.03 * thick], [x + 0.03 * old, 0.12, 0.025 * thick], [x - 0.02 * old, 0.24, 0.01], [x, 0.36, 0]], 0.045 * thick, { segments: 14, smooth: 4, taper: (t) => 1.2 - 0.35 * Math.sin(t * 3) + 0.12 * Math.exp(-Math.pow((t - 0.45) * 9, 2)) });
        for (let j = 0; j < 7; j++) { const a = (-72 + 24 * j) * Math.PI / 180, l = Math.min((h - 0.4) / Math.max(0.2, Math.cos(a)), arm / Math.max(0.25, Math.abs(Math.sin(a))), h); limb([[x, 0.3, 0], [x + Math.sin(a) * l * 0.4, 0.3 + Math.cos(a) * l * 0.34, 0], [x + Math.sin(a) * l * 0.94, 0.3 + Math.cos(a) * l * 0.94, 0]], 0.022); }
      } else {
        b.tube(bark, stem(x, 0, -0.05, levels.at(-1)!, random), 0.034 * thick, { segments: 12, smooth: 5, taper: (t) => (1.16 - 0.55 * t + 0.3 * Math.exp(-t * 22) + 0.16 * Math.exp(-Math.pow((t - 0.13) * 22, 2))) * (1 + 0.03 * Math.sin(t * 37)) });
        for (const v of levels) for (const s of [-1, 1]) limb([[x, v - 0.08, 0], [x + s * 0.16, v, 0], [x + s * arm * 0.6, v + 0.01, 0], [x + s * arm, v + 0.025, 0]], 0.019);
      }
      for (let m = 0; m < old * 9; m++) b.ellipsoid(moss, [x + (random() - 0.5) * 0.05 * thick, 0.05 + random() * 0.3, 0.035 * thick], [0.018 + random() * 0.02, 0.03, 0.012], { segments: 7 });
    }
    b.collider([0, 0, -0.12], [long, h, 0.14]);
  });
  const mid: Vec2 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], bed = slab(mid, long, 0.5, turn);
  g.beds.push({ outline: bed, y, tone: undefined }); g.take('object', slab(mid, long, 0.3, turn), i);
}

export function buildPleached(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { path, h = 3.4, stem: bare = 1.9, w = 0.7, apart = 2, color } = item as unknown as Pleached, line = path.map((p): Vec2 => [p[0], p[1]]), long = lengthOf(line), n = Math.max(1, Math.round(long / apart)), random = g.random(i, 'pleached');
  if (h - bare < 0.4) g.problem(`pleached trees ${i} need more room for their crowns: ${h} high on stems of ${bare}`);
  const mid = along(line, long / 2).at, y = g.standAt(mid[0], mid[1], item.y);
  clipped(g, i, line, y + bare, h - bare, w, color ? foliage(color) : '#5d7d38', 'crown');
  // Leaves close the crown underneath, where the shears went along as well.
  for (let s = 0.25; s < long; s += 0.42) { const { at } = along(line, s); house.plants.push({ ...plantOf('boxwood', { x: at[0], z: at[1], y: y + bare - 0.1 }, random, { height: 0.32, radius: w * 0.42, leaf: color ? foliage(color) : '#557433' }), held: true }); }
  for (let k = 0; k < n; k++) {
    const { at } = along(line, (k + 0.5) / n * long), zone = house.yardAt(at[0], at[1]);
    b.tube(b.batch(zone, BARK), stem(at[0], at[1], y - 0.1, y + bare + 0.3, random), 0.055, { segments: 9, smooth: 2, taper: (t) => 1 - 0.25 * t });
    b.cylinder(b.batch(zone, { finish: woodFinish('#8a7355'), color: '#8a7355' }), [at[0] + 0.11, y - 0.2, at[1] + 0.02], [at[0] + 0.11, y + 1.1, at[1] + 0.02], 0.024, { segments: 7 });
    b.box(b.batch(zone, { finish: 'rubber', color: '#2b2a27' }, 'surface', false), [at[0] + 0.03, y + 0.96, at[1] - 0.012], [at[0] + 0.1, y + 0.99, at[1] + 0.03], LOOSE);
    b.collider([at[0] - 0.09, y, at[1] - 0.09], [at[0] + 0.14, y + bare, at[1] + 0.09]);
    g.beds.push({ outline: disc(at, 0.38, 0.38, 20), y, tone: undefined }); g.take('object', disc(at, 0.22, 0.22, 12), i);
  }
}

export function buildTopiary(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, shape = 'ball', w = 0.9, color, rot = 0 } = item as unknown as Topiary, h = item.h ?? { ball: w * 0.95, cone: w * 1.9, cube: w, column: w * 2.6, standard: 1.7, cloud: 1.9, beehive: w * 1.5 }[shape], y = g.standAt(at[0], at[1], item.y), random = g.random(i, 'topiary'), leaf = color ? foliage(color) : undefined, zone = house.yardAt(at[0], at[1]);
  const put = (species: SpeciesName, x: number, z: number, v: number, height: number, radius: number): void => { house.plants.push(plantOf(species, { x: at[0] + x, z: at[1] + z, y: y + v }, random, { height, radius, leaf })); }, r = w / 2;
  if (shape === 'ball') put('topiary-ball', 0, 0, 0, h, r);
  else if (shape === 'cone') put('topiary-cone', 0, 0, 0, h, r);
  else if (shape === 'cube' || shape === 'column') { const [p, q] = turned([[-r, 0], [r, 0]], rot, [0, 0]).map(([x, z]): Vec2 => [x + at[0], z + at[1]]) as [Vec2, Vec2]; clipped(g, i, [p, q], y, h, w, leaf, shape); }
  else if (shape === 'beehive') for (const [v, k] of [[0, 1], [0.34, 0.76], [0.6, 0.5]] as const) put('topiary-ball', 0, 0, h * v, h * 0.5 * (0.7 + 0.3 * k), r * k);
  else {
    const bark = b.batch(zone, BARK);
    if (shape === 'standard') { b.tube(bark, stem(at[0], at[1], y - 0.05, y + h - w * 0.5, random), 0.022, { segments: 7, smooth: 2 }); put('topiary-ball', 0, 0, h - w * 0.95, w * 0.95, r); }
    else {
      const heads = Array.from({ length: 5 }, (_, k): readonly [Vec3, number] => { const a = k * 2.4 + random() * 0.6, t = k / 4, out = r * (k === 4 ? 0.05 : 0.85 - t * 0.3); return [[Math.cos(a) * out, h * (0.38 + 0.5 * t), Math.sin(a) * out], w * (0.42 - 0.13 * t)] as const; });
      b.tube(bark, [[at[0], y - 0.05, at[1]], [at[0] + 0.06, y + h * 0.3, at[1] - 0.03], [at[0] - 0.05, y + h * 0.6, at[1] + 0.04], [at[0], y + h * 0.9, at[1]]], 0.045, { segments: 8, smooth: 3, taper: (t) => 1 - 0.6 * t });
      for (const [[x, v, z], size] of heads) { b.tube(bark, [[at[0], y + v * 0.72, at[1]], [at[0] + x * 0.6, y + v * 0.82, at[1] + z * 0.6], [at[0] + x, y + v, at[1] + z]], 0.022, { segments: 6, smooth: 2 }); put('topiary-ball', x, z, v - size * 0.2, size * 0.85, size); }
    }
  }
  b.collider([at[0] - r * 0.7, y, at[1] - r * 0.7], [at[0] + r * 0.7, y + h, at[1] + r * 0.7]);
  g.beds.push({ outline: disc(at, r + 0.12, r + 0.12, 24), y, tone: undefined }); g.take('object', disc(at, r, r, 20), i);
}

export function buildOrchard(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, w, d, rot = 0, apart = 4, species = 'apple' } = item as unknown as Orchard, h = item.h ?? { apple: 3.4, cherry: 4.2, citrus: 2.8, olive: 3.8 }[species], columns = Math.max(1, Math.round(w / apart)), rows = Math.max(1, Math.round(d / apart)), random = g.random(i, 'orchard');
  for (let k = 0; k < columns * rows; k++) {
    const [x, z] = turned([[((k % columns + 0.5) / columns - 0.5) * w, ((Math.floor(k / columns) + 0.5) / rows - 0.5) * d]], rot)[0]!.map((v, n) => v + at[n]!) as [number, number], y = g.standAt(x, z, item.y);
    if (!g.onLot(x, z, 0.4) || !g.free(x, z, 0.35)) continue;
    const zone = house.yardAt(x, z), wood = b.batch(zone, { finish: woodFinish('#8a7355'), color: '#8a7355' });
    house.plants.push(plantOf(species, { x, z, y }, random, { height: h * (0.9 + random() * 0.2), radius: h * 0.42 }));
    b.cylinder(wood, [x + 0.22, y - 0.2, z + 0.1], [x + 0.18, y + 1.15, z + 0.08], 0.03, { segments: 7 });
    b.collider([x - 0.13, y, z - 0.13], [x + 0.13, y + 2, z + 0.13]);
    g.beds.push({ outline: disc([x, z], 0.5, 0.5, 24), y, tone: undefined }); g.take('object', disc([x, z], 0.45, 0.45, 16), i);
  }
}

const CROPS: Readonly<Record<NonNullable<TerraceBeds['crop']>, readonly (readonly [species: SpeciesName, height: number, radius: number, apart: number])[]>> = {
  vegetables: [['lettuce', 0.18, 0.13, 0.28], ['tomato', 0.85, 0.2, 0.45], ['fern', 0.28, 0.12, 0.2], ['fescue', 0.28, 0.08, 0.16], ['lettuce', 0.22, 0.15, 0.32], ['zinnia', 0.32, 0.13, 0.27]],
  herbs: [['rosemary', 0.45, 0.2, 0.42], ['lavender', 0.42, 0.2, 0.4], ['artemisia', 0.24, 0.18, 0.36], ['salvia', 0.36, 0.17, 0.34], ['fescue', 0.24, 0.1, 0.2]],
  flowers: [['delphinium', 1.1, 0.2, 0.42], ['daisy', 0.38, 0.2, 0.36], ['salvia', 0.45, 0.2, 0.36], ['tulip', 0.4, 0.14, 0.24], ['allium', 0.8, 0.15, 0.32]],
};
export function buildTerraceBeds(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, w = 5, steps = 3, deep = 1.3, rise = 0.4, material = 'stone', color, stair = 1, crop = 'vegetables' } = item as unknown as TerraceBeds, d = steps * deep, y = g.standAt(at[0], at[1], item.y), zone = house.yardAt(at[0], at[1]), random = g.random(i, 'beds'), t = material === 'steel' ? 0.02 : material === 'timber' ? 0.06 : 0.24, half = stair > 0 ? stair / 2 : 0;
  const face: Surface = material === 'steel' ? { finish: 'copper', color: color ?? '#8a5a3c' } : material === 'timber' ? { finish: woodFinish(color ?? '#8b6a48'), color: color ?? '#8b6a48' } : facing(material, color), wall = b.batch(zone, face), cap = b.batch(zone, { finish: 'honedStone', color: '#c4baa7' });
  const world = (x: number, z: number): Vec2 => { const [p, q] = turned([[x, z]], rot)[0]!; return [p + at[0], q + at[1]]; };
  for (let k = 0; k < steps; k++) {
    const front = d / 2 - k * deep, back = -d / 2, top = (k + 1) * rise, plots = half > 0 ? [[-w / 2, -half], [half, w / 2]] as const : [[-w / 2, w / 2]] as const;
    for (const [x0, x1] of plots) {
      b.place([at[0], y, at[1]], rot, () => {
        const y0 = k * rise - (k ? 0.12 : 0.2), foot = -0.2, end = k === steps - 1 ? back : front - deep, high = material === 'stone' || material === 'brick' || material === 'render' ? 0.045 : 0;
        const lay = (a: number, c: number, e: number, f: number, low = foot): void => { b.box(wall, [a, low, c], [e, top - high, f], { skip: ['B'], bevel: material === 'timber' ? 0.006 : 0.002 }); if (high) b.box(cap, [a - 0.02, top - high, c - 0.02], [e + 0.02, top, f + 0.02], { ...LOOSE, bevel: 0.007 }); };
        lay(x0, front - t, x1, front, y0); lay(x0, end, x0 + t, front - t); lay(x1 - t, end, x1, front - t);
        if (k === steps - 1) lay(x0 + t, back, x1 - t, back + t);
        b.collider([x0, k ? k * rise : 0, back], [x1, top, front]); b.occluder([x0, 0, back], [x1, top - 0.03, front]);
      });
      const z1 = front - t, z0 = k === steps - 1 ? back + t : front - deep, inner = wound([world(x0 + t, z0), world(x1 - t, z0), world(x1 - t, z1), world(x0 + t, z1)]), soil = y + top - 0.07;
      heap(b, zone, { finish: 'soil', color: '#3a2c20' }, { outline: inner, holes: [] }, soil - 0.03, 0.04, 0.006);
      const list = CROPS[crop], rows = Math.max(1, Math.floor((z1 - z0 - 0.1) / 0.33));
      for (let r = 0; r < rows; r++) {
        const [species, height, radius, apart] = list[(k * 2 + r + Math.floor(random() * 2)) % list.length]!, z = mix(z0 + 0.2, z1 - 0.2, rows > 1 ? r / (rows - 1) : 0.5);
        for (let x = x0 + t + 0.18; x < x1 - t - 0.1; x += apart) { const [px, pz] = world(x + (random() - 0.5) * 0.03, z + (random() - 0.5) * 0.03); house.plants.push(plantOf(species, { x: px, z: pz, y: soil }, random, { height: height * (0.8 + random() * 0.35), radius: radius * (0.85 + random() * 0.25) })); }
      }
    }
  }
  if (half > 0) {
    // The flight climbs between the beds, a tread every half rise or so, up to the ground behind the last bed's wall.
    const total = steps * rise, n = Math.max(2, Math.round(total / 0.17)), going = Math.min(0.36, (d - 0.3) / n), stone = b.batch(zone, { finish: 'honedStone', color: '#b9ae9a' }), low = b.batch(zone, facing(material === 'steel' || material === 'timber' ? 'stone' : material, color));
    b.place([at[0], y, at[1]], rot, () => {
      for (let k = 0; k < n; k++) {
        const top = (k + 1) * total / n, z1 = d / 2 - k * going, last = k === n - 1;
        b.box(low, [-half, top - total / n - 0.1, last ? -d / 2 : z1 - going - 0.02], [half, top - 0.05, z1 - 0.02], { ...LOOSE, skip: ['B', 'E', 'W'] });
        b.box(stone, [-half, top - 0.05, last ? -d / 2 : z1 - going - 0.02], [half, top, z1], { ...LOOSE, bevel: 0.008 });
      }
    });
    for (let k = 0; k < n; k++) stand(g, { outline: wound([world(-half, d / 2 - k * going), world(half, d / 2 - k * going), world(half, k === n - 1 ? -d / 2 : d / 2 - (k + 1) * going), world(-half, k === n - 1 ? -d / 2 : d / 2 - (k + 1) * going)]), holes: [] }, y + (k + 1) * total / n, 0.25);
  }
  g.take('object', slab([at[0], at[1]], w + 0.1, d + 0.1, rot), i);
}

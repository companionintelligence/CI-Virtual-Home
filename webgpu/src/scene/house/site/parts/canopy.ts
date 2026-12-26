import type { Surface, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { Arcade, Canopy } from '../../parts';
import { blend, woodFinish } from '../../surfaces';
import { buildPost } from '../../features/posts';
import type { Entry, Garden } from '../garden';
import { paveRegion, pavingOf, plainStyle } from '../paving';
import { facing } from '../raised';
import { gap, mix, slab, toward, wound } from '../shapes';
import { bar } from '../structures';
import { basin, buildCover, chainOf } from './cover';
import { alongLine, framed, isWood, lidded, LOOSE, mixed, pierced, voussoirs, type Cut } from './kit';

const radians = (degrees: number): number => degrees * Math.PI / 180;

export function buildCanopy(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, w, d, rot = 0, h = 2.5, roof = 'flat', pitch = roof === 'gable' ? 28 : 6, posts = 'both', apart = 3.2, finish = roof === 'gable' ? 'shingle' : 'seam', roofColor, soffit, drain = 'pipe', lamps = 0 } = item as unknown as Canopy;
  const color = (item.color as string | undefined) ?? '#2b2f31', post = (item as unknown as Canopy).post ?? (isWood(color) ? 'timber' : 'steel'), y = g.standAt(at[0], at[1], item.y), zone = house.yardAt(at[0], at[1]), random = g.random(i, 'canopy'), e = d / 2, tan = Math.tan(radians(pitch)), beam = post === 'round' || post === 'steel' ? 0.16 : 0.2, thick = finish === 'planted' ? 0.2 : finish === 'glass' ? 0.09 : roof === 'flat' ? 0.16 : 0.11, base = h + beam;
  const line: Vec2[] = roof === 'flat' ? [[-e, base], [e, base]] : roof === 'mono' ? [[-e, base + d * tan], [e, base]] : roof === 'gable' ? [[-e, base], [0, base + e * tan], [e, base]] : [[-e, base + e * tan], [0, base], [e, base + e * tan]];
  const under = (z: number): number => { for (let k = 0; k + 1 < line.length; k++) { const [p, q] = line[k]!, [r, s] = line[k + 1]!; if (z >= p - 1e-6 && z <= r + 1e-6) return mix(q, s, (z - p) / (r - p)); } return base; };
  const n = Math.max(1, Math.round((w - 0.7) / apart)), xs = Array.from({ length: n + 1 }, (_, k) => mix(-w / 2 + 0.35, w / 2 - 0.35, k / n)), inset = Math.min(0.4, d * 0.16), rows = posts === 'both' ? [-e + inset, e - inset] : posts === 'front' ? [e - inset] : posts === 'middle' ? [0] : [], size = post === 'round' ? 0.13 : post === 'steel' ? 0.09 : post === 'brick' ? 0.36 : 0.13;
  const made: Surface = post === 'brick' ? facing('brick', item.color as string | undefined ?? undefined) : framed(color), frame = post === 'brick' ? '#3a3c3b' : color, brush = b.batch(zone, framed(frame));
  b.place([at[0], y, at[1]], rot, () => {
    lidded(g, slab([at[0], at[1]], w, d, rot), () => buildCover(house, zone, { line, x0: -w / 2, x1: w / 2, thick, finish, color: roofColor, soffit: soffit === 'none' ? undefined : soffit, frame, gutter: roof === 'butterfly' ? 'valley' : drain === 'none' ? 'none' : roof === 'gable' ? 'both' : 'front' }, random));
    for (const z of [...rows, ...(posts === 'front' ? [-e + 0.05] : [])]) {
      const top = under(z);
      // A beam along each row carries the roof; against a wall it is a slim rail.
      if (z === -e + 0.05) { bar(b, brush, [-w / 2 + 0.02, top - 0.07, z], [w / 2 - 0.02, top - 0.07, z], 0.06, 0.14); continue; }
      bar(b, brush, [-w / 2 + 0.06, top - beam / 2, z], [w / 2 - 0.06, top - beam / 2, z], post === 'steel' ? 0.09 : 0.1, beam);
      for (const x of xs) {
        const tall = top - beam;
        b.place([x, 0, z], 0, () => {
          if (post === 'branching') {
            // A trunk that parts into four arms under the roof.
            const fork = tall * 0.58, r = 0.075;
            b.cylinder(brush, [0, 0, 0], [0, fork, 0], r, { top: r * 0.85, segments: 12 });
            for (const [p, q] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) b.tube(brush, [[0, fork - 0.05, 0], [p * 0.12, fork + 0.22, q * 0.1], [p * Math.min(0.85, apart * 0.26), tall + beam * 0.4, q * Math.min(0.6, posts === 'middle' ? e * 0.62 : 0.05)]], 0.045, { segments: 9, smooth: 3, taper: (t) => 1 - 0.25 * t });
            b.collider([-r, 0, -r], [r, tall, r]); b.occluder([-r, 0, -r], [r, fork, r]);
          } else if (post === 'round') {
            const wood = made; b.cylinder(b.batch(zone, wood), [0, 0.05, 0], [0, tall, 0], size / 2, { segments: 18 }); b.cylinder(b.batch(zone, { finish: 'brushedSteel', color: '#8b8f90' }), [0, -0.05, 0], [0, 0.05, 0], size * 0.36, { segments: 12 });
            b.collider([-size / 2, 0, -size / 2], [size / 2, tall, size / 2]); b.occluder([-size / 2, 0, -size / 2], [size / 2, tall, size / 2]);
          } else buildPost(b, zone, tall, { style: post === 'steel' ? 'steel' : 'square', size, surface: made, plain: true });
          // Feet of timber stay out of the wet on a stone.
          if (post === 'timber' || post === 'square' || post === 'brick') b.box(b.batch(zone, { finish: 'honedStone', color: '#a39d92' }), [-size / 2 - 0.05, -0.1, -size / 2 - 0.05], [size / 2 + 0.05, 0.06, size / 2 + 0.05], { ...LOOSE, bevel: 0.008, skip: ['B'] });
          // One row in the middle holds the roof with an arm to each side.
          if (posts === 'middle' && post !== 'branching') for (const s of [-1, 1]) bar(b, brush, [0, tall - 0.42, s * 0.03], [0, under(s * e * 0.7) - 0.03, s * e * 0.7], 0.06, 0.09);
          if ((post === 'timber' || post === 'square') && posts !== 'middle') for (const s of [-1, 1]) if ((x > xs[0]! || s > 0) && (x < xs.at(-1)! || s < 0)) bar(b, brush, [s * size * 0.45, tall - 0.42, 0], [s * 0.42, tall + 0.01, 0], 0.065, 0.065);
        });
        if (y - g.groundAt(at[0], at[1]) < 0.3) { const [px, , pz] = b.toWorld([x, 0, z]); g.take('object', slab([px, pz], size + 0.06, size + 0.06, rot), i); }
      }
    }
    // Round lamps let into its underside, in one row along its middle, or two where it is deep.
    if (lamps > 0) {
      const lines = d > 3.5 ? [-d * 0.22, d * 0.2] : [0], ring = b.batch(zone, { finish: 'brushedSteel', color: '#d9d9d4' }), glow = b.batch(zone, { finish: 'gloss', color: '#ffeccb' }, 'lens', false);
      for (const z of lines) for (let k = 0; k < lamps; k++) {
        const x = (k + 0.5) / lamps * w - w / 2, v = under(z) - (roof === 'flat' ? 0.004 : 0.03);
        b.lathe(ring, [x, v, z], [[0.085, -0.012], [0.11, -0.012], [0.114, 0]], 24, 40); b.lathe(glow, [x, v - 0.008, z], [[0, 0], [0.087, 0]], 20, 40);
        house.luminaires.push({ zone, kind: 'pendant', position: b.toWorld([x, v - 0.08, z]), lumens: 620, facing: [0, -1, 0] });
      }
    }
    if (drain === 'none' || rows.length === 0) return;
    const z = roof === 'butterfly' ? 0 : e + 0.075, x = roof === 'butterfly' ? w / 2 + 0.12 : w / 2 - 0.12, top = (roof === 'butterfly' ? base : line.at(-1)![1]) + thick - 0.08, metal = b.batch(zone, roof === 'butterfly' ? { finish: 'brushedSteel', color: '#8b8f90' } : framed(frame));
    if (roof === 'butterfly') b.box(metal, [w / 2 - 0.05, top + 0.05, -0.09], [w / 2 + 0.26, top + 0.09, 0.09], { ...LOOSE, bevel: 0.004 });
    if (drain === 'chain' || roof === 'butterfly') { chainOf(b, b.batch(zone, { finish: 'copper', color: '#8f6b4c' }), x + (roof === 'butterfly' ? 0.1 : 0), z, top + 0.02, 0.1); basin(b, zone, x + (roof === 'butterfly' ? 0.1 : 0), z, random); }
    else { const back = rows.at(-1)! + size / 2 + 0.03, tall = Math.max(top - 0.3, 0.5); b.tube(metal, ([[x, top, z], [x, top - 0.1, z], [xs.at(-1)!, tall, back], [xs.at(-1)!, 0.12, back], [xs.at(-1)!, 0.05, back + 0.1]] as Vec3[]), 0.03, { segments: 9 }); }
  });
}

export function buildArcade(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { from, to, h = 2.9, bay = 2.2, arch = 'round', on = 'piers', material = 'render', deep = 0, finish = 'tile', roofColor, floor = 'stone' } = item as unknown as Arcade, t = item.t ?? 0.36, long = gap(from, to), n = Math.max(1, Math.round((long - 0.4) / bay)), pitch = (long - (on === 'columns' ? 0.34 : 0.44)) / n, random = g.random(i, 'arcade');
  const mid = toward(from, to, 0.5), y = g.standAt(mid[0], mid[1], item.y), zone = house.yardAt(mid[0], mid[1]), surface = facing(material, item.color as string | undefined), color = surface.color!, body = b.batch(zone, surface), pier = on === 'columns' ? 0.34 : Math.max(0.44, Math.min(0.7, pitch * 0.2)), wide = pitch - pier, head = Math.min(h - 0.3, arch === 'round' ? Math.max(2.15, wide / 2 + (on === 'columns' ? 1.8 : 1.55)) : h - 0.42), stone = { finish: 'honedStone', color: '#cfc5b2' } as const;
  if (long < 1.2 || wide < 0.7) { g.problem(`arcade ${i} is ${long.toFixed(1)} m long, with openings of ${wide.toFixed(1)} m`); return; }
  const cuts: Cut[] = Array.from({ length: n }, (_, k) => ({ at: (long - n * pitch) / 2 + (k + 0.5) * pitch, w: wide, sill: 0, head, arch: arch === 'straight' ? undefined : arch })), spring = arch === 'round' ? head - Math.min(wide / 2, head) : arch === 'segmental' ? head - wide * 0.16 : head, turn = alongLine(from, to);
  b.place([from[0], y, from[1]], turn, () => {
    const low = on === 'columns' ? spring : -0.2;
    pierced(b, body, long, low, h, t, cuts.map((c) => (on === 'columns' ? { ...c, sill: low } : c)), { top: true, collide: on === 'piers' });
    if (material === 'brick') { const brick = mixed(b, zone, { finish: 'clay', color }, random, 0.13); for (const c of cuts) voussoirs(b, zone, brick, on === 'columns' ? { ...c, sill: low } : c, t); }
    const stops = [0, ...cuts.flatMap((c) => [c.at - wide / 2, c.at + wide / 2]), long];
    for (let k = 0; k < stops.length; k += 2) {
      const p = stops[k]!, q = stops[k + 1]!, x = (p + q) / 2, half = t / 2;
      if (on === 'columns') {
        // A turned shaft between a base and a capital, under the stone the arches spring from.
        const r = Math.min(0.13, t * 0.36), shaft = b.batch(zone, stone), top = low;
        b.lathe(shaft, [x, 0, 0], [[r * 1.45, 0.08], [r * 1.5, 0.11], [r * 1.35, 0.145], [r * 1.12, 0.16], [r * 1.02, 0.2], [r, top * 0.35], [r * 0.86, top - 0.24], [r * 0.98, top - 0.225], [r * 0.98, top - 0.2], [r * 0.88, top - 0.185], [r * 1.35, top - 0.08]], 22);
        b.box(shaft, [x - r * 1.6, -0.1, -r * 1.6], [x + r * 1.6, 0.085, r * 1.6], { ...LOOSE, bevel: 0.006, skip: ['B'] }); b.box(shaft, [x - 0.17, top - 0.085, -half - 0.015], [x + 0.17, top - 0.002, half + 0.015], { ...LOOSE, bevel: 0.008 });
        b.collider([x - r * 1.5, 0, -r * 1.5], [x + r * 1.5, top, r * 1.5]); b.occluder([x - r, 0, -r], [x + r, top, r]);
      } else {
        const rim = b.batch(zone, material === 'render' || material === 'concrete' ? { ...surface, color: blend(color, '#8d8273', 0.22) } : stone);
        b.box(rim, [p - (k ? 0.02 : 0.03), -0.1, -half - 0.03], [q + 0.02, 0.14, half + 0.03], { ...LOOSE, bevel: 0.01, skip: ['B'] });
        if (arch !== 'straight') b.box(rim, [p - 0.025, spring - 0.07, -half - 0.025], [q + 0.025, spring, half + 0.025], { ...LOOSE, bevel: 0.01 });
      }
      const at = toward(from, to, x / long); g.take('wall', slab(at, q - p + 0.04, t + 0.06, turn), i);
    }
    if (deep > 0) {
      // The roof leans on the wall behind and throws the rain past the arches.
      const rise = finish === 'tile' || finish === 'shingle' ? Math.tan(radians(18)) : Math.tan(radians(4)), frame = '#5b4632';
      lidded(g, [from, to, [from[0] + (to[1] - from[1]) / long * deep, from[1] - (to[0] - from[0]) / long * deep], [to[0] + (to[1] - from[1]) / long * deep, to[1] - (to[0] - from[0]) / long * deep]], () => buildCover(house, zone, { line: [[-deep - t / 2, h + 0.01 + deep * rise], [-t / 2, h + 0.01], [t / 2 + 0.22, h + 0.01 - (t + 0.22) * rise]], x0: -0.18, x1: long + 0.18, thick: finish === 'planted' ? 0.2 : 0.1, finish, color: roofColor, frame, gutter: 'front' }, random));
      const wood = b.batch(zone, { finish: woodFinish(frame), color: frame });
      bar(b, wood, [0, h - 0.02 + deep * rise, -deep - t / 2 + 0.05], [long, h - 0.02 + deep * rise, -deep - t / 2 + 0.05], 0.09, 0.14);
    } else b.sweep(b.batch(zone, stone), [[-t / 2 - 0.04, 0], [-t / 2 - 0.04, 0.035], [0, 0.055], [t / 2 + 0.04, 0.035], [t / 2 + 0.04, 0]], [[-0.04, h, 0], [long + 0.04, h, 0]]);
  });
  if (deep > 0 && floor !== 'none') {
    const way: Vec2 = [(to[0] - from[0]) / long, (to[1] - from[1]) / long], at = (s: number, o: number): Vec2 => [from[0] + way[0] * s + way[1] * o, from[1] + way[1] * s - way[0] * o], outline = wound([at(0, -t / 2 - 0.1), at(long, -t / 2 - 0.1), at(long, deep + t / 2), at(0, deep + t / 2)]);
    paveRegion(g, zone, { outline, holes: [] }, y + 0.03, floor, pavingOf(floor, undefined, plainStyle(g)));
    g.paved.push({ outline, y: y + 0.03 }); g.take('paving', outline, i);
  }
}

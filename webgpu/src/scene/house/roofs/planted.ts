import type { Vec2 } from '../../geometry/MeshBuilder';
import { climberOver } from '../../foliage/climbing';
import { plantOf, type SpeciesName } from '../../foliage/species';
import { SKY } from '../context';
import { top, visible, type RoofModel } from './model';
import { PARAPET, outwardOf, raised, roofingOf, run, sheet, type Kit } from './parts';
import { holds, rectangle } from './polygon';

/** Width of the gravel along the edges, depth of the soil, and how far apart the plants stand. */
const GRAVEL = 0.28, SOIL = 0.07;
/** How far before a rim the leaves hang. */
const HANG = 0.075;
const GROWS = {
  meadow: { ground: { finish: 'meadow', color: '#5d7440' }, apart: 0.95, kinds: [['daisy', 0.3, '#ffffff'], ['zinnia', 0.28, '#f2d45b'], ['salvia', 0.34, '#b59ae0'], ['daisy', 0.24, '#f3a6c0'], ['fescue', 0.26, undefined]] },
  sedum: { ground: { finish: 'moss', color: '#767b4b' }, apart: 0.8, kinds: [['sedum', 0.13, '#e0a1b5'], ['sedum', 0.11, '#f0e2a0'], ['sedum', 0.15, undefined], ['echeveria', 0.1, undefined], ['fescue', 0.17, undefined]] },
} as const satisfies Record<string, { ground: { finish: string; color: string }; apart: number; kinds: readonly (readonly [SpeciesName, number, string | undefined])[] }>;

/** Colors in which stonecrop grows over a roof, each in mats of its own. */
const MATS = ['#8a5a45', '#a39a52', '#5d6f45', '#93705a', '#8d9a5e'] as const, MAT = 1.15;
/** Irregular mats of stonecrop on a bed, two or three grown into each other, so that it is not one even green. */
function mats(b: Kit['b'], outline: readonly Vec2[], holes: readonly (readonly Vec2[])[], y: number, random: () => number): void {
  const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), count = Math.round((x1 - x0) * (z1 - z0) / 3.2);
  const within = (x: number, z: number): boolean => crosses(outline, x, z) && !holes.some((h) => crosses(h, x, z));
  for (let i = 0; i < count; i++) {
    const x = x0 + random() * (x1 - x0), z = z0 + random() * (z1 - z0), r = MAT * (0.45 + random() * 0.75), turn = random() * Math.PI, long = 1.2 + random() * 0.6, waves = [random() * 6.3, random() * 6.3], brush = b.batch(SKY, { finish: 'moss', color: MATS[Math.floor(random() * MATS.length)]! });
    const rim = Array.from({ length: 11 }, (_, k): Vec2 => { const a = k / 11 * Math.PI * 2, d = r * (1 + 0.2 * Math.sin(a * 2 + waves[0]!) + 0.16 * Math.sin(a * 3 + waves[1]!)), u = Math.cos(a) * d * long, v = Math.sin(a) * d; return [x + u * Math.cos(turn) - v * Math.sin(turn), z + u * Math.sin(turn) + v * Math.cos(turn)]; });
    if (rim.every(([u, v]) => within(u, v))) b.polygon(brush, [...rim].reverse().map(([u, v]) => [u, y + 0.004 + i * 0.0006, v]), { bake: false });
  }
}
/** Whether a point lies inside a closed line. */
const crosses = (line: readonly Vec2[], x: number, z: number): boolean => line.reduce((odd, [ax, az], i) => { const [bx, bz] = line[(i + 1) % line.length]!; return (az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az) ? !odd : odd; }, false);

/** A bed of low plants over a flat roof: gravel along its edges, a metal strip that holds the soil, and shoots that hang over the rim. */
export function buildPlanted({ b, house, free }: Kit, m: RoofModel): void {
  const f = m.faces[0]!, height = top(m, f), kind = m.roof.planted === 'sedum' ? 'sedum' : 'meadow', { ground, apart, kinds } = GROWS[kind], random = house.random(`planted roof ${m.index}`), y = height.c + SOIL;
  const edge = ((m.roof.parapet ?? 0.35) > 0 ? PARAPET : 0.06) + GRAVEL, bed = visible(f, rectangle(m.over.x0 + edge, m.over.z0 + edge, m.over.x1 - edge, m.over.z1 - edge, ['', '', '', '']));
  sheet(b, b.batch(SKY, roofingOf(m)), f.region, height, true, { bake: false });
  sheet(b, b.batch(SKY, { finish: 'gravel', color: '#a39c8f' }), f.region, raised(height, 0.03), true);
  sheet(b, b.batch(SKY, ground), bed, raised(height, SOIL), true);
  if (kind === 'sedum') for (const { outline, holes } of bed.shapes) mats(b, outline, holes, y, random);
  const strip = b.batch(SKY, { finish: 'aluminium', color: '#8f9496' });
  for (const e of bed.edges) run(b, strip, [e.b[0], height.c, e.b[1]], [e.a[0], height.c, e.a[1]], [[0.003, 0.02], [0.003, SOIL + 0.015], [-0.003, SOIL + 0.015], [-0.003, 0.02]], { open: true });
  const at = (x: number, z: number): boolean => holds(bed, x, z);
  for (const { outline, holes } of bed.shapes) {
    if (kind === 'meadow') house.grass.push({ outline, holes, y, height: 0.2, density: 0.55, kind: 'meadow' });
    const xs = outline.map((p) => p[0]), zs = outline.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), nx = Math.round((x1 - x0) / apart), nz = Math.round((z1 - z0) / apart);
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const x = x0 + (i + 0.12 + random() * 0.76) * (x1 - x0) / nx, z = z0 + (k + 0.12 + random() * 0.76) * (z1 - z0) / nz;
      if (!at(x - 0.1, z - 0.1) || !at(x + 0.1, z + 0.1)) continue;
      // Drifts of one kind, with others among them.
      const drift = Math.floor((Math.sin(x * 0.9 + m.index) + Math.sin(z * 1.1 - x * 0.35) + 2) / 4 * kinds.length), [species, tall, bloom] = kinds[random() < 0.65 ? Math.min(drift, kinds.length - 1) : Math.floor(random() * kinds.length)]!;
      house.plants.push(plantOf(species, { x, z, y }, random, { height: tall * (0.8 + random() * 0.45), ...(bloom ? { bloom } : {}) }));
    }
  }
  // Ivy comes over the rim in clumps, longest in the middle of each, with periwinkle on the coping behind it.
  const lip = (m.roof.parapet ?? 0.35) > 0 ? (m.roof.parapet ?? 0.35) + 0.05 : 0.05;
  for (const e of free) if (e.model === m) {
    const long = Math.hypot(e.to[0] - e.from[0], e.to[2] - e.from[2]), [ox, oz] = outwardOf(e.side), spot = (d: number, out = HANG): Vec2 => [e.from[0] + (e.to[0] - e.from[0]) * d / long + ox * out, e.from[2] + (e.to[2] - e.from[2]) * d / long + oz * out], y = e.from[1] + lip;
    for (let d = 0.2 + random() * 0.7; d < long - 0.5;) {
      const n = 2 + Math.floor(random() * 4), most = 0.36 + random() * (kind === 'meadow' ? 0.36 : 0.16);
      for (let i = 0; i < n && d < long - 0.4; i++) {
        const wide = Math.min(long - 0.05 - d, 0.34 + random() * 0.26), deep = Math.max(0.2, most * (0.35 + 0.65 * Math.sin((i + 0.5) / n * Math.PI)) * (0.8 + random() * 0.4)), [x, z] = spot(d + wide / 2, -0.09);
        house.plants.push(...climberOver('ivy', spot(d + wide), spot(d), { y: y + 0.05 - deep, height: deep, leaf: '#55743a', seed: Math.floor(random() * 1e6) }), plantOf('vinca', { x, z, y: y - 0.01 }, random, { height: 0.12 + random() * 0.05, radius: 0.19 }));
        d += wide * 0.8;
      }
      d += 0.4 + random() * 1.5;
    }
  }
}

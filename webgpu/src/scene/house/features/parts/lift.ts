import type { Surface, Vec3 } from '../../../geometry/MeshBuilder';
import type { House, HouseLevel } from '../../context';
import type { Lift } from '../../parts';
import { framed, LOOSE } from '../../site/parts/kit';
import { GLASS } from '../../shell/windows';

const DOOR = 0.9, HEAD = 2.1, WALL = 0.09;

/** A shaft with a door on every storey it stops at. Its cabin waits at the lowest one, open. */
export function buildLift(house: House, f: Lift): void {
  const { b } = house, { rot = 0, w = 1.5, d = 1.6, shaft = 'glass', color = shaft === 'glass' ? '#33393b' : '#efece4' } = f, low = house.level(f.level), high = house.level(f.to), stops = house.levels.filter((l) => l.floor >= low.floor - 0.01 && l.floor <= high.floor + 0.01).sort((p, q) => p.floor - q.floor), x = w / 2, z = d / 2;
  if (stops.length < 2) { house.problem(`lift at ${f.at}: ${f.to} is not over ${f.level}`); return; }
  for (const l of stops.slice(1)) if (!(l.spec.voids ?? []).some((v) => f.at[0] > v.x && f.at[0] < v.x + v.w && f.at[1] > v.z && f.at[1] < v.z + v.d)) house.problem(`lift at ${f.at}: ${l.id} has no void for its shaft`);
  const a = rot * Math.PI / 180, before = (l: HouseLevel) => house.roomAt(l.id, f.at[0] + Math.sin(a) * (z + 0.4), f.at[1] + Math.cos(a) * (z + 0.4));
  stops.forEach((l, k) => {
    const room = before(l), zone = room?.zone ?? house.roomAt(l.id, ...f.at)?.zone;
    if (!zone) { house.problem(`lift at ${f.at}: no room on ${l.id}`); return; }
    const frame = b.batch(zone, framed(shaft === 'glass' ? color : '#8f9698')), skin: Surface = shaft === 'glass' ? GLASS : { finish: 'paint', color }, glass = b.batch(zone, GLASS, 'glass', false), wall = b.batch(zone, skin, shaft === 'glass' ? 'glass' : 'surface', shaft !== 'glass'), top = (stops[k + 1]?.floor ?? l.ceiling - 0.02 + 0.02) - l.floor, steel = b.batch(zone, { finish: 'brushedSteel', color: '#b4b9ba' });
    b.place([f.at[0], l.floor, f.at[1]], rot, () => {
      if (shaft === 'glass') {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(frame, [sx * (x - 0.03) - 0.03, 0, sz * (z - 0.03) - 0.03], [sx * (x - 0.03) + 0.03, top, sz * (z - 0.03) + 0.03], { ...LOOSE, bevel: 0.003, skip: ['T', 'B'] });
        for (const [turn, half, out] of [[90, z, x], [180, x, z], [270, z, x]] as const) b.place([0, 0, 0], turn, () => { b.quad(glass, [-half + 0.06, 0, out - 0.03], [2 * half - 0.12, 0, 0], [0, top, 0], LOOSE); for (const y of [0, HEAD + 0.06, top - 0.06]) if (y < top - 0.05) b.box(frame, [-half + 0.06, y, out - 0.055], [half - 0.06, y + 0.06, out - 0.005], { ...LOOSE, bevel: 0.002 }); });
      } else for (const [turn, half, out] of [[90, z, x], [180, x, z], [270, z, x]] as const) b.place([0, 0, 0], turn, () => b.box(wall, [-half, 0, out - WALL], [half, top, out], { skip: ['T', 'B', 'E', 'W'] }));
      // The front: a frame around the door, a panel over it, and the button beside it.
      const side = (p: number, q: number): void => { if (q - p < 0.02) return; if (shaft === 'glass') b.quad(glass, [p, 0, z - 0.03], [q - p, 0, 0], [0, top, 0], LOOSE); else b.box(wall, [p, 0, z - WALL], [q, top, z], { skip: ['T', 'B'] }); }, h = DOOR / 2;
      side(-x + (shaft === 'glass' ? 0.06 : 0), -h - 0.05); side(h + 0.05, x - (shaft === 'glass' ? 0.06 : 0));
      if (shaft === 'glass') b.quad(glass, [-h - 0.05, HEAD + 0.05, z - 0.03], [2 * h + 0.1, 0, 0], [0, top - HEAD - 0.05, 0], LOOSE); else b.box(wall, [-h - 0.05, HEAD + 0.05, z - WALL], [h + 0.05, top, z], { skip: ['T', 'E', 'W'] });
      for (const s of [-1, 1]) b.box(steel, [s > 0 ? h : -h - 0.05, 0, z - WALL - 0.005], [s > 0 ? h + 0.05 : -h, HEAD + 0.05, z + 0.012], { ...LOOSE, bevel: 0.003 });
      b.box(steel, [-h, HEAD, z - WALL - 0.005], [h, HEAD + 0.05, z + 0.012], { ...LOOSE, bevel: 0.003 }); b.box(steel, [-h, -0.004, z - WALL], [h, 0.006, z + 0.012], LOOSE);
      b.box(steel, [h + 0.012, 1.0, z + 0.012], [h + 0.045, 1.14, z + 0.018], LOOSE); for (const y of [1.04, 1.1]) b.cylinder(frame, [h + 0.0285, y, z + 0.018], [h + 0.0285, y, z + 0.022], 0.009, { segments: 10 });
      if (k > 0) {
        // Closed where the cabin is not: two leaves that meet in the middle.
        for (const s of [-1, 1]) b.box(steel, [s > 0 ? 0.002 : -h, 0.006, z - 0.05], [s > 0 ? h : -0.002, HEAD, z - 0.022], { ...LOOSE, bevel: 0.002 });
        b.collider([-h, 0, z - 0.06], [h, HEAD, z]);
      } else cabin(house, zone, x - WALL - 0.03, z, h);
      for (const [p, q] of [[[-x, 0, -z], [-x + 0.05, top, z]], [[x - 0.05, 0, -z], [x, top, z]], [[-x, 0, -z], [x, top, -z + 0.05]], [[-x, 0, z - 0.06], [-h, top, z]], [[h, 0, z - 0.06], [x, top, z]]] as [Vec3, Vec3][]) { b.collider(p, q); if (shaft === 'plaster') b.occluder(p, q); }
    });
  });
}

/** The cabin, its doors open: a floor, oak on three sides, a mirror, a rail and a ceiling that shines. */
function cabin(house: House, zone: string, x: number, z: number, h: number): void {
  const { b } = house, oak = b.batch(zone, { finish: 'oak', color: '#b98f61' }), steel = b.batch(zone, { finish: 'brushedSteel', color: '#b4b9ba' }), back = -z + 0.13, front = z - 0.11, tall = 2.18;
  b.box(b.batch(zone, { finish: 'rubber', color: '#3b3f40' }), [-x, 0, back], [x, 0.008, front], LOOSE);
  for (const [min, max] of [[[-x, 0, back], [-x + 0.02, tall, front]], [[x - 0.02, 0, back], [x, tall, front]], [[-x, 0, back - 0.02], [x, tall, back]]] as [Vec3, Vec3][]) b.box(oak, min, max, { ...LOOSE, bevel: 0.002, upright: true });
  b.box(steel, [-x, tall, back], [x, tall + 0.05, front], LOOSE); b.quad(b.batch(zone, { finish: 'chrome' }), [-x + 0.1, 0.95, back + 0.004], [2 * x - 0.2, 0, 0], [0, 1.05, 0], LOOSE);
  b.cylinder(steel, [-x + 0.1, 0.88, back + 0.05], [x - 0.1, 0.88, back + 0.05], 0.016, { segments: 10 });
  for (const s of [-1, 1]) b.box(steel, [s > 0 ? h - 0.02 : -x, 0.008, front], [s > 0 ? x : -h + 0.02, tall, front + 0.02], { ...LOOSE, bevel: 0.002 });
  b.box(steel, [x - 0.03, 0.9, front - 0.4], [x - 0.02, 1.25, front - 0.24], LOOSE);
  house.luminaires.push({ zone, kind: 'downlight', position: b.toWorld([0, tall - 0.05, (back + front) / 2]), lumens: 420, facing: [0, -1, 0] });
}

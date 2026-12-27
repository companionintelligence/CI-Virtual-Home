import type { Vec2, Vec3 } from '../../geometry/MeshBuilder';
import type { House, HouseRoom } from '../context';
import { PARTITION } from '../metric';
import { blend, lightnessOf } from '../surfaces';
import { doorSurface, glazedLook, solidLook } from './doors';
import type { Doorway } from './interior';
import { leaf, part, trimOf } from './joinery';

/** What it costs to have a door at a place: `at` for a point in a room, `opening` for a hole in the wall there. */
interface Ways { at(x: number, z: number, room: HouseRoom): number; solid(x: number, z: number): boolean; opening(x: number, z: number): number }
const GLASS = { finish: 'plaster' as const }, RAIL = 0.042;

/**
 * Doors that need no room to swing. A `sliding` one hangs before the wall on a rail over the doorway and runs beside it; a `pocket` one goes into the wall. Both find the side where nothing stands or hangs in
 * their way. Open, a pocket door shows the edge one pulls it out by.
 */
export function slide(house: House, ways: Ways, door: Doorway, kind: 'sliding' | 'pocket'): void {
  const { b, palette } = house, { screen: s, at, w, sill, head, rooms } = door, style = trimOf(house), key = palette.style.key, sleek = ['modern', 'scandi', 'mid-century'].includes(key), hung = kind === 'sliding', wide = hung ? w + 0.07 : w - 0.03, tall = head - sill + (hung ? 0.03 : -0.03);
  const point = (u: number, v: number): Vec2 => (s.axis === 'x' ? [u, s.line + v] : [s.line + v, u]);
  let best: { face: 1 | -1; way: 1 | -1 } = { face: 1, way: 1 }, least = Infinity;
  for (const face of [1, -1] as const) for (const way of [1, -1] as const) {
    const room = rooms[face > 0 ? 1 : 0], other = rooms[face > 0 ? 0 : 1];
    let sum = room.bounds.w * room.bounds.d < other.bounds.w * other.bounds.d ? 0.5 : 0;
    for (const t of [0.08, 0.3, 0.5, 0.7, 0.9, 1]) {
      const u = at + way * (w / 2 + 0.04 + wide * t);
      if (hung) sum += ways.at(...point(u, face * (PARTITION + 0.05)), room) + (ways.solid(...point(u, face * (PARTITION + 0.05))) ? 60 : 0);
      else for (const f of [1, -1] as const) sum += ways.solid(...point(u, f * (PARTITION + 0.05))) ? 60 : 0;
      sum += ways.opening(...point(u, 0));
    }
    if (sum < least) { least = sum; best = { face, way }; }
  }
  const { face, way } = best, room = rooms[face > 0 ? 1 : 0], back = rooms[face > 0 ? 0 : 1], glassy = s.style === 'glass', color = s.spec.doorColor ?? (hung && !sleek ? palette.style.wood[0]! : blend(palette.interior, '#ffffff', 0.5)), wood = glassy ? { finish: 'paintedWood' as const, color: s.spec.color ?? '#1f2226' } : doorSurface(color);
  const look = glassy ? glazedLook(wide, tall, wood, 'none', true) : solidLook(hung && !sleek && style.doors !== 'shaker' ? 'plank' : style.doors, wide, tall, wood, false, 0), shut = s.spec.doorShut === true;
  // In the frame of the doorway +X runs along the wall toward where the door goes, and +Z out of the face it hangs before.
  const origin: Vec3 = s.axis === 'x' ? [at, sill, s.line] : [s.line, sill, at], turn = (s.axis === 'x' ? 0 : 90) + (face > 0 ? 0 : 180), flip = (s.axis === 'x' ? 1 : -1) * face, to = (way * flip) as 1 | -1;
  const iron = b.batch(room.zone, sleek ? { finish: 'aluminium', color: lightnessOf(color) < 0.4 ? '#2c2c2d' : '#b9bab8' } : { finish: 'blackMetal', color: '#26221f' }), front = b.batch(room.zone, wood), rear = b.batch(hung ? room.zone : back.zone, wood), pane = b.batch(room.zone, GLASS, 'glass', false), frosted = b.batch(room.zone, GLASS, 'frosted', false);
  b.place(origin, turn, () => {
    if (hung) {
      const z = PARTITION + style.casing.t + 0.014 + 0.022, x0 = shut ? -wide / 2 : to > 0 ? w / 2 - 0.035 : -w / 2 + 0.035 - wide, up = 0.012, rail = tall + up + 0.055, from = Math.min(-w / 2 - 0.05, to > 0 ? -w / 2 - 0.05 : -w / 2 - wide - 0.03), until = to > 0 ? w / 2 + wide + 0.03 : w / 2 + 0.05;
      b.place([x0, up, z], 0, () => leaf(b, front, rear, pane, frosted, wide, tall, look));
      b.occluder([x0, up, z - 0.022], [x0 + wide, up + tall, z + 0.022]);
      if (sleek) {
        // A slim track with its cover, close under which the leaf runs.
        part(b, iron, [from, tall + up + 0.004, PARTITION], [until, tall + up + 0.06, z + 0.03], { bevel: 0.002 });
      } else {
        part(b, iron, [from, rail - RAIL / 2, z - 0.004], [until, rail + RAIL / 2, z + 0.004], { bevel: 0.0015 });
        const n = Math.max(3, Math.round((until - from) / 0.5) + 1);
        for (let i = 0; i < n; i++) { const x = from + 0.06 + (until - from - 0.12) * i / (n - 1); b.cylinder(iron, [x, rail, PARTITION], [x, rail, z - 0.003], 0.011, { segments: 8, bevel: 0 }); b.cylinder(iron, [x, rail, z + 0.003], [x, rail, z + 0.012], 0.0105, { segments: 6, bevel: 0.001 }); }
        for (const x of [from + 0.018, until - 0.018]) part(b, iron, [x - 0.018, rail + RAIL / 2 - 0.002, z - 0.012], [x + 0.018, rail + RAIL / 2 + 0.03, z + 0.012], { bevel: 0.002 });
        // Two straps over wheels that carry the leaf.
        for (const x of [x0 + wide * 0.16, x0 + wide * 0.84]) {
          part(b, iron, [x - 0.021, tall + up - 0.2, z + 0.022], [x + 0.021, rail + RAIL / 2 + 0.045, z + 0.028], { bevel: 0.0015 }); for (const y of [tall + up - 0.165, tall + up - 0.05]) b.cylinder(iron, [x, y, z + 0.027], [x, y, z + 0.034], 0.0095, { segments: 6, bevel: 0.001 });
          b.cylinder(iron, [x, rail + RAIL / 2 + 0.031, z - 0.009], [x, rail + RAIL / 2 + 0.031, z + 0.009], 0.034, { segments: 20, bevel: 0.002 }); b.cylinder(iron, [x, rail + RAIL / 2 + 0.031, z + 0.027], [x, rail + RAIL / 2 + 0.031, z + 0.036], 0.013, { segments: 6, bevel: 0.001 });
        }
      }
      // A handle on the edge that comes first, and a guide on the floor that keeps the leaf from swinging.
      const hx = to > 0 ? x0 + 0.075 : x0 + wide - 0.075; b.tube(iron, [[hx, 0.92, z + 0.022], [hx, 0.93, z + 0.055], [hx, 0.95, z + 0.062], [hx, 1.15, z + 0.062], [hx, 1.17, z + 0.055], [hx, 1.18, z + 0.022]], 0.008, { segments: 8, smooth: 2 });
      const gx = to * (w / 2 + 0.02); part(b, iron, [gx - 0.018, 0, z - 0.032], [gx + 0.018, 0.004, z + 0.034], {}); for (const e of [-1, 1]) part(b, iron, [gx - 0.018, 0.003, z + e * 0.028 - 0.003], [gx + 0.018, 0.04, z + e * 0.028 + 0.003], { bevel: 0.001 });
      if (!shut) { const [x1, z1] = [x0, x0 + wide].map((x) => b.toWorld([x, 0, z])) as [Vec3, Vec3]; house.leaves.push({ from: [x1[0], x1[2]], to: [z1[0], z1[2]], y: sill, high: tall }); }
      return;
    }
    const shows = shut ? wide : 0.075, x0 = shut ? -wide / 2 : to > 0 ? w / 2 - 0.018 - shows : -w / 2 + 0.018 + shows - wide, y1 = head - sill - 0.02, dark = b.batch(room.zone, { finish: 'plastic', color: '#2a2825' });
    b.place([x0, 0.008, 0], 0, () => leaf(b, front, rear, pane, frosted, wide, tall, look));
    // The slot it comes out of, and its track over the way.
    for (const e of [-1, 1]) { const x = to * (w / 2 - 0.0185); b.quad(dark, to > 0 ? [x, 0, e * 0.026 + 0.004] : [x, 0, e * 0.026 - 0.004], [0, 0, to > 0 ? -0.008 : 0.008], [0, y1, 0], { bake: false }); }
    b.quad(dark, [-w / 2 + 0.018, y1 + 0.0015, -0.012], [w - 0.036, 0, 0], [0, 0, 0.024], { bake: false });
    // What one pulls it by: a sunk cup in each face, and a finger hole in the edge.
    const edge = to > 0 ? x0 : x0 + wide, metal = b.batch(room.zone, palette.metal), cup = edge + to * 0.042;
    for (const e of [-1, 1]) b.place([cup, 1.03, e * 0.0222], e > 0 ? 0 : 180, () => { part(b, metal, [-0.017, -0.06, 0], [0.017, 0.06, 0.0018], { bevel: 0.0008 }); part(b, b.batch(room.zone, { finish: 'steel', color: '#4a4640' }), [-0.0105, -0.046, 0.0016], [0.0105, 0.046, 0.0021]); });
    part(b, metal, [edge - 0.0012, 0.99, -0.011], [edge + 0.0012, 1.07, 0.011], {}); part(b, dark, [edge - 0.0016, 1.012, -0.006], [edge + 0.0016, 1.048, 0.006], {});
  });
}

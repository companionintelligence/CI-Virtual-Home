import type { BoxOptions, Brush, Face, MeshBuilder, Surface, Vec2, Vec3, Zone } from '../../geometry/MeshBuilder';
import { run } from '../../house/roofs/parts';
import { bottom, right, type HomeSpec, type Side } from '../../schema/HomeSpec';
import { COURT, fine, inside, OUTSIDE, OUTWARD, SHADOW, SIDES, type Build } from './kit';

/** A flat roof: boards below, a rolled steel channel along its edges, a folded coping with a drip over that, and gravel on top. */
export function buildRoof(h: Build, { rect, overhang: o, thickness, raise, soffit, lights, gutter }: HomeSpec['roofs'][number]): void {
  const { b, spec } = h, y = spec.ceilingHeight + 0.02 + raise, x0 = rect.x - o.W, x1 = right(rect) + o.E, z0 = rect.z - o.N, z1 = bottom(rect) + o.S, w = x1 - x0, d = z1 - z0, metal = b.batch(OUTSIDE, spec.steel), gap = 0.085;
  // The boards stop short of the channel, over a dark joint.
  b.quad(b.batch(COURT, SHADOW, 'surface', false), [x0 + 0.02, y + 0.014, z0 + 0.02], [w - 0.04, 0, 0], [0, 0, d - 0.04], { bake: false });
  // Each eave takes its light from the ground it reaches over.
  const eave = (ax: number, az: number, bx: number, bz: number, skip: Face[]): void => { if (bx - ax > 0.02 && bz - az > 0.02) b.box(b.batch(h.outdoorZone((ax + bx) / 2, (az + bz) / 2), soffit), [ax, y, az], [bx, y + 0.013, bz], { skip: ['T', ...skip], upright: d > w, occlude: false }); };
  eave(x0 + gap, z0 + gap, x1 - gap, rect.z, ['S']); eave(x0 + gap, bottom(rect), x1 - gap, z1 - gap, ['N']);
  eave(x0 + gap, rect.z, rect.x, bottom(rect), ['N', 'S', 'E']); eave(right(rect), rect.z, x1 - gap, bottom(rect), ['N', 'S', 'W']);
  b.occluder([x0, y, z0], [x1, y + thickness, z1]);
  const top = y + thickness, tall = thickness - 0.045, lip = 0.011, web = 0.042;
  const channel: Vec2[] = [[-gap + 0.012, 0], [-0.002, 0], [0, 0.002], [0, lip], [-web, lip + 0.004], [-web, tall - lip - 0.004], [0, tall - lip], [0, tall - 0.002], [-0.002, tall], [-0.3, tall]];
  const coping: Vec2[] = [[-0.02, tall], [0.006, tall - 0.022], [0.012, tall - 0.028], [0.014, tall - 0.026], [0.014, thickness + 0.02], [0.01, thickness + 0.024], [-0.28, thickness + 0.034], [-0.28, thickness - 0.05]];
  const corners: Vec3[] = [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]];
  corners.forEach((from, i) => { const to = corners[(i + 1) % 4]!; run(b, metal, from, to, channel, { open: true, miter: [1, 1], bake: false }); run(b, metal, from, to, coping, { open: true, miter: [1, 1], bake: false }); });
  b.quad(b.batch(OUTSIDE, { finish: 'gravel', color: '#aaa59a' }), [x0 + 0.27, top - 0.03, z1 - 0.27], [w - 0.54, 0, 0], [0, 0, -(d - 0.54)], { bake: false });
  if (gutter) buildGutter(h, { x0, x1, z0, z1 }, gutter, y + tall, rect);
  if (!lights) return;
  /** Another roof below hides what shines down on it. */
  const free = (x: number, z: number): boolean => !spec.rooms.some((r) => inside(r.rect, x, z, 0.3)) && !spec.roofs.some((r) => r.raise < raise && x > r.rect.x - r.overhang.W && x < right(r.rect) + r.overhang.E && z > r.rect.z - r.overhang.N && z < bottom(r.rect) + r.overhang.S);
  for (const side of SIDES) {
    const deep = o[side], across = side === 'N' || side === 'S', from = across ? x0 : z0, to = across ? x1 : z1;
    if (deep < 1.1) continue;
    const n = Math.max(1, Math.round((to - from) / lights.every)), line = side === 'S' ? bottom(rect) + deep * 0.5 : side === 'N' ? rect.z - deep * 0.5 : side === 'E' ? right(rect) + deep * 0.5 : rect.x - deep * 0.5;
    for (let i = 0; i < n; i++) {
      const u = from + (to - from) * (i + 0.5) / n, [x, z] = across ? [u, line] : [line, u];
      if ((across || (u > rect.z && u < bottom(rect))) && free(x, z)) downlight(h, h.outdoorZone(x, z), [x, y, z], lights.lumens, true);
    }
  }
}

/** A lamp set into a ceiling: a deep dark cone with the lens at its top, in a slim ring. */
export function downlight({ b, luminaires, spec }: Build, zone: string, [x, y, z]: Vec3, lumens: number, dark = false): void {
  const ring: Surface = dark ? spec.steel : { finish: 'paint', color: '#f3f1ec' };
  b.lathe(b.batch(zone, ring, 'surface', false), [x, y, z], [[0.037, 0.001], [0.039, -0.0035], [0.05, -0.0045], [0.054, 0.0005]], b.segments(14, 8));
  b.lathe(b.batch(zone, { finish: 'plaster' }, 'lens', false), [x, y - 0.0012, z], [[0, 0], [0.038, 0]], b.segments(12, 8));
  luminaires.push({ zone, kind: 'downlight', position: [x, y - 0.02, z], lumens, facing: [0, -1, 0] });
}

/** A square gutter under a roof's edge, and the pipe that takes it down the wall at its west or north end. */
function buildGutter({ b, spec }: Build, r: { x0: number; x1: number; z0: number; z1: number }, side: Side, y: number, wall: HomeSpec['rooms'][number]['rect']): void {
  const metal = b.batch(OUTSIDE, spec.steel), a: Record<Side, [Vec3, Vec3]> = { S: [[r.x0, y, r.z1], [r.x1, y, r.z1]], E: [[r.x1, y, r.z1], [r.x1, y, r.z0]], N: [[r.x1, y, r.z0], [r.x0, y, r.z0]], W: [[r.x0, y, r.z0], [r.x0, y, r.z1]] }, [from, to] = a[side];
  run(b, metal, from, to, [[0.015, -0.12], [0.115, -0.12], [0.115, 0], [0.108, 0], [0.108, -0.112], [0.022, -0.112], [0.022, 0.01], [0.015, 0.01]], { bake: false });
  const [nx, , nz] = OUTWARD[side].normal, along = side === 'N' || side === 'S', x = along ? wall.x + 0.4 : side === 'E' ? right(wall) + 0.22 : wall.x - 0.22, z = along ? (side === 'S' ? bottom(wall) + 0.22 : wall.z - 0.22) : wall.z + 0.4, out: Vec3 = along ? [x, y - 0.1, side === 'S' ? r.z1 + 0.065 : r.z0 - 0.065] : [side === 'E' ? r.x1 + 0.065 : r.x0 - 0.065, y - 0.1, z];
  b.tube(metal, [out, [out[0], y - 0.2, out[2]], [x, y - 0.42, z], [x, 0.12, z], [x + nx * 0.12, 0.04, z + nz * 0.12]], 0.038, { segments: 8 });
  for (const at of [0.7, 1.9, 2.8]) b.cylinder(metal, [x, at, z], [x, at + 0.03, z], 0.046, { segments: 8 });
}

/** A rolled I-beam between two points: flanges, web, stiffeners and bolted end plates. One that lies over a wall shows half of itself to the room. */
export function buildBeam({ b, spec }: Build, { from, to, top, depth }: HomeSpec['beams'][number]): void {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]), turn = Math.atan2(from[1] - to[1], to[0] - from[0]), half = depth * 0.27, flange = Math.max(0.014, depth * 0.05), web = Math.max(0.005, depth * 0.018), l = long / 2, mid: Vec2 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  // Beams below the floor are seen from the hill only, never from close by.
  const near = top > 0, edge = near ? { bevel: 0.002 } : {}, over = (s: number): Zone => (near ? spec.rooms.find((r) => inside(r.rect, mid[0] + Math.sin(turn) * s * 0.3, mid[1] + Math.cos(turn) * s * 0.3))?.id ?? COURT : OUTSIDE);
  const back = b.batch(over(-1), spec.steel), front = b.batch(over(1), spec.steel), steel = (s: number): Brush => (s > 0 ? front : back);
  const box = (min: Vec3, max: Vec3, options: BoxOptions): void => {
    if (over(1) === over(-1)) { b.box(front, min, max, options); return; }
    b.box(front, [min[0], min[1], 0], max, { ...options, skip: [...options.skip ?? [], 'N'] }); b.box(back, min, [max[0], max[1], 0], { ...options, skip: [...options.skip ?? [], 'S'] });
  };
  b.place([mid[0], top - depth, mid[1]], turn * 180 / Math.PI, () => {
    box([-l, 0, -half], [l, flange, half], edge);
    box([-l, depth - flange, -half], [l, depth, half], edge);
    box([-l, flange, -web], [l, depth - flange, web], { skip: ['T', 'B'] });
    // The rolled fillets where web and flanges meet.
    for (const s of [-1, 1]) for (const [y, up] of [[flange, 1], [depth - flange, -1]] as const) { const e = depth * 0.045, p: Vec3 = [-l, y, s * (web + e)], q: Vec3 = [-l, y + up * e, s * web], flip = s * up > 0; b.quad(steel(s), flip ? p : q, [2 * l, 0, 0], flip ? [0, q[1] - p[1], q[2] - p[2]] : [0, p[1] - q[1], p[2] - q[2]], { bake: false }); }
    for (let x = -l + 0.6; x < l - 0.3; x += 1.8) for (const s of [-1, 1]) b.box(steel(s), [x, flange, s > 0 ? web : -half + 0.012], [x + 0.01, depth - flange, s > 0 ? half - 0.012 : -web], { skip: ['T', 'B', s > 0 ? 'N' : 'S'], bake: false, occlude: false });
    for (const s of [-1, 1]) {
      box([s > 0 ? l : -l - 0.012, -0.004, -half - 0.004], [s > 0 ? l + 0.012 : -l, depth + 0.002, half + 0.004], { skip: [s > 0 ? 'W' : 'E'], ...edge, bake: false, occlude: false });
      if (near) fine(b, () => { for (const y of [0.22, 0.78]) for (const z of [-1, 1]) b.cylinder(steel(z), [s * (l + 0.011), depth * y, z * half * 0.55], [s * (l + 0.024), depth * y, z * half * 0.55], 0.0125, { segments: 6 }); });
    }
  });
}

/** A square steel column on a bolted base plate. */
export function buildPost({ b, spec, ground }: Build, { at: [x, z], base, top, size }: HomeSpec['posts'][number]): void {
  const s = size / 2, zone = top > 1 ? COURT : OUTSIDE, steel = b.batch(zone, spec.steel), foot = Math.max(base, ground(x, z) - 0.3);
  b.box(steel, [x - s, foot, z - s], [x + s, top, z + s], { skip: ['T', 'B'], upright: true, bevel: 0.006, collide: true });
  b.box(steel, [x - s * 1.5, top - 0.016, z - s * 1.5], [x + s * 1.5, top, z + s * 1.5], { bevel: 0.002, bake: false, occlude: false });
  if (ground(x, z) < foot + 0.2) return;
  const y = ground(x, z) + 0.12, pad: Surface = { finish: 'concrete', color: '#a09f9a' };
  b.box(b.batch(zone, pad), [x - s - 0.26, y - 0.9, z - s - 0.26], [x + s + 0.26, y, z + s + 0.26], { skip: ['B'], bevel: 0.012 });
  b.box(steel, [x - s - 0.08, y, z - s - 0.08], [x + s + 0.08, y + 0.02, z + s + 0.08], { skip: ['B'], bevel: 0.002, bake: false });
  bolts(b, steel, [x, y + 0.02, z], s + 0.045);
}
function bolts(b: MeshBuilder, steel: Brush, [x, y, z]: Vec3, out: number): void { fine(b, () => { for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) b.cylinder(steel, [x + u * out, y, z + v * out], [x + u * out, y + 0.035, z + v * out], 0.013, { segments: 6 }); }); }

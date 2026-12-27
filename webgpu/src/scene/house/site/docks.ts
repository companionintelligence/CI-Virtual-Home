import type { Brush, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { along, lengthOf, mix } from './shapes';
import { SKY, type World } from './world';

/** Metres of the far bank of a dock from the edge of its quay to the front of the sheds, how deep those are, and all that belongs to them with the road behind. */
const APRON = 15.5, DEEP = 17;
export const DOCK_ROW = APRON + DEEP + 9;
/** Metres along the far bank that are built on, to either side of the home. */
const REACH = 118;
const PLAIN = { bake: false, occlude: false } as const;

/** What walls of a shed are made of, with the color of its doors. */
const WALLS = [
  { finish: 'brick', color: '#7d4a3a', door: '#3f5a52' }, { finish: 'corrugated', color: '#8f9693', door: '#5b6468' }, { finish: 'brick', color: '#94785c', door: '#6b3a2e' },
  { finish: 'boardAndBatten', color: '#4c4a45', door: '#7d7a70' }, { finish: 'corrugated', color: '#6f8078', door: '#39474c' }, { finish: 'brick', color: '#694638', door: '#2f4858' },
] as const;

/** The other side of a dock: a paved quay with a strip of rails, and low sheds that turn their gables to the water. Behind them the town begins again. */
export function buildDocks(world: World): void {
  const { g } = world, { b, house } = g, random = house.random('docks');
  for (const { far, farBank } of world.shores) if (farBank === 'docks') {
    const long = lengthOf(far), from = Math.max(0, long / 2 - REACH), to = Math.min(long, long / 2 + REACH), n = Math.max(1, Math.ceil((to - from) / 9));
    const spot = (s: number, by: number): Vec2 => { const { at, dir } = along(far, s); return [at[0] + dir[1] * by, at[1] - dir[0] * by]; }, high = (p: Vec2, up: number): Vec3 => [p[0], Math.max(world.ground(...p), g.grade - 0.4) + up, p[1]];
    const setts = b.batch(SKY, { finish: 'cobble', color: '#8b8780' }, 'surface', false), slabs = b.batch(SKY, { finish: 'concrete', color: '#a9a59b' }, 'surface', false), tar = b.batch(SKY, { finish: 'asphalt' }, 'surface', false);
    for (const [to_, near, away, up] of [[setts, 0.35, 9.4, 0.05], [slabs, 9.4, APRON + 0.2, 0.05], [tar, APRON + 0.2, DOCK_ROW, 0.03]] as const) for (let k = 0; k < n; k++) {
      const s = mix(from, to, k / n), e = mix(from, to, (k + 1) / n);
      b.polygon(to_, [high(spot(s, near), up), high(spot(e, near), up), high(spot(e, away), up), high(spot(s, away), up)], { bake: false });
    }
    // Sheds stand wall to wall in twos and threes, with a gap for carts between them.
    for (let s = from + 3 + random() * 6, row = 1 + Math.floor(random() * 3), last = -1; s < to - 12;) {
      const w = 12 + random() * 6, eaves = 4.4 + random() * 1.5, rise = w * (0.2 + random() * 0.09), kind = pick(random, last), { at, dir } = along(far, s + w / 2), at0: Vec2 = [at[0] + dir[1] * (APRON + DEEP / 2), at[1] - dir[0] * (APRON + DEEP / 2)], r = Math.hypot(w, DEEP) / 2;
      const plot = { x: at0[0] - r * 0.8, z: at0[1] - r * 0.8, w: r * 1.6, d: r * 1.6 };
      world.built.push(plot);
      // Its front looks back over the water.
      b.place([at0[0], high(at0, 0)[1], at0[1]], Math.atan2(-dir[1], dir[0]) * 180 / Math.PI, () => shed(world, w, eaves, rise, WALLS[kind]!, Math.floor(random() * 3), random));
      last = kind; s += w + (--row > 0 ? 0.25 : 5 + random() * 5);
      if (row <= 0) row = 1 + Math.floor(random() * 3);
    }
  }
}
const pick = (random: () => number, last: number): number => { const k = Math.floor(random() * WALLS.length); return k === last ? (k + 1) % WALLS.length : k; };

/** One shed, its front toward +z: walls on a plinth, a tall sliding door on a rail, a door for people, a window in the gable, a roof of sheet with panes in it. */
function shed({ g }: World, w: number, h: number, rise: number, { finish, color, door }: (typeof WALLS)[number], look: number, random: () => number): void {
  const { b } = g, of = (f: Parameters<typeof b.batch>[1]): Brush => b.batch(SKY, f, 'surface', false), wall = of({ finish, color }), base = of({ finish: 'concrete', color: '#8f8b83' }), leaf = of({ finish: 'boardAndBatten', color: door }), sheet = of({ finish: 'corrugated', color: ['#7c7f7d', '#6d6157', '#8a8f8f'][look]! }), dark = of({ finish: 'paintedWood', color: '#23282b' }), pale = of({ finish: 'paintedWood', color: '#cbc8bd' }), iron = of({ finish: 'blackMetal', color: '#4a4d4c' }), stone = of({ finish: 'concrete', color: '#b8b2a5' });
  const x = w / 2, z = DEEP / 2, top = h + rise, upright = { ...PLAIN, upright: true } as const;
  b.box(base, [-x - 0.05, -0.8, -z - 0.05], [x + 0.05, 0.5, z + 0.05], { ...PLAIN, skip: ['B'] });
  b.box(wall, [-x, 0.5, -z], [x, h, z], { ...upright, skip: ['B', 'T'] });
  for (const s of [1, -1]) { const end: Vec3[] = [[-x, h, s * z], [x, h, s * z], [0, top, s * z]]; b.polygon(wall, s > 0 ? end : end.reverse(), { bake: false, upright: true }); }
  // The roof stands over all four walls and has a thickness at its edges.
  const out = 0.35, a = Math.atan2(rise, x), dy = Math.sin(a) * out, dx = Math.cos(a) * out, long = DEEP + 0.7;
  for (const s of [1, -1]) {
    const foot: Vec3 = [s * (x + dx), h - dy + 0.02, s * long / 2], up: Vec3 = [-s * (x + dx), rise + dy + 0.06, 0], along_: Vec3 = [0, 0, -s * long];
    b.quad(sheet, foot, along_, up, { bake: false });
    b.quad(sheet, [foot[0], foot[1] - 0.12, -foot[2]], [0, 0, s * long], up, { bake: false });
    b.quad(pale, [foot[0], foot[1] - 0.12, foot[2]], along_, [0, 0.12, 0], { bake: false });
    b.box(iron, [s * (x + dx) - 0.07, h - dy - 0.09, -long / 2], [s * (x + dx) + 0.07, h - dy + 0.02, long / 2], { ...PLAIN, skip: ['B'] });
    // Panes in the slope, dull with dust.
    for (const k of [-0.28, 0, 0.28]) { const t0 = 0.34, t1 = 0.66, p = (t: number, q: number): Vec3 => [foot[0] + up[0] * t, foot[1] + up[1] * t + 0.05, q]; const c = k * DEEP; b.polygon(dark, s > 0 ? [p(t0, c + 0.55), p(t0, c - 0.55), p(t1, c - 0.55), p(t1, c + 0.55)] : [p(t0, c - 0.55), p(t0, c + 0.55), p(t1, c + 0.55), p(t1, c - 0.55)], { bake: false }); }
  }
  for (const e of [1, -1]) for (const s of [1, -1]) {
    const q = e * (long / 2 + 0.005), low = h - dy - 0.12, peak = top - 0.06, end: Vec3[] = [[s * (x + dx), low, q], [s * (x + dx), low + 0.2, q], [0, peak + 0.2, q], [0, peak, q]];
    b.polygon(pale, s * e > 0 ? end : end.reverse(), { bake: false });
  }
  // The large door, pushed a little open on its rail.
  const wide = Math.min(4.6, w * 0.36), tall = Math.min(h - 0.5, 4), c = (random() - 0.5) * w * 0.16, ajar = random() < 0.5 ? 0.9 + random() : 0.12, f = z + 0.02;
  b.box(stone, [c - wide / 2 - 0.3, 0, z - 0.02], [c + wide / 2 + 0.3, tall + 0.35, z + 0.03], { ...PLAIN, skip: ['B', 'N'] });
  b.box(dark, [c - wide / 2, 0.02, f], [c + wide / 2, tall, f + 0.02], { ...PLAIN, skip: ['B', 'N'] });
  for (const s of [-1, 1]) { const x0 = s < 0 ? c - wide / 2 - ajar : c + ajar * 0.4, x1 = x0 + wide / 2 + 0.06; b.box(leaf, [x0, 0.06, f + 0.05], [x1, tall - 0.03, f + 0.11], upright); b.box(iron, [x0 + 0.2, tall - 0.1, f + 0.11], [x0 + 0.3, tall + 0.14, f + 0.13], PLAIN); b.box(iron, [x1 - 0.3, tall - 0.1, f + 0.11], [x1 - 0.2, tall + 0.14, f + 0.13], PLAIN); }
  b.box(iron, [c - wide - 0.4, tall + 0.08, f + 0.03], [c + wide + 0.1, tall + 0.16, f + 0.11], PLAIN);
  // A door for people beside it, a lamp, and windows of small panes.
  const p = c + wide / 2 + 1.6 + (x - c - wide / 2) * 0.12;
  if (p + 0.6 < x) { b.box(pale, [p - 0.56, 0, z], [p + 0.56, 2.24, z + 0.04], { ...PLAIN, skip: ['B', 'N'] }); b.box(leaf, [p - 0.46, 0.05, z + 0.02], [p + 0.46, 2.12, z + 0.055], upright); }
  const pane = (px: number, py: number, pw: number, ph: number): void => {
    b.box(stone, [px - pw / 2 - 0.12, py - 0.13, z], [px + pw / 2 + 0.12, py, z + 0.09], { ...PLAIN, skip: ['N'] });
    b.box(pale, [px - pw / 2, py, z], [px + pw / 2, py + ph, z + 0.03], { ...PLAIN, skip: ['N'] });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) b.box(dark, [px - pw / 2 + 0.06 + i * (pw - 0.06) / 3, py + 0.06 + j * (ph - 0.06) / 2, z + 0.02], [px - pw / 2 + (i + 1) * (pw - 0.06) / 3, py + (j + 1) * (ph - 0.06) / 2, z + 0.04], { ...PLAIN, skip: ['N'] });
  };
  if (look !== 1) pane(0, h + rise * 0.2, Math.min(1.9, w * 0.13), Math.min(1.2, rise * 0.4)); else { b.box(dark, [-0.6, h + 0.1, z], [0.6, h + rise * 0.55, z + 0.03], { ...PLAIN, skip: ['N'] }); b.box(iron, [-0.09, h + rise * 0.72, z - 0.1], [0.09, h + rise * 0.8, z + 1.2], PLAIN); }
  for (let q = -x + 1.5; q < c - wide - 0.6; q += 2.3) pane(q, 1.5, 1.3, 1.25);
}

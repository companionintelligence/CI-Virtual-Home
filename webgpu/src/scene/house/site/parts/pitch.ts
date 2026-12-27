import type { Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import { paintNumber } from '../../features/parts/fields';
import type { Floodlight, Pitch, Scoreboard } from '../../parts';
import type { Entry, Garden } from '../garden';
import { lamplight } from '../lamplight';
import { gap, mix, slab } from '../shapes';
import { framed, LOOSE } from './kit';
import { lies } from './legs';

const LINE = 0.08;
/** Metres from the middle of a pitch within which a mast belongs to it. */
const REACH = 24;
/** Where something stands: as high as it says, or on the paving or the land there. */
const standing = (g: Garden, item: Entry['item'], [x, z]: Vec2): number => (item.y !== undefined ? g.up(item.y as number) : g.house.spec.lot.land ? lies(g)(x, z) : g.standAt(x, z));

export function buildPitch(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, w = 24, d = 15, goals = [3, 2], color = '#3f5f28', lines = '#eceee6' } = item as unknown as Pitch, y = standing(g, item, at), zone = house.yardAt(at[0], at[1]);
  if (w < 10 || d < 6 || d > w) { g.problem(`pitch ${i} of ${w} by ${d} m: give it 10 by 6 m or more, the long side first`); return; }
  if (goals && (goals[0] > d * 0.5 || goals[0] < 1 || goals[1] < 0.6 || goals[1] > 2.5)) { g.problem(`pitch ${i}: goals of ${goals[0]} by ${goals[1]} m do not suit a field ${d} m wide`); return; }
  const flat = { bake: false, occlude: false } as const, bands = Math.max(4, Math.round(w / 2.4)), step = w / bands, [red, green, blue] = [1, 3, 5].map((k) => parseInt(color.slice(k, k + 2), 16)) as [number, number, number], other = `#${[red, green, blue].map((v) => Math.round(v * 1.13 + 3).toString(16).padStart(2, '0')).join('')}`;
  const turf = [color, other].map((c) => b.batch(zone, { finish: 'lawn', color: c }, 'surface', false)), chalk = b.batch(zone, { finish: 'paint', color: lines }, 'surface', false), edge = b.batch(zone, { finish: 'concrete', color: '#9d9a92' }, 'surface', false);
  b.place([at[0], y, at[1]], rot, () => {
    const x0 = -w / 2, z0 = -d / 2, up = 0.03, off = 0.6, sheet = (to: typeof chalk, a: number, c: number, e: number, f: number, h: number): void => b.quad(to, [a, h, f], [c - a, 0, 0], [0, 0, e - f], flat);
    // Mown in bands, with a strip outside the lines and a flush curb that keeps the lawn out.
    for (let k = 0; k < bands; k++) sheet(turf[k % 2]!, x0 + step * k - (k ? 0 : off), x0 + step * (k + 1) + (k === bands - 1 ? off : 0), z0 - off, -z0 + off, up);
    for (const s of [-1, 1]) { const x = s * (w / 2 + off + 0.03), z = s * (d / 2 + off + 0.03); b.box(edge, [x - 0.03, -0.1, z0 - off - 0.06], [x + 0.03, up + 0.006, -z0 + off + 0.06], { ...flat, skip: ['B'] }); b.box(edge, [x0 - off, -0.1, z - 0.03], [-x0 + off, up + 0.006, z + 0.03], { ...flat, skip: ['B'] }); }
    const h = up + 0.005, arc = (cx: number, r: number, from: number, to: number): void => { const n = Math.max(12, Math.round(Math.abs(to - from) * r * 3.2)); for (let k = 0; k < n; k++) { const p = mix(from, to, k / n), q = mix(from, to, (k + 1) / n), on = (a: number, e: number): Vec3 => [cx + e * Math.cos(a), h, e * Math.sin(a)]; b.polygon(chalk, [on(p, r), on(q, r), on(q, r - LINE), on(p, r - LINE)].reverse(), { bake: false }); } };
    for (const s of [-1, 1]) { sheet(chalk, x0, -x0, s * (d / 2 - LINE / 2) - LINE / 2, s * (d / 2 - LINE / 2) + LINE / 2, h); const x = s * (w / 2 - LINE / 2); sheet(chalk, x - LINE / 2, x + LINE / 2, z0 + LINE, -z0 - LINE, h); }
    sheet(chalk, -LINE / 2, LINE / 2, z0 + LINE, -z0 - LINE, h);
    arc(0, Math.min(2.5, d * 0.17), 0, 2 * Math.PI); b.lathe(chalk, [0, h + 0.001, 0], [[0.11, 0], [0, 0.0005]], 14);
    const area = Math.min(d * 0.36, w * 0.2); arc(x0, area, -Math.PI / 2, Math.PI / 2); arc(-x0, area, Math.PI / 2, 1.5 * Math.PI);
    if (goals) for (const s of [-1, 1]) b.place([s * (w / 2 - LINE / 2), up, 0], s * 90, () => goal(goals[0], goals[1]));
    if (g.entries.some(({ item: o }) => (o.type as string) === 'floodlight' && gap(o.at as Vec2, at) < REACH)) lamplight(b, [0, up + 0.012, 0], [w * 0.55, 0, 0], [0, 0, -d * 0.6], '#b4b4b4', 1.7, 1.7);
  });
  g.take('paving', slab(at, w + 1.3, d + 1.3, rot), i);

  /** Seen from the field its mouth is at z 0, and the net hangs back along +z. */
  function goal(wide: number, high: number): void {
    const r = 0.038, tube = b.batch(zone, { finish: 'gloss', color: '#f3f3ee' }), net = b.batch(zone, { finish: 'cotton', color: '#e3e5df' }, 'surface', false), ball = high * 0.32, back = Math.max(0.7, high * 0.55), x = wide / 2 + r, y1 = high + r;
    b.tube(tube, [[-x, 0, 0], [-x, y1 - 0.09, 0], [-x + 0.026, y1 - 0.026, 0], [-x + 0.09, y1, 0], [x - 0.09, y1, 0], [x - 0.026, y1 - 0.026, 0], [x, y1 - 0.09, 0], [x, 0, 0]], r, { segments: 12, caps: false });
    for (const s of [-1, 1]) { b.tube(tube, [[s * x, y1 - 0.09, 0.02], [s * x, y1 - 0.09, ball - 0.08], [s * x, y1 - 0.115, ball + 0.02], [s * x, y1 - 0.19, ball + 0.09], [s * x, y1 - 0.3, ball + 0.13], [s * x, r + 0.01, back]], r * 0.55, { segments: 8 }); b.cylinder(tube, [s * x, r * 0.6, 0], [s * x, r * 0.6, back], r * 0.55, { segments: 8, bevel: 0 }); b.collider([s * x - 0.04, 0, -0.04], [s * x + 0.04, high, 0.06]); b.collider([s * x - 0.03, 0, 0.06], [s * x + 0.03, 0.5, back]); }
    b.cylinder(tube, [-x, r * 0.6, back], [x, r * 0.6, back], r * 0.55, { segments: 8, bevel: 0 }); b.collider([-x, 0, back - 0.05], [x, high * 0.45, back + 0.03]);
    // The net falls a little between its ties.
    const mesh = b.quality < 1 ? 0.24 : 0.14, thick = b.quality < 1 ? 0.0036 : 0.0046, cord = (points: Vec3[]): void => b.tube(net, points, thick, { segments: 3, caps: false }), down: Vec2[] = [[y1 - 0.03, 0.03], [y1 - 0.09, ball * 0.55], [y1 - 0.09, ball], [y1 - 0.26, ball + 0.1], [y1 * 0.45, mix(ball + 0.12, back, 0.42)], [0.03, back - 0.02]], sag = (px: number, k: number): number => (k > 0 && k < 5 ? 0.035 * Math.cos((px / x) * Math.PI / 2) : 0);
    const along = (t: number): Vec2 => { const k = Math.min(4, Math.floor(t * 5)), f = t * 5 - k; return [mix(down[k]![0], down[k + 1]![0], f), mix(down[k]![1], down[k + 1]![1], f)]; };
    for (let k = 0, n = Math.round(2 * x / mesh); k <= n; k++) { const px = -x + 2 * x * k / n; cord(down.map(([py, pz], q): Vec3 => [px, py - sag(px, q), pz])); }
    for (let k = 1, n = Math.round((ball + high * 1.1) / mesh); k < n; k++) { const [py, pz] = along(k / n); cord([-1, -0.5, 0, 0.5, 1].map((u): Vec3 => [u * x, py - 0.035 * Math.cos(u * Math.PI / 2), pz])); }
    for (const s of [-1, 1]) {
      for (let py = mesh; py < y1 - 0.12; py += mesh) { let end = back; for (let k = 2; k < 5; k++) if (py <= down[k]![0] && py >= down[k + 1]![0]) end = mix(down[k]![1], down[k + 1]![1], (down[k]![0] - py) / (down[k]![0] - down[k + 1]![0])); cord([[s * x, py, 0.02], [s * (x - 0.012), py - 0.015, end / 2], [s * x, py, end]]); }
      for (let pz = mesh; pz < back - 0.03; pz += mesh) { let top = y1 - 0.08; if (pz > ball) for (let k = 2; k < 5; k++) if (pz >= down[k]![1] && pz <= down[k + 1]![1]) top = mix(down[k]![0], down[k + 1]![0], (pz - down[k]![1]) / (down[k + 1]![1] - down[k]![1])); cord([[s * x, 0.03, pz], [s * (x - 0.012), top / 2, pz], [s * x, top, pz]]); }
    }
  }
}

export function buildFloodlight(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, h = 9, lamps = 3, color = '#8d9599' } = item as unknown as Floodlight, y = standing(g, item, at), zone = house.yardAt(at[0], at[1]);
  if (h < 4 || h > 18) { g.problem(`floodlight ${i} is ${h} m high: 4 to 18`); return; }
  if (lamps < 1 || lamps > 6) { g.problem(`floodlight ${i} has ${lamps} lamps: 1 to 6`); return; }
  const mast = b.batch(zone, { finish: 'aluminium', color }), fine = b.batch(zone, { finish: 'aluminium', color }, 'surface', false), dark = b.batch(zone, { finish: 'blackMetal', color: '#2b2f32' }), concrete = b.batch(zone, { finish: 'concrete', color: '#a5a199' }), glow = b.batch(zone, { finish: 'gloss', color: '#f4f3ea' }, 'lens', false), foot = 0.055 + h * 0.005, tip = foot * 0.55, wide = Math.max(0.3, (lamps - 1) * 0.62), tilt = 34;
  b.place([at[0], y, at[1]], rot, () => {
    b.lathe(concrete, [0, -0.3, 0], [[0.27, 0], [0.27, 0.36], [0.255, 0.38], [0, 0.38]], 20);
    b.lathe(fine, [0, 0.08, 0], [[0.19, 0], [0.19, 0.016], [foot + 0.012, 0.018], [foot, 0.09]], 20);
    for (let k = 0; k < 4; k++) { const a = (k + 0.5) * Math.PI / 2, [px, pz] = [0.155 * Math.cos(a), 0.155 * Math.sin(a)]; b.cylinder(fine, [px, 0.09, pz], [px, 0.125, pz], 0.013, { segments: 6, bevel: 0 }); }
    // It narrows in one line to its head, with a joint where the upper part slips over the lower one, and a door for its fuses.
    const joint = h * 0.52, at_ = (v: number): number => mix(foot, tip, v / h);
    b.lathe(mast, [0, 0.08, 0], [[foot, 0], [at_(joint), joint], [at_(joint) + 0.006, joint], [at_(joint) + 0.006, joint + 0.02], [tip, h - 0.08], [tip * 0.6, h - 0.05], [0, h - 0.045]], b.quality < 1 ? 10 : 18);
    b.box(fine, [-0.04, 0.62, foot - 0.02], [0.04, 0.98, foot + 0.002], { ...LOOSE, bevel: 0.003 }); b.collider([-foot, 0, -foot], [foot, h, foot]);
    b.cylinder(fine, [-wide / 2 - 0.08, h, 0], [wide / 2 + 0.08, h, 0], 0.032, { segments: 10, bevel: 0.004 });
    for (let k = 0; k < lamps; k++) {
      const x = lamps === 1 ? 0 : -wide / 2 + wide * k / (lamps - 1);
      b.box(dark, [x - 0.02, h - 0.02, 0.02], [x + 0.02, h + 0.02, 0.09], LOOSE);
      // A shallow case with ribs on its back, a glass front, and a brow that keeps the light out of the neighbours' windows.
      b.place([x, h + 0.02, 0.13], 0, () => {
        b.box(dark, [-0.23, -0.16, -0.05], [0.23, 0.16, 0.05], { ...LOOSE, bevel: 0.012 }); b.quad(glow, [-0.2, -0.13, 0.0515], [0.4, 0, 0], [0, 0.26, 0], LOOSE);
        if (b.quality > 0) for (let q = 0; q < 9; q++) b.box(dark, [-0.2 + q * 0.05 - 0.003, -0.14, -0.085], [-0.2 + q * 0.05 + 0.003, 0.14, -0.049], LOOSE);
        b.box(dark, [-0.23, 0.155, 0.045], [0.23, 0.163, 0.2], LOOSE); for (const s of [-1, 1]) b.box(dark, [s * 0.262 - 0.005, -0.02, -0.06], [s * 0.262 + 0.005, 0.02, 0.02], LOOSE);
      }, { pitch: tilt });
    }
    // Its pool of light lies before it. Pools multiply where they overlap, so a pitch has one for all the masts around it.
    if (!g.entries.some(({ item: o }) => (o.type as string) === 'pitch' && gap(o.at as Vec2, at) < REACH)) lamplight(b, [0, 0.075, h * 0.85], [h * 0.6, 0, 0], [0, 0, -h * 0.6], '#b4b4b4', 1.4);
    const a = tilt * Math.PI / 180, [fx, fy, fz] = b.directionToWorld([0, -Math.sin(a), Math.cos(a)]);
    house.luminaires.push({ zone, kind: 'downlight', position: b.toWorld([0, h - 0.05, 0.25]), lumens: 5200 * lamps, facing: [fx, fy, fz] });
  });
  g.take('object', slab(at, 0.6, 0.6, rot), i);
}

export function buildScoreboard(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, w = 2.4, legs = 1.9, score = [0, 0], teams = ['#7b2438', '#e8e4d6'], color = '#23332b' } = item as unknown as Scoreboard, y = standing(g, item, at), zone = house.yardAt(at[0], at[1]), h = w * 0.42, d = 0.09;
  if (w < 0.8 || w > 5) { g.problem(`scoreboard ${i} is ${w} m wide: 0.8 to 5`); return; }
  if (score.some((n) => !Number.isInteger(n) || n < 0 || n > 99)) { g.problem(`scoreboard ${i}: ${score.join(' and ')} are not two whole numbers from 0 to 99`); return; }
  const board = b.batch(zone, { finish: 'paintedWood', color }), rim = b.batch(zone, framed('#d9d5c8')), post = b.batch(zone, framed('#3b4145')), plate = b.batch(zone, { finish: 'gloss', color: '#15191a' }), chalk = b.batch(zone, { finish: 'paint', color: '#f2f0e4' }, 'surface', false), zinc = b.batch(zone, { finish: 'seamMetal', color: '#9aa1a3' });
  b.place([at[0], y, at[1]], rot, () => {
    if (legs > 0) for (const s of [-1, 1]) { const x = s * w * 0.36; b.box(post, [x - 0.04, -0.4, -0.05], [x + 0.04, legs + h * 0.9, -0.005], { bevel: 0.004, collide: true }); }
    b.box(board, [-w / 2, legs, 0], [w / 2, legs + h, d], { bevel: 0.004 });
    for (const [x0, x1, y0, y1] of [[-w / 2, w / 2, 0, 0.045], [-w / 2, w / 2, h - 0.045, h], [-w / 2, -w / 2 + 0.045, 0.045, h - 0.045], [w / 2 - 0.045, w / 2, 0.045, h - 0.045]] as const) b.box(rim, [x0, legs + y0, d], [x1, legs + y1, d + 0.018], { ...LOOSE, bevel: 0.004, skip: ['N'] });
    // A small roof throws the rain off its face.
    b.sweep(zinc, [[0.05, 0.02], [-d - 0.09, -0.012], [-d - 0.09, -0.018], [0.05, 0.012]].map(([p, q]): Vec2 => [p!, q!]).reverse(), [[-w / 2 - 0.03, legs + h + 0.02, 0], [w / 2 + 0.03, legs + h + 0.02, 0]]);
    if (legs === 0) b.collider([-w / 2, 0, 0], [w / 2, h, d]);
    // Each number hangs on two hooks as a plate of its own, under a stripe in the color of its team.
    const size = h * 0.56;
    for (const s of [-1, 1]) {
      const n = String(score[s < 0 ? 0 : 1]!), cx = s * w * 0.24, half = w * 0.19;
      b.box(b.batch(zone, { finish: 'gloss', color: teams[s < 0 ? 0 : 1]! }), [cx - half, legs + h * 0.81, d], [cx + half, legs + h * 0.89, d + 0.008], { ...LOOSE, skip: ['N'] });
      b.box(plate, [cx - half, legs + h * 0.1, d + 0.004], [cx + half, legs + h * 0.76, d + 0.014], { ...LOOSE, bevel: 0.002 });
      for (const e of [-1, 1]) b.cylinder(zinc, [cx + e * half * 0.72, legs + h * 0.735, d], [cx + e * half * 0.72, legs + h * 0.735, d + 0.024], 0.006, { segments: 6, bevel: 0 });
      b.place([cx, legs + h * 0.43, d + 0.0142], 0, () => paintNumber(b, chalk, n, size));
    }
    for (const v of [0.36, 0.52]) b.box(chalk, [-0.022 * w / 2.4, legs + h * v, d], [0.022 * w / 2.4, legs + h * v + 0.044 * w / 2.4, d + 0.004], LOOSE);
  });
  if (legs > 0) g.take('object', slab(at, w, 0.4, rot), i);
}

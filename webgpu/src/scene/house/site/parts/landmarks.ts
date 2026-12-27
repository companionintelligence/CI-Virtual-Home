import type { MeshBuilder, Vec2, Vec3 } from '../../../geometry/MeshBuilder';
import type { BusShelter, Flagpole, Weathercock } from '../../parts';
import { roofsOf, within } from '../../roofs/model';
import type { Entry, Garden } from '../garden';
import { facing } from '../raised';
import { mix, slab } from '../shapes';
import { bar, cutout } from '../structures';
import { framed, isWood, lidded, LOOSE, mixed } from './kit';

/** A sheet of paper with columns of figures too small to read, as they hang at every stop. */
function timetable(b: MeshBuilder, zone: string, x0: number, y0: number, w: number, h: number, z: number, random: () => number): void {
  const paper = b.batch(zone, { finish: 'paint', color: '#f0ede2' }, 'surface', false), ink = b.batch(zone, { finish: 'paint', color: '#4a4d52' }, 'surface', false), head = b.batch(zone, { finish: 'paint', color: '#2f5d7c' }, 'surface', false);
  b.quad(paper, [x0, y0, z], [w, 0, 0], [0, h, 0], LOOSE);
  b.quad(head, [x0 + 0.02, y0 + h - 0.075, z + 0.0008], [w - 0.04, 0, 0], [0, 0.05, 0], LOOSE);
  const columns = Math.max(2, Math.round(w / 0.075)), rows = Math.max(4, Math.floor((h - 0.12) / 0.03));
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) { if (c > 0 && random() < 0.12) continue; const u = x0 + 0.025 + (w - 0.05) * c / columns, wide = (c === 0 ? 0.052 : 0.036) * (0.8 + random() * 0.2); b.quad(ink, [u, y0 + 0.025 + r * 0.03, z + 0.0008], [Math.min(wide, (w - 0.05) / columns - 0.008), 0, 0], [0, 0.011, 0], LOOSE); }
}

export function buildBusShelter(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, w = 3.4, d = 1.6, h = 2.3, style = 'brick', color = style === 'brick' ? '#a0583f' : '#3d5a52', roof = '#5a5f60', bench = true, sign = true, lamp = false } = item as unknown as BusShelter, y = g.standAt(at[0], at[1], item.y), zone = house.yardAt(at[0], at[1]), random = g.random(i, 'shelter');
  if (w < 1.8 || d < 1) { g.problem(`bus-shelter ${i} is too small to wait in: ${w} by ${d} m`); return; }
  const brick = style === 'brick', half = w / 2, back = -d / 2, front = d / 2, T = brick ? 0.215 : 0.05, frameColor = brick ? '#5d4a38' : color, frame = b.batch(zone, framed(frameColor)), wall = b.batch(zone, brick ? facing('brick', color) : framed(color)), pane = b.batch(zone, { finish: 'gloss', color: '#dfe9e5' }, 'glass', false), steel = b.batch(zone, { finish: 'brushedSteel', color: '#8f9493' });
  b.place([at[0], y, at[1]], rot, () => {
    b.box(b.batch(zone, { finish: 'concrete', color: '#aaa69b' }), [-half - 0.12, -0.12, back - 0.1], [half + 0.12, 0.03, front + 0.12], { bevel: 0.012, skip: ['B'] });
    const low = 0.03, eave = h, high = h + 0.18, slope = (z: number): number => mix(eave, high, (z - back) / d);
    if (brick) {
      // A wall at the back and two short ones that keep the wind out, with a stone on what is left open above.
      b.box(wall, [-half, low, back], [half, eave - 0.02, back + T], { skip: ['B', 'T'] });
      const cheek = d * 0.62, sill = 1.02, stone = b.batch(zone, { finish: 'honedStone', color: '#cbbfa9' });
      for (const s of [-1, 1]) {
        const x0 = s < 0 ? -half : half - T, x1 = x0 + T;
        b.box(wall, [x0, low, back + T - 0.001], [x1, sill, back + cheek], { skip: ['B', 'T', 'N'] });
        b.box(stone, [x0 - 0.025, sill, back + T], [x1 + 0.025, sill + 0.05, back + cheek + 0.025], { ...LOOSE, bevel: 0.008 });
        const x = (x0 + x1) / 2, z0 = back + T, z1 = back + cheek - 0.03;
        b.quad(pane, s > 0 ? [x, sill + 0.08, z1] : [x, sill + 0.08, z0], [0, 0, s > 0 ? z0 - z1 : z1 - z0], [0, slope(z0) - sill - 0.17, 0], LOOSE);
        for (const [p, q] of [[[x, sill + 0.05, z0], [x, sill + 0.05, z1]], [[x, slope(z0) - 0.08, z0], [x, slope(z1) - 0.08, z1]]] as const) bar(b, frame, [p[0], p[1] + 0.03, p[2]], [q[0], q[1] + 0.03, q[2]], 0.05, 0.05);
        bar(b, frame, [x, sill + 0.05, z1], [x, slope(z1), z1], 0.07, 0.07, { up: [0, 0, 1] });
        b.collider([x0, 0, back], [x1, 2, back + cheek]); b.occluder([x0, 0, back], [x1, sill, back + cheek]);
      }
      b.collider([-half, 0, back], [half, h, back + T]); b.occluder([-half, 0, back], [half, h - 0.05, back + T]);
    } else {
      // Panes in a frame of steel, with a gap at the foot that the leaves blow out of.
      const bays = Math.max(2, Math.round(w / 1.15));
      for (let k = 0; k <= bays; k++) bar(b, frame, [mix(-half, half, k / bays), low, back + 0.03], [mix(-half, half, k / bays), eave, back + 0.03], 0.055, 0.055, { up: [0, 0, 1] });
      for (const v of [0.22, 1.15, eave - 0.05]) bar(b, frame, [-half, v, back + 0.03], [half, v, back + 0.03], 0.045, 0.045);
      for (let k = 0; k < bays; k++) b.quad(pane, [mix(-half, half, k / bays) + 0.03, 0.24, back + 0.03], [w / bays - 0.06, 0, 0], [0, eave - 0.31, 0], LOOSE);
      for (const s of [-1, 1]) {
        const z1 = back + d * 0.6; bar(b, frame, [s * half, low, z1], [s * half, slope(z1), z1], 0.055, 0.055, { up: [0, 0, 1] });
        for (const v of [0.22, eave - 0.05]) bar(b, frame, [s * half, v, back + 0.05], [s * half, v, z1], 0.045, 0.045);
        b.quad(pane, s > 0 ? [half, 0.24, z1 - 0.03] : [-half, 0.24, back + 0.06], [0, 0, s > 0 ? back + 0.09 - z1 : z1 - back - 0.09], [0, eave - 0.31, 0], LOOSE);
        b.collider([s * half - 0.03, 0, back], [s * half + 0.03, 2, z1]);
      }
      b.collider([-half, 0, back], [half, h, back + 0.06]);
    }
    // Posts and a beam at the front, rafters, and a roof that sends the rain to its back.
    const inset = half - (brick ? T / 2 : 0.03);
    for (const x of w > 3.8 ? [-inset, 0, inset] : [-inset, inset]) { bar(b, frame, [x, low, front - 0.06], [x, high - 0.02, front - 0.06], brick ? 0.09 : 0.06, brick ? 0.09 : 0.06, { up: [0, 0, 1] }); b.collider([x - 0.05, 0, front - 0.11], [x + 0.05, h, front - 0.01]); if (brick) b.cylinder(b.batch(zone, { finish: 'honedStone', color: '#cbbfa9' }), [x, 0.02, front - 0.06], [x, 0.1, front - 0.06], 0.1, { segments: 14 }); }
    bar(b, frame, [-half, slope(front - 0.06) + 0.02, front - 0.06], [half, slope(front - 0.06) + 0.02, front - 0.06], 0.07, 0.12); bar(b, frame, [-half, eave + 0.01, back + 0.05], [half, eave + 0.01, back + 0.05], 0.07, 0.07);
    for (let k = 0, m = Math.max(3, Math.round(w / 0.6)); k <= m; k++) { const x = mix(-half + 0.03, half - 0.03, k / m); bar(b, frame, [x, eave + 0.08, back - 0.12], [x, high + 0.1, front + 0.2], 0.045, 0.08); }
    const lay = (y0: number, thick: number, brush: ReturnType<MeshBuilder['batch']>, over: number): void => b.place([0, eave + y0, back], 0, () => b.box(brush, [-half - over, 0, -0.16 - over * 0.2], [half + over, thick, Math.hypot(d, high - eave) + 0.22 + over * 0.2], { bevel: 0.004, upright: true }), { pitch: -Math.atan2(high - eave, d) * 180 / Math.PI });
    lay(0.125, 0.022, b.batch(zone, { finish: 'pine', color: '#a98c66' }), 0.1); lay(0.147, 0.03, b.batch(zone, { finish: 'seamMetal', color: roof }), 0.13);
    const gutter = b.batch(zone, { finish: 'brushedSteel', color: '#7e8485' }), gy = eave + 0.08, gz = back - 0.2;
    b.sweep(gutter, Array.from({ length: 9 }, (_, k): Vec2 => { const a = Math.PI * k / 8; return [-0.055 * Math.cos(a), -0.055 * Math.sin(a)]; }).concat(Array.from({ length: 9 }, (_, k): Vec2 => { const a = Math.PI * (8 - k) / 8; return [-0.049 * Math.cos(a), -0.049 * Math.sin(a)]; })), [[-half - 0.13, gy, gz], [half + 0.13, gy, gz]]);
    b.tube(gutter, [[half - 0.1, gy - 0.05, gz], [half - 0.1, gy - 0.16, gz], [half - 0.1, gy - 0.26, back - 0.06], [half - 0.1, 0.12, back - 0.06], [half - 0.1, 0.05, back - 0.13]], 0.033, { segments: 9 });
    // What keeps the sky off the boards rises with them: a level one would lie before them at the front and leave them black.
    for (let k = 0; k < 4; k++) { const z0 = mix(back - 0.15, front + 0.2, k / 4), z1 = mix(back - 0.15, front + 0.2, (k + 1) / 4); b.occluder([-half - 0.1, slope(z1) + 0.15, z0], [half + 0.1, slope(z1) + 0.2, z1]); }
    if (lamp) {
      // An enamelled dish on a short rod from the rafters, white inside, with a glass that burns at night.
      const z = back + d * 0.45, hung: Vec3 = [0, slope(z) - 0.06, z];
      b.lathe(b.batch(zone, { finish: 'gloss', color: '#2f5a45' }), hung, [[0.15, -0.05], [0.146, -0.032], [0.06, 0.012], [0.014, 0.022], [0.014, 0.12]], 22); b.lathe(b.batch(zone, { finish: 'gloss', color: '#f4f1e6' }), hung, [[0, 0], [0.05, 0], [0.143, -0.045], [0.15, -0.05]], 22);
      b.lathe(b.batch(zone, { finish: 'gloss', color: '#ffeccb' }, 'lens', false), hung, [[0, -0.085], [0.028, -0.08], [0.045, -0.055], [0.04, -0.004]], 16);
      house.luminaires.push({ zone, kind: 'pendant', position: b.toWorld([0, hung[1] - 0.12, z]), lumens: 620, facing: [0, -1, 0] });
    }
    if (bench) {
      const seat = mixed(b, zone, { finish: 'oak', color: '#9a744c' }, random, 0.08), z0 = back + T + 0.06, x1 = half - T - 0.12;
      for (let k = 0; k < 4; k++) b.box(seat(), [-x1, 0.43, z0 + k * 0.1], [x1, 0.468, z0 + k * 0.1 + 0.09], { ...LOOSE, bevel: 0.007 });
      for (let k = 0, m = Math.max(2, Math.round(x1 / 0.65)); k < m; k++) { const x = mix(-x1 + 0.15, x1 - 0.15, k / (m - 1)); b.box(steel, [x - 0.02, 0.385, z0], [x + 0.02, 0.43, z0 + 0.37], LOOSE); b.box(steel, [x - 0.02, low, z0 + 0.27], [x + 0.02, 0.39, z0 + 0.31], LOOSE); b.box(steel, [x - 0.02, 0.2, z0 - 0.06], [x + 0.02, 0.43, z0], LOOSE); }
      b.collider([-x1, 0, z0], [x1, 0.47, z0 + 0.4]);
    }
    // The timetable in its case, at the height of the eyes.
    const cx = half - T - 0.42, cz = back + T + (brick ? 0 : 0.012);
    if (w > 2) { b.box(frame, [cx - 0.27, 1.12, cz], [cx + 0.27, 1.86, cz + 0.045], { ...LOOSE, bevel: 0.006 }); timetable(b, zone, cx - 0.235, 1.155, 0.47, 0.67, cz + 0.0465, random); }
    if (sign) {
      const x = half + 0.55, z = front - 0.05, plate = b.batch(zone, { finish: 'gloss', color: brick ? '#2f5d7c' : color }), light = b.batch(zone, { finish: 'gloss', color: '#f4f1e8' });
      b.cylinder(steel, [x, -0.05, z], [x, 2.55, z], 0.03, { segments: 12 });
      // A bus, seen from the front, on both sides of the flag.
      b.box(plate, [x + 0.03, 2.1, z - 0.012], [x + 0.45, 2.52, z + 0.012], { ...LOOSE, bevel: 0.004 });
      for (const s of [0, 180]) b.place([x + 0.24, 2.31, z], s, () => { const f = (x0: number, y0: number, x1: number, y1: number, brush = light, o = 0.0135): void => b.quad(brush, [x0, y0, o], [x1 - x0, 0, 0], [0, y1 - y0, 0], LOOSE); f(-0.12, -0.11, 0.12, 0.13); f(-0.095, 0.0, 0.095, 0.085, plate, 0.0145); f(-0.095, -0.075, -0.06, -0.045, plate, 0.0145); f(0.06, -0.075, 0.095, -0.045, plate, 0.0145); f(-0.1, -0.145, -0.055, -0.11); f(0.055, -0.145, 0.1, -0.11); });
      b.collider([x - 0.05, 0, z - 0.05], [x + 0.05, 2.5, z + 0.05]);
    }
  });
  for (const [ox, oz, ww, dd] of [[0, 0, w + 0.24, d + 0.22]] as const) { const o = slab([at[0] + ox, at[1] + oz], ww, dd, rot); g.take('object', o, i); }
}

/** The bird as it stands in the wind, its beak toward +x, about a metre long: counter-clockwise. */
const COCK: readonly Vec2[] = [[0.02, 0.0], [0.14, 0.05], [0.25, 0.15], [0.31, 0.28], [0.335, 0.37], [0.42, 0.385], [0.345, 0.43], [0.36, 0.5], [0.32, 0.47], [0.305, 0.545], [0.265, 0.495], [0.235, 0.55], [0.215, 0.475], [0.17, 0.4], [0.12, 0.31], [0.02, 0.26], [-0.1, 0.27], [-0.2, 0.36], [-0.27, 0.49], [-0.39, 0.555], [-0.5, 0.5], [-0.41, 0.49], [-0.36, 0.43], [-0.47, 0.42], [-0.545, 0.33], [-0.44, 0.35], [-0.37, 0.31], [-0.45, 0.26], [-0.48, 0.17], [-0.39, 0.22], [-0.3, 0.2], [-0.24, 0.1], [-0.12, 0.02]];
/** A hen on the same rod, plump and low; where a tail would be the sheet is torn off. */
const HEN: readonly Vec2[] = [[0.02, 0], [0.15, 0.03], [0.27, 0.11], [0.345, 0.225], [0.36, 0.33], [0.37, 0.4], [0.385, 0.365], [0.41, 0.4], [0.485, 0.44], [0.42, 0.478], [0.405, 0.515], [0.385, 0.495], [0.365, 0.53], [0.342, 0.5], [0.315, 0.525], [0.297, 0.475], [0.25, 0.4], [0.18, 0.325], [0.06, 0.285], [-0.09, 0.28], [-0.215, 0.3], [-0.29, 0.335], [-0.275, 0.29], [-0.31, 0.265], [-0.285, 0.225], [-0.315, 0.19], [-0.28, 0.155], [-0.3, 0.12], [-0.23, 0.06], [-0.12, 0.01]];
export function buildWeathercock(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 25, h = 1.5, color = '#8b6f3e', letters = true, bird = 'cock', west } = item as unknown as Weathercock, [x, z] = at, over = roofsOf(house).filter((m) => m.type !== 'glass' && within(m.over, x, z)), y = item.y !== undefined ? g.up(item.y) : over.length > 0 ? Math.max(...over.map((m) => m.top(x, z))) : null;
  if (y === null) { g.problem(`weathercock ${i} stands over no roof: move it, or give it a height y`); return; }
  const zone = house.yardAt(x, z), k = h / 1.5, iron = b.batch(zone, { finish: 'blackMetal', color: '#26292a' }), gilt = b.batch(zone, color === '#8b6f3e' ? { finish: 'brass' } : { finish: 'copper', color }), lead = b.batch(zone, { finish: 'brushedSteel', color: '#7c8184' });
  lidded(g, slab(at, 0.6, 0.6), () => b.place([x, y, z], 0, () => {
    b.lathe(lead, [0, -0.14, 0], [[0.13, 0], [0.12, 0.1], [0.06, 0.19], [0.03, 0.24]], 14, 30);
    b.cylinder(iron, [0, -0.1, 0], [0, 0.99, 0], 0.014, { segments: 8 }); b.ellipsoid(gilt, [0, 0.32, 0], [0.06, 0.06, 0.06], { segments: 14 }); b.ellipsoid(gilt, [0, 0.93, 0], [0.032, 0.032, 0.032], { segments: 12 });
    if (letters) {
      // The arms point true; only the bird turns.
      for (const a of [0, 90]) b.place([0, 0.6, 0], a, () => b.cylinder(iron, [-0.36, 0, 0], [0.36, 0, 0], 0.009, { segments: 7 }));
      const stroke = (lines: readonly (readonly Vec2[])[]): void => { for (const face of [0, 180]) b.place([0, 0, 0], face, () => { for (const line of lines) for (let q = 0; q + 1 < line.length; q++) bar(b, iron, [(face ? -1 : 1) * line[q]![0], line[q]![1], 0.003], [(face ? -1 : 1) * line[q + 1]![0], line[q + 1]![1], 0.003], 0.02, 0.006, { up: [0, 0, 1], ease: 0.001 }); }); };
      const LETTER: Readonly<Record<string, readonly (readonly Vec2[])[]>> = { N: [[[-0.045, -0.06], [-0.045, 0.06]], [[-0.045, 0.06], [0.045, -0.06]], [[0.045, -0.06], [0.045, 0.06]]], E: [[[-0.035, -0.06], [-0.035, 0.06]], [[-0.035, 0.06], [0.04, 0.06]], [[-0.035, 0], [0.028, 0]], [[-0.035, -0.06], [0.04, -0.06]]], S: [[[0.04, 0.05], [0, 0.062], [-0.036, 0.036], [0.036, -0.034], [0, -0.062], [-0.04, -0.048]]], W: [[[-0.055, 0.06], [-0.028, -0.06], [0, 0.03], [0.028, -0.06], [0.055, 0.06]]] };
      for (const [name, p] of [['N', [0, -0.43]], ['S', [0, 0.43]], ['E', [0.43, 0]], ['W', [-0.43, 0]]] as const) b.place([p[0], 0.6, p[1]], name === 'E' || name === 'W' ? 0 : 0, () => stroke(LETTER[name]!));
    }
    b.place([0, 0.95, 0], rot, () => { const shape = bird === 'hen' ? HEN : COCK; cutout(b, gilt, shape, 0.012); if (west) { const to = Math.sin(rot * Math.PI / 180) < 0 ? 1 : -1, face = shape.map(([u, v]): Vec3 => [u, v, to * 0.0065]); b.polygon(b.batch(zone, { finish: 'copper', color: west }), to > 0 ? face : face.reverse(), LOOSE); } b.cylinder(iron, [0, -0.02, 0], [0, 0.03, 0], 0.02, { segments: 8 }); });
  }, { scale: k }));
}

export function buildFlagpole(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 20, h = 8, color = '#f0ede4', flag, w = Math.min(2.4, h * 0.22), wind = 0.6 } = item as unknown as Flagpole, y = g.standAt(at[0], at[1], item.y), zone = house.yardAt(at[0], at[1]), pole = b.batch(zone, isWood(color) ? framed(color) : { finish: 'gloss', color }), stone = b.batch(zone, { finish: 'concrete', color: '#a9a69c' }), brass = b.batch(zone, { finish: 'brass' }), rope = b.batch(zone, { finish: 'linen', color: '#d8d2c2' }, 'surface', false), iron = b.batch(zone, { finish: 'blackMetal', color: '#3a3d3e' });
  if (h < 3 || h > 16) { g.problem(`flagpole ${i} is ${h} m high, it can be 3 to 16`); return; }
  b.place([at[0], y, at[1]], rot, () => {
    const r = 0.028 + h * 0.0045;
    b.box(stone, [-0.32, -0.2, -0.32], [0.32, 0.06, 0.32], { bevel: 0.015, skip: ['B'] });
    b.lathe(iron, [0, 0.06, 0], [[r + 0.07, 0], [r + 0.07, 0.015], [r + 0.02, 0.03], [r + 0.012, 0.12]], 18, 30);
    b.cylinder(pole, [0, 0.05, 0], [0, h, 0], r, { top: r * 0.5, segments: b.segments(18, 10) });
    b.lathe(brass, [0, h - 0.002, 0], [[r * 0.62, 0], [r * 0.62, 0.02], [0.02, 0.03], [0.02, 0.05], [0.052, 0.07], [0.068, 0.105], [0.052, 0.145], [0.02, 0.166], [0, 0.17]], 18, 30);
    const c = r + 0.045;
    b.box(iron, [r - 0.01, 1.12, -0.012], [r + 0.03, 1.16, 0.012], LOOSE); b.box(iron, [r + 0.018, 1.02, -0.011], [r + 0.04, 1.26, 0.011], { ...LOOSE, bevel: 0.004 });
    for (const s of [-0.012, 0.012]) b.tube(rope, [[c, 1.14, s], [c * 0.86, h * 0.55, s], [r * 0.5 + 0.025, h - 0.08, s]], 0.0045, { segments: 5, caps: false });
    if (flag) {
      const colors = Array.isArray(flag) ? flag : [flag], tall = w * 0.62, top = h - 0.14, x0 = r * 0.5 + 0.04, part = tall / colors.length, blow = Math.max(0, Math.min(1, wind));
      // It flies from its rope, folds wandering out toward its free end; the less wind, the more it hangs.
      const cloth = (u: number, v: number): Vec3 => { const s = u * w, sag = (1 - blow) * (0.35 + 0.65 * u) * w * 0.75 * u, a = u * (9.5 - 2 * blow) - v * 1.3, fold = (0.05 + 0.1 * (1 - blow)) * w * Math.sqrt(u) * Math.sin(a); return [x0 + s * mix(0.42, 0.95, blow), top - (1 - v) * tall - sag + 0.03 * w * u * Math.cos(a * 0.8), fold + 0.03 * w * u * Math.sin(v * 5 + 1)]; };
      colors.forEach((tone, k) => b.grid(b.batch(zone, { finish: 'cotton', color: tone }, 'thin'), b.segments(26, 14), Math.max(2, Math.round(10 / colors.length)), (u, v) => cloth(u, 1 - (k + 1 - v) * part / tall)));
      for (const v of [0.02, 0.98]) { const [fx, fy, fz] = cloth(0, v); b.cylinder(iron, [fx - 0.045, fy, fz], [fx + 0.012, fy, fz], 0.006, { segments: 6 }); }
    }
    b.collider([-0.1, 0, -0.1], [0.1, h, 0.1]);
  });
  g.take('object', slab(at, 0.64, 0.64, rot), i);
}

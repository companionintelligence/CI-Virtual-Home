import { PART, buildingPart, type Brush, type Vec2, type Vec3 } from '../../../geometry/MeshBuilder';
import { digits } from '../../facade/entry';
import { plantOf } from '../../../foliage/species';
import { WALL_OUT } from '../../metric';
import { wallPoint } from '../../walls';
import type { GalleryBlock } from '../../parts';
import type { Entry, Garden } from '../garden';
import { lamplight } from '../lamplight';
import { facing } from '../raised';
import { buildRail } from '../rails';
import { box as boxOf, cornersOf, grownRect, slab, turned, type Outline } from '../shapes';
import { bar, cutout } from '../structures';
import { BEHIND, glaze } from '../windows';
import { SKY } from '../world';
import { LOOSE, pierced, type Cut } from './kit';

/** Paint that twelve households chose without asking each other. */
const PAINTS = ['#c8452f', '#6a4c93', '#e0b13a', '#2f6f7a', '#3f7d4e', '#e8e2d2', '#27476e', '#d97b3a', '#8c2f45', '#7fb0a8', '#2b2d30', '#c98fa0'];
const OUT = 2, PLAIN = { bake: false } as const, RAIL = 1.1;
interface Pane extends Cut { door?: string; columns: number; rows: 1 | 2 | 3 }

/**
 * A slab of maisonettes on open galleries: a storey of stores, then rows of flats of two storeys each, a stair tower at one end. It is drawn around the home,
 * whose own levels take the place of one flat; what is above that comes off with its roof, and what is beside it makes way where the home is shown opened.
 */
export function buildGalleryBlock(g: Garden, { item, i }: Entry): void {
  const { b, house } = g, { at, rot = 0, w = 38, d = 10.8, flats = 6, rows = 2, ground = 2.7, storey = 3.22, color = '#cfcac0', gallery = '#f0eee7', base = '#c08c4a', doors = PAINTS, tower = 'left', balconies = true, first = 1 } = item as unknown as GalleryBlock, y = g.standAt(at[0], at[1], item.y), random = g.random(i, 'block');
  const W = w / 2, D = d / 2, B = w / flats, tall = storey * 2, floor = (r: number): number => ground + r * tall, top = floor(rows);
  if (rot % 90 !== 0) { g.problem(`gallery-block ${i} is turned by ${rot} degrees: it stands square to the home in it`); return; }
  if (B < 5.4 || flats < 2) { g.problem(`the flats of gallery-block ${i} are ${B.toFixed(1)} m wide, they need 5.4`); return; }
  const world = (x: number, z: number): Vec2 => { const [u, v] = turned([[x, z]], rot)[0]!; return [at[0] + u, at[1] + v]; }, local = (p: Vec2): Vec2 => turned([[p[0] - at[0], p[1] - at[1]]], -rot)[0]!, plan = (x0: number, x1: number, z0: number, z1: number): Outline => [world(x0, z0), world(x1, z0), world(x1, z1), world(x0, z1)];
  // The home's own place in it.
  const inside = house.levels.flatMap((l) => l.spec.footprint.map((f) => ({ floor: l.floor - y, r: boxOf(cornersOf(grownRect(f, WALL_OUT)).map(local)) }))).filter(({ r }) => Math.abs(r.x + r.w / 2) < W && Math.abs(r.z + r.d / 2) < D), own = inside.length > 0 ? { x0: Math.min(...inside.map(({ r }) => r.x)), x1: Math.max(...inside.map(({ r }) => r.x + r.w)), z0: Math.min(...inside.map(({ r }) => r.z)), z1: Math.max(...inside.map(({ r }) => r.z + r.d)), y: Math.min(...inside.map((l) => l.floor)) } : null;
  const bay = own ? Math.floor(((own.x0 + own.x1) / 2 + W) / B) : -1, row = own ? Math.round((own.y - ground) / tall) : -1;
  if (own) {
    if (row < 0 || row >= rows || Math.abs(own.y - floor(row)) > 0.06) { g.problem(`gallery-block ${i}: the home's lower floor is at ${own.y.toFixed(2)} m, its galleries are at ${Array.from({ length: rows }, (_, r) => floor(r).toFixed(2)).join(' and ')}`); return; }
    if (Math.abs(own.x0 + W - bay * B) > 0.35 || Math.abs(own.x1 + W - (bay + 1) * B) > 0.35 || Math.abs(own.z1 - D) > 0.05 || Math.abs(own.z0 + D) > 0.05) { const [x0, x1] = [-W + bay * B, -W + (bay + 1) * B]; g.problem(`gallery-block ${i}: the home fills ${own.x0.toFixed(2)} to ${own.x1.toFixed(2)} by ${own.z0.toFixed(2)} to ${own.z1.toFixed(2)} of the slab with its walls, its flat is ${x0.toFixed(2)} to ${x1.toFixed(2)} by ${(-D).toFixed(2)} to ${D.toFixed(2)}`); return; }
  }
  const isOwn = (k: number, r: number): boolean => k === bay && r === row, edge = (k: number, r: number): number => (r === row && k === bay ? own!.x0 : r === row && k === bay + 1 && own ? own.x1 : -W + k * B);
  // Each side takes the light of the yard before the home's own wall on that side.
  const middle = own ? (own.x0 + own.x1) / 2 : 0, zone = house.yardAt(...world(middle, D + 4)), behind = house.yardAt(...world(middle, -D - 4)), panel = { finish: 'concrete', color } as const, wall = b.batch(zone, panel), white = b.batch(zone, { finish: 'concrete', color: gallery }), pale = b.batch(behind, { finish: 'concrete', color: gallery }), brick = b.batch(zone, facing('brick', base)), rearOf = new Map([[wall, b.batch(behind, panel)], [brick, b.batch(behind, facing('brick', base))]]), seam = b.batch(zone, { finish: 'rubber', color: '#77736a' }, 'surface', false), steel = b.batch(SKY, { finish: 'gloss', color: '#eceae3' }, 'window', false), trim = b.batch(zone, { finish: 'gloss', color: '#eceae3' }), metal = b.batch(zone, { finish: 'brushedSteel', color: '#a5a8a6' }), dark = b.batch(zone, { finish: 'blackMetal', color: '#3a3d3e' }), felt = b.batch(zone, { finish: 'gravel', color: '#a9a497' }), number = b.batch(zone, { finish: 'paint', color: '#3a3d3e' }, 'surface', false), glow = b.batch(SKY, { finish: 'gloss', color: '#f6e6c6' }, 'lens', false);
  const walk = (x0: number, x1: number, z0: number, z1: number, h: number): void => { house.walkable.push({ rect: boxOf(plan(Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1))), y: y + h }); };
  const holesOf = (back: boolean): { x: number; w: number; sill: number; head: number }[] => (own ? house.holes.flatMap((h) => { const [px, , pz] = wallPoint(h.run, h.at, 0, 0), [x, z] = local([px, pz]); return Math.abs(z - (back ? -D : D)) < 0.5 && x > own.x0 && x < own.x1 ? [{ x, w: h.w, sill: h.sill - y, head: h.head - y }] : []; }) : []);

  const front = (k: number, r: number): Pane[] => { const a = -W + k * B, f = floor(r), u = f + storey; return [{ at: a + 1.05, w: 0.98, sill: f, head: f + 2.15, door: doors[(r * flats + k) % doors.length]!, columns: 1, rows: 1 }, { at: a + 2.4, w: 0.5, sill: f + 1.5, head: f + 2.1, columns: 1, rows: 1 }, { at: a + B - 1.65, w: 1.2, sill: f + 0.95, head: f + 2.15, columns: 2, rows: 1 }, ...[1.6, B - 1.65].map((x): Pane => ({ at: a + x, w: 1.2, sill: u + 0.95, head: u + 2.15, columns: 2, rows: 1 }))]; };
  const rear = (k: number, r: number): Pane[] => { const a = -W + k * B, f = floor(r), u = f + storey; return [{ at: a + 1.65, w: 2.4, sill: f + 0.8, head: f + 2.3, columns: 3, rows: 1 }, { at: a + B - 1.65, w: 1, sill: f + 0.02, head: f + 2.3, columns: 1, rows: 1 }, ...[1.65, B - 1.65].map((x): Pane => ({ at: a + x, w: 2.4, sill: u + 0.8, head: u + 2.3, columns: 3, rows: 1 }))]; };
  const T = 0.24;
  /** One stretch of wall with its windows, x along it from `x0`, seen from outside. `flip` turns it to the back. */
  const stretch = (brush: Brush, x0: number, x1: number, y0: number, y1: number, panes: readonly Pane[], flip: boolean): void => b.place(flip ? [x1, 0, -D + T / 2] : [x0, 0, D - T / 2], flip ? 180 : 0, () => {
    const put = (p: Pane): Pane => ({ ...p, at: flip ? x1 - p.at : p.at - x0 });
    pierced(b, flip ? rearOf.get(brush) ?? brush : brush, x1 - x0, y0, y1, T, panes.map(put), { bake: false, collide: y0 < 0.1 || !flip });
    for (const p of panes.map(put)) {
      const l = p.at - p.w / 2, z = T / 2 - 0.1, h = p.head - p.sill;
      if (p.door) { leaf(p, z); continue; }
      glaze(b, steel, [l, p.sill, z], [p.w, 0, 0], [0, h, 0], { columns: p.columns, rows: p.rows, behind: BEHIND.home, seed: random() });
      if (h < 2.2) b.box(flip ? pale : white, [l - 0.03, p.sill - 0.045, z], [l + p.w + 0.03, p.sill, T / 2 + 0.05], { ...LOOSE, skip: ['N'] });
    }
  });
  const leaf = ({ at: x, w: wide, sill, head, door }: Pane, z: number): void => {
    const paint = b.batch(zone, { finish: 'gloss', color: door! }), glass = b.batch(zone, { finish: 'gloss', color: '#6f7d7c' }, 'surface', false), l = x - wide / 2, e = 0.05;
    b.box(trim, [l, sill, z - 0.03], [l + e, head, z + 0.05], { ...LOOSE, skip: ['N', 'B'] }); b.box(trim, [l + wide - e, sill, z - 0.03], [l + wide, head, z + 0.05], { ...LOOSE, skip: ['N', 'B'] }); b.box(trim, [l + e, head - e, z - 0.03], [l + wide - e, head, z + 0.05], { ...LOOSE, skip: ['N'] });
    b.box(paint, [l + e, sill + 0.015, z - 0.02], [l + wide - e, head - e, z + 0.02], { ...LOOSE, skip: ['N'] });
    // Each has its glass as its tenants wanted it.
    const kind = Math.floor(random() * 3), y1 = head - 0.24, [g0, g1, gx] = kind === 0 ? [sill + 1.45, y1, 0.26] : kind === 1 ? [sill + 0.95, y1, 0.13] : [sill + 1.2, y1, 0.3];
    b.box(paint, [x - gx - 0.03, g0 - 0.03, z + 0.02], [x + gx + 0.03, g1 + 0.03, z + 0.032], { ...LOOSE, skip: ['N'] }); b.quad(glass, [x - gx, g0, z + 0.033], [gx * 2, 0, 0], [0, g1 - g0, 0], LOOSE);
    b.box(metal, [x - 0.13, sill + 0.78, z + 0.02], [x + 0.13, sill + 0.83, z + 0.03], LOOSE); b.box(metal, [l + wide - 0.14, sill + 1.0, z + 0.02], [l + wide - 0.11, sill + 1.12, z + 0.05], LOOSE);
    b.box(dark, [l - 0.02, sill, z + 0.02], [l + wide + 0.02, sill + 0.016, T / 2 + 0.03], LOOSE);
  };
  /** The lines where its panels meet, left out where they would cross a window. */
  const joints = (k: number, r: number): void => {
    const { part } = b; if (isOwn(k, r)) b.part = PART.wall;
    for (const back of [false, true]) {
      const mine = isOwn(k, r), holes = mine ? holesOf(back) : (back ? rear(k, r) : front(k, r)).map((p) => ({ x: p.at, w: p.w, sill: p.sill, head: p.head })), z = back ? -D - 0.003 : D + 0.003, x0 = edge(k, r), x1 = edge(k + 1, r), f = floor(r);
      const strip = (l: number, y0: number, wide: number, high: number): void => b.quad(seam, back ? [l + wide, y0, z] : [l, y0, z], [back ? -wide : wide, 0, 0], [0, high, 0], LOOSE);
      for (const x of [...(k === 0 ? [] : [x0]), (x0 + x1) / 2]) for (const h of [0, storey]) if (!holes.some((o) => Math.abs(o.x - x) < o.w / 2 + 0.04 && o.sill < f + h + storey - 0.05 && o.head > f + h + 0.05)) strip(x - 0.008, f + h, 0.016, storey);
      strip(x0, f + storey - 0.108, x1 - x0, 0.016);
    }
    b.part = part;
  };
  const run = (from: number, to: number): void => {
    // Stores below, in brick, with a door for each household.
    const stores = (back: boolean): Pane[] => Array.from({ length: to - from }, (_, n) => from + n).flatMap((k) => { const a = -W + k * B; return back ? [1.65, B - 1.65].map((x): Pane => ({ at: a + x, w: 1.2, sill: 1.6, head: 2.1, columns: 3, rows: 1 })) : [1.05, 2.3, B - 1.65].map((x, n): Pane => (n < 2 ? { at: a + x, w: 0.95, sill: 0, head: 2.05, door: '#8d918c', columns: 1, rows: 1 } : { at: a + x, w: 1.2, sill: 1.5, head: 2.05, columns: 3, rows: 1 })); });
    for (const back of [false, true]) stretch(brick, -W + from * B, -W + to * B, -0.3, ground, stores(back), back);
    for (let r = 0; r < rows; r++) for (let k = from; k < to;) {
      if (isOwn(k, r)) { joints(k, r); k++; continue; }
      let n = k; while (n < to && !isOwn(n, r)) n++;
      const above = own !== null && k === bay && r > row, { part } = b; if (above) b.part = PART.lid;
      for (const back of [false, true]) stretch(wall, edge(k, r), edge(n, r), floor(r), floor(r + 1) + (r === rows - 1 ? 0.03 : 0), Array.from({ length: n - k }, (_, m) => (back ? rear : front)(k + m, r)).flat(), back);
      for (let m = k; m < n; m++) joints(m, r);
      if (r === rows - 1) b.quad(felt, [edge(k, r), top + 0.03, D - 0.1], [edge(n, r) - edge(k, r), 0, 0], [0, 0, -(d - 0.2)], PLAIN);
      b.part = part; k = n;
    }
    // Ends of the slab, and the sides that show where the part beside it has made way.
    for (const [k, s] of [[from, -1], [to, 1]] as const) { const x = -W + k * B, high = k === 0 || k === flats ? top + 0.03 : own && row > 0 ? floor(row) - 0.24 : 0; if (high > 0) for (const [brush, y0, y1] of [[brick, -0.3, ground], [wall, ground, high]] as const) if (y1 > y0) { b.quad(brush, [x, y0, s > 0 ? D : -D], [0, 0, s > 0 ? -d : d], [0, y1 - y0, 0], PLAIN); if (y1 === top + 0.03) for (let n = 1; n < 4; n++) b.quad(seam, [x + s * 0.003, y0, -D + d * n / 4 + s * 0.008], [0, 0, -s * 0.016], [0, y1 - y0, 0], LOOSE); if (y1 === top + 0.03) for (let q = 1; q <= rows * 2; q++) b.quad(seam, [x + s * 0.003, ground + q * storey - 0.108, s > 0 ? D : -D], [0, 0, s > 0 ? -d : d], [0, 0.016, 0], LOOSE); } }
    // Its upstand, with a cap of metal.
    const { part } = b, lid = own !== null && from === bay; if (lid) b.part = PART.lid;
    const x0 = -W + from * B, x1 = -W + to * B, cap = (a0: number, a1: number, z0: number, z1: number, brush = white): void => { b.box(brush, [a0, top - 0.3, z0], [a1, top + 0.4, z1], { ...PLAIN, occlude: false }); b.box(metal, [a0 - 0.012, top + 0.4, z0 - 0.02], [a1 + 0.012, top + 0.425, z1 + 0.02], LOOSE); };
    cap(x0, x1, D - 0.2, D + 0.04); cap(x0, x1, -D - 0.04, -D + 0.2, pale);
    if (from === 0) cap(-W - 0.04, -W + 0.2, -D + 0.2, D - 0.2); if (to === flats) cap(W - 0.2, W + 0.04, -D + 0.2, D - 0.2);
    b.part = part;
    for (let r = 0; r < rows; r++) galleryOf(from, to, r);
    if (balconies) for (let r = 0; r < rows; r++) for (let k = from; k < to; k++) balcony(k, r);
  };
  const rail = { style: 'metal', color: '#f4f2ec' } as const, landings = g.entries.flatMap(({ item: o }) => ((o.type as string) === 'footbridge' ? ([o.from, o.to] as unknown as Vec2[]).flatMap((p) => { const [x, z] = local(p); return Math.abs(z - D - OUT) < 0.4 ? [{ x, y: g.standAt(p[0], p[1], o.y), w: (o.w as number | undefined) ?? 1.2 }] : []; }) : []));
  const galleryOf = (from: number, to: number, r: number): void => {
    const f = floor(r) - 0.02, x0 = -W + from * B - (from === 0 && tower !== 'left' ? 0.02 : 0), x1 = -W + to * B + (to === flats && tower !== 'right' ? 0.02 : 0), z1 = D + OUT, { part } = b; if (own !== null && from === bay && r > row) b.part = PART.lid;
    b.box(white, [x0, f - 0.2, D], [x1, f, z1], { ...PLAIN, bevel: 0.008, skip: ['N'] }); b.box(white, [x0, f - 0.32, z1 - 0.12], [x1, f - 0.2, z1], { ...PLAIN, skip: ['T'] }); b.occluder([x0, f - 0.2, D], [x1, f, z1]);
    // Brackets that carry it out of the walls between the flats, and spouts for the rain that blows in.
    for (let k = from; k <= to; k++) if (k < to || to === flats) { const x = -W + k * B, inset = k === 0 ? 0.1 : k === flats ? -0.1 : 0; b.place([x + inset, f - 0.2, D], -90, () => cutout(b, white, [[0, -0.62], [0.35, -0.5], [OUT - 0.14, -0.12], [OUT - 0.14, 0], [0, 0]], 0.2)); b.tube(metal, [[x + 0.7, f - 0.05, z1 - 0.1], [x + 0.7, f - 0.07, z1 + 0.16]], 0.022, { segments: 7 }); }
    const path: Vec3[] = [[x0, f, z1 - 0.06], [x1 - (to === flats && tower !== 'right' ? 0.06 : 0), f, z1 - 0.06]]; if (from === 0 && tower !== 'left') path.splice(0, 1, [x0 + 0.06, f, D + 0.04], [x0 + 0.06, f, z1 - 0.06]); if (to === flats && tower !== 'right') path.push([x1 - 0.06, f, D + 0.04]);
    // A footbridge that ends at the gallery opens its rail.
    for (const { x, w: wide } of landings.filter((l) => Math.abs(l.y - y - f) < 0.3 && l.x > x0 && l.x < x1).sort((p, q) => p.x - q.x)) {
      const end = path.pop()!, corner = end[2] < z1 - 0.1 ? path.pop()! : null; buildRail(g, zone, [...path, [x - wide / 2, f, z1 - 0.06]], rail, { height: RAIL }); path.splice(0, path.length, [x + wide / 2, f, z1 - 0.06], ...(corner ? [corner] : []), end);
    }
    buildRail(g, zone, path, rail, { height: RAIL });
    for (let k = from; k < to; k++) if (!isOwn(k, r)) {
      const p = front(k, r)[0]!, x = p.at + 0.78, n = first + r * flats + k, ly = f + 2.05;
      b.place([x, ly, D], 0, () => { b.lathe(trim, [0, 0, 0], [[0.13, 0], [0.13, 0.03], [0.105, 0.05]], 18, 30); b.lathe(glow, [0, 0.045, 0], [[0.105, 0], [0.095, 0.03], [0.055, 0.055], [0, 0.062]], 16, 40); }, { pitch: 90 });
      lamplight(b, [x, ly, D + 0.006], [0.42, 0, 0], [0, 0.42, 0], '#ffdca0');
      b.place([x, f + 1.62, D], 0, () => digits(b, number, String(n), 0.13, 0.004, 0.006));
      const tone = ['#6b5a45', '#4a4d48', '#7a4038'][Math.floor(random() * 3)]!; b.box(b.batch(zone, { finish: 'carpet', color: tone }), [p.at - 0.38, f, D + 0.05], [p.at + 0.38, f + 0.018, D + 0.5], { ...LOOSE, skip: ['B'] });
      things(p.at + 2.35 + random() * 0.4, f, own !== null && k === bay && r > row ? 0.6 : random());
    }
    b.part = part; walk(x0, x1, D - 0.02, z1 - 0.1, f);
  };
  /** What stands before a door: pots, a crate of boots, a bench, or nothing. */
  const things = (x: number, f: number, chance: number): void => {
    const z = D + 0.2;
    if (chance < 0.45) for (let n = 0; n < 1 + Math.floor(chance * 6); n++) {
      const r = 0.11 + random() * 0.05, px = x + n * 0.36, h = r * 1.7; b.lathe(b.batch(zone, { finish: 'terracotta', color: ['#b0623f', '#8f8a80', '#38606a'][Math.floor(random() * 3)]! }), [px, f, z], [[r * 0.7, 0], [r * 0.95, h * 0.85], [r * 1.06, h * 0.86], [r * 1.06, h], [r * 0.9, h], [r * 0.88, h - 0.03]], 16, 30);
      b.lathe(b.batch(zone, { finish: 'soil', color: '#3a2c20' }), [px, f + h - 0.035, z], [[r * 0.9, 0], [0, 0.01]], 12, 60); const [wx, wz] = world(px, z); house.plants.push(plantOf(random() < 0.4 ? 'zinnia' : random() < 0.6 ? 'lavender' : 'rosemary', { x: wx, z: wz, y: y + f + h - 0.03 }, random, { height: 0.3 + random() * 0.2 }));
    } else if (chance < 0.75) { const wood = b.batch(zone, { finish: 'pine', color: '#b08a5c' }), l = 0.45 + random() * 0.5; b.box(wood, [x, f + 0.4, z - 0.14], [x + l * 1.2, f + 0.435, z + 0.14], { ...LOOSE, bevel: 0.005 }); for (const s of [0.06, l * 1.2 - 0.1]) b.box(wood, [x + s, f, z - 0.12], [x + s + 0.04, f + 0.4, z + 0.12], LOOSE); }
  };
  const balcony = (k: number, r: number): void => {
    const mine = isOwn(k, r), door = mine ? holesOf(true).find((h) => h.sill < floor(r) + 0.12) : rear(k, r)[1]!; if (!door) return;
    const x = 'at' in door ? door.at : door.x, f = floor(r) - 0.02, half = 1.55, x0 = Math.max(edge(k, r) + 0.06, Math.min(edge(k + 1, r) - 0.06 - half * 2, x - half)), x1 = x0 + half * 2, z1 = -D - 1.5, { part } = b; if (own !== null && k === bay && r > row) b.part = PART.lid;
    b.box(pale, [x0, f - 0.17, z1], [x1, f, -D], { ...PLAIN, bevel: 0.008, skip: ['S'] }); b.occluder([x0, f - 0.17, z1], [x1, f, -D]);
    buildRail(g, behind, [[x1 - 0.05, f, -D - 0.03], [x1 - 0.05, f, z1 + 0.05], [x0 + 0.05, f, z1 + 0.05], [x0 + 0.05, f, -D - 0.03]], { style: 'metal', color: '#f4f2ec' }, { height: RAIL });
    b.part = part; if (mine) walk(x0 + 0.08, x1 - 0.08, z1 + 0.08, -D + 0.02, f);
  };

  /** Two flights a storey around nothing, landings at both ends, and beside them the shaft of a lift that was never put in. `u` runs out from the end of the slab. */
  const stairs = (s: -1 | 1): void => {
    const X = (u: number): number => s * (W + u), block = (brush: Brush, u0: number, u1: number, y0: number, y1: number, z0: number, z1: number, options = {}): void => b.box(brush, [Math.min(X(u0), X(u1)), y0, z0], [Math.max(X(u0), X(u1)), y1, z1], { ...PLAIN, ...options });
    const levels = [0, ...Array.from({ length: rows * 2 - 1 }, (_, n) => ground + n * storey)], long = 2.3, wide = 1.14, zA = D, zB = D + OUT, zM = D - long, zE = zM - 1.35, U = 2.7, end = levels.at(-1)! + 2.75;
    const lanes = [0.1 + wide / 2, 0.1 + wide * 1.5 + 0.12] as const, rail = { style: 'metal' as const, color: '#f4f2ec' }, half = (path: Vec3[]): void => buildRail(g, zone, path, rail, { height: RAIL });
    block(white, -0.02, U + 0.2, -0.2, 0.02, zE, zB, { bevel: 0.01 }); walk(X(0), X(U), zA, zB, 0.02); walk(X(0), X(U), zM, zA, 0.02);
    levels.forEach((l, n) => {
      const gallery = n % 2 === 1 || n === levels.length - 1, last = n === levels.length - 1;
      if (n > 0) {
        block(white, 0, U + 0.02, l - 0.2, l - 0.02, zA, zB, { bevel: 0.006 }); b.occluder([Math.min(X(0), X(U)), l - 0.2, zA], [Math.max(X(0), X(U)), l - 0.02, zB]); walk(X(gallery ? -0.05 : 0.05), X(U - 0.1), zA - 0.02, zB - 0.1, l - 0.02);
        half([[X(gallery ? 0 : 0.05), l - 0.02, zB - 0.06], [X(U - 0.05), l - 0.02, zB - 0.06]]);
        if (!gallery) half([[X(0.05), l - 0.02, zA + 0.03], [X(0.05), l - 0.02, zB - 0.06]]);
        if (last) half([[X(0.05), l - 0.02, zA + 0.04], [X(lanes[0] + wide / 2 + 0.04), l - 0.02, zA + 0.04]]);
      }
      if (last) return;
      const from = n === 0 ? 0.02 : l - 0.02, to = levels[n + 1]! - 0.02, m = Math.max(5, Math.round((to - from) / 0.18 / 2)), rise = (to - from) / (2 * m), going = long / (m - 1), middle = from + m * rise;
      const flight = (lane: 0 | 1, y0: number): void => {
        const out = lane === 0, z0 = out ? zA : zM, dir = out ? -1 : 1, x = X(lanes[lane]),
          // The top riser is the edge of the landing; each tread reaches one going.
          steps: Vec2[] = [[0, y0 > 0.1 ? -0.19 : 0], [long, m * rise - 0.36], [long, (m - 1) * rise]]; for (let j = m - 2; j >= 0; j--) { steps.push([j * going, (j + 1) * rise]); if (j > 0) steps.push([j * going, j * rise]); }
        b.place([x, y0, z0], out ? 90 : -90, () => cutout(b, white, steps, wide));
        for (let j = 0; j < m - 1; j++) walk(x - wide / 2, x + wide / 2, z0 + dir * j * going, z0 + dir * (j + 1) * going, y0 + (j + 1) * rise);
        const u = out ? lanes[0] + wide / 2 + 0.02 : lanes[1] + wide / 2 + 0.02, inner = lanes[1] - wide / 2 - 0.02, line = (v: number): void => half([[X(v), y0 + rise * 0.6, z0 + dir * 0.02], [X(v), y0 + (m - 0.4) * rise, z0 + dir * (long - 0.02)]]);
        line(u); if (!out) line(inner);
      };
      flight(0, from); flight(1, middle);
      block(white, 0, U + 0.02, middle - 0.18, middle, zE, zM, { bevel: 0.006 }); b.occluder([Math.min(X(0), X(U)), middle - 0.18, zE], [Math.max(X(0), X(U)), middle, zM]); walk(X(0.05), X(U - 0.1), zE + 0.1, zM + 0.02, middle);
      half([[X(0.05), middle, zE + 0.06], [X(U - 0.05), middle, zE + 0.06], [X(U - 0.05), middle, zM - 0.02]]);
    });
    // Posts from the ground to the roof slab, clear of the ways.
    for (const [u, z] of [[U + 0.12, zE + 0.12], [U + 0.12, zA - 0.12], [0.12, zE - 0.1], [U + 0.12, zM]] as const) { block(white, u - 0.12, u + 0.12, 0, end, z - 0.12, z + 0.12, { bevel: 0.012, skip: ['B', 'T'], collide: true }); }
    block(white, -0.02, U + 0.35, end, end + 0.2, zE - 0.3, zB + 0.1, { bevel: 0.01, occlude: true }); block(metal, -0.02, U + 0.37, end + 0.2, end + 0.22, zE - 0.32, zB + 0.12);
    for (const l of levels) { const [wx, wz] = [X(U / 2), zB - 0.9], c = l === levels.at(-1) ? end : l + (l === 0 ? ground : storey) - 0.2; b.lathe(glow, [wx, c - 0.075, wz], [[0, 0], [0.09, 0.012], [0.13, 0.045], [0.135, 0.06]], 18, 40); b.lathe(trim, [wx, c - 0.02, wz], [[0.15, 0], [0.15, 0.019]], 18, 30); house.luminaires.push({ zone, kind: 'pendant', position: b.toWorld([wx, c - 0.12, wz]), lumens: 520, facing: [0, -1, 0] }); }
    // The shaft: open at every landing, barred, and boarded where somebody got tired of the draught.
    const S = 1.95, t = 0.16, z0 = zB - S, high = end + 1.1, a = U + 0.02;
    block(white, a, a + S, 0, high, z0, z0 + t, { collide: true, skip: ['B'] }); block(white, a, a + S, 0, high, zB - t, zB, { collide: true, skip: ['B'] }); block(white, a + S - t, a + S, 0, high, z0 + t, zB - t, { collide: true, skip: ['B', 'N', 'S'] }); b.occluder([Math.min(X(a), X(a + S)), 0, z0], [Math.max(X(a), X(a + S)), high, zB]); block(white, a - 0.05, a + S + 0.05, high, high + 0.14, z0 - 0.05, zB + 0.05, { bevel: 0.01 });
    b.place([X(a + t / 2), 0, s < 0 ? z0 + t : zB - t], s < 0 ? -90 : 90, () => {
      const span = S - 2 * t, cuts = levels.map((l): Cut => ({ at: span / 2, w: 1.05, sill: Math.max(0.02, l - 0.02), head: l + 2.12 })), back = b.batch(zone, { finish: 'concrete', color: '#8d8a83' });
      b.place([span, 0, 0], 180, () => pierced(b, white, span, 0, high, t, cuts, { inside: back, bake: false }));
      levels.forEach((l, n) => { for (let q = 0; q < 8; q++) b.box(dark, [span / 2 - 0.5 + q * 0.14, l, -0.012], [span / 2 - 0.48 + q * 0.14, l + 2.1, 0.012], { ...LOOSE, skip: ['B', 'T'] }); for (const v of [0.35, 1.75]) b.box(dark, [span / 2 - 0.52, l + v, -0.018], [span / 2 + 0.52, l + v + 0.04, 0.018], LOOSE); if (n % 2 === 0) { const board = b.batch(zone, { finish: 'plywood', color: '#b7986a' }); b.box(board, [span / 2 - 0.51, l + 0.05, -0.06], [span / 2 + 0.51, l + 1.2, -0.04], LOOSE); } });
    });
  };
  /** Aerials, vents, the poles of the washing lines and a shed. */
  const onTop = (): void => {
    const h = top + 0.03, side = bay >= 0 && bay < flats / 2 ? 1 : -1, wood = b.batch(zone, { finish: 'boardAndBatten', color: '#7d8f86' }), sx = side * (W - 6.5), line = b.batch(zone, { finish: 'linen', color: '#d8d2c2' }, 'surface', false);
    b.box(wood, [sx - 1.6, h, -1.4], [sx + 1.6, h + 2.2, 1.2], { ...PLAIN, skip: ['B', 'T'] }); b.place([sx, h + 2.2, -0.1], 0, () => b.box(b.batch(zone, { finish: 'seamMetal', color: '#6d7376' }), [-1.75, 0, -1.5], [1.75, 0.06, 1.5], PLAIN), { pitch: 3 });
    b.box(trim, [sx - 0.45, h, 1.2], [sx + 0.45, h + 1.95, 1.23], LOOSE); b.box(b.batch(zone, { finish: 'gloss', color: '#c8452f' }), [sx - 0.4, h + 0.02, 1.225], [sx + 0.4, h + 1.9, 1.245], LOOSE);
    for (let n = 0; n < 3; n++) { const x = side * (W - 10.5 - n * 1.9); b.cylinder(metal, [x, h, 2.6], [x, h + 1.95, 2.6], 0.025, { segments: 8 }); b.cylinder(metal, [x, h, -2.4], [x, h + 1.95, -2.4], 0.025, { segments: 8 }); b.tube(line, [[x, h + 1.9, 2.6], [x, h + 1.8, 0.1], [x, h + 1.9, -2.4]], 0.005, { segments: 4, caps: false }); }
    for (let k = 0; k < flats; k++) if (k !== bay) { const x = -W + (k + 0.5) * B; b.cylinder(metal, [x, h, 0.4], [x, h + 0.55, 0.4], 0.06, { segments: 10 }); b.lathe(metal, [x, h + 0.56, 0.4], [[0.1, 0], [0.1, 0.02], [0, 0.07]], 10, 30); }
    for (const x of [side * W * 0.62, side * W * 0.2]) { b.cylinder(metal, [x, h, -3.4], [x, h + 3.1, -3.4], 0.02, { segments: 7 }); bar(b, metal, [x - 0.75, h + 2.9, -3.4], [x + 0.75, h + 2.9, -3.4], 0.018, 0.018); for (let q = 0; q < 8; q++) { const u = -0.7 + q * 0.2, l = 0.34 - q * 0.02; bar(b, metal, [x + u, h + 2.9, -3.4 - l], [x + u, h + 2.9, -3.4 + l], 0.01, 0.01); } }
  };
  b.place([at[0], y, at[1]], rot, () => {
    const make = (from: number, to: number): void => {
      if (from >= to) return;
      const build = (): void => { run(from, to); if (from === 0 && tower === 'left') stairs(-1); if (to === flats && tower === 'right') stairs(1); if (bay < 0 || (bay < flats / 2 ? to === flats : from === 0)) onTop(); };
      if (from <= bay && to > bay) { run(from, to); if (from === 0 && tower === 'left') stairs(-1); if (to === flats && tower === 'right') stairs(1); return; }
      const n = house.neighbours.length, { part } = b; b.part = buildingPart(n); house.neighbours.push(b.measured(build)); b.part = part;
    };
    if (bay < 0) make(0, flats); else { make(0, bay); make(bay, bay + 1); make(bay + 1, flats); }
  });
  const reach = tower === 'none' ? 0 : 4.8, x0 = -W - (tower === 'left' ? reach : 0), x1 = W + (tower === 'right' ? reach : 0);
  g.take('object', slab(world((x0 + x1) / 2, OUT / 2), x1 - x0, d + OUT, rot), i);
}

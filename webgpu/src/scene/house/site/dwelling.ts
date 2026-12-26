import type { Brush, MeshBuilder, Surface, Vec3 } from '../../geometry/MeshBuilder';
import { blend, lightnessOf } from '../surfaces';
import { lamplight } from './lamplight';
import { BEHIND, LIT_TOGETHER, SHOP, TRIM, glaze } from './windows';
import { SKY } from './world';

type Random = () => number;
export interface Dwelling {
  kind: 'house' | 'town' | 'block';
  w: number; d: number; storeys: number; /** Eaves, over the ground. */ h: number; roof: 'gable' | 'hip' | 'flat'; pitch: number;
  wall: Surface; trim: string; cover: Surface; door: { x: number; color: string }; shutters: string | null; chimney: boolean;
  garage: { side: -1 | 1; w: number; d: number; back: number } | null; porch: { from: number; to: number; d: number } | null; gable: { x: number; w: number; out: number } | null; /** A shop on the ground floor, by the color of its awning. */ shop: string | null; /** Windows from corner to corner on every storey. */ ribbon?: boolean;
}

const pick = <T>(random: Random, list: readonly T[]): T => list[Math.floor(random() * list.length)]!;
const SIDING = ['#dcd7ca', '#aebcbc', '#b4bcb2', '#93a7b1', '#cfc09f', '#a3ad93', '#d9cba9', '#788992', '#b7a386', '#e4dfd1', '#6d7f79'], BRICK = ['#8d5140', '#9c614a', '#7a4539', '#a87c62', '#8a6a58'], RENDER = ['#e9e3d5', '#ddd2bd', '#d3c3a8', '#e8dcc9', '#cdbfae'], ADOBE = ['#c99f77', '#d3ad86', '#b98a66', '#dcbf9d', '#c58f68'];
const TOWN: readonly Surface[] = [...BRICK.map((color): Surface => ({ finish: 'brick', color })), { finish: 'brick', color: '#c4b49c' }, { finish: 'stucco', color: '#d9d2c3' }, { finish: 'stucco', color: '#b9b4a8' }, { finish: 'stucco', color: '#8f979a' }, { finish: 'stoneWall', color: '#b8ae9a' }];
const SHINGLE = ['#4b4a49', '#5a5148', '#3f4447', '#6a5f55', '#4d423b', '#5f646a'], TILE = ['#a5603f', '#b06d4a', '#8e5440', '#9a6a50'], DOORS = ['#7c2f2a', '#2f4a5c', '#2f4a3b', '#1f2326', '#6b4a30', '#c79a3c', '#e8e4d8'];

/** Flat roofs: felt, pale sheeting, gravel, and now and then a green one. */
const DECKS: readonly Surface[] = [{ finish: 'membrane', color: '#6d6c69' }, { finish: 'membrane', color: '#8d8a84' }, { finish: 'membrane', color: '#b3b0a8' }, { finish: 'membrane', color: '#57585a' }, { finish: 'gravel', color: '#a39a8b' }, { finish: 'gravel', color: '#8b867d' }, { finish: 'moss', color: '#76824f' }];

/** A family house of its street: one or two storeys under a pitched roof, most with a garage and some with a porch. */
export function planHouse(random: Random, { warm, dry, big }: { /** Render and tile instead of siding and shingle. */ warm: boolean; dry: boolean; big: boolean }): Dwelling {
  const storeys = random() < (dry ? 0.15 : big ? 0.7 : 0.5) ? 2 : 1, w = 10.5 + random() * 4.5 + (storeys === 1 ? 3 : 0), d = 8.8 + random() * 2.6, wallKind = random(), plain = random() < (dry ? 0.55 : 0.1), flat = plain && dry;
  const wall: Surface = dry ? { finish: 'stucco', color: pick(random, ADOBE) } : warm ? { finish: 'stucco', color: pick(random, RENDER) } : wallKind < 0.62 ? { finish: random() < 0.8 ? 'siding' : 'boardAndBatten', color: pick(random, SIDING) } : wallKind < 0.86 ? { finish: 'brick', color: pick(random, BRICK) } : { finish: 'stucco', color: pick(random, RENDER) };
  const garage = random() < 0.78 ? { side: random() < 0.5 ? -1 as const : 1 as const, w: random() < 0.6 ? 6 : 3.9, d: 6.4 + random(), back: random() * 1.4 - 0.2 } : null, doorSide = garage ? -garage.side : random() < 0.5 ? -1 : 1, x = doorSide * (0.4 + random() * (w / 2 - 3)), roof = flat ? 'flat' : plain || random() < (warm ? 0.6 : 0.34) ? 'hip' : 'gable';
  const porch = !dry && random() < 0.55 ? { from: Math.max(-w / 2 + 0.2, x - 1.6 - random() * 1.4), to: Math.min(w / 2 - 0.2, x + 1.5 + random() * 1.4), d: 1.7 + random() * 0.6 } : null, side = x > 0 ? -1 : 1, wing = roof === 'gable' && random() < 0.6 ? 3.7 + random() : 0, gable = wing > 0 ? { x: side * (w / 2 - wing / 2 - 0.62), w: wing, out: 0.7 + random() * 0.5 } : null;
  if (porch && gable) { if (gable.x < 0) porch.from = Math.max(porch.from, gable.x + gable.w / 2 + 0.3); else porch.to = Math.min(porch.to, gable.x - gable.w / 2 - 0.3); }
  const color = wall.color!, trim = dry ? blend(color, '#5a3a26', 0.55) : lightnessOf(color) > 0.86 && random() < 0.3 ? '#3b4043' : '#f1eee6';
  return { kind: 'house', w, d, storeys, h: storeys * 2.8 + 0.45, roof, pitch: (dry ? 18 : warm ? 22 + random() * 6 : 28 + random() * 11) * Math.PI / 180, wall, trim, cover: flat ? { finish: 'membrane', color: '#a9a49a' } : dry || warm ? { finish: 'roofTile', color: pick(random, TILE) } : { finish: 'roofShingle', color: plain ? SHINGLE[2]! : pick(random, SHINGLE) }, door: { x, color: pick(random, DOORS) }, shutters: !dry && random() < 0.34 ? pick(random, ['#2f3f4a', '#33483c', '#3a3a3a', '#5a3630']) : null, chimney: !dry && random() < 0.5, garage, porch: porch && porch.to - porch.from > 2.2 ? porch : null, gable, shop: null };
}

/** A house of a city street, wall to wall with its neighbours. */
export function planTown(random: Random): Dwelling {
  const storeys = 2 + Math.floor(random() * 3), w = 6.6 + random() * 5.6, flat = random() < 0.72, bays = Math.max(2, Math.round(w / 2.5));
  return { kind: 'town', w, d: 10 + random() * 3.5, storeys, h: storeys * 3.15 + 0.7, roof: flat ? 'flat' : 'gable', pitch: (30 + random() * 10) * Math.PI / 180, wall: pick(random, TOWN), trim: pick(random, ['#e6e0d2', '#d5cdbd', '#cfc9bd', '#f0ece2', '#3a3d3f']), cover: flat ? pick(random, DECKS) : { finish: 'roofSlate', color: pick(random, SHINGLE) }, door: { x: (Math.floor(random() * bays) - (bays - 1) / 2) * w / bays, color: pick(random, DOORS) }, shutters: null, chimney: !flat, garage: null, porch: null, gable: null, shop: random() < 0.3 ? pick(random, ['#2f4a3b', '#7c2f2a', '#2f4356', '#c9b98f', '#3a3a3a']) : null };
}

/** An apartment or office block some streets away. */
export function planBlock(random: Random): Dwelling {
  const storeys = 5 + Math.floor(Math.pow(random(), 1.7) * 11);
  return { kind: 'block', w: 13 + random() * 15, d: 12 + random() * 9, storeys, h: storeys * 3.1 + 1, roof: 'flat', pitch: 0, wall: pick(random, [{ finish: 'concrete', color: '#b4afa5' }, { finish: 'brick', color: '#8a5f4c' }, { finish: 'stucco', color: '#c9c0b0' }, { finish: 'concrete', color: '#8f9396' }, { finish: 'brick', color: '#a8957d' }, { finish: 'stucco', color: '#dcd6ca' }]), trim: '#c9c4b8', cover: pick(random, DECKS), door: { x: 0, color: '#2b2f31' }, shutters: null, chimney: false, garage: null, porch: null, gable: null, shop: null, ribbon: random() < 0.45 };
}

/** Ground a dwelling covers, its front toward +z: eaves, garage and porch included. */
export function plotOf(p: Dwelling): { x0: number; x1: number; z0: number; z1: number } {
  const o = p.kind === 'house' ? 0.5 : 0, g = p.garage;
  return { x0: -p.w / 2 - (g && g.side < 0 ? g.w : 0) - o, x1: p.w / 2 + (g && g.side > 0 ? g.w : 0) + o, z0: Math.min(-p.d / 2, g ? p.d / 2 - g.back - g.d : 0) - o, z1: p.d / 2 + Math.max(o, p.porch ? p.porch.d + 0.4 : 0, p.gable ? p.gable.out + 0.4 : 0) };
}

interface Opening { x0: number; x1: number; y0: number; y1: number }
/** How far panes and doors stand back in the wall, and how far in front of it a pane lies where the wall has no hole. */
const REVEAL = 0.11, PROUD = 0.04;
/** Width of a panel for the sun. */
const PANEL = 1.04;
/** How far a gable roof reaches past its walls. */
const EAVES = 0.42;
/** 3 also has what only shows from the garden next door, 2 every part of the joinery, 1 plain frames, 0 panes alone. */
export type Fine = 0 | 1 | 2 | 3;

/** Draws dwellings from a distance of a street's width: real roofs, eaves and joinery, and windows set into the walls, dark by day and lit after dusk. */
export class Builder {
  /** Holes to leave in the wall being drawn. */
  private openings: Opening[] = [];
  private unseen: readonly boolean[] = [];
  private flank = -1;
  private fine: Fine = 0;
  /** The color of the sashes in hand. */
  private sash: Brush;
  private readonly dark: Brush; private readonly stone: Brush; private readonly lamp: Brush;
  constructor(private readonly b: MeshBuilder, private readonly random: Random) {
    const of = (surface: Surface, kind: 'surface' | 'lens' = 'surface'): Brush => b.batch(SKY, surface, kind, false);
    this.dark = of({ finish: 'gloss', color: '#20262b' }); this.sash = this.joinery('#e9e6de'); this.stone = of({ finish: 'concrete', color: '#a7a299' }); this.lamp = of({ finish: 'gloss', color: '#f4e2c0' }, 'lens');
  }

  private surface(surface: Surface): Brush { return this.b.batch(SKY, surface, 'surface', false); }
  private joinery(color: string): Brush { return this.b.batch(SKY, { finish: 'gloss', color }, 'window', false); }
  private box(brush: Brush, min: Vec3, max: Vec3, skip: ('T' | 'B' | 'N' | 'S' | 'E' | 'W')[] = []): void { if (max[0] - min[0] > 1e-3 && max[1] - min[1] > 1e-3 && max[2] - min[2] > 1e-3) this.b.box(brush, min, max, { bake: false, occlude: false, skip }); }

  /** Builds with x along a wall and z out of it, then closes the wall around the openings that took. */
  private face(p: { w: number; d: number }, side: 0 | 1 | 2 | 3, wall: { brush: Brush; y0: number; y1: number }, build: (long: number) => void): void {
    const long = side % 2 === 0 ? p.w : p.d, out = (side % 2 === 0 ? p.d : p.w) / 2, at = [[0, 0, out], [out, 0, 0], [0, 0, -out], [-out, 0, 0]] as const;
    this.b.place(at[side], side * 90, () => {
      this.openings = [];
      build(long);
      this.wall(wall.brush, -long / 2, long / 2, wall.y0, wall.y1);
    });
  }

  /** Bands of solid wall between the openings. */
  private wall(brush: Brush, x0: number, x1: number, y0: number, y1: number): void {
    const levels = [...new Set([y0, y1, ...this.openings.flatMap((o) => [o.y0, o.y1])])].filter((y) => y >= y0 && y <= y1).sort((p, q) => p - q);
    let since = y0, last = '';
    const draw = (key: string, to: number): void => { for (const run of key ? key.split(';') : []) { const [a, c] = run.split(',').map(Number) as [number, number]; this.b.quad(brush, [a, since, 0], [c - a, 0, 0], [0, to - since, 0], { bake: false }); } };
    levels.slice(0, -1).forEach((lo, k) => {
      const middle = (lo + levels[k + 1]!) / 2, runs: string[] = [];
      let x = x0;
      for (const o of this.openings.filter((q) => q.y0 < middle && q.y1 > middle).sort((p, q) => p.x0 - q.x0)) { if (o.x0 > x + 1e-4) runs.push(`${x},${o.x0}`); x = Math.max(x, o.x1); }
      if (x < x1 - 1e-4) runs.push(`${x},${x1}`);
      const key = runs.join(';');
      if (key !== last) { draw(last, lo); since = lo; last = key; }
    });
    draw(last, y1);
  }

  /** Leaves an opening, with the sides of the wall around it when it is near enough to see them. */
  private open(brush: Brush, x0: number, x1: number, y0: number, y1: number, sides: boolean): void {
    this.openings.push({ x0, x1, y0, y1 });
    if (!sides) return;
    const { b } = this, w = x1 - x0, h = y1 - y0, r = REVEAL, plain = { bake: false };
    b.quad(brush, [x0, y0, 0], [0, 0, -r], [0, h, 0], plain); b.quad(brush, [x1, y0, -r], [0, 0, r], [0, h, 0], plain);
    b.quad(brush, [x0, y0, 0], [w, 0, 0], [0, 0, -r], plain); b.quad(brush, [x0, y1, -r], [w, 0, 0], [0, 0, r], plain);
  }

  /** `unseen` tells for the front, the +x side, the back and the -x side whether nobody around the home sees it; `flank` is the side that stands open to the lot, if one does. */
  build(p: Dwelling, fine: Fine, unseen: readonly boolean[] = [], flank = -1): void {
    this.unseen = unseen; this.flank = flank; this.fine = fine;
    const tone = this.random();
    this.sash = this.joinery(p.kind === 'block' ? (tone < 0.6 ? '#3a3f42' : '#b9bbb8') : tone < 0.62 ? '#ece9e1' : tone < 0.8 ? '#2c3032' : tone < 0.9 ? '#33463d' : '#6d4a33');
    const { w, d, h } = p, wall = this.surface(p.wall), side = p.kind !== 'town' || p.wall.finish === 'brick' ? wall : this.surface(p.wall.finish === 'stucco' ? { finish: 'stucco', color: blend(p.wall.color!, '#8d8778', 0.3) } : { finish: 'brick', color: BRICK[Math.floor(w * 100) % BRICK.length]! }), trim = this.surface({ finish: 'paint', color: p.trim }), cover = this.surface(p.cover);
    if (p.kind !== 'block') this.box(this.stone, [-w / 2 - 0.03, -0.5, -d / 2 - 0.03], [w / 2 + 0.03, 0.34, d / 2 + 0.03], ['B']);
    if (p.wall.finish === 'siding' || p.wall.finish === 'boardAndBatten') for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.box(trim, [Math.min(sx * (w / 2 + 0.022), sx * (w / 2 - 0.1)), 0.34, Math.min(sz * (d / 2 + 0.022), sz * (d / 2 - 0.1))], [Math.max(sx * (w / 2 + 0.022), sx * (w / 2 - 0.1)), h, Math.max(sz * (d / 2 + 0.022), sz * (d / 2 - 0.1))], ['T', 'B']);
    if (p.roof === 'gable') this.gable(cover, trim, side, w, d, h, p.pitch, [true, true], p.gable ? { gap: [p.gable.x - p.gable.w / 2 - EAVES, p.gable.x + p.gable.w / 2 + EAVES] } : {}); else if (p.roof === 'hip') this.hip(cover, trim, w, d, h, p.pitch); else { this.flat(p, cover, trim); if (p.kind !== 'house') this.roofGear(p, wall, cover, trim); }
    if (p.kind === 'house') this.house(p, wall, trim, cover, fine); else this.town(p, wall, side, trim, fine);
    if (p.kind === 'house' && fine > 1) this.trimmings(p, trim, cover);
    if (p.chimney && !this.stack(p)) { const x = (this.random() < 0.5 ? -1 : 1) * (w / 2 - 0.9), z = -d * 0.12, top = h + (d / 2) * Math.tan(p.pitch) + 0.7, brick = this.surface({ finish: 'brick', color: p.wall.finish === 'brick' ? p.wall.color : '#8d5b48' }); this.box(brick, [x - 0.42, h - 0.4, z - 0.3], [x + 0.42, top, z + 0.3], ['B']); this.box(this.stone, [x - 0.48, top, z - 0.36], [x + 0.48, top + 0.09, z + 0.36], []); this.box(this.surface({ finish: 'clay', color: '#9a5a40' }), [x - 0.12, top + 0.09, z - 0.12], [x + 0.12, top + 0.42, z + 0.12], ['B']); if (p.kind === 'house') this.b.mark('smoke', SKY, [x, top + 0.42, z], 0.2); }
  }

  /** Whether the chimney of a house stands before the wall toward the lot, and where along that wall. */
  private stack(p: Dwelling): boolean { return this.fine > 2 && p.chimney && p.roof === 'gable' && this.flank > 0 && !(p.garage && p.garage.side === (this.flank === 1 ? 1 : -1)); }

  /** Boards and downpipes along the walls, and what stands on the slopes of the roof: vents, a skylight or panels, dormers. */
  private trimmings(p: Dwelling, trim: Brush, cover: Brush): void {
    const { b, random } = this, { w, d, h, gable, pitch } = p, climb = Math.tan(pitch), low = h - EAVES * climb, pipes = this.surface({ finish: 'paint', color: '#6d6a65' }), flat = p.roof === 'flat';
    if (p.storeys > 1) for (const [turn, long, out] of [[0, w, d / 2], [90, d, w / 2], [180, w, d / 2], [270, d, w / 2]] as const) b.place([0, 0, 0], turn, () => this.box(trim, [-long / 2 - 0.02, 2.94, out], [long / 2 + 0.02, 3.14, out + 0.024], ['N']));
    if (!flat) for (const s of [1, -1]) for (const e of [1, -1]) {
      const x = e * (w / 2 - 0.2), out = d / 2;
      if (s > 0 && gable && Math.abs(x - gable.x) < gable.w / 2 + 0.6) continue;
      b.place([0, 0, 0], s > 0 ? 0 : 180, () => { this.box(trim, [x - 0.04, 0.12, out + 0.026], [x + 0.04, low - 0.42, out + 0.096], ['N', 'B', 'T']); b.cylinder(trim, [x, low - 0.44, out + 0.06], [x, low - 0.1, out + EAVES + 0.04], 0.042, { segments: 5, caps: false }); });
    }
    if (p.roof === 'hip') for (const [turn, long, out] of [[0, w, d / 2], [90, d, w / 2], [180, w, d / 2], [270, d, w / 2]] as const) b.place([0, 0, 0], turn, () => this.box(trim, [-long / 2 - 0.45, low - 0.14, out + 0.45], [long / 2 + 0.45, low - 0.03, out + 0.56], ['N']));
    if (flat) {
      // Cooling on the roof, a skylight, and spouts through the parapet.
      const grey = this.surface({ finish: 'paint', color: '#c4c2ba' }), y = h + 0.06, x = (random() - 0.5) * w * 0.4, z = -d * 0.18;
      this.box(grey, [x - 0.55, y + 0.1, z - 0.5], [x + 0.55, y + 1, z + 0.5], ['B']); b.quad(this.dark, [x - 0.4, y + 1.01, z + 0.4], [0.8, 0, 0], [0, 0, -0.8], { bake: false });
      const u = x > 0 ? x - w * 0.34 : x + w * 0.34; this.box(trim, [u - 0.6, y, d * 0.1], [u + 0.6, y + 0.24, d * 0.1 + 1.2], ['B', 'T']); glaze(b, this.sash, [u - 0.6, y + 0.24, d * 0.1 + 1.2], [1.2, 0, 0], [0, 0, -1.2], { columns: 2, rows: 1, behind: BEHIND.roof, seed: random() });
      for (const s of [1, -1]) for (const t of [-0.3, 0.3]) this.box(trim, [t * w - 0.07, h - 0.16, Math.min(s * d / 2, s * (d / 2 + 0.36))], [t * w + 0.07, h - 0.02, Math.max(s * d / 2, s * (d / 2 + 0.36))], []);
      return;
    }
    /** Builds on a slope, `in` metres level from its wall: x along it, y off it, z down it. `s` 1 is the front. */
    const on = (s: 1 | -1, x: number, inward: number, build: () => void): void => b.place([x, h + inward * climb, s * (d / 2 - inward)], s > 0 ? 0 : 180, build, { pitch: pitch * 180 / Math.PI });
    const reach = p.roof === 'hip' ? Math.max(0, w / 2 - d / 2) + 0.8 : w / 2 - 1.4, back = random() < 0.5 ? -1 : 1;
    for (const [x, inward] of [[back * reach * 0.55, d * 0.3], [back * reach * 0.8, d * 0.37]] as const) { const y = h + inward * climb; b.cylinder(pipes, [x, y - 0.1, inward - d / 2], [x, y + 0.42, inward - d / 2], 0.05, { segments: 6 }); }
    for (const x of [-0.35, 0.35]) on(-1, x * reach, d * 0.42, () => this.box(pipes, [-0.2, 0, -0.18], [0.2, 0.11, 0.18], ['B']));
    const dormers = p.roof === 'gable' && p.storeys === 1 && !p.chimney && d / 2 * climb > 2.65, roll = random();
    if (dormers) for (const x of w > 14.4 ? [-0.31 * w, 0, 0.31 * w] : [-0.24 * w, 0.24 * w]) { if (!gable || Math.abs(x - gable.x) > gable.w / 2 + 1.5) this.dormer(p, x, cover, trim); }
    else if (roll < 0.4) {
      // Panels lie flush on the front or the back, whichever has room.
      const s = gable || random() < 0.5 ? -1 : 1, n = Math.min(5, Math.floor(reach * 1.5 / PANEL)), long = n * PANEL, alu = this.surface({ finish: 'brushedSteel', color: '#c3c7c9' }), cells = this.surface({ finish: 'tile', color: '#131b2b' }), rows = d > 9.6 ? 2 : 1;
      if (n > 1) on(s, 0, d * 0.13, () => { this.box(alu, [-long / 2, 0.05, -rows * 1.72], [long / 2, 0.1, 0], ['B']); for (let r = 0; r < rows; r++) for (let k = 0; k < n; k++) b.quad(cells, [-long / 2 + k * PANEL + 0.024, 0.104, -r * 1.72 - 0.024], [PANEL - 0.048, 0, 0], [0, 0, -1.672], { bake: false }); });
    } else for (const x of roll < 0.7 ? [-0.4, 0.4] : [0.3]) on(gable ? -1 : 1, x * reach, d * 0.24, () => { this.box(this.surface({ finish: 'blackMetal', color: '#4a4d4f' }), [-0.45, 0, -0.66], [0.45, 0.09, 0.66], ['B', 'T']); glaze(b, this.sash, [-0.45, 0.09, 0.66], [0.9, 0, 0], [0, 0, -1.32], { columns: 1, rows: 1, behind: BEHIND.roof, seed: random() }); });
  }

  /** A window that stands out of the front of a roof under a gable of its own. */
  private dormer({ d, h, pitch, wall }: Dwelling, x: number, cover: Brush, trim: Brush): void {
    const { b } = this, climb = Math.tan(pitch), half = 0.88, over = 0.16, foot = 0.95, y0 = h + foot * climb, y1 = y0 + 1.28, y2 = y1 + half * climb, z0 = d / 2 - foot, zAt = (y: number): number => d / 2 - (y - h) / climb, brush = this.surface(wall), low = y1 - over * climb, out = z0 + 0.24;
    b.place([x, 0, 0], 0, () => {
      b.polygon(brush, [[-half, y0, z0], [half, y0, z0], [half, y1, z0], [0, y2, z0], [-half, y1, z0]], { bake: false });
      b.polygon(brush, [[half, y0, z0], [half, y1, zAt(y1)], [half, y1, z0]], { bake: false }); b.polygon(brush, [[-half, y0, z0], [-half, y1, z0], [-half, y1, zAt(y1)]], { bake: false });
      glaze(b, this.sash, [-0.62, y0 + 0.14, z0 + PROUD], [1.24, 0, 0], [0, 1.2, 0], { columns: 2, rows: 2, flat: true, seed: this.random(), behind: BEHIND.home });
      this.box(trim, [-0.68, y0 + 0.08, z0], [0.68, y0 + 0.15, z0 + 0.1], ['N']);
      b.polygon(cover, [[half + over, low, out], [half + over, low, zAt(low)], [0, y2 + 0.05, zAt(y2 + 0.05)], [0, y2 + 0.05, out]], { bake: false }); b.polygon(cover, [[-half - over, low, zAt(low)], [-half - over, low, out], [0, y2 + 0.05, out], [0, y2 + 0.05, zAt(y2 + 0.05)]], { bake: false });
      b.polygon(trim, [[0, y2 - 0.12, out], [half + over, low - 0.13, out], [half + over, low, out], [0, y2 + 0.05, out]], { bake: false }); b.polygon(trim, [[0, y2 - 0.12, out], [0, y2 + 0.05, out], [-half - over, low, out], [-half - over, low - 0.13, out]], { bake: false });
      b.polygon(trim, [[0, y2 - 0.12, out], [0, y2 - 0.12, z0], [half + over, low - 0.13, z0], [half + over, low - 0.13, out]], { bake: false }); b.polygon(trim, [[0, y2 - 0.12, z0], [0, y2 - 0.12, out], [-half - over, low - 0.13, out], [-half - over, low - 0.13, z0]], { bake: false });
    });
  }

  /** The wall that a house turns to the lot: windows as the rooms behind them ask for, a side door, the chimney, and the boxes and pipes that nobody puts on a front. `f` 1 has the front at the far end of x. */
  private toNeighbour(p: Dwelling, trim: Brush, long: number, f: 1 | -1): void {
    const { b } = this, { h, storeys } = p, floor = (k: number): number => 0.45 + k * 2.8, half = long / 2, stack = this.stack(p), at = (u: number): number => f * u * (half - 0.8), shutters = p.shutters ? this.surface({ finish: 'paint', color: p.shutters }) : null, grey = this.surface({ finish: 'paint', color: '#a9aaa6' }), steel = this.surface({ finish: 'blackMetal', color: '#4a4d4f' });
    this.window(trim, at(-0.22), floor(0) + 1.05, 1.75, 1.15, 2); if (!stack || long > 10) this.window(trim, at(0.9), floor(0) + 0.8, 1.05, 1.5, 2, shutters);
    if (!stack) this.window(trim, at(0.36), floor(0) + 0.8, 1.05, 1.5, 2, shutters);
    for (let k = 1; k < storeys; k++) { this.window(trim, at(-0.8), floor(k) + 0.85, 1.05, 1.35, 2, shutters); this.window(trim, at(-0.2), floor(k) + 1.35, 0.62, 0.8, 2); this.window(trim, at(stack ? 0.92 : 0.7), floor(k) + 0.85, 1.05, 1.35, 2, shutters); }
    // The side door, with two steps and a lamp.
    this.door({ ...p, door: { x: at(-0.86), color: p.door.color } }, trim, 2);
    const x = at(-0.86); this.box(this.stone, [x - 0.65, 0, 0], [x + 0.65, 0.4, 0.95], ['B', 'N']); for (const k of [1, 2]) this.box(this.stone, [x - 0.6, 0, 0.95], [x + 0.6, 0.4 - k * 0.135, 0.95 + k * 0.29], ['B', 'N']);
    if (stack) {
      const c = at(0.42), top = h + (p.d / 2 - Math.abs(c)) * Math.tan(p.pitch), brick = this.surface({ finish: 'brick', color: p.wall.finish === 'brick' ? p.wall.color : '#8d5b48' }), up = Math.max(top + 0.9, h + p.d / 2 * Math.tan(p.pitch) + 0.55), clay = this.surface({ finish: 'clay', color: '#9a5a40' }), knee = storeys > 1 ? 3 : 1.9, [w0, w1] = [0.82, 0.5];
      this.box(brick, [c - w0, -0.4, 0], [c + w0, knee, 0.62], ['B', 'T', 'N']); this.box(brick, [c - w1, knee, 0], [c + w1, up, 0.56], ['B', 'T', 'N']); this.box(brick, [c - w1, top - 0.7, -0.4], [c + w1, up, 0], ['B', 'T', 'S']);
      for (const s of [-1, 1]) { const q: Vec3[] = [[c + s * w0, knee, 0.62], [c + s * w0, knee, 0], [c + s * w1, knee + 0.5, 0], [c + s * w1, knee + 0.5, 0.56]]; b.polygon(brick, s > 0 ? q : [...q].reverse(), { bake: false }); }
      const cheek: Vec3[] = [[c - w0, knee, 0.62], [c + w0, knee, 0.62], [c + w1, knee + 0.5, 0.56], [c - w1, knee + 0.5, 0.56]]; b.polygon(brick, cheek, { bake: false });
      this.box(this.stone, [c - w1 - 0.07, up, -0.47], [c + w1 + 0.07, up + 0.1, 0.63], []); for (const s of [-1, 1]) b.cylinder(clay, [c + s * 0.22, up + 0.1, 0.08], [c + s * 0.22, up + 0.46, 0.08], 0.13, { top: 0.1, segments: 8 });
      b.mark('smoke', SKY, [c - 0.22, up + 0.46, 0.08], 0.2);
    }
    // Cooling on its slab, the meter with its pipe, a tap.
    const a = at(-0.52); this.box(this.stone, [a - 0.5, 0, 0.12], [a + 0.5, 0.09, 0.62], ['B']); this.box(grey, [a - 0.44, 0.09, 0.18], [a + 0.44, 0.86, 0.54], ['B']); b.quad(this.dark, [a - 0.36, 0.16, 0.545], [0.6, 0, 0], [0, 0.62, 0], { bake: false });
    const m = at(0.12); this.box(grey, [m - 0.15, 1.25, 0], [m + 0.15, 1.72, 0.13], ['N']); this.box(steel, [m - 0.02, 0, 0.02], [m + 0.02, 1.25, 0.06], ['N', 'B', 'T']);
  }

  /** Rails with their balusters around a porch, open at the steps. */
  private railing(trim: Brush, { from, to, d }: { from: number; to: number; d: number }, door: number): void {
    const run = (length: number): void => { if (length < 0.35) return; this.box(trim, [0, 0.94, -0.045], [length, 1, 0.045], ['E', 'W']); this.box(trim, [0, 0.1, -0.025], [length, 0.16, 0.025], ['E', 'W']); for (let x = 0.09, n = Math.round((length - 0.1) / 0.135), k = 0; k < n; k++) { const at = x + (length - 0.18) * k / Math.max(1, n - 1); this.box(trim, [at - 0.019, 0.16, -0.019], [at + 0.019, 0.94, 0.019], ['T', 'B']); } };
    for (const [x0, x1] of [[from + 0.2, door - 0.85], [door + 0.85, to - 0.2]] as const) if (x1 > x0) this.b.place([x0, 0.38, d - 0.145], 0, () => run(x1 - x0));
    for (const x of [from + 0.14, to - 0.14]) this.b.place([x, 0.38, 0.02], -90, () => run(d - 0.24));
  }

  /** Seeds for the windows of an office, storey by storey: the lamps of a whole floor, or of a long stretch of one, burn together, see `LIT_TOGETHER`. */
  private floors(storeys: number, bays: number): number[][] {
    const { random } = this;
    return Array.from({ length: storeys }, () => {
      const parts = random() < 0.55 ? 1 : random() < 0.6 ? 2 : 3, group = Array.from({ length: parts }, () => Math.floor(random() * 1024 / LIT_TOGETHER));
      return Array.from({ length: bays }, (_, i) => (group[Math.floor(i * parts / bays)]! * LIT_TOGETHER + Math.floor(random() * LIT_TOGETHER) + 0.5) / 1024);
    });
  }

  /** One window, `x` to its middle and `y` to its sill. */
  private window(trim: Brush, x: number, y: number, w: number, h: number, fine: Fine, shutters: Brush | null = null, office: number | null = null): void {
    const { b, sash } = this, a = x - w / 2, look = { columns: w > 1.05 ? Math.round(w / 0.75) : 1, rows: office === null ? 2 as const : 1 as const, seed: office ?? this.random(), behind: office === null ? BEHIND.home : BEHIND.office };
    // Far off, or on a side nobody sees, it lies on a wall without a hole.
    if (fine === 0) { glaze(b, sash, [a - TRIM, y - TRIM, PROUD], [w + 2 * TRIM, 0, 0], [0, h + 2 * TRIM, 0], { ...look, flat: true }); return; }
    this.open(trim, a, a + w, y, y + h, true);
    glaze(b, sash, [a, y, -REVEAL], [w, 0, 0], [0, h, 0], look);
    // Ends that meet another part are never seen.
    const back: ('N')[] = ['N'], upright: ('N' | 'T' | 'B')[] = ['N', 'T', 'B'];
    if (fine === 1) { for (const [x0, x1, y0, y1] of [[a - 0.1, a, y, y + h], [a + w, a + w + 0.1, y, y + h], [a - 0.1, a + w + 0.1, y + h, y + h + 0.12]] as const) b.quad(trim, [x0, y0, 0.03], [x1 - x0, 0, 0], [0, y1 - y0, 0], { bake: false }); this.box(trim, [a - 0.14, y - 0.07, 0], [a + w + 0.14, y, 0.08], back); }
    else { this.box(trim, [a - 0.1, y, 0], [a, y + h, 0.05], upright); this.box(trim, [a + w, y, 0], [a + w + 0.1, y + h, 0.05], upright); this.box(trim, [a - 0.12, y + h, 0], [a + w + 0.12, y + h + 0.13, 0.062], back); this.box(trim, [a - 0.15, y - 0.07, 0], [a + w + 0.15, y, 0.1], back); }
    if (shutters) for (const at of [a - 0.1 - w * 0.46, a + w + 0.1]) this.box(shutters, [at, y - 0.02, 0], [at + w * 0.46, y + h + 0.04, 0.04], ['N']);
  }

  /** Positions for `n` windows between two ends, clear of what already takes the wall. */
  private spread(from: number, to: number, n: number, taken: readonly (readonly [number, number])[] = []): number[] {
    return Array.from({ length: n }, (_, k) => from + (to - from) * (k + 0.5) / n).filter((x) => !taken.some(([p, q]) => x > p - 0.75 && x < q + 0.75));
  }

  private house(p: Dwelling, wall: Brush, trim: Brush, cover: Brush, fine: Fine): void {
    const { b } = this, { w, d, h, garage: g, porch, gable, door } = p, shutters = p.shutters ? this.surface({ finish: 'paint', color: p.shutters }) : null, floor = (k: number): number => 0.45 + k * 2.8, tall = 1.45, sill = 0.85;
    const solid = { brush: wall, y0: -0.5, y1: h };
    this.face(p, 0, solid, () => {
      for (let k = 0; k < p.storeys; k++) {
        const taken: [number, number][] = [...(k === 0 ? [[door.x - 0.7, door.x + 0.7] as [number, number]] : []), ...(gable ? [[gable.x - gable.w / 2, gable.x + gable.w / 2] as [number, number]] : [])];
        for (const x of this.spread(-w / 2 + 0.3, w / 2 - 0.3, Math.round(w / 2.7), taken)) this.window(trim, x, floor(k) + sill - (k === 0 ? 0.1 : 0), k === 0 && !shutters ? 1.5 : 1.05, tall, this.unseen[0] ? 0 : fine, shutters);
      }
      this.door(p, trim, fine);
      if (porch) {
        const { from, to } = porch, out = porch.d, deck = this.surface({ finish: 'decking', color: '#8f867a' }), y = 0.38, eave = 2.75, posts = Math.max(2, Math.round((to - from) / 2.4) + 1);
        this.box(deck, [from, 0, 0], [to, y, out], ['B', 'N']);
        for (let k = 0; k < posts; k++) { const x = from + 0.14 + (to - from - 0.28) * k / (posts - 1); this.box(trim, [x - 0.075, y, out - 0.22], [x + 0.075, eave, out - 0.07], ['T', 'B']); if (fine > 1) { this.box(trim, [x - 0.11, y, out - 0.255], [x + 0.11, y + 0.18, out - 0.035], ['B']); this.box(trim, [x - 0.1, eave - 0.14, out - 0.245], [x + 0.1, eave, out - 0.045], ['T']); } }
        this.box(trim, [from, eave, out - 0.24], [to, eave + 0.24, out - 0.05], ['T']); this.box(trim, [from, eave, 0], [from + 0.12, eave + 0.24, out - 0.24], ['T']); this.box(trim, [to - 0.12, eave, 0], [to, eave + 0.24, out - 0.24], ['T']);
        const e: Vec3 = [from - 0.25, eave + 0.24, out + 0.2], f: Vec3 = [to + 0.25, eave + 0.24, out + 0.2], rise = 0.24 + 0.32 * out;
        b.polygon(cover, [e, f, [to + 0.05, eave + rise, 0], [from - 0.05, eave + rise, 0]], { bake: false }); b.polygon(cover, [[from - 0.25, eave + 0.24, 0], e, [from - 0.05, eave + rise, 0]], { bake: false }); b.polygon(cover, [f, [to + 0.25, eave + 0.24, 0], [to + 0.05, eave + rise, 0]], { bake: false });
        this.box(trim, [from - 0.25, eave + 0.13, 0], [to + 0.25, eave + 0.238, out + 0.2], ['N']);
      }
      const sx = door.x, stepOut = porch ? porch.d : 0.9;
      if (porch && fine > 2) this.railing(trim, porch, sx);
      if (!porch && fine > 1) {
        const y = 2.78, [x0, x1] = [sx - 0.95, sx + 0.95], e: Vec3 = [x0, y, 1.02], f: Vec3 = [x1, y, 1.02];
        b.polygon(cover, [e, f, [x1, y + 0.42, 0], [x0, y + 0.42, 0]], { bake: false }); b.polygon(trim, [[x0, y, 0], e, [x0, y + 0.42, 0]], { bake: false }); b.polygon(trim, [f, [x1, y, 0], [x1, y + 0.42, 0]], { bake: false });
        this.box(trim, [x0, y - 0.12, 0], [x1, y - 0.002, 1.02], ['N']);
        for (const x of [x0 + 0.06, x1 - 0.14]) this.b.along([x + 0.04, y - 0.72, 0.03], [x + 0.04, y - 0.12, 0.8], (l) => this.box(trim, [-0.04, 0, -0.04], [0.04, l, 0.04], ['T', 'B']));
      }
      if (!porch) this.box(this.stone, [sx - 0.9, 0, 0], [sx + 0.9, 0.4, stepOut], ['B', 'N']);
      for (const k of [1, 2]) this.box(this.stone, [sx - 0.75, 0, stepOut], [sx + 0.75, 0.4 - k * 0.135, stepOut + k * 0.3], ['B', 'N']);
    });
    if (gable) b.place([gable.x, 0, d / 2 + gable.out], 0, () => {
      const gw = gable.w, back = gable.out + 1.2;
      b.place([0, 0, -back / 2], 0, () => { this.box(wall, [-gw / 2, -0.4, -back / 2], [gw / 2, h, back / 2], ['T', 'B', 'N', 'S']); this.box(this.stone, [-gw / 2 - 0.03, -0.4, 0], [gw / 2 + 0.03, 0.34, back / 2 + 0.03], ['B', 'N']); });
      b.place([0, 0, -(d / 2 + gable.out) / 2 + 0.1], 90, () => this.gable(cover, trim, wall, d / 2 + gable.out - 0.2, gw, h, p.pitch, [true, false], { to: -(d / 2 + gable.out - 0.2) / 2 + gable.out - EAVES }));
      this.openings = [];
      for (let k = 0; k < p.storeys; k++) this.window(trim, 0, floor(k) + sill - 0.15, 1.9, tall + 0.1, fine, null);
      this.wall(wall, -gw / 2, gw / 2, -0.4, h);
    });
    for (const side of [1, 2, 3] as const) this.face(p, side, solid, (long) => {
      if (g && (side === 1 ? g.side > 0 : side === 3 ? g.side < 0 : false)) {
        // Only behind the garage is there room for windows.
        const f = side === 3 ? 1 : -1, room = d - Math.max(0, g.back) - g.d;
        if (fine > 1 && room > 2.2) for (let k = 0; k < p.storeys; k++) this.window(trim, f * (room / 2 - long / 2), floor(k) + sill, 1.05, tall - 0.1, this.unseen[side] ? 0 : 1);
        return;
      }
      if (fine > 2 && side === this.flank) { this.toNeighbour(p, trim, long, side === 3 ? 1 : -1); return; }
      for (let k = 0; k < p.storeys; k++) for (const x of this.spread(-long / 2 + 0.6, long / 2 - 0.6, Math.max(1, Math.round(long / (side === 2 ? 2.9 : 4))))) this.window(trim, x, floor(k) + sill, side === 2 ? 1.4 : 0.95, tall - 0.1, this.unseen[side] ? 0 : fine > 1 && side === 2 ? 2 : fine > 0 ? 1 : 0);
    });
    if (g) {
      const x0 = g.side > 0 ? w / 2 : -w / 2 - g.w, z1 = d / 2 - g.back, tallness = 2.95;
      b.place([x0 + g.w / 2, 0, z1 - g.d / 2], 0, () => {
        this.box(wall, [-g.w / 2, -0.4, -g.d / 2], [g.w / 2, tallness, g.d / 2], ['T', 'B', 'S']); this.box(this.stone, [-g.w / 2 - 0.03, -0.4, -g.d / 2 - 0.03], [g.w / 2 + 0.03, 0.2, g.d / 2 + 0.012], ['B']);
        if (fine > 2) b.place([g.side * g.w / 2, 0, 0], g.side * 90, () => {
          // Its side toward the lot: a window, a tap with a hose on its reel, a downpipe.
          glaze(b, this.sash, [-0.6 - TRIM, 1.2 - TRIM, PROUD], [1.2 + 2 * TRIM, 0, 0], [0, 1 + 2 * TRIM, 0], { columns: 2, rows: 1, flat: true, seed: this.random(), behind: BEHIND.home });
          b.cylinder(this.surface({ finish: 'plastic', color: '#3f6b46' }), [g.side * 1.75, 0.85, 0], [g.side * 1.75, 0.85, 0.11], 0.19, { segments: 9 });
          this.box(trim, [g.side * (0.22 - g.d / 2) - 0.04, 0.15, 0.026], [g.side * (0.22 - g.d / 2) + 0.04, tallness - 0.35, 0.096], ['N', 'B', 'T']);
        });
        if (p.roof === 'gable') b.place([0, 0, 0], 90, () => this.gable(cover, trim, wall, g.d, g.w, tallness, p.pitch * 0.9)); else if (p.roof === 'hip') this.hip(cover, trim, g.w, g.d, tallness, p.pitch * 0.95); else this.flat({ ...p, w: g.w, d: g.d, h: tallness }, cover, trim);
        b.place([0, 0, g.d / 2], 0, () => {
          const dw = Math.min(4.9, g.w - 1), panel = this.surface({ finish: 'paint', color: lightnessOf(p.wall.color ?? '#ffffff') > 0.8 ? '#dcd8cc' : '#efece4' });
          this.openings = [];
          this.open(trim, -dw / 2, dw / 2, 0, 2.24, fine > 0);
          this.wall(wall, -g.w / 2, g.w / 2, -0.4, tallness);
          for (let r = 0; r < 4; r++) this.box(panel, [-dw / 2, 0.02 + r * 0.555, -REVEAL], [dw / 2, 0.02 + r * 0.555 + 0.535, 0.03 - REVEAL], ['N']);
          b.quad(this.dark, [-dw / 2, 0, -REVEAL], [dw, 0, 0], [0, 2.24, 0], { bake: false });
          if (fine > 0) { const cols = Math.round(dw / 0.62); for (let k = 0; k < cols; k++) b.quad(this.dark, [-dw / 2 + dw * (k + 0.16) / cols, 1.79, 0.036 - REVEAL], [dw * 0.68 / cols, 0, 0], [0, 0.32, 0], { bake: false }); }
          for (const s of [-1, 1]) { this.box(trim, [Math.min(s * dw / 2, s * (dw / 2 + 0.13)), 0, 0], [Math.max(s * dw / 2, s * (dw / 2 + 0.13)), 2.4, 0.05], ['N', 'B']); if (fine > 0) this.sconce(s * (dw / 2 + 0.32), 1.96); }
          this.box(trim, [-dw / 2 - 0.13, 2.24, 0], [dw / 2 + 0.13, 2.4, 0.055], ['N']);
        });
      });
    }
  }

  private door(p: Dwelling, trim: Brush, fine: Fine): void {
    const { x, color } = p.door, y = 0.4, leaf = this.surface({ finish: 'paint', color });
    this.open(trim, x - 0.47, x + 0.47, y, y + 2.05, true);
    this.box(leaf, [x - 0.47, y, -REVEAL], [x + 0.47, y + 2.05, 0.035 - REVEAL], ['N']);
    if (fine > 1) for (const [x0, x1, y0, y1] of [[-0.36, -0.05, 0.18, 0.8], [0.05, 0.36, 0.18, 0.8], [-0.36, -0.05, 0.98, 1.85], [0.05, 0.36, 0.98, 1.85]] as const) this.box(leaf, [x + x0, y + y0, 0.035 - REVEAL], [x + x1, y + y1, 0.048 - REVEAL], ['N']);
    for (const s of [-1, 1]) this.box(trim, [Math.min(x + s * 0.47, x + s * 0.6), y, 0], [Math.max(x + s * 0.47, x + s * 0.6), y + 2.1, 0.055], ['N']);
    this.box(trim, [x - 0.64, y + 2.05, 0], [x + 0.64, y + 2.22, 0.07], ['N']);
    if (fine > 0) this.sconce(x + 0.815, y + 1.68);
  }

  /** A lamp on the wall, with its light on the wall and on the ground below. */
  private sconce(x: number, y: number): void {
    this.box(this.lamp, [x - 0.055, y - 0.12, 0.03], [x + 0.055, y + 0.12, 0.14], ['N']);
    lamplight(this.b, [x, y, 0.06], [0.55, 0, 0], [0, 0.72, 0], '#d8d8d8');
    lamplight(this.b, [x, 0.03, 0.02], [1.2, 0, 0], [0, 0, -1.1], '#6e6e6e', 0);
  }

  /** What breaks up a tall side wall that shows over the next house: chimney breasts, on a flat roof with their stacks over it, and a coat of old render as high as a lower house once stood against it. */
  private blank({ w, d, h, roof, wall }: Dwelling, long: number, party: Brush, fine: Fine): void {
    const odd = Math.floor(w * 100) % 7, lean = Math.floor(d * 100) % 5, flat = roof === 'flat', coat = this.surface({ finish: 'stucco', color: blend(wall.color ?? '#b8ae9a', '#b7ad9c', 0.62) }), pots = this.surface({ finish: 'clay', color: '#a2654a' }), high = h * (0.42 + 0.07 * lean), from = -long / 2 + 0.01, to = long * (odd < 4 ? 0.5 : 0.22) - 0.01;
    if (odd !== 6) this.b.quad(coat, [odd % 2 === 0 ? from : -to, 0, 0.018], [to - from, 0, 0], [0, high, 0], { bake: false });
    for (const [x, half] of [[-long * 0.24, 0.62], [long * (0.2 + 0.02 * lean), 0.78]] as const) {
      this.box(party, [x - half, -0.5, 0], [x + half, flat ? h : h - 0.55, 0.2], flat ? ['N', 'B', 'T'] : ['N', 'B']);
      if (!flat) continue;
      if (fine === 1) { if (half > 0.7) this.box(party, [x - half, h, -0.36], [x + half, h + 1.15, 0.2], ['B']); continue; }
      this.box(party, [x - half, h, -0.36], [x + half, h + 1.05, 0.2], ['B', 'T']); this.box(this.stone, [x - half - 0.05, h + 1.05, -0.41], [x + half + 0.05, h + 1.15, 0.25], ['B']);
      for (const k of [-0.5, 0.5]) this.box(pots, [x + half * k - 0.1, h + 1.15, -0.18], [x + half * k + 0.1, h + 1.48, 0.02], ['B']);
    }
  }

  /** Behind a front of dressed stone the side walls (`party`) are of plain brick, those of a painted one have an older coat. */
  private town(p: Dwelling, wall: Brush, party: Brush, trim: Brush, fine: Fine): void {
    const { b } = this, { w, d, storeys, h, door } = p, block = p.kind === 'block', rise = (h - (block ? 1 : 0.7)) / storeys, bays = Math.max(2, Math.round(w / (block ? 3 : 2.5)));
    for (const side of [0, 2, 1, 3] as const) this.face(p, side, { brush: side % 2 === 0 ? wall : party, y0: -0.5, y1: h }, (long) => {
      const front = side === 0, n = side % 2 === 0 ? bays : block ? Math.round(d / 3.2) : side === this.flank ? 3 : 1, detail = this.unseen[side] ? 0 : front ? fine : fine > 0 ? 1 : 0;
      if (side % 2 === 1 && !block && fine > 0 && side !== this.flank && !this.unseen[side]) this.blank(p, long, party, fine);
      if (side % 2 === 1 && !block && this.random() < 0.55 && side !== this.flank) return;
      if (p.ribbon) { this.ribbons(long, rise, storeys, trim); return; }
      const offices = block ? this.floors(storeys, n) : null;
      for (let k = 0; k < storeys; k++) for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * long / n, y = 0.4 + k * rise;
        if (front && k === 0 && (p.shop || Math.abs(x - door.x) < 0.8)) continue;
        this.window(trim, x, y + (k === 0 ? 0.8 : 0.72), block ? long / n * 0.6 : side % 2 === 0 ? 1.12 : 0.85, k === storeys - 1 && !block ? 1.45 : block ? 1.6 : 1.8, block ? 0 : detail, null, offices ? offices[k]![i]! : null);
      }
      if (side === this.flank && fine > 1 && !block) {
        // What a wall that people look at over a gap between two houses carries: a course at every floor, crossed plates at the ends of tie rods, a downpipe, cooling on brackets, vents.
        const steel = this.surface({ finish: 'blackMetal', color: '#4a4d4f' }), grey = this.surface({ finish: 'paint', color: '#b4b5b0' }), gap = long / n;
        for (let k = 1; k < storeys; k++) { const y = 0.36 + k * rise; this.box(party, [-long / 2, y - 0.06, 0], [long / 2, y + 0.06, 0.035], ['N', 'E', 'W']); for (const x of [-0.42, -0.14, 0.16, 0.43]) for (const s of [-1, 1]) b.quad(steel, [x * long - 0.13 - s * 0.016, y + 0.02 - s * 0.13 + 0.016 - 0.032, 0.05], [0.26, s * 0.26, 0], [-s * 0.032, 0.032, 0], { bake: false }); }
        this.box(steel, [gap * 0.5 - 0.05, 0, 0.02], [gap * 0.5 + 0.05, h - 0.5, 0.12], ['N', 'B', 'T']);
        for (let k = 0; k < storeys; k++) {
          const y = 0.4 + k * rise + 0.72, x = (this.random() < 0.5 ? -1 : 1) * gap, u = -gap * 0.5 + (this.random() - 0.5) * 0.3;
          if (this.random() < 0.6) { this.box(grey, [x - 0.4, y - 0.78, 0.1], [x + 0.4, y - 0.22, 0.42], []); b.quad(this.dark, [x - 0.33, y - 0.72, 0.425], [0.5, 0, 0], [0, 0.44, 0], { bake: false }); for (const e of [-0.3, 0.3]) this.box(steel, [x + e - 0.02, y - 0.82, 0], [x + e + 0.02, y - 0.78, 0.42], ['N']); }
          this.box(grey, [u - 0.13, y + 1.2, 0], [u + 0.13, y + 1.4, 0.04], ['N']);
        }
      }
      if (block && fine > 0) for (let k = 1; k < storeys; k++) this.box(trim, [-long / 2, 0.4 + k * rise + 0.45, 0], [long / 2, 0.4 + k * rise + 0.6, 0.06], ['N', 'E', 'W']);
      if (!front || block) return;
      if (p.shop) {
        const tone = this.surface({ finish: 'paint', color: p.shop }), glass = this.joinery(p.shop), top = 0.4 + rise - 0.55;
        this.box(tone, [-w / 2 + 0.15, 0, 0], [w / 2 - 0.15, 0.45, 0.1], ['N', 'B']); this.box(tone, [-w / 2 + 0.15, top, 0], [w / 2 - 0.15, top + 0.5, 0.14], ['N']);
        this.open(tone, -w / 2 + 0.25, w / 2 - 0.25, 0.45, top, true);
        const [first] = Array.from({ length: bays }, () => this.random()) as [number], half = SHOP.post / 2, seed = (i: number): number => (Math.floor(first * 1024 / LIT_TOGETHER) * LIT_TOGETHER + i + 0.5) / 1024;
        for (let i = 0; i <= bays; i++) { const x = -w / 2 + 0.25 + (w - 0.5) * i / bays; this.box(tone, [x - half, 0.45, -REVEAL], [x + half, top, 0.1], ['N']); if (i < bays) glaze(b, glass, [x + half, 0.45, -REVEAL], [(w - 0.5) / bays - SHOP.post, 0, 0], [0, top - 0.45, 0], { columns: bays, rows: 3, behind: BEHIND.shop, seed: seed(i) }); }
        lamplight(b, [0, 0.03, 0.12], [(w - 0.5) / 3, 0, 0], [0, 0, -1.5], '#8c8c8c', 0);
        const a: Vec3 = [-w / 2 + 0.2, top - 0.35, 1.25], c: Vec3 = [w / 2 - 0.2, top - 0.35, 1.25], cloth = this.b.batch(SKY, { finish: 'canvas', color: p.shop }, 'thin', false);
        b.polygon(cloth, [a, c, [w / 2 - 0.2, top + 0.12, 0.14], [-w / 2 + 0.2, top + 0.12, 0.14]], { bake: false }); b.quad(cloth, [a[0], a[1] - 0.2, a[2]], [c[0] - a[0], 0, 0], [0, 0.2, 0], { bake: false });
        for (const s of [-1, 1]) { const x = s * (w / 2 - 0.2), end: Vec3[] = [[x, a[1] - 0.2, 0.14], [x, a[1] - 0.2, a[2]], [x, a[1], a[2]], [x, top + 0.12, 0.14]]; b.polygon(cloth, s < 0 ? end : end.reverse(), { bake: false }); }
      } else { this.door(p, trim, fine); for (const k of [0, 1, 2]) this.box(this.stone, [door.x - 0.7, 0, 0], [door.x + 0.7, 0.4 - k * 0.135, 0.5 + k * 0.29], ['N', 'B']); if (fine > 1) this.box(trim, [door.x - 0.8, 2.72, 0], [door.x + 0.8, 2.84, 0.5], ['N']); }
      // String courses and a cornice in three steps.
      this.box(trim, [-w / 2, 0.4 + rise - 0.05, 0], [w / 2, 0.4 + rise + 0.11, 0.05], ['N', 'E', 'W']);
      const hung = p.roof === 'gable' ? h - EAVES * Math.tan(p.pitch) - 0.13 : h;
      for (const [lo, hi, out] of [[0.5, 0.34, 0.1], [0.34, 0.14, 0.22], [0.14, 0, 0.34]] as const) this.box(trim, [-w / 2, hung - lo, 0], [w / 2, hung - hi, out], ['N']);
      if (fine > 1) this.box(this.surface({ finish: 'blackMetal', color: '#4a4d4f' }), [w / 2 - 0.2, 0, 0], [w / 2 - 0.11, h - 0.5, 0.09], ['N', 'B', 'T']);
    });
  }

  private gable(cover: Brush, trim: Brush, wall: Brush, long: number, span: number, y: number, pitch: number, ends: readonly [boolean, boolean] = [true, true], { to, gap }: { /** Where its gutters end, along the ridge. */ to?: number; /** A stretch of its front that a wing takes. */ gap?: readonly [number, number] } = {}): void {
    const { b } = this, over = EAVES, rake = 0.3, t = 0.15, rise = span / 2 * Math.tan(pitch), low = y - over * Math.tan(pitch), top = y + rise, x0 = -long / 2 - (ends[0] ? rake : 0), x1 = long / 2 + (ends[1] ? rake : 0), z = span / 2 + over;
    b.quad(cover, [x0, low, z], [x1 - x0, 0, 0], [0, top - low, -z], { bake: false }); b.quad(cover, [x1, low, -z], [x0 - x1, 0, 0], [0, top - low, z], { bake: false });
    b.quad(trim, [x1, low - t, z], [x0 - x1, 0, 0], [0, top - low, -z], { bake: false }); b.quad(trim, [x0, low - t, -z], [x1 - x0, 0, 0], [0, top - low, z], { bake: false });
    b.quad(trim, [x0, low - t, z], [x1 - x0, 0, 0], [0, t, 0], { bake: false }); b.quad(trim, [x1, low - t, -z], [x0 - x1, 0, 0], [0, t, 0], { bake: false });
    // A gutter under each eave and a cap along the ridge.
    for (const s of [-1, 1]) for (const [from, end] of s > 0 && gap ? [[x0 + 0.05, gap[0]], [gap[1], x1 - 0.05]] as const : [[x0 + 0.05, to ?? x1 - 0.05]] as const) this.box(trim, [from, low - 0.13, Math.min(s * z, s * (z + 0.11))], [end, low - 0.02, Math.max(s * z, s * (z + 0.11))], []);
    this.box(cover, [x0, top - 0.05, -0.13], [x1, top + 0.03, 0.13], ['B']);
    for (const [x, s, on] of [[x0, -1, ends[0]], [x1, 1, ends[1]]] as const) if (on) {
      const w = x - s * rake, front: Vec3[] = [[x, low - t, z], [x, top - t, 0], [x, top, 0], [x, low, z]], back: Vec3[] = [[x, low - t, -z], [x, low, -z], [x, top, 0], [x, top - t, 0]], tri: Vec3[] = [[w, y, span / 2], [w, y, -span / 2], [w, top, 0]];
      b.polygon(trim, s > 0 ? front : [...front].reverse(), { bake: false }); b.polygon(trim, s > 0 ? back : [...back].reverse(), { bake: false }); b.polygon(wall, s > 0 ? tri : [...tri].reverse(), { bake: false });
      if (this.fine > 1 && rise > 1.7) {
        const v = y + rise * 0.52, m = w + s * 0.03;
        this.box(trim, [Math.min(w, m), v - 0.4, -0.3], [Math.max(w, m), v + 0.4, 0.3], [s > 0 ? 'W' : 'E']);
        for (let k = 0; k < 5; k++) b.quad(this.dark, [m + s * 0.004, v - 0.33 + k * 0.135, s * 0.23], [0, 0, -s * 0.46], [0, 0.085, 0], { bake: false });
      }
    }
  }

  private hip(cover: Brush, trim: Brush, w: number, d: number, y: number, pitch: number): void {
    const { b } = this, along = w >= d, over = 0.45, t = 0.15, L = (along ? w : d) / 2 + over, S = (along ? d : w) / 2 + over, low = y - over * Math.tan(pitch), top = low + S * Math.tan(pitch), r = Math.max(0.05, L - S);
    b.place([0, 0, 0], along ? 0 : 90, () => {
      const c: Vec3[] = [[-L, low, S], [L, low, S], [L, low, -S], [-L, low, -S]], p: Vec3 = [-r, top, 0], q: Vec3 = [r, top, 0];
      b.polygon(cover, [c[0]!, c[1]!, q, p], { bake: false }); b.polygon(cover, [c[1]!, c[2]!, q], { bake: false }); b.polygon(cover, [c[2]!, c[3]!, p, q], { bake: false }); b.polygon(cover, [c[3]!, c[0]!, p], { bake: false });
      c.forEach((v, k) => { const n = c[(k + 1) % 4]!; b.quad(trim, [v[0], low - t, v[2]], [n[0] - v[0], 0, n[2] - v[2]], [0, t, 0], { bake: false }); });
      b.quad(trim, [-L, low - t, -S], [2 * L, 0, 0], [0, 0, 2 * S], { bake: false });
      this.box(cover, [-r, top - 0.05, -0.12], [r, top + 0.03, 0.12], ['B']);
    });
  }

  /** What stands on a flat roof: the head of the stair, skylights, cooling units, panels for the sun, or a deck with planters. */
  private roofGear({ w, d, h, kind }: Dwelling, wall: Brush, cover: Brush, trim: Brush): void {
    const { b, random } = this, plain = { bake: false } as const, y = h + 0.05, side = random() < 0.5 ? -1 : 1, big = kind === 'block', grey = this.surface({ finish: 'paint', color: '#b9bcbc' }), x1 = w / 2 - 0.7, z1 = d / 2 - 0.7;
    const [sw, sd, sh] = big ? [3.6, 5, 3] : [1.7, 2.8, 2.3], sx = side * (x1 - sw / 2 - 0.3), sz = -z1 + sd / 2 + 0.4 + random() * Math.max(0, z1 - sd), at = (x: number, height: number, z: number): Vec3 => [sx + x, y + height, sz + z];
    if (big) {
      // The machines of an office stand behind louvers.
      this.box(wall, at(-sw / 2, 0, -sd / 2), at(sw / 2, sh, sd / 2), ['B', 'T']); this.box(trim, at(-sw / 2 - 0.1, sh, -sd / 2 - 0.1), at(sw / 2 + 0.1, sh + 0.12, sd / 2 + 0.1), ['B', 'T']); b.quad(cover, at(-sw / 2 - 0.1, sh + 0.12, sd / 2 + 0.1), [sw + 0.2, 0, 0], [0, 0, -sd - 0.2], plain);
      for (let k = 0; k < 4; k++) { b.quad(this.dark, at(-sw / 2 + 0.5, 1.1 + k * 0.42, sd / 2 + 0.01), [sw - 1, 0, 0], [0, 0.26, 0], plain); b.quad(this.dark, at(side * -(sw / 2 + 0.01), 1.1 + k * 0.42, side * (sd / 2 - 0.5) * -1), [0, 0, side * (sd - 1)], [0, 0.26, 0], plain); }
    } else {
      // The stair comes up under a roof as steep as its flight, in render whatever the front is made of, with a door to the roof.
      const head = this.surface({ finish: 'stucco', color: ['#b9b3a6', '#a4a7a5', '#c6bda9', '#94918b'][Math.floor(random() * 4)]! }), low = 0.95, u = sw / 2, v = sd / 2, tin = this.surface({ finish: 'seamMetal', color: '#6f7578' });
      this.box(head, at(-u, 0, v - 0.02), at(u, sh, v), ['B', 'T', 'N']); this.box(head, at(-u, 0, -v), at(u, low, -v + 0.02), ['B', 'T', 'S']);
      b.polygon(head, [at(u, 0, v), at(u, 0, -v), at(u, low, -v), at(u, sh, v)], { bake: false, upright: true }); b.polygon(head, [at(-u, 0, -v), at(-u, 0, v), at(-u, sh, v), at(-u, low, -v)], { bake: false, upright: true });
      const over = 0.1, fall = (sh - low) / sd, y0 = low - over * fall, y1 = sh + over * fall;
      b.polygon(tin, [at(-u - over, y1 + 0.08, v + over), at(u + over, y1 + 0.08, v + over), at(u + over, y0 + 0.08, -v - over), at(-u - over, y0 + 0.08, -v - over)], plain);
      if (this.fine > 0) { b.polygon(trim, [at(-u - over, y1 - 0.06, v + over), at(u + over, y1 - 0.06, v + over), at(u + over, y1 + 0.08, v + over), at(-u - over, y1 + 0.08, v + over)], plain);
      b.polygon(trim, [at(u + over, y1 - 0.06, v + over), at(u + over, y0 - 0.06, -v - over), at(u + over, y0 + 0.08, -v - over), at(u + over, y1 + 0.08, v + over)], plain); b.polygon(trim, [at(-u - over, y0 - 0.06, -v - over), at(-u - over, y1 - 0.06, v + over), at(-u - over, y1 + 0.08, v + over), at(-u - over, y0 + 0.08, -v - over)], plain); }
      b.quad(this.dark, at(-0.45, 0.05, v + 0.012), [0.9, 0, 0], [0, 1.95, 0], plain);
    }
    // The rest of the roof, free of the stair.
    const from = side > 0 ? -x1 : sx + sw / 2 + 0.6, to = side > 0 ? sx - sw / 2 - 0.6 : x1, wide = to - from, roll = random();
    if (wide < 1.5) return;
    if (roll < 0.3) for (let z = -z1 + 0.9; z < z1 - 0.9; z += 1.9) { if (random() < 0.15) continue; this.panels(from, y + 0.14, z + 0.6, Math.floor(wide * 0.96 / PANEL)); }
    else if (roll < 0.52 && !big) {
      const deck = this.surface({ finish: 'decking', color: '#8a7762' }), green = this.surface({ finish: 'moss', color: '#5b7340' }), z0 = 0.2 * z1;
      b.quad(deck, [from, y + 0.06, z1], [wide, 0, 0], [0, 0, z0 - z1], plain);
      for (const [a, c, e, f] of [[from, to, z1 - 0.5, z1], [from, from + 0.5, z0, z1 - 0.5]] as const) { this.box(this.stone, [a, y, e], [c, y + 0.45, f], ['B', 'T']); this.box(green, [a + 0.05, y + 0.45, e + 0.05], [c - 0.05, y + 0.85, f - 0.05], ['B']); }
    } else {
      for (let k = 0, n = big ? 3 + Math.floor(random() * 3) : 1 + Math.floor(random() * 2); k < n; k++) {
        const x = from + 0.7 + random() * Math.max(0, wide - 1.4), z = -z1 + 0.8 + (k + random() * 0.6) * (2 * z1 - 1.6) / n;
        this.box(grey, [x - 0.55, y + 0.12, z - 0.5], [x + 0.55, y + 1.05, z + 0.5], ['B']);
        b.quad(this.dark, [x - 0.38, y + 1.06, z + 0.38], [0.76, 0, 0], [0, 0, -0.76], plain);
      }
      if (!big) { const x = (from + to) / 2, z = z1 * 0.45, r = Math.min(0.9, wide / 2 - 0.2); this.box(trim, [x - r, y, z - 0.6], [x + r, y + 0.28, z + 0.6], ['B', 'T']); glaze(b, this.sash, [x - r, y + 0.28, z + 0.6], [2 * r, 0, 0], [0, 0, -1.2], { columns: 2, rows: 1, behind: BEHIND.roof, seed: random() }); }
    }
  }

  /** A row of panels that lean back toward the sun: dark cells under glass in thin aluminium frames, on a rack of their own. */
  private panels(x: number, y: number, z: number, n: number): void {
    const { b } = this, alu = this.surface({ finish: 'brushedSteel', color: '#c3c7c9' }), cells = this.surface({ finish: 'tile', color: '#131b2b' }), long = n * PANEL, t = 0.04, up = 1.24, rim = 0.026;
    if (n < 1) return;
    b.place([x, y, z], 0, () => {
      this.box(alu, [0, 0, -up], [long, t, 0], []);
      if (this.fine === 0) b.quad(cells, [rim, t + 0.004, -rim], [long - 2 * rim, 0, 0], [0, 0, 2 * rim - up], { bake: false });
      else for (let k = 0; k < n; k++) b.quad(cells, [k * PANEL + rim, t + 0.004, -rim], [PANEL - 2 * rim, 0, 0], [0, 0, 2 * rim - up], { bake: false });
    }, { pitch: 24 });
    if (this.fine === 0) return;
    for (let k = 0; k <= n; k += Math.max(1, Math.ceil(n / 3))) this.box(alu, [x + Math.min(long - 0.05, k * PANEL), y - 0.14, z - 1.08], [x + Math.min(long, k * PANEL + 0.05), y + 0.43, z - 1.03], ['T', 'B']);
  }

  /** Windows from corner to corner on every storey, with posts before them. */
  private ribbons(long: number, rise: number, storeys: number, trim: Brush): void {
    const { b } = this, bays = Math.max(2, Math.round(long / 3.4)), wide = long - 0.9, each = wide / bays, seeds = this.floors(storeys, bays);
    for (let k = 0; k < storeys; k++) for (let i = 0; i < bays; i++) glaze(b, this.sash, [-wide / 2 + each * i, 1.25 + k * rise - TRIM, PROUD], [each, 0, 0], [0, 1.65 + 2 * TRIM, 0], { columns: 3, rows: 1, flat: true, behind: BEHIND.office, seed: seeds[k]![i]! });
    for (let i = 0; i <= bays; i++) b.quad(trim, [-wide / 2 + each * i - 0.09, 0, PROUD * 2], [0.18, 0, 0], [0, storeys * rise + 0.6, 0], { bake: false });
  }

  private flat({ w, d, h }: { w: number; d: number; h: number }, cover: Brush, trim: Brush): void {
    const up = 0.55, t = 0.22;
    this.b.quad(cover, [-w / 2, h + 0.05, d / 2], [w, 0, 0], [0, 0, -d], { bake: false });
    for (const [x0, x1, z0, z1] of [[-w / 2 - 0.04, w / 2 + 0.04, d / 2 - t, d / 2 + 0.04], [-w / 2 - 0.04, w / 2 + 0.04, -d / 2 - 0.04, -d / 2 + t], [-w / 2 - 0.04, -w / 2 + t, -d / 2 + t, d / 2 - t], [w / 2 - t, w / 2 + 0.04, -d / 2 + t, d / 2 - t]] as const) this.box(trim, [x0, h - 0.02, z0], [x1, h + up, z1], []);
  }
}

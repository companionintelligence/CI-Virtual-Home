// A home as an architect writes it down: storeys that carry each other, rooms that share their walls, and things that stand in rooms. `done()` turns it into a house file.
import { inItsForm } from '../../furniture/household';
import { PIECES } from '../../furniture/registry';
import { carried } from '../../house/context';
import type {
  BayFeature, CladdingKind, Dormer, Feature, FootprintRect, HouseSpec, Level, Lot, Opening, Palette, Partition, PlaceSpec, Room as FiledRoom, RoomItem, RoomProgram, Roof, Side, SiteItem, StyleKey, Winter,
} from '../../house/types';
import type { LandSpec, Pad } from '../../landscape/land';
import { check } from './checks';
import { type Along, ahead, along, areaOf, at, type Box, boxOf, type Corners, inBox, lengthwise, lineOf, mm, OPPOSITE, outline, type P, rectOf, spanOf, STEP, strip, TOWARD, type Where } from './measure';
import { checkOffice, type OfficeLook } from './office';
import { type StairLook, Stairs } from './stairs';
import { wallsOf } from './walls';

/** Inside face of outside walls and partitions from the line they are drawn on, what stands between furniture and a wall, and the floor between two storeys. */
export const FACE = 0.08, SKIRTING = 0.03, SLAB = 0.22;
/** How far an outside wall reaches out from its line. */
export const WALL_OUT = 0.22;

/** How far the ground lies under the floor of a house on a slope, and how far around it the ground is level. */
const GROUND = 0.06, ROUND = 0.4;
const inPad = ({ rect: r, poly }: Pad, x: number, z: number): boolean => (r ? x > r.x && x < r.x + r.w && z > r.z && z < r.z + r.d : !!poly && poly.reduce((odd, [ax, az], i) => { const [bx, bz] = poly[(i + 1) % poly.length]!; return az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax ? !odd : odd; }, false));

export type Extra = Record<string, unknown>;
/** Somebody who lives here: whose room is whose, and what they do. */
export interface Person { id: string; name: string; age: number; does?: string; /** The name of the room they sleep in. */ room?: string }

export interface HomeLook {
  id: string; name: string; /** The home in one sentence. */ style: string; styleKey: StyleKey; people: readonly Person[];
  lot: Lot & { land?: LandSpec; /** Metres of open land up to the first houses beside it. */ apart?: number; /** No fence or hedge on the lines between the plots. */ open?: boolean; /** From where the home is seen first, when its best side is not the one to the street: the eye and what it looks at, both as [x, y, z]. */ shows?: { eye: [number, number, number]; target: [number, number, number] }; winter?: Winter }; palette: Palette;
  /** The one window of this home; every window starts from it. */ window?: WindowLook;
  /** The doors inside. */ doors?: DoorLook;
  /** A company works here and nobody lives here. */ office?: OfficeLook;
  /** Rules of check-design that this home breaks on purpose, by their id, and why: one sentence that a visitor could confirm. `rule: place` names one place only, as in `'blank-wall: west front'`. */ because?: Readonly<Record<string, string>>;
  /** Color of casings, skirtings and rails indoors, in place of what `styleKey` brings along: a brown is stained wood, anything else is paint. */ joinery?: string; /** `plain`: no cornices, no picture rails, narrow flat casings. */ mouldings?: 'plain'; /** Rails of stairs and of the holes they come through, in place of what `styleKey` brings along: iron in an old house. */ rails?: 'metal' | 'timber' | 'glass' | 'colonial' | 'slats'; /** The number by the front door. */ number?: number | string;
  lighting?: HouseSpec['lighting']; facade?: HouseSpec['facade'];
}
export type WindowLook = Partial<Omit<Opening, 'side' | 'at' | 'type'>> & { type?: 'window' | 'glass' | 'slider' };
export interface DoorLook { w?: number; h?: number; color?: string; /** `sliding` runs on a rail before the wall, `pocket` into it: both need the width of the door free beside it. */ style?: NonNullable<Partition['doorStyle'] | Partition['doorSlides']>; swing?: 'in' | 'out'; shut?: true; /** Felt with brass studs on both faces, in the door's color. */ padded?: true; id?: string }
export type OutsideDoorLook = Partial<Omit<Opening, 'side' | 'at' | 'type'>> & { type?: 'door' | 'slider' | 'garage' };
/** How a wall between two rooms looks where it is no plain one. */
export type WallLook = Pick<Partition, 'style' | 'height' | 'color' | 'cap'>;

/** A rectangle of a storey with walls of its own height or look. */
export interface Part { box: Corners; h?: number; material?: CladdingKind; color?: string }
export interface StoreyLook extends Partial<Pick<Level, 'floor' | 'interior' | 'wallColor' | 'trimColor' | 'plinth' | 'split' | 'stands' | 'aloft'>> {
  /** What the outside walls are clad with. */ material?: CladdingKind;
  name: string; /** Its outside walls, one or more rectangles; a low wing or a tower may have a wall height `h` of its own, and a cladding. */ outline: readonly (Corners | Part)[];
  /** The storey under it: this one stands on its ceiling. */ over?: Storey; /** Height of its floor, where it stands on none. */ y?: number;
  /** Metres from floor to ceiling. */ ceiling?: number;
  /** A storey under the roof: how high its walls are before the slope begins. */ knee?: number;
}
export interface RoomLook extends Omit<FiledRoom, 'no' | 'name' | 'bounds' | 'items'> { use?: RoomProgram; /** Who has it, by id. */ for?: readonly string[]; /** In a building of flats: what is not this family's. */ whose?: 'shared' | 'others'; /** Nothing is put in it but what the design lists: no small things on its tops, no fan. */ bare?: boolean }

/** A window or a door in an outside wall. `at` is its middle, so that others can be put in line with it. */
export interface Hole { readonly opening: Opening; readonly room: Room; readonly side: Side; readonly at: number; readonly w: number; readonly sill: number; readonly head: number }
/** A door between two rooms. */
export interface Door { readonly at: number; readonly w: number; readonly line: number; readonly side: Side; readonly rooms: readonly [Room, Room]; readonly look: DoorLook }

export interface Thing {
  item: RoomItem; room: Room; /** The wall it stands against or hangs on. */ side?: Side; rot: number; p: P; w: number; d: number; h: number; /** From the floor of its room. */ y0: number; y1: number;
  /** Things put down together, which are meant to touch. */ group: number; /** What it stands on. */ on?: Thing; mount: string;
  /** Its middle along the wall it is on, for `at()`. */ at: number;
  /** Height of its top over its foot, where it was given as `top_y`. */ top?: number;
  /** Drawn by the planner itself: it takes room, but is not listed. */ ghost?: true;
}

let groups = 0;
/** A number for things that belong together. */
export const together = (): number => ++groups;

/** Tops of pieces that end higher than one can put something on them. */
const TOP: Readonly<Record<string, number>> = { sideboard: 0.82, 'media-credenza': 0.605, 'tv-stand': 0.505, 'kids-desk': 0.6, 'low-bookshelf': 0.77, 'standing-desk': 1.1, chest: 0.528, 'dining-table': 0.75, workbench: 0.845, 'potting-bench': 0.884, 'trunk-coffee-table': 0.464 };

export class Room {
  readonly things: Thing[] = [];
  readonly holes: Hole[] = [];
  readonly doors: Door[] = [];
  /** Floor beyond its walls that belongs to it: a bay. */
  readonly bays: { box: Box; side: Side }[] = [];
  constructor(readonly storey: Storey, readonly name: string, readonly box: Box, readonly look: RoomLook) {}
  get home(): Home { return this.storey.home; }
  /** Between the faces of its walls. */
  get inner(): Box {
    const face = (side: Side): number => (this.storey.openTo(this, side) ? 0 : FACE);
    return { x0: this.box.x0 + face('W'), z0: this.box.z0 + face('N'), x1: this.box.x1 - face('E'), z1: this.box.z1 - face('S') };
  }
  get w(): number { return mm(this.inner.x1 - this.inner.x0); }
  get d(): number { return mm(this.inner.z1 - this.inner.z0); }
  get area(): number { return areaOf(this.box); }
  /** Whether a side of it is an outside wall, for at least part of its length. */
  outer(side: Side): boolean { const [a, b] = spanOf(this.box, side); return [0.02, 0.5, 0.98].some((t) => this.storey.edge(side, lineOf(this.box, side), a + (b - a) * t)); }
  problem(text: string): void { this.home.problem(`${this.storey.id} ${this.name}: ${text}`); }

  /** A point of the room: metres from its west and north walls, or from the east and south ones where a number is negative. */
  at(u: number, v: number): P { const { x0, z0, x1, z1 } = this.inner; return [mm(u < 0 || Object.is(u, -0) ? x1 + u : x0 + u), mm(v < 0 || Object.is(v, -0) ? z1 + v : z0 + v)]; }
  /** Its middle, or a point `dx` east and `dz` south of it. */
  middle(dx = 0, dz = 0): P { const { x0, z0, x1, z1 } = this.inner; return [mm((x0 + x1) / 2 + dx), mm((z0 + z1) / 2 + dz)]; }

  /** Puts something down in the room, at a point of `at()` or `middle()`, turned by `rot` degrees (0 looks south, 90 east). */
  put(type: string, p: P, rot = 0, extra: Extra = {}, group = together()): Thing { return this.add(type, p, rot, extra, { group }); }
  /** Stands something with its back to a wall, or hangs it there. `gap` leaves room behind it. */
  by(side: Side, where: Where, type: string, { gap = 0, ...given }: Extra & { gap?: number } = {}, group = together()): Thing {
    const extra = inItsForm(type, given);
    const def = this.piece(type), w = num(extra.w, def.size[0]), d = num(extra.d, def.size[2]), off = d / 2 + gap + (def.mount === 'wall' ? 0.002 : SKIRTING), [dx, dz] = STEP[OPPOSITE[side]];
    const bay = this.bays.find((b) => b.side === side && typeof where === 'object' && where.from === 'at' && where.v > spanOf(b.box, side)[0] && where.v < spanOf(b.box, side)[1]);
    const box = bay?.box ?? this.inner, line = bay ? lineOf(box, side) + (side === 'N' || side === 'W' ? FACE : -FACE) : lineOf(box, side), v = along(where, spanOf(this.inner, side), w);
    return this.add(type, lengthwise(side) ? [v, mm(line + dz * off)] : [mm(line + dx * off), v], TOWARD[OPPOSITE[side]], extra, { group, side });
  }
  /** Puts something on top of another thing: `side` metres to its left and `out` to its front from the middle. */
  on(host: Thing, type: string, side = 0, out = 0, { turn = 0, ...extra }: Extra & { turn?: number } = {}): Thing {
    const y = num(extra.y, host.y0 + (host.top ?? TOP[host.item.type] ?? host.h));
    return this.add(type, ahead(host.p, host.rot, out, side), host.rot + turn, { ...extra, y: mm(y) }, { group: host.group, on: host });
  }
  /** Stands something beside another thing at the same wall, `gap` metres after it (to the east or south) or, below zero, before it; beside a thing that stands free, on its left or, below zero, its right as it looks. */
  beside(host: Thing, gap: number, type: string, extra: Extra = {}): Thing {
    const w = num(inItsForm(type, extra).w, this.piece(type).size[0]), before = gap < 0 || Object.is(gap, -0);
    if (!host.side) return this.put(type, ahead(host.p, host.rot, 0, (host.w / 2 + Math.abs(gap) + w / 2) * (before ? -1 : 1)), host.rot, extra, host.group);
    return this.by(host.side, at(before ? host.at - host.w / 2 + gap - w / 2 : host.at + host.w / 2 + gap + w / 2), type, extra, host.group);
  }
  /** Hangs something on a wall with its lower edge `y` metres over the floor. */
  hang(side: Side, where: Where, type: string, y: number, extra: Extra = {}): Thing { return this.by(side, where, type, { ...extra, y }); }
  /** A lamp or a plant that hangs from the ceiling. */
  over(p: P, type = 'pendant-lamp', extra: Extra = {}): Thing { return this.add(type, p, 0, extra, { group: together() }); }

  /** The planner's own things: they take their place here, but are not listed among the furniture. */
  ghost(type: string, p: P, rot: number, size: readonly [number, number, number], y0 = 0, side?: Side): Thing {
    const [w, h, d] = size, thing: Thing = { item: { type, at: [...p], rot }, room: this, rot, p, w, d, h, y0, y1: y0 + h, group: together(), mount: 'floor', at: side && !lengthwise(side) ? p[1] : p[0], ghost: true, ...(side && { side }) };
    this.things.push(thing); return thing;
  }

  private piece(type: string): (typeof PIECES)[string] { const def = PIECES[type]; if (def) return def; const alike = Object.keys(PIECES).filter((k) => k.includes(type) || type.split('-').some((w) => w.length > 3 && k.split('-').includes(w))).slice(0, 8); throw new Error(`${this.name}: there is no piece called "${type}"${alike.length > 0 ? `, but ${alike.join(', ')}` : ''}; the sheets of scripts/pieces.mjs show all there are`); }
  private add(type: string, p: P, rot: number, given: Extra, { group, side, on }: { group: number; side?: Side; on?: Thing }): Thing {
    const extra = inItsForm(type, given);
    const def = this.piece(type), r = num(extra.r, 0), [w, h, d] = [num(extra.w, r ? r * 2 : def.size[0]), num(extra.h, def.size[1]), num(extra.d, r ? r * 2 : def.size[2])], mount = def.mount ?? 'floor';
    const y0 = mount === 'ceiling' ? this.storey.ceiling - num(extra.drop, h) : typeof extra.y === 'number' ? extra.y : mount === 'wall' ? def.mountY ?? 1.4 : 0, turn = ((rot % 360) + 360) % 360;
    const { bare = this.look.bare, top_y: top, ...rest } = extra, item = { type, at: [mm(p[0]), mm(p[1])], ...(turn && { rot: turn }), ...rest, ...(bare === true && mount === 'floor' && rest.laid === undefined ? { laid: 'own' } : {}) } as unknown as RoomItem;
    const thing: Thing = { item, room: this, rot: turn, p, w, d, h, y0, y1: y0 + h, group, mount, at: side && !lengthwise(side) ? p[1] : p[0], ...(side && { side }), ...(on && { on }), ...(typeof top === 'number' && { top }) };
    this.things.push(thing);
    return thing;
  }

  /** A window in an outside wall of the room. */
  window(side: Side, where: Where, look: WindowLook = {}): Hole {
    const { type = 'window', ...rest } = { ...this.home.look.window, ...look };
    return this.hole(side, where, { type, w: 1, h: 1.3, sill: type === 'window' ? 0.9 : 0, ...rest });
  }
  /** Several windows of one size: `n` of them, evenly along the wall, or one at each of the places. */
  windows(side: Side, places: number | readonly Where[], look: WindowLook = {}): Hole[] {
    if (typeof places !== 'number') return places.map((w) => this.window(side, w, look));
    const [a, b] = spanOf(this.inner, side);
    return Array.from({ length: places }, (_, i) => this.window(side, at(mm(a + (b - a) * (i + 0.5) / places)), look));
  }
  /** Windows of one size side by side, `gap` metres apart: read as one. */
  group(side: Side, where: Where, n: number, { gap = 0.12, ...look }: WindowLook & { gap?: number } = {}): Hole[] {
    const w = look.w ?? this.home.look.window?.w ?? 1, all = n * w + (n - 1) * gap, middle = along(where, spanOf(this.inner, side), all);
    return Array.from({ length: n }, (_, i) => this.window(side, at(mm(middle - all / 2 + w / 2 + i * (w + gap))), look));
  }
  /** A door to the outside; a wide one is a slider or a pair (`leaf: 'french'`). */
  outside(side: Side, where: Where, look: OutsideDoorLook = {}): Hole { const { type = 'door', ...rest } = look; return this.hole(side, where, { type, w: type === 'slider' ? 2.4 : 0.95, h: 2.1, ...rest }); }
  /** The door people come to. */
  frontDoor(side: Side, where: Where, look: OutsideDoorLook & { stoop?: NonNullable<HouseSpec['entry']['stoop']> } = {}): Hole {
    const { stoop, ...rest } = look, hole = this.outside(side, where, { id: 'front', lantern: true, swing: 'in', ...rest });
    this.home.entry = { level: this.storey.id, side, at: hole.at, ...(stoop && { stoop }) };
    this.home.front = hole;
    return hole;
  }
  private hole(side: Side, where: Where, look: Omit<Opening, 'side' | 'at'>): Hole {
    const middle = along(where, spanOf(this.inner, side), look.w), line = lineOf(this.box, side), [a, b] = spanOf(this.inner, side), sill = look.sill ?? 0, h = look.h ?? 2.1, what = look.type === 'window' ? 'a window' : `a ${look.type}`;
    if (!this.storey.edge(side, line, middle)) this.problem(`${what} in its ${NAMES[side]} wall at ${middle}, which is no outside wall`);
    if (middle - look.w / 2 < a - 0.01 || middle + look.w / 2 > b + 0.01) this.problem(`${what} of ${look.w} m at ${middle} reaches past the ${NAMES[side]} wall, which runs from ${mm(a)} to ${mm(b)}`);
    const twins = this.storey.perimeter().filter((e) => e.side === side && middle > e.from && middle < e.to), opening = { side, at: middle, ...look, ...(twins.length > 1 && { edgeZ: line }) } as Opening;
    const hole: Hole = { opening, room: this, side, at: middle, w: look.w, sill, head: sill + h };
    for (const o of this.holes) if (o.side === side && Math.abs(o.at - middle) < (o.w + look.w) / 2 && o.sill < hole.head && o.head > sill) this.problem(`${what} at ${middle} runs into the one at ${o.at}`);
    this.holes.push(hole); this.storey.openings.push(opening);
    return hole;
  }

  /** Pushes a stretch of an outside wall out into a bay with windows; its floor belongs to the room. */
  bay(side: Side, where: Where, look: Omit<BayFeature, 'type' | 'level' | 'side' | 'at'>): { at: number; w: number; side: Side } {
    const middle = along(where, spanOf(this.inner, side), look.w), line = lineOf(this.box, side), [dx, dz] = STEP[side], far = line + (dx + dz) * look.depth;
    if (!this.storey.edge(side, line, middle)) this.problem(`a bay in its ${NAMES[side]} wall, which is no outside wall`);
    this.home.features.push({ type: 'bay', level: this.storey.id, side, at: middle, ...(this.storey.perimeter().filter((e) => e.side === side && middle > e.from && middle < e.to).length > 1 && { line }), sill: 0.45, head: 2.1, ...look });
    const [lo, hi] = line < far ? [line, far] : [far, line], a = middle - look.w / 2 + FACE, b = middle + look.w / 2 - FACE;
    this.bays.push({ side, box: lengthwise(side) ? { x0: a, x1: b, z0: lo, z1: hi } : { x0: lo, x1: hi, z0: a, z1: b } });
    return { at: middle, w: look.w, side };
  }
  /** Lifts the roof over an outside wall into a dormer with a window: somewhere to stand upright under a slope. */
  dormer(side: Side, where: Where, w: number, style: NonNullable<Dormer['style']> = 'gable'): Hole {
    const middle = along(where, spanOf(this.inner, side), w), roof = this.home.roofs.find((r) => inBox({ x0: r.over.x, z0: r.over.z, x1: r.over.x + r.over.w, z1: r.over.z + r.over.d }, ...this.middle()) && this.storey.y < r.y + 0.1);
    if (!roof) { this.problem('a dormer needs the roof first: call roof() before dormer()'); return { opening: { side, at: middle, type: 'window', w } as Opening, room: this, side, at: middle, w, sill: 0.8, head: 2 }; }
    if (!this.storey.edge(side, lineOf(this.box, side), middle)) this.problem(`a dormer over its ${NAMES[side]} side, which lies under no eaves`);
    (roof.dormers ??= [] as never).push({ at: middle, w, style, side } as never);
    const hole: Hole = { opening: { side, at: middle, type: 'window', w } as Opening, room: this, side, at: middle, w, sill: 0.8, head: 2.1 };
    this.dormers.push(hole);
    return hole;
  }
  readonly dormers: Hole[] = [];

  /** A door to a room beside it: a place along the wall they share. */
  door(to: Room, where: Where = { from: 'mid', v: 0 }, look: DoorLook = {}): Door {
    const shared = this.storey.shared(this, to), full = { ...this.home.look.doors, ...look }, w = full.w ?? 0.86;
    if (!shared) throw new Error(`${this.name} and ${to.name} share no wall, so there can be no door between them`);
    const [a, b] = [shared.from + FACE, shared.to - FACE], middle = along(where, [a, b], w);
    if (middle - w / 2 < a - 0.011 || middle + w / 2 > b + 0.011) this.problem(`the door to ${to.name} at ${middle}, ${w} m wide, reaches past the wall they share, which runs from ${mm(a)} to ${mm(b)}`);
    const door: Door = { at: middle, w, line: shared.line, side: shared.side, rooms: [this, to], look: full };
    this.doors.push(door); to.doors.push(door); this.storey.doors.push(door);
    return door;
  }
  /** No wall between this room and another: two parts of one space. */
  open(to: Room): void { if (!this.storey.shared(this, to)) throw new Error(`${this.name} and ${to.name} do not touch`); this.storey.opened.push([this, to]); }
  /** Another kind of wall between two rooms: `half` with a cap, `glass`, `slats`, `posts`, an `arch`, a `bookcase`, or a color. */
  divide(to: Room, look: WallLook): void { if (!this.storey.shared(this, to)) throw new Error(`${this.name} and ${to.name} do not touch`); this.storey.looks.push([this, to, look]); }

  /** Climbs along one of its walls to the storey above; `where` is where the whole flight lies along that wall, `climbs` the way one goes up. */
  stairs(to: Storey, side: Side, where: Where, climbs: Side, look: StairLook = {}): Stairs { const s = new Stairs(this, to, side, where, climbs, look); this.home.flights.push(s); return s; }

  /** Names a point for the stories told here: `y` metres over the floor, best seen from the side it is `seen` from. Without a height it is the top of the thing; the `server` of an office on the shelf that holds its Companion Core is the Core. */
  place(id: string, it: Thing | P, { y, seen }: { y?: number; seen?: Side | number } = {}): void {
    const thing = 'item' in it ? it : null, [x, z] = thing ? thing.p : it as P, turn = typeof seen === 'number' ? seen : seen ? TOWARD[seen] : thing?.rot ?? 0, { core } = this.home, held = id === 'server' && thing && core?.on === thing ? (core.y0 + core.y1) / 2 : null;
    this.home.places.push({ id, level: this.storey.id, room: this.name, at: [mm(x), mm(z)], y: mm(y ?? held ?? (thing ? Math.min(thing.y1, thing.y0 + (thing.top ?? TOP[thing.item.type] ?? thing.h)) : 1)), turn });
  }
}

export const NAMES: Readonly<Record<Side, string>> = { N: 'north', S: 'south', E: 'east', W: 'west' };
export const num = (v: unknown, usual: number): number => (typeof v === 'number' ? v : usual);

export interface Edge { side: Side; line: number; from: number; to: number }
export class Storey {
  readonly rooms: Room[] = []; readonly openings: Opening[] = []; readonly doors: Door[] = [];
  readonly opened: [Room, Room][] = []; readonly looks: [Room, Room, WallLook][] = []; readonly extra: Partition[] = []; readonly voids: Box[] = [];
  readonly boxes: readonly (Box & { h?: number })[]; readonly y: number; readonly ceiling: number;
  above: Storey | null = null;
  private edges: Edge[] | null = null;
  constructor(readonly home: Home, readonly id: string, readonly look: StoreyLook) {
    this.boxes = look.outline.map((o) => ('box' in o ? { ...boxOf(o.box), ...(o.h !== undefined && { h: o.h }) } : boxOf(o)));
    this.ceiling = look.ceiling ?? 2.5;
    this.y = look.y ?? (look.over ? mm(look.over.y + look.over.ceiling + SLAB) : 0);
    if (look.over) look.over.above = this;
  }
  /** Top of its walls, where a roof begins. */
  get top(): number { return mm(this.y + (this.look.knee ?? this.ceiling)); }
  /** A room by its corners: west, north, east, south. Rooms that touch share the wall between them. */
  room(name: string, corners: Corners, look: RoomLook = {}): Room {
    const room = new Room(this, name, boxOf(corners), look), { x0, z0, x1, z1 } = room.box;
    if (x1 - x0 < 0.4 || z1 - z0 < 0.4) this.home.problem(`${this.id} ${name}: its corners are ${corners.map((v) => +v.toFixed(3)).join(', ')}: west, north, east, south, with the east past the west and the south past the north by 0.4 or more`);
    this.rooms.push(room); return room;
  }
  /** A piece of wall of its own, for a niche or a screen: `[x, z]` to `[x, z]`. */
  wall(from: P, to: P, look: WallLook = {}): void { this.extra.push({ from: [...from], to: [...to], ...look }); }
  /** A hole in this floor, open to the storey below; the room under it has the ceiling `{ kind: 'double' }`. */
  void(corners: Corners): void { this.voids.push(boxOf(corners)); }

  covers(x: number, z: number, slack = 0): boolean { return this.boxes.some((b) => inBox(b, x, z, slack)); }
  /** Its outside walls: the sides of its rectangles that no other one lies against. */
  perimeter(): readonly Edge[] {
    if (this.edges) return this.edges;
    const out: Edge[] = [];
    for (const b of this.boxes) for (const side of ['N', 'S', 'E', 'W'] as const) {
      const line = lineOf(b, side), [a, c] = spanOf(b, side), [dx, dz] = STEP[side], cuts = [...new Set([a, c, ...this.boxes.flatMap((o) => spanOf(o, side)).filter((v) => v > a && v < c)])].sort((p, q) => p - q);
      for (let i = 1; i < cuts.length; i++) {
        const [from, to] = [cuts[i - 1]!, cuts[i]!], m = (from + to) / 2, [x, z] = lengthwise(side) ? [m, line + dz * 0.03] : [line + dx * 0.03, m], last = out[out.length - 1];
        if (this.covers(x!, z!)) continue;
        if (last && last.side === side && last.line === line && Math.abs(last.to - from) < 1e-6) last.to = to; else out.push({ side, line, from, to });
      }
    }
    return (this.edges = out);
  }
  /** Whether an outside wall runs on that line past a point of it. */
  edge(side: Side, line: number, v: number): boolean { return this.perimeter().some((e) => e.side === side && Math.abs(e.line - line) < 0.02 && v > e.from - 0.01 && v < e.to + 0.01); }
  /** The wall two rooms share, seen from the first. */
  shared(a: Room, b: Room): Edge | null {
    for (const side of ['N', 'S', 'E', 'W'] as const) {
      const line = lineOf(a.box, side), [p, q] = spanOf(a.box, side), [u, v] = spanOf(b.box, side), from = Math.max(p, u), to = Math.min(q, v);
      if (Math.abs(lineOf(b.box, OPPOSITE[side]) - line) < 0.02 && to - from > 0.3) return { side, line, from, to };
    }
    return null;
  }
  /** Whether a room has no wall on that side, all along it. */
  openTo(room: Room, side: Side): boolean {
    const [a, b] = spanOf(room.box, side), others = this.opened.filter((o) => o.includes(room)).map((o) => (o[0] === room ? o[1] : o[0])).filter((o) => Math.abs(lineOf(o.box, OPPOSITE[side]) - lineOf(room.box, side)) < 0.02);
    return others.reduce((n, o) => { const [u, v] = spanOf(o.box, side); return n + Math.max(0, Math.min(b, v) - Math.max(a, u)); }, 0) > (b - a) * 0.9;
  }
  roomAt(x: number, z: number): Room | null { return this.rooms.find((r) => inBox(r.box, x, z)) ?? null; }

  /** Under a roof the walls end at the knee, and a window in a gable would be cut off there: around it the outside wall is drawn as high as the window needs. A roof that begins at the floor of its storey has a gable of its own from there up. */
  private gables(): FootprintRect[] {
    const thin = 0.4, holes = this.look.knee === undefined || this.home.roofs.some((o) => o.type !== 'flat' && Math.abs(o.y - this.y) < 0.3 && this.boxes.every((b) => b.x0 > o.over.x - 0.02 && b.x1 < o.over.x + o.over.w + 0.02 && b.z0 > o.over.z - 0.02 && b.z1 < o.over.z + o.over.d + 0.02)) ? [] : this.rooms.flatMap((r) => r.holes).filter((h) => h.head > this.look.knee! - 0.05 && !this.home.roofs.some((o) => inBox({ x0: o.over.x, z0: o.over.z, x1: o.over.x + o.over.w, z1: o.over.z + o.over.d }, ...h.room.middle()) && lengthwise(h.side) === ((o.ridge ?? 'x') === 'x')));
    return this.boxes.flatMap((b, i): FootprintRect[] => {
      const { h, ...plain } = b, o = this.look.outline[i]!, own = { ...(h !== undefined && { h }), ...('box' in o && o.material && { material: o.material }), ...('box' in o && o.color && { color: o.color }) }, mine = holes.filter((g) => Math.abs(lineOf(b, g.side) - lineOf(g.room.box, g.side)) < 0.02 && g.at > spanOf(b, g.side)[0] && g.at < spanOf(b, g.side)[1] && (h === undefined || g.head > h - 0.05));
      if (mine.length === 0) return [{ ...rectOf(plain), ...own }];
      const inner = { ...plain }, strips: FootprintRect[] = [];
      for (const side of [...new Set(mine.map((g) => g.side))]) {
        const [a, c] = spanOf(plain, side), cuts = mine.filter((g) => g.side === side).sort((p, q) => p.at - q.at).flatMap((g) => [mm(g.at - g.w / 2 - 0.12), mm(g.at + g.w / 2 + 0.12)]), lines = [a, ...cuts, c];
        for (let k = 1; k < lines.length; k++) strips.push({ ...rectOf(strip(plain, side, lines[k - 1]!, lines[k]!, thin)), ...own, ...(k % 2 === 0 && { h: mm(Math.max(...mine.filter((g) => g.at > lines[k - 1]! && g.at < lines[k]!).map((g) => g.head)) + 0.08) }) });
        if (side === 'E') inner.x1 -= thin; if (side === 'W') inner.x0 += thin; if (side === 'N') inner.z0 += thin; if (side === 'S') inner.z1 -= thin;
      }
      return [{ ...rectOf(inner), ...own }, ...strips];
    });
  }

  filed(): Level {
    const { name, outline: _o, over: _, y: __, ceiling: ___, knee, ...rest } = this.look, height = mm(this.above && this.above.y > this.y ? this.above.y - this.y : this.ceiling);
    return {
      id: this.id, name, y: this.y, height, ...(knee !== undefined && { knee }), ...rest,
      footprint: this.gables(),
      openings: this.openings, partitions: [...wallsOf(this), ...this.extra], ...(this.voids.length > 0 && { voids: this.voids.map(rectOf) }),
      ...(this.home.flights.some((f) => f.from.storey === this) && { stairs: this.home.flights.filter((f) => f.from.storey === this).map((f) => f.filed()) }),
      rooms: this.rooms.map((r, i): FiledRoom => { const { use, for: whose, bare, ...look } = r.look; return { no: `${this.id.slice(1)}${String(i + 1).padStart(2, '0')}`, name: r.name, bounds: rectOf(r.box), ...(use && { program: use }), ...look, ...(bare && { fixtures: { fan: false, ...look.fixtures } }), items: r.things.filter((t) => !t.ghost).map((t) => t.item) } as FiledRoom; }),
    } as Level;
  }
}

export type RoofLook = Omit<Roof, 'over' | 'y' | 'dormers'>;
/** What a design is for the rest of the site. */
export interface Design { id: string; name: string; people: readonly Person[]; spec: HouseSpec; places: readonly PlaceSpec[]; /** What does not work yet; empty in a home that is finished. */ problems: readonly string[] }

export class Home {
  readonly storeys: Storey[] = []; readonly roofs: Roof[] = []; readonly features: Feature[] = []; readonly site: SiteItem[] = []; readonly places: PlaceSpec[] = []; readonly flights: Stairs[] = []; readonly gardens: { check(): void }[] = []; /** Ground that the garden made level, for `lot.land`. */ readonly pads: Pad[] = []; readonly problems: string[] = [];
  entry: HouseSpec['entry'] | null = null; front: Hole | null = null; hero: HouseSpec['hero'] | null = null; /** Where the Companion Core stands. */ core: Thing | null = null;
  constructor(readonly look: HomeLook) {}
  problem(text: string): void { if (!this.problems.includes(text)) this.problems.push(text); }
  storey(id: string, look: StoreyLook): Storey { const s = new Storey(this, id, look); this.storeys.push(s); return s; }
  /** A roof over a rectangle of walls, beginning at the top of a storey's walls. `pitch` in degrees; `ridge` 'x' runs from west to east. */
  roof(over: Storey | Corners, look: RoofLook & { from?: Storey; y?: number }): Roof {
    const { from, y, ...rest } = look, storey = over instanceof Storey ? over : from ?? this.storeys[this.storeys.length - 1]!, box = over instanceof Storey ? boxOf([Math.min(...over.boxes.map((b) => b.x0)), Math.min(...over.boxes.map((b) => b.z0)), Math.max(...over.boxes.map((b) => b.x1)), Math.max(...over.boxes.map((b) => b.z1))]) : boxOf(over);
    const low = over instanceof Storey ? undefined : storey.boxes.find((b) => b.h !== undefined && box.x0 >= b.x0 - 0.01 && box.z0 >= b.z0 - 0.01 && box.x1 <= b.x1 + 0.01 && box.z1 <= b.z1 + 0.01);
    // A wing with walls of its own height carries its roof at that height.
    const roof = { over: rectOf(box), y: y ?? (low ? storey.y + low.h! : storey.top), overhang: 0.35, ...rest } as Roof;
    this.roofs.push(roof); return roof;
  }
  /** Something built on: a porch, a balcony, a terrace on a roof, a fireplace, a built-in. */
  feature(f: Feature): void { this.features.push(f); }

  /** Metres over a storey's floor that one can reach up before the roof comes; the ceiling where a storey is above. */
  headroom(storey: Storey, x: number, z: number): number {
    // Where the floor above is cut out, the room goes on up to the ceiling of that storey.
    const above = this.storeys.find((o) => o.y > storey.y + 0.1 && o.voids.some((v) => inBox(v, x, z, 0.35)));
    if (above) return above.y - storey.y + this.headroom(above, x, z);
    if (storey.look.knee === undefined) return storey.boxes.find((b) => b.h !== undefined && inBox(b, x, z))?.h ?? storey.ceiling;
    let best = Infinity;
    for (const r of this.roofs) {
      const { x: rx, z: rz, w, d } = r.over;
      if (!inBox({ x0: rx, z0: rz, x1: rx + w, z1: rz + d }, x, z) || r.y < storey.y - 0.1) continue;
      if ((r.dormers ?? []).some((o) => { const s = (o as Dormer).side ?? (r.ridge === 'z' ? 'E' : 'S'), v = lengthwise(s) ? x : z, near = lengthwise(s) ? (s === 'N' ? z - rz : rz + d - z) : s === 'W' ? x - rx : rx + w - x, half = lengthwise(s) ? d / 2 : w / 2; return Math.abs(v - o.at) < o.w / 2 && near < half; })) return storey.ceiling;
      const tan = (side: Side): number => Math.tan((r.pitches?.[side] ?? r.pitch ?? 32) * Math.PI / 180), rise = { N: (z - rz) * tan('N'), S: (rz + d - z) * tan('S'), W: (x - rx) * tan('W'), E: (rx + w - x) * tan('E') };
      const up = r.type === 'flat' ? 0 : r.type === 'shed' ? rise[OPPOSITE[r.high ?? 'N']] : r.type === 'hip' ? Math.min(rise.N, rise.S, rise.W, rise.E) : r.ridge === 'z' ? Math.min(rise.W, rise.E) : Math.min(rise.N, rise.S);
      best = Math.min(best, r.y - storey.y + up);
    }
    return best === Infinity ? storey.ceiling : best;
  }

  /** The lot with level ground under every part of the lowest storeys that no pad of the design lies under: the walls stand on it, and the doors open onto it. Pads of the garden come last. */
  private dug(lot: HomeLook['lot']): HomeLook['lot'] {
    if (!lot.land) return lot;
    const pads = lot.land.pads ?? [], low = this.storeys.filter((s) => !s.look.over && !s.look.aloft && s.look.stands !== 'posts' && s.look.stands !== 'piles' && !carried({ site: this.site }, s.id)), bare = low.flatMap((s) => s.boxes.map((b) => ({ b, y: mm(s.y - GROUND) }))).filter(({ b }) => !pads.some((p) => inPad(p, (b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2)));
    return { ...lot, land: { ...lot.land, pads: [...bare.map(({ b, y }): Pad => ({ rect: rectOf({ x0: b.x0 - ROUND, z0: b.z0 - ROUND, x1: b.x1 + ROUND, z1: b.z1 + ROUND }), y, graded: true })), ...pads, ...this.pads] } };
  }

  /** The house file of this design. Whatever is wrong with it is said at once, all of it; with KIT_DRAFT=1 in the environment it is only noted, so that a draft can be looked at. */
  done(): Design {
    const { id, name, style, styleKey, people, lot, palette, lighting, facade, joinery, mouldings, rails, number, because, office } = this.look;
    if (!this.entry) this.problem('nobody can come in: frontDoor() is missing');
    if (!this.core && !this.hero) this.problem(`the Companion Core is missing: ${office ? 'coreRack()' : 'companionCore(), or core: true at a desk'}`);
    for (const { name: who, room } of people) if (room !== undefined && !this.storeys.some((s) => s.rooms.some((r) => r.name === room))) this.problem(`the room of ${who} is "${room}", and no room of the plan has that name`);
    // A thing that carries the id of a life is a place its stories can go to.
    for (const { rooms } of this.storeys) for (const room of rooms) for (const thing of room.things) { const named = thing.item.id; if (typeof named === 'string' && !this.places.some((p) => p.id === named)) room.place(named, thing); }
    check(this);
    if (office) checkOffice(this, office);
    for (const g of this.gardens) g.check();
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (this.problems.length > 0 && !env?.KIT_DRAFT) throw new Error(`${id} is not finished:\n- ${this.problems.join('\n- ')}`);
    const levels = this.storeys.map((s) => s.filed()), floor = this.storeys.reduce((n, s) => n + s.rooms.filter((r) => r.look.use !== 'garage' && r.look.use !== 'outdoor').reduce((m, r) => m + r.area, 0), 0);
    const spec = {
      id, name, author: office ? 'Companion Intelligence' : 'claude', ...(office && { use: 'office', office }), style, styleKey, asDrawn: true, defaults: 2, areaSqm: Math.round(floor), lot: this.dug(lot), palette: { ...palette, ...(palette.material === undefined && this.storeys[0]?.look.material && { material: this.storeys[0].look.material }) } as Palette, ...(lighting && { lighting }), ...(facade && { facade }), ...(joinery && { joinery }), ...(mouldings && { mouldings }), ...(rails && { rails }), ...(number !== undefined && { number }), ...(because && { because }), levels, roofs: this.roofs, features: this.features,
      entry: this.entry ?? { level: 'l1', side: 'S', at: 0 }, ...(this.hero && { hero: this.hero }), site: this.site, places: this.places, shots: [],
    } as unknown as HouseSpec;
    return { id, name, people, spec, places: this.places, problems: this.problems };
  }
}
/** Begins a home. */
export const home = (look: HomeLook): Home => new Home(look);
export type { Along };
export { outline, strip };

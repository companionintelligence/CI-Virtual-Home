import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomePlan, PlanItem, PlanRoom } from '../scene/plan';
import type { Place } from '../people/places';
import { useOf, type RoomUse } from '../people/Spots';

/** What people call the things of a home, and the names that the plans have for them: the usual one first. */
const CALLED: readonly (readonly [RegExp, RegExp])[] = [
  [/^(coffee-)?table$|(-|^)(dining|kitchen|meeting|garden|ramp)-table$/, /(dining|trestle|farmhouse|conference|meeting|oval|bistro|kitchen|umbrella)[a-z-]*-table$|^(patio-set|picnic-table|conference-table)$/],
  [/table$/, /-table$/], [/^(sofa|couch|settee)$|-sofa$/, /sofa|loveseat|sectional|settee|daybed/], [/chair$|^seat$/, /chair|stool|glider/], [/^stool$/, /stool/], [/bench$/, /bench/],
  [/^desk$|-desk$/, /desk$|^desk-set$|^core-desk$/], [/^(stove|hob|cooker)$/, /^range$|hob/], [/^(counter|worktop)$/, /^(counter-run|corner-run|kitchen-island|worktop|breakfast-bar|sink-run|kitchen-cart|reception-desk|cash-desk|drawer-bench|work-bench|workbench)$/], [/^(sink|basin|tap)$/, /sink/],
  [/^workbench$/, /^(work-bench|workbench|drawer-bench|potting-bench|worktable)$/], [/^fridge$/, /fridge/], [/^(shelf|shelves|bookcase)$|-shelf$/, /shelf|shelving|cube-storage|bookcase|crockery/], [/^(cupboard|cabinet|sideboard)$/, /cabinet|credenza|sideboard|dresser|armoire|wardrobe|tall/],
  [/^core$|companion-core/, /^(companion-core|core-kit)$/], [/^plants?$/, /palm|plant|monstera|fiddle|fern|lily|bird-of-paradise|calathea|herb|planter|orchid|jade/], [/^board$|whiteboard/, /board/], [/^(screen|tv|television)$/, /screen|tv|display|monitor/], [/^printer$/, /print|desk-device/], [/^lamp$/, /lamp/], [/^(oven)$/, /range|oven/],
];
/** A thing of the home that a scene speaks of. */
export interface Named { type: string; item: PlanItem | null; zone: number; room: PlanRoom; at: Vec3; /** Metres of it to the side, up and to the front. */ size: Vec3; turn: number; places: Place[]; /** It is not the very thing that was asked for. */ instead: boolean }

const middle = ({ box: { min, max } }: PlanRoom): Vec3 => [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2];
const area = ({ box: { min, max } }: PlanRoom): number => (max[0] - min[0]) * (max[2] - min[2]);
const parts = (name: string): string[] => name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !['the', 'room', 'and'].includes(w));
const USES: readonly RoomUse[] = ['kitchen', 'dining', 'living', 'work', 'hall', 'garden'];
/** Rooms that stand in for one a home does not have. */
const NEXT: Partial<Record<RoomUse, readonly RoomUse[]>> = { kitchen: ['dining', 'living'], dining: ['kitchen', 'living'], living: ['dining', 'work', 'kitchen', 'other'], work: ['living', 'dining', 'other', 'kitchen'], hall: ['living', 'dining', 'work'], garden: ['living', 'dining', 'kitchen'], other: ['living', 'work', 'dining', 'kitchen'] };

/** Finds what a scene names in whatever home it plays: by the id in the plan, by its name, by what it is for, and at last whatever comes closest. */
export class Names {
  constructor(private readonly plan: HomePlan, private readonly places: readonly Place[]) {}

  /** A room, and whether it is another than the one that was named. Nobody plays in a room where people keep to themselves. */
  room(name: string): { room: PlanRoom; instead: boolean } | null {
    const { rooms } = this.plan, open = rooms.filter((r) => !r.whose && this.places.some((p) => p.room === r.id && p.use !== 'core')), key = name.toLowerCase(), kind = (r: PlanRoom): RoomUse => useOf(r);
    const exact = open.find((r) => r.id === key || r.name.toLowerCase() === key) ?? open.find((r) => parts(key).length > 0 && parts(key).every((w) => parts(r.name).some((o) => o.startsWith(w))));
    if (exact) return { room: exact, instead: false };
    const use = USES.find((u) => u === key) ?? useOf({ name, indoor: true }), size = (list: PlanRoom[]): PlanRoom | undefined => list.sort((a, b) => this.worth(b) - this.worth(a))[0];
    const own = size(open.filter((r) => kind(r) === use));
    if (own) return { room: own, instead: key !== use && !parts(key).some((w) => parts(own.name).includes(w)) };
    for (const other of NEXT[use] ?? NEXT.other!) { const found = size(open.filter((r) => kind(r) === other)); if (found) return { room: found, instead: true }; }
    const any = size(open.filter((r) => r.indoor));
    return any ? { room: any, instead: true } : null;
  }
  /** A room to play in has seats and somewhere to stand. */
  private worth(r: PlanRoom): number { return area(r) + this.places.filter((p) => p.room === r.id && p.use === 'sit').length * 3 + (r.indoor ? 40 : 0); }

  /** A thing in this room, or else in the rest of the storey. */
  thing(name: string, room: PlanRoom, near: Readonly<Vec3> = middle(room)): Named | null {
    const { items, rooms } = this.plan, byId = new Map(rooms.map((r, zone) => [r.id, { r, zone }])), key = name.toLowerCase();
    if (/^windows?$/.test(key)) return this.window(room);
    const free = items.filter((i) => { const own = byId.get(i.zone)?.r; return own && !own.whose && this.places.some((p) => p.room === own.id); }), here = free.filter((i) => i.zone === room.id), level = free.filter((i) => i.zone !== room.id && byId.get(i.zone)!.r.level === room.level);
    const far = (i: PlanItem): number => Math.hypot(i.at[0] - near[0], i.at[2] - near[2]), nearest = (list: PlanItem[]): PlanItem | undefined => list.sort((a, b) => far(a) - far(b))[0], called = CALLED.filter(([word]) => word.test(key)).map(([, type]) => type);
    // The usual name goes before a rarer one.
    const like = (list: PlanItem[]): PlanItem | undefined => { for (const type of called) { const found = nearest(list.filter((i) => type.test(i.type))); if (found) return found; } return undefined; };
    const words = parts(key), alike = (list: PlanItem[]): PlanItem | undefined => nearest(list.filter((i) => words.some((w) => parts(i.type).includes(w))));
    const own = nearest(here.filter((i) => i.type === key)) ?? like(here), found = own ?? nearest(level.filter((i) => i.type === key)) ?? alike(here) ?? like(level) ?? null;
    return found && this.named(found, own === undefined || (found.type !== key && called.length === 0));
  }
  private named(item: PlanItem, instead: boolean): Named {
    const zone = this.plan.rooms.findIndex((r) => r.id === item.zone), room = this.plan.rooms[zone]!;
    return { type: item.type, item, zone, room, at: item.at, size: item.size, turn: item.turn, instead, places: this.places.filter((p) => p.room === item.zone && p.item === item.type && Math.hypot(p.at[0] - item.at[0], p.at[2] - item.at[2]) < Math.hypot(item.size[0], item.size[2]) / 2 + 0.9) };
  }
  private window(room: PlanRoom): Named | null {
    const place = this.places.find((p) => p.use === 'window' && p.room === room.id) ?? this.places.find((p) => p.use === 'window' && this.plan.rooms.find((r) => r.id === p.room)!.level === room.level);
    if (!place) return null;
    const zone = this.plan.rooms.findIndex((r) => r.id === place.room), a = place.turn * Math.PI / 180;
    return { type: 'window', item: null, zone, room: this.plan.rooms[zone]!, at: [place.at[0] + Math.sin(a) * 0.6, place.at[1] + 1.1, place.at[2] + Math.cos(a) * 0.6], size: [1, 0.8, 0.1], turn: place.turn, places: [place], instead: place.room !== room.id };
  }
  /** Tops in a room on which something can lie, those that one stands or sits at first. */
  tops(room: PlanRoom): Named[] {
    const { items } = this.plan;
    return items.filter((i) => i.zone === room.id && i.size[1] > 0.38 && i.size[1] < 1.2 && i.size[0] * i.size[2] > 0.2 && /table|desk|counter|worktop|island|bench|credenza|sideboard|dresser|sink-run|storage|bar$/.test(i.type) && !/chair|stool|lamp/.test(i.type)).map((i) => this.named(i, true)).sort((a, b) => Number(b.item!.size[1] > 0.6) - Number(a.item!.size[1] > 0.6) || b.size[0] * b.size[2] - a.size[0] * a.size[2]);
  }
}

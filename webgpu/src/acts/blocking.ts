import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomePlan, PlanRoom } from '../scene/plan';
import type { WalkSpace } from '../navigation/WalkSpace';
import { doorstep, flatsOf, type Place } from '../people/places';
import { restOf, sizeOf } from '../people/Props';
import type { Act, Answer, Doing, Like, Role, Scene, Step, Thing, Verb } from './act';
import { Names, type Named } from './names';

/** Where somebody is once he has got there: his feet and the way he faces, and the place of the home that it is, where it is one. */
export interface Mark { at: Vec3; yaw: number; place: Place | null; sits: boolean }
/** Where a thing lies, and from where it is read. */
export interface Rest { at: Vec3; yaw: number }
/** What eyes are on: somebody, a thing of the scene, or a place. */
export type Eyes = { who: string } | { thing: string } | { at: Vec3 } | null;
/** One thing that one of them does. */
export interface Move {
  who: string; does: Verb | 'speaks';
  /** Where it ends, when somebody goes somewhere for it. */ mark: Mark | null; /** Metres of the way there. */ way: number;
  /** Comes up here, out of sight; or is gone at the end of the way. */ enter?: Vec3; gone?: true;
  eyes: Eyes; thing?: string; with?: string; /** Where a hand goes. */ hand?: Vec3; rest?: Rest; /** The way a body turns for it. */ turn?: number; says?: Line;
  /** About how long it takes. */ seconds: number;
}
export interface Line { who: string; text: string; to: string | null; /** Heard from the next room: a child is never seen. */ unseen: boolean }
/** What happens at the same time: for each of those who do something, one move after the other. */
export type Cue = readonly { who: string; moves: Move[] }[];
export interface Ending { answer: string; outcome: string | null; cues: Cue[]; seconds: number }
/** A scene worked out for one home. */
export interface Blocked {
  scene: Scene; cast: Record<string, Role>; room: PlanRoom;
  start: Map<string, { mark: Mark | null; doing: Doing | null }>;
  things: Map<string, { thing: Thing; like: Like; rest: Rest | null; holder: string | null }>;
  cues: Cue[]; ask: string; endings: Ending[]; seconds: number;
  /** What this home could not give, and what was taken instead. */ notes: string[];
}
export interface Stage { plan: HomePlan; space: WalkSpace; places: readonly Place[]; /** Somebody who is in the home already, and is not to be stood in front of: a visitor in a headset. */ keep?: Vec3 | null }

/** Metres a second, and what turning and setting out take. */
const PACE = 1, SETS_OUT = 0.9, SITS = 2.4;
/** Metres between two who talk, between two who stand about, and that a hand reaches from the middle of its body, standing and leaning forward on a seat. */
const TALKS: readonly number[] = [1, 1.15, 0.88, 1.35, 1.6, 1.9, 2.3], APART = 0.68, REACH = 0.8, LEANS = 0.94, GIVES = 1.28;
/** Metres before the end of a way at which somebody comes up who was out of sight until then. */
const LONGEST = 6.5, SHORTEST = 3.6;
const lineTime = (text: string): number => Math.max(1.8, 0.9 + text.length * 0.054), heading = (from: Readonly<Vec3>, to: Readonly<Vec3>): number => Math.atan2(to[0] - from[0], to[2] - from[2]), flat = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => Math.hypot(a[0] - b[0], a[2] - b[2]), far = (a: Readonly<Vec3>, b: Readonly<Vec3>): number => flat(a, b) + Math.abs(a[1] - b[1]) * 3, wrap = (a: number): number => a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI;

interface Person { mark: Mark | null; holds: string | null; /** Behind which door he waits. */ behind: string | null }
interface World { persons: Map<string, Person>; things: Map<string, { rest: Rest | null; holder: string | null }> }
const copied = ({ persons, things }: World): World => ({ persons: new Map([...persons].map(([k, v]) => [k, { ...v }])), things: new Map([...things].map(([k, v]) => [k, { ...v }])) });
const boxOf = ({ at, size: [w, h, d], turn }: Named): Aabb => { const a = turn * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), x = (w * c + d * s) / 2, z = (w * s + d * c) / 2; return { min: [at[0] - x, at[1], at[2] - z], max: [at[0] + x, at[1] + h, at[2] + z] }; };

/** Works a scene out for a home: where everybody stands and sits, the ways between, what hands reach, and in which order. Plain numbers, so that it can be checked for all homes at once. */
export function block(act: Act, scene: Scene, stage: Stage): Blocked { return new Blocker(act, scene, stage).work(); }

/** Metres that somebody in a headset keeps from everybody's way, and from where he sees a scene best. */
const ASIDE = 1.15, VIEW = 2.4;
/** Where a visitor stands who sees a scene from within: beside all its ways and seats, with whoever is in it before him. He stays at `feet` where that will do. Null: there is no such place. */
export function audience({ room, start, cues, endings }: Blocked, { space }: Stage, feet: Vec3 | null): { at: Vec3; to: Vec3 } | null {
  const ways: Vec3[][] = [], marks: Mark[] = [], own = new Map<string, Mark[]>(), stands = (who: string, mark: Mark): void => { marks.push(mark); own.set(who, [...own.get(who) ?? [], mark]); };
  const follow = (list: readonly Cue[], places: Map<string, Mark | null>): void => {
    for (const { who, moves } of list.flat()) for (const { mark, enter, gone } of moves) {
      if (!mark) continue;
      const last = places.get(who), from = enter ?? last?.place?.approach ?? last?.at ?? null, to = mark.place?.approach ?? mark.at;
      ways.push(from ? space.path([...from], [...to]) ?? [from, to] : [to], [mark.at]);
      places.set(who, gone ? null : mark); if (!gone) stands(who, mark);
    }
  };
  const places = new Map([...start].map(([who, { mark }]) => [who, mark]));
  for (const [who, mark] of places) if (mark) { stands(who, mark); ways.push([mark.at]); }
  follow(cues, places);
  for (const e of endings) follow(e.cues, new Map(places));
  if (marks.length === 0) return null;
  const { min, max } = room.box, middle = (k: 0 | 1 | 2): number => marks.reduce((sum, m) => sum + m.at[k], 0) / marks.length, to: Vec3 = [middle(0), middle(1), middle(2)];
  const off = ([x, , z]: Vec3): number => Math.min(...ways.map((way) => Math.min(...way.map((p, i) => { const q = way[i + 1] ?? p, dx = q[0] - p[0], dz = q[2] - p[2], t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (z - p[2]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] + dx * t - x, p[2] + dz * t - z); }))));
  const sees = (at: Vec3): number => marks.filter((m) => { const eye: Vec3 = [at[0], at[1] + 1.6, at[2]], d: Vec3 = [m.at[0] - eye[0], m.at[1] + (m.sits ? 0.7 : 1.5) - eye[1], m.at[2] - eye[2]], l = Math.hypot(...d), hit = space.raycast(eye, [d[0] / l, d[1] / l, d[2] / l], l); return !hit || hit.distance > l - 0.35; }).length / marks.length;
  // How often the one who does it least turns his face to him, more or less: from behind a chair one hears a scene and does not see it.
  const shown = (at: Vec3, m: Mark): boolean => { const x = at[0] - m.at[0], z = at[2] - m.at[2]; return Math.sin(m.yaw) * x + Math.cos(m.yaw) * z > -0.1 * Math.hypot(x, z); }, faces = (at: Vec3): number => Math.min(...[...own.values()].map((list) => list.filter((m) => shown(at, m)).length / list.length));
  const inside = ([x, y, z]: Vec3): boolean => x > min[0] && x < max[0] && z > min[2] && z < max[2] && Math.abs(y - min[1]) < 0.8;
  if (feet && inside(feet) && off(feet) >= ASIDE && sees(feet) > 0.8 && faces(feet) >= 0.5) return { at: feet, to };
  let best: { at: Vec3; score: number } | null = null;
  for (let x = min[0] + 0.25; x < max[0]; x += 0.25) for (let z = min[2] + 0.25; z < max[2]; z += 0.25) {
    const y = space.floorBelow(x, z, min[1] + 0.5);
    if (y === null || !space.canStand(x, z, y) || space.blocked(x, z, y, 0.3)) continue;
    const at: Vec3 = [x, y, z], clear = off(at);
    if (clear < 0.85) continue;
    const score = Math.min(clear, ASIDE) * 3 + sees(at) * 2 + faces(at) * 1.5 - Math.abs(flat(at, to) - VIEW) * 0.3;
    if (!best || score > best.score) best = { at, score };
  }
  return best && { at: best.at, to };
}

class Blocker {
  private readonly names: Names;
  private readonly notes = new Set<string>();
  private readonly room: PlanRoom;
  private readonly door: Vec3;
  private readonly flats = new Map<object, Vec3[]>();
  /** Where things lie, once it is known who takes them. */
  private readonly rests = new Map<string, Rest>();
  private readonly gaps: readonly { at: Vec3; half: number }[];
  private world: World = { persons: new Map(), things: new Map() };
  private step = '';

  constructor(private readonly act: Act, private readonly scene: Scene, private readonly stage: Stage) {
    const { plan, space, places } = stage;
    this.names = new Names(plan, places);
    this.door = doorstep(plan, space) ?? [0, 0, 0];
    const room = this.names.room(scene.room);
    if (!room) throw new Error(`${act.place} has no room to play in`);
    if (room.instead) this.note(`there is no room "${scene.room}": it plays in ${room.room.name}`);
    this.room = room.room;
    this.gaps = plan.openings.filter((o) => o.halfWidth < 0.8).map((o) => ({ at: [o.center[0], o.center[1], o.center[2]], half: o.halfWidth }));
  }

  work(): Blocked {
    // Once to find out who takes which thing from where, and once more with everything lying there from the start.
    this.play();
    this.notes.clear();
    const { scene, act } = this, { room } = this;
    if (this.names.room(scene.room)!.instead) this.note(`there is no room "${scene.room}": it plays in ${room.name}`);
    const { start, things, cues, ask, endings } = this.play(), seconds = (list: Cue[]): number => list.reduce((sum, cue) => sum + Math.max(...cue.map(({ moves }) => moves.reduce((s, m) => s + m.seconds, 0))), 0);
    return { scene, cast: act.cast, room, start, things, cues, ask, endings: endings.map((e) => ({ ...e, seconds: seconds(e.cues) })), seconds: seconds(cues), notes: [...this.notes] };
  }

  private note(what: string): void { this.notes.add(`${this.step && `${this.step}: `}${what}`); }

  private play(): Pick<Blocked, 'start' | 'things' | 'cues' | 'ask'> & { endings: Omit<Ending, 'seconds'>[] } {
    const { scene, rests } = this, world = this.world = { persons: new Map(), things: new Map() } as World, start: Blocked['start'] = new Map();
    this.step = 'start';
    for (const who of Object.keys(scene.start)) world.persons.set(who, { mark: null, holds: null, behind: scene.start[who]!.behind ?? null });
    // Those who sit choose first, and lights hang beside whoever is there.
    const order = Object.entries(scene.start).sort(([a, x], [b, y]) => Number(!!this.act.cast[a]!.light) - Number(!!this.act.cast[b]!.light) || Number(!!y.sits) - Number(!!x.sits));
    for (const [who, { at, sits, doing }] of order) {
      const p = world.persons.get(who)!;
      if (at !== undefined) p.mark = this.light(who) ? this.hover(who, at) : sits ? this.seat(who, at) ?? this.at(who, at, doing ?? null) : this.at(who, at, doing ?? null);
      start.set(who, { mark: p.mark, doing: doing ?? null });
    }
    // Whoever is there at the start looks at the others, unless he is at work.
    for (const [who, { mark, doing }] of start) if (mark && !mark.sits && !mark.place?.hands && !doing) { const other = [...start].find(([o, s]) => o !== who && s.mark && !this.light(o)); if (other) mark.yaw = heading(mark.at, other[1].mark!.at); }
    for (const [id, thing] of Object.entries(scene.things ?? {})) {
      const holder = thing.with ?? null;
      world.things.set(id, { rest: holder ? null : rests.get(id) ?? null, holder });
      if (holder) world.persons.get(holder)!.holds = id;
    }
    const things: Blocked['things'] = new Map(), cues: Cue[] = [], endings: Omit<Ending, 'seconds'>[] = [];
    let ask = '';
    scene.steps.forEach((step, i) => {
      if (step.answers) {
        ask = step.ask!;
        for (const answer of step.answers) { const before = copied(world); this.world = before; endings.push(this.ending(answer)); }
        this.world = world;
      } else { this.step = `step ${i + 1}`; cues.push(...this.cuesOf(step)); }
    });
    for (const [id, thing] of Object.entries(scene.things ?? {})) {
      if (!thing.with && !rests.has(id)) { const rest = this.lay(id, this.top(thing.on!), null); if (rest) rests.set(id, rest); }
      things.set(id, { thing, like: thing.like as Like, rest: thing.with ? null : rests.get(id) ?? null, holder: thing.with ?? null });
    }
    return { start, things, cues, ask, endings };
  }
  private ending({ answer, steps, outcome }: Answer): Omit<Ending, 'seconds'> { return { answer, outcome: outcome ?? null, cues: steps.flatMap((s, i) => { this.step = `"${answer}", step ${i + 1}`; return this.cuesOf(s); }) }; }

  // ---- steps ----

  private cuesOf(step: Step): Cue[] {
    if (step.wait) return [[{ who: '', moves: [{ who: '', does: 'waits', mark: null, way: 0, eyes: null, seconds: step.wait }] }]];
    const before = new Map([...this.world.persons].map(([who, { mark }]) => [who, mark])), cue = (step.together ?? [step]).map((s) => ({ who: s.who!, moves: this.moves(s) }));
    return [[...cue, ...this.beside(before, cue.map((t) => t.who))]];
  }

  /** A light keeps beside its person, wherever that one goes. */
  private beside(before: ReadonlyMap<string, Mark | null>, busy: readonly string[]): { who: string; moves: Move[] }[] {
    return [...this.world.persons].flatMap(([who, p]) => {
      const own = this.act.cast[who]!.light, from = p.mark, now = own && this.world.persons.get(own)?.mark;
      if (!own || !from || !now || busy.includes(who) || before.get(own) === now) return [];
      const mark = this.hover(who, own), way = flat(from.at, mark.at);
      p.mark = mark;
      return [{ who, moves: [{ who, does: 'goes to' as const, mark, way, eyes: null, seconds: 1 + way / 1.2 }] }];
    });
  }
  private light(who: string): boolean { return this.act.cast[who]?.light !== undefined; }
  private person(who: string): Person { return this.world.persons.get(who)!; }

  /** What a step comes to: some moves, the last one with the words. */
  private moves(step: Step): Move[] {
    const { who, does, says } = step, role = this.act.cast[who!]!, line: Line | null = says === undefined ? null : { who: who!, text: says, to: step.to && this.act.cast[step.to] ? step.to : this.listener(who!), unseen: role.child === true };
    const speak = (): Move => { const to = line!.to && this.world.persons.get(line!.to)?.mark ? line!.to : null, own = this.world.persons.get(who!)?.mark; return { who: who!, does: 'speaks', mark: null, way: 0, eyes: to ? { who: to } : null, says: line!, seconds: lineTime(line!.text), ...(to && own && !own.sits && { turn: heading(own.at, this.person(to).mark!.at) }) }; };
    if (!does || line?.unseen) return line ? [speak()] : [];
    const p = this.person(who!), moves = p.mark || does === 'comes in' ? this.does(who!, does, step, p) : (this.note(`${who} is not there and does nothing`), []);
    if (!line) return moves;
    // Said while it is done, unless it is a short thing with the hands.
    const last = moves.at(-1);
    if (last && (last.way > 0 || last.seconds < 2.2) && !['hands over', 'picks up', 'puts down', 'sits down', 'stands up'].includes(does)) { last.says = line; last.seconds = Math.max(last.seconds, lineTime(line.text) + (last.way > 1.6 ? last.seconds - 1.6 : 0)); } else moves.push(speak());
    return moves;
  }
  /** Whom somebody talks to when nobody is named: the one closest by. */
  private listener(who: string): string | null {
    const own = this.world.persons.get(who)?.mark;
    return [...this.world.persons].filter(([o, p]) => o !== who && p.mark && !this.light(o)).sort(([, a], [, b]) => (own ? flat(a.mark!.at, own.at) - flat(b.mark!.at, own.at) : 0))[0]?.[0] ?? null;
  }

  private does(who: string, does: Verb, step: Step, p: Person): Move[] {
    const plain = (more: Partial<Move> = {}): Move => ({ who, does, mark: null, way: 0, eyes: null, seconds: 1.2, ...more });
    if (this.light(who)) {
      if (does === 'comes in' || does === 'goes to') { const from = p.mark?.at ?? this.hoverNear(this.act.cast[who]!.light!), mark = this.hover(who, step.to ?? this.act.cast[who]!.light!); p.mark = mark; return [plain({ mark, way: flat(from, mark.at), eyes: null, seconds: 1 + flat(from, mark.at) / 1.4, ...(does === 'comes in' && { enter: from }) })]; }
      if (does === 'leaves') { p.mark = null; return [plain({ gone: true, seconds: 0.8 })]; }
      return [plain({ eyes: step.at ? this.eyes(step.at) : null })];
    }
    switch (does) {
      case 'comes in': {
        const from = this.behind(step.from ?? p.behind ?? 'front door'), mark = step.to ? this.toward(who, step.to, from) : this.near(who, null, from) ?? this.at(who, this.room.id, null, from), way = this.route(from, mark), enter = this.unseen(way);
        p.mark = mark; p.behind = null;
        const long = this.length(enter.way);
        return [plain({ mark, way: long, enter: enter.at, eyes: this.other(who), seconds: SETS_OUT + long / PACE })];
      }
      case 'goes to': return this.go(who, p, this.toward(who, step.to!), does, this.eyes(step.to!));
      case 'sits down': {
        const mark = this.seat(who, step.at!);
        if (!mark) { this.note(`no seat at "${step.at}": ${who} stands there`); return this.go(who, p, this.toward(who, step.at!), 'goes to', null); }
        if (p.mark?.place === mark.place) return [];
        if (mark.place!.tucked) this.note(`${mark.place!.item} is drawn up to a table: ${who} fades out and comes up on it`);
        const [walk] = this.go(who, p, mark, does, null);
        return [{ ...walk!, seconds: walk!.seconds + SITS }];
      }
      case 'stands up': { if (!p.mark!.sits) return []; const { place } = p.mark!, mark: Mark = { at: place!.approach, yaw: p.mark!.yaw, place: null, sits: false }; p.mark = mark; return [plain({ mark, way: 0.01, seconds: SITS })]; }
      case 'looks at': return [this.turned(who, plain({ eyes: this.eyes(step.at!), seconds: 1.1 }), 0.9)];
      case 'points at': return [this.turned(who, plain({ eyes: this.eyes(step.at!), seconds: 1.8 }), 0.5)];
      case 'picks up': return this.pick(who, p, step.what!);
      case 'puts down': return this.put(who, p, step.what!, step.at);
      case 'hands over': return this.give(who, p, step.what!, step.to!);
      case 'shows': {
        const moves = p.holds === step.what ? [] : this.pick(who, p, step.what!), to = this.person(step.to!).mark;
        if (to && flat(p.mark!.at, to.at) > 2.1 && !p.mark!.sits) moves.push(...this.go(who, p, this.near(who, step.to!) ?? p.mark!, 'goes to', { who: step.to! }));
        return [...moves, plain({ thing: step.what!, with: step.to!, eyes: { thing: step.what! }, seconds: 1.8, ...(to && !p.mark!.sits && { turn: this.shared(p.mark!, to) }) })];
      }
      case 'opens': {
        const named = this.find(step.at!, p.mark!.at);
        if (!named) return [plain()];
        const moves = this.within(p.mark!, named) ? [] : this.go(who, p, this.by(who, named), 'goes to', { at: this.middle(named) }), box = boxOf(named), from = p.mark!.at;
        const hand: Vec3 = [Math.min(box.max[0], Math.max(box.min[0], from[0])), Math.min(box.max[1] - 0.05, Math.max(box.min[1] + 0.04, from[1] + 1.02)), Math.min(box.max[2], Math.max(box.min[2], from[2]))];
        return [...moves, plain({ hand, eyes: { at: hand }, turn: heading(from, this.middle(named)), seconds: 1.4 })];
      }
      case 'types': {
        // Whoever has a tablet or a phone in hand writes on it where they are, and does not get up to look for keys.
        const held = p.holds && !step.at ? this.scene.things?.[p.holds]?.like : null;
        return held === 'tablet' || held === 'phone' ? [plain({ eyes: { thing: p.holds! }, thing: p.holds!, seconds: 3 })] : this.handwork(who, p, does, step.at ?? 'desk', 'desk');
      }
      case 'stirs': return this.handwork(who, p, does, step.at ?? 'stove', 'stove');
      case 'waters': return this.handwork(who, p, does, step.at!, 'plant');
      case 'leaves': {
        const from = p.mark!, start = from.place?.approach ?? from.at, path = this.stage.space.path(start, this.behind(step.to ?? 'front door')) ?? [start, start], way = Math.min(LONGEST - 1, this.length(path));
        p.mark = null;
        return [plain({ mark: { at: this.cut(path, LONGEST - 1), yaw: 0, place: null, sits: false }, way, gone: true, seconds: SETS_OUT + way / PACE + (from.sits ? SITS : 0) })];
      }
      case 'nods': case 'shakes head': return [plain({ eyes: this.other(who), seconds: 1 })];
      case 'waves': return [this.turned(who, plain({ eyes: this.other(who), seconds: 2 }), 0.7)];
      case 'reads': return [plain({ eyes: p.holds ? { thing: p.holds } : null, seconds: 2.4, ...(p.holds && { thing: p.holds }) })];
      default: return [plain({ seconds: does === 'drinks' ? 2.6 : 1.5 })];
    }
  }

  private go(who: string, p: Person, mark: Mark, does: Verb, eyes: Eyes): Move[] {
    const from = p.mark!, start = from.place?.approach ?? from.at, way = this.length(this.route(start, mark));
    p.mark = mark;
    return [{ who, does, mark, way: Math.max(0.01, way), eyes, seconds: SETS_OUT + way / PACE + (from.sits ? SITS : 0) }];
  }
  /** Turns the body when its eyes would not get there. */
  private turned(who: string, move: Move, most: number): Move {
    const own = this.person(who).mark!, at = this.placeOf(move.eyes);
    if (own.sits || !at || flat(own.at, at) < 0.2) return move;
    const yaw = heading(own.at, at);
    if (Math.abs(wrap(yaw - own.yaw)) < most) return move;
    own.yaw = yaw;
    return { ...move, turn: yaw };
  }
  private handwork(who: string, p: Person, does: Verb, name: string, use: Place['use']): Move[] {
    const { places } = this.stage, own = p.mark!, here = own.place?.hands ? own : null, plain: Move = { who, does, mark: null, way: 0, eyes: null, seconds: 3 };
    if (here && (does !== 'waters' || own.place!.use === 'plant')) return [plain];
    const named = this.find(name, own.at), near = (list: readonly Place[]): Place | undefined => [...list].filter((q) => this.free(who, q.at)).sort((a, b) => far(a.at, own.at) - far(b.at, own.at))[0];
    const place = near((named?.places ?? []).filter((q) => q.hands)) ?? near(places.filter((q) => q.use === use && q.hands && q.room === this.room.id)) ?? near(places.filter((q) => q.hands && q.room === this.room.id && q.use !== 'core' && q.use !== 'sit'));
    if (!place) { this.note(`nothing here to do "${does}" at: ${who} waits`); return [{ ...plain, does: 'waits', seconds: 1 }]; }
    if (named && !named.places.includes(place)) this.note(`"${name}" is not to be worked at: ${who} does it at ${place.item}`);
    return [...this.go(who, p, this.markOf(place), 'goes to', { at: place.hands! }), plain];
  }

  private pick(who: string, p: Person, id: string): Move[] {
    const thing = this.world.things.get(id)!;
    if (thing.holder === who) return [];
    if (thing.holder) { this.note(`${id} is in ${thing.holder}'s hands: it is handed over`); return this.give(thing.holder, this.person(thing.holder), id, who); }
    if (p.holds) { this.note(`${who} has ${p.holds} in hand already`); return []; }
    const moves: Move[] = [], known = thing.rest ?? this.rests.get(id) ?? null, spec = this.scene.things![id]!;
    let rest = known;
    const reach = p.mark!.sits ? LEANS : REACH;
    if (!rest || flat(rest.at, p.mark!.at) > reach || Math.abs(rest.at[1] - p.mark!.at[1]) > 1.6) {
      const top = known ? null : this.top(spec.on!, p.mark!.at), here = top && this.lay(id, top, p.mark!);
      if (here && flat(here.at, p.mark!.at) <= reach) rest = here;
      else if (known) { moves.push(...this.go(who, p, this.reaching(who, known.at), 'goes to', { thing: id })); }
      else if (top) { moves.push(...this.go(who, p, this.by(who, top), 'goes to', { thing: id })); rest = this.lay(id, top, p.mark!); }
    }
    if (!rest) { this.note(`nothing here for ${id} to lie on: ${who} has it in hand`); rest = { at: [p.mark!.at[0], p.mark!.at[1] + 0.9, p.mark!.at[2]], yaw: 0 }; }
    if (flat(rest.at, p.mark!.at) > REACH + 0.12) this.note(`${id} is ${flat(rest.at, p.mark!.at).toFixed(1)} m away from ${who}`);
    if (!this.rests.has(id)) this.rests.set(id, rest);
    thing.holder = who; thing.rest = null; p.holds = id;
    return [...moves, { who, does: 'picks up', mark: null, way: 0, eyes: { thing: id }, thing: id, hand: rest.at, seconds: 1.4, ...(!p.mark!.sits && { turn: heading(p.mark!.at, rest.at) }) }];
  }
  private put(who: string, p: Person, id: string, on: string | undefined): Move[] {
    const thing = this.world.things.get(id)!, spec = this.scene.things![id]!;
    if (thing.holder !== who) { this.note(`${who} does not have ${id}`); return []; }
    const moves: Move[] = [];
    let rest: Rest | null = null;
    const wanted = on ?? spec.on, near = wanted ? this.top(wanted, p.mark!.at) : null, tops = [...(near ? [near] : []), ...(on ? [] : this.names.tops(this.room))];
    for (const top of tops) { const at = this.lay(id, top, p.mark!); if (at && flat(at.at, p.mark!.at) <= (p.mark!.sits ? LEANS : REACH)) { rest = at; break; } }
    // Nobody gets up from a seat only to lay something down.
    if (!rest && p.mark!.sits && !on) { this.note(`nothing within reach to put ${id} on: ${who} keeps it`); return []; }
    if (!rest && tops[0]) { moves.push(...this.go(who, p, this.by(who, tops[0]), 'goes to', null)); rest = this.lay(id, tops[0], p.mark!); }
    if (!rest) { this.note(`nothing here to put ${id} on: ${who} keeps it`); return moves; }
    thing.holder = null; thing.rest = rest; p.holds = null;
    return [...moves, { who, does: 'puts down', mark: null, way: 0, eyes: { at: rest.at }, thing: id, hand: rest.at, rest, seconds: 1.4, ...(!p.mark!.sits && { turn: heading(p.mark!.at, rest.at) }) }];
  }
  private give(who: string, p: Person, id: string, to: string): Move[] {
    const moves = p.holds === id ? [] : this.pick(who, p, id), other = this.person(to);
    if (!other?.mark) { this.note(`${to} is not there to take ${id}`); return moves; }
    if (other.holds) { this.note(`${to} has ${other.holds} in hand already and lays it down`); moves.push(...this.put(to, other, other.holds, undefined)); }
    const apart = (): number => flat(p.mark!.at, other.mark!.at);
    if (apart() > GIVES || apart() < 0.5) {
      const seats = p.mark!.sits && other.mark.sits;
      if (seats && apart() < 1.75) { /* Across a table both lean over. */ } else if (!p.mark!.sits || other.mark.sits) { const mark = this.near(who, to); if (mark) moves.push(...this.go(who, p, mark, 'goes to', { who: to })); } else { const mark = this.near(to, who); if (mark) moves.push(...this.go(to, other, mark, 'goes to', { who })); }
      if (apart() > 1.75) this.note(`${who} and ${to} are ${apart().toFixed(1)} m apart when ${id} is handed over`);
    }
    const a = p.mark!, b = other.mark, sits = Number(a.sits) + Number(b.sits), hand: Vec3 = [(a.at[0] + b.at[0]) / 2, (this.floor(a) + this.floor(b)) / 2 + (sits === 2 ? 0.86 : sits === 1 ? 0.98 : 1.1), (a.at[2] + b.at[2]) / 2];
    this.world.things.get(id)!.holder = to; p.holds = null; other.holds = id;
    if (!a.sits) a.yaw = heading(a.at, b.at); if (!b.sits) b.yaw = heading(b.at, a.at);
    return [...moves, { who, does: 'hands over', mark: null, way: 0, eyes: { thing: id }, thing: id, with: to, hand, seconds: 1.9, turn: a.yaw }];
  }

  // ---- marks ----

  private floor({ at, place }: Mark): number { return place?.approach[1] ?? at[1]; }
  private markOf(place: Place): Mark { return { at: place.at, yaw: place.turn * Math.PI / 180, place, sits: place.kind === 'seat' }; }
  private middle({ at, size }: Named): Vec3 { return [at[0], at[1] + size[1] * 0.75, at[2]]; }
  private free(who: string, at: Readonly<Vec3>, least = APART): boolean {
    const { keep } = this.stage;
    return ![...this.world.persons].some(([o, p]) => o !== who && !this.light(o) && p.mark && flat(p.mark.at, at) < least && Math.abs(p.mark.at[1] - at[1]) < 1.4) && !(keep && flat(keep, at) < 1.1 && Math.abs(keep[1] - at[1]) < 1.4);
  }
  private find(name: string, near?: Readonly<Vec3>): Named | null {
    const found = this.names.thing(name, this.room, near);
    if (!found) this.note(`there is no "${name}"`); else if (found.instead) this.note(`there is no "${name}": ${found.type} in ${found.room.name} is taken`);
    return found;
  }
  /** Where eyes go for a name: somebody, a thing of the scene, or something of the home. */
  private eyes(name: string): Eyes {
    if (this.world.persons.has(name)) return { who: name };
    if (this.scene.things?.[name]) return { thing: name };
    const named = this.names.thing(name, this.room);
    return named ? { at: this.middle(named) } : null;
  }
  private placeOf(eyes: Eyes): Vec3 | null { return !eyes ? null : 'at' in eyes ? eyes.at : 'who' in eyes ? this.world.persons.get(eyes.who)?.mark?.at ?? null : this.world.things.get(eyes.thing)?.rest?.at ?? this.world.persons.get(this.world.things.get(eyes.thing)?.holder ?? '')?.mark?.at ?? this.rests.get(eyes.thing)?.at ?? null; }
  private other(who: string): Eyes { const o = this.listener(who); return o ? { who: o } : null; }

  /** Where somebody ends who goes to a person, a thing or a room. */
  private toward(who: string, name: string, from?: Vec3): Mark {
    if (this.world.persons.has(name) && this.person(name).mark) { const mark = this.near(who, name, from); return mark ?? (this.note(`no room beside ${name}`), this.at(who, this.room.id, null, from)); }
    const thing = this.scene.things?.[name];
    if (thing) { const rest = this.world.things.get(name)?.rest; if (rest) return this.reaching(who, rest.at, from); const top = thing.on ? this.top(thing.on) : null; if (top) return this.by(who, top, from); }
    return this.at(who, name, null, from);
  }
  /** At a thing or in a room, on one's feet. */
  private at(who: string, name: string, doing: Doing | null, from?: Vec3): Mark {
    const { places } = this.stage, room = this.exactly(name);
    if (!room) {
      const named = this.find(name, from);
      if (named) return this.by(who, named, from);
    }
    const inside = room ?? this.room, use = doing === 'stirs' ? 'stove' : doing === 'types' ? 'desk' : doing === 'waters' ? 'plant' : null, own = places.filter((p) => p.room === inside.id && p.kind === 'stand' && p.use !== 'core' && this.free(who, p.at)), place = own.find((p) => p.use === use) ?? (this.world.persons.size > 1 ? null : own.find((p) => p.use === 'open'));
    if (place) return this.markOf(place);
    const { min, max } = inside.box, others = [...this.world.persons].filter(([o, p]) => o !== who && p.mark && !this.light(o)), beside = others.length > 0 && inside === this.room ? this.near(who, others[0]![0], from) : null;
    return beside ?? this.stand(who, { min: [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2], max: [(min[0] + max[0]) / 2, min[1], (min[2] + max[2]) / 2] }, [0, 0.4, 0.8, 1.3, 1.9], null, from) ?? (own[0] ? this.markOf(own[0]) : this.anywhere(who));
  }
  private exactly(name: string): PlanRoom | null {
    const { rooms } = this.stage.plan, key = name.toLowerCase(), kinds = ['kitchen', 'dining', 'living', 'work', 'hall', 'garden'];
    return key === this.scene.room.toLowerCase() || key === 'room' ? this.room : rooms.find((r) => r.id === key || r.name.toLowerCase() === key) ?? (kinds.includes(key) ? this.names.room(key)?.room ?? null : null);
  }
  private anywhere(who: string): Mark { const p = this.stage.places.find((q) => q.kind === 'stand' && this.free(who, q.at)) ?? this.stage.places[0]!; this.note(`no place left for ${who}`); return this.markOf(p); }
  /** At a thing: where its hands belong, or beside it. */
  private by(who: string, named: Named, from: Readonly<Vec3> = this.world.persons.get(who)?.mark?.at ?? this.door): Mark {
    const own = named.places.filter((p) => p.kind === 'stand' && this.free(who, p.at)).sort((a, b) => far(a.at, from) - far(b.at, from))[0];
    if (own) return this.markOf(own);
    const mark = this.stand(who, boxOf(named), [0.32, 0.42, 0.55, 0.75, 1], this.middle(named), [...from] as Vec3);
    if (mark) return mark;
    this.note(`nobody gets to ${named.type}`);
    return this.stand(who, boxOf(named), [1.4, 1.9, 2.6], this.middle(named), [...from] as Vec3) ?? this.anywhere(who);
  }
  /** So close to a point that a hand gets there. */
  private reaching(who: string, at: Vec3, from?: Vec3): Mark { return this.stand(who, { min: at, max: at }, [0.46, 0.56, 0.66, 0.76], at, from) ?? this.stand(who, { min: at, max: at }, [0.9, 1.1], at, from) ?? this.anywhere(who); }
  /** Before somebody, to talk; with nobody named, near those who are there. */
  private near(who: string, whom: string | null, from?: Vec3): Mark | null {
    const target = whom ?? [...this.world.persons].find(([o, p]) => o !== who && p.mark && !this.light(o))?.[0], mark = target ? this.person(target).mark : null;
    if (!mark) return null;
    const { at } = mark, base: Vec3 = [at[0], this.floor(mark), at[2]];
    return this.stand(who, { min: base, max: base }, TALKS, base, from, { yaw: mark.yaw, most: mark.sits ? 2.2 : 1.7 });
  }

  /** The best free place around something, that one can walk to and from which it is seen. */
  private stand(who: string, { min, max }: Aabb, away: readonly number[], face: Vec3 | null, from: Vec3 = this.world.persons.get(who)?.mark?.place?.approach ?? this.world.persons.get(who)?.mark?.at ?? this.door, front?: { yaw: number; most: number }): Mark | null {
    const { space } = this.stage, others = [...this.world.persons].filter(([o, p]) => o !== who && p.mark && !this.light(o)).map(([, p]) => p.mark!.at), found: { at: Vec3; score: number }[] = [], cx = (min[0] + max[0]) / 2, cz = (min[2] + max[2]) / 2, { box } = this.room;
    away.forEach((d, order) => {
      const w = (max[0] - min[0]) / 2 + d, h = (max[2] - min[2]) / 2 + d, n = Math.max(12, Math.ceil((w + h) * 4 / 0.3));
      for (let i = 0; i < n; i++) {
        // Around a rectangle, or in a ring around a point.
        const a = i / n * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a), k = max[0] - min[0] < 0.1 && max[2] - min[2] < 0.1 ? 1 : Math.min(1 / Math.max(Math.abs(s) * h / w, Math.abs(c), 1e-6) * h / h, 1 / Math.max(Math.abs(s), 1e-6)) , x = cx + (k === 1 && w === h ? s * w : Math.max(-w, Math.min(w, s * k * w))), z = cz + (k === 1 && w === h ? c * h : Math.max(-h, Math.min(h, c * k * h)));
        const y = space.floorAt(x, z, this.floorNear(min[1], x, z));
        if (y === null || space.blocked(x, z, y, 0.24) || !this.free(who, [x, y, z])) continue;
        if (this.gaps.some((g) => Math.hypot(g.at[0] - x, g.at[2] - z) < g.half + 0.4 && Math.abs(g.at[1] - y) < 2.4)) continue;
        const aside = front ? Math.abs(wrap(Math.atan2(x - cx, z - cz) - front.yaw)) : 0;
        if (front && aside > front.most) continue;
        const inside = x > box.min[0] && x < box.max[0] && z > box.min[2] && z < box.max[2];
        const score = order * 0.35 + Math.hypot(x - from[0], z - from[2]) * 0.06 + aside * 0.3 + (inside ? 0 : 1.6) + Math.max(0, Math.min(...others.map((o) => Math.hypot(o[0] - x, o[2] - z)), 99) - 1.5) * (others.length ? 0.3 : 0);
        found.push({ at: [x, y, z], score });
      }
    });
    const nobody = (at: Vec3): boolean => this.passes([...from], at, who);
    for (const strict of [true, false]) for (const { at } of found.sort((a, b) => a.score - b.score).slice(0, 40)) {
      if (strict && !nobody(at)) continue;
      if (face) { const eye: Vec3 = [at[0], at[1] + 1.45, at[2]], to: Vec3 = [face[0] - eye[0], Math.max(face[1], at[1] + 1.1) - eye[1], face[2] - eye[2]], l = Math.hypot(...to), hit = l > 0.3 ? space.raycast(eye, [to[0] / l, to[1] / l, to[2] / l], l) : null; if (hit && l - hit.distance > 0.45 + Math.hypot(max[0] - min[0], max[2] - min[2]) / 2) continue; }
      const near = space.landing(at, 0.4);
      if (near && Math.abs(near[1] - at[1]) < 0.25 && space.path([...from], near)) return { at, yaw: face && flat(at, face) > 0.05 ? heading(at, face) : 0, place: null, sits: false };
    }
    return null;
  }
  /** Whether a way leads past everybody who is there: there is no room to go round somebody in a narrow one. */
  private passes(from: Vec3, to: Vec3, who: string): boolean {
    const way = this.stage.space.path(from, to), near = [...this.world.persons].flatMap(([o, { mark }]) => (o !== who && mark && !this.light(o) ? [{ at: mark.place?.approach && mark.sits ? mark.place.approach : mark.at, least: mark.sits ? 0.4 : 0.64 }] : []));
    return way !== null && way.every((a, i) => { const b = way[i + 1] ?? a, dx = b[0] - a[0], dz = b[2] - a[2]; return near.every(({ at, least }) => { const t = Math.min(1, Math.max(0, ((at[0] - a[0]) * dx + (at[2] - a[2]) * dz) / (dx * dx + dz * dz || 1))); return Math.abs(a[1] - at[1]) > 1.4 || Math.hypot(a[0] + dx * t - at[0], a[2] + dz * t - at[2]) >= least; }); });
  }
  private floorNear(y: number, x: number, z: number): number { return this.stage.space.floorBelow(x, z, y + 0.4) ?? y; }

  private seat(who: string, name: string): Mark | null {
    const { places } = this.stage, named = this.exactly(name) ? null : this.names.thing(name, this.room), from = this.world.persons.get(who)?.mark?.at ?? this.door, own = this.world.persons.get(who)?.mark?.place, others = [...this.world.persons].filter(([o, p]) => o !== who && p.mark && !this.light(o)).map(([, p]) => p.mark!);
    const near = (p: Place): number => (named ? Math.max(0, Math.abs(p.at[0] - named.at[0]) - named.size[0] / 2, Math.abs(p.at[2] - named.at[2]) - named.size[2] / 2) : 0), free = places.filter((p) => p.use === 'sit' && (this.free(who, p.at, 0.5) || p === own));
    // Close to whoever sits there already, but not in his lap; and rather one that is walked to.
    const worth = (p: Place): number => others.reduce((sum, m) => sum + Math.abs(flat(m.at, p.at) - (m.sits ? 1.1 : 1.5)) * 0.8, 0) + flat(p.at, from) * 0.05 + (p.tucked ? 0.5 : 0) + (p.room === this.room.id ? 0 : 4), best = (list: Place[]): Place | undefined => list.sort((a, b) => worth(a) - worth(b))[0];
    const at = named && (best(free.filter((p) => named.places.includes(p))) ?? best(free.filter((p) => p.room === named.room.id && near(p) < 1.15 && Math.abs(p.at[1] - named.at[1]) < 1.2)));
    if (named?.instead) this.note(`there is no "${name}": ${named.type} in ${named.room.name} is taken`);
    if (at) return this.markOf(at);
    const any = best(free.filter((p) => p.room === this.room.id));
    if (!any) return null;
    if (!this.exactly(name)) this.note(`no free seat at "${name}": ${who} takes ${any.item}`);
    return this.markOf(any);
  }

  // ---- lights ----

  private hoverNear(who: string): Vec3 { const m = this.world.persons.get(who)?.mark; if (!m) { const { min, max } = this.room.box; return [(min[0] + max[0]) / 2, min[1] + 1.5, (min[2] + max[2]) / 2]; } const a = m.yaw + 0.95, y = this.floor(m); return [m.at[0] + Math.sin(a) * 0.62, y + (m.sits ? 1.22 : 1.5), m.at[2] + Math.cos(a) * 0.62]; }
  private hover(_who: string, name: string): Mark {
    if (this.world.persons.has(name)) return { at: this.hoverNear(name), yaw: 0, place: null, sits: false };
    const rest = this.world.things.get(name)?.rest ?? this.rests.get(name), named = rest ? null : this.names.thing(name, this.room), at: Vec3 = rest ? [rest.at[0], rest.at[1] + 0.38, rest.at[2]] : named ? [named.at[0], named.at[1] + named.size[1] + 0.3, named.at[2]] : this.hoverNear(this.act.cast[_who]!.light!);
    return { at: [at[0], Math.min(at[1], this.room.box.min[1] + 1.75), at[2]], yaw: 0, place: null, sits: false };
  }

  // ---- ways ----

  private behind(name: string): Vec3 {
    if (/front|street|outside|door/.test(name)) return this.door;
    const room = this.exactly(name) ?? this.names.room(name)?.room, open = room && this.stage.places.find((p) => p.room === room.id && p.use === 'open');
    if (!open || room === this.room) { if (!/next|other/.test(name)) this.note(`there is no other room "${name}": the way is by the front door`); return this.door; }
    return open.at;
  }
  private route(from: Vec3, mark: Mark): Vec3[] { return this.stage.space.path(from, mark.place?.approach ?? mark.at) ?? (this.note('there is no way: the place is taken at once'), [from, mark.at]); }
  private length(way: readonly Vec3[]): number { return way.reduce((sum, p, i) => (i ? sum + flat(p, way[i - 1]!) : 0), 0); }
  /** The last so many metres of a way, begun outside the room where that is possible. */
  private along(way: Vec3[], most: number): { at: Vec3; way: Vec3[] } {
    let rest = most;
    for (let i = way.length - 1; i > 0; i--) { const l = flat(way[i]!, way[i - 1]!); if (l >= rest) { const t = rest / l, at: Vec3 = [0, 1, 2].map((k) => way[i]![k]! + (way[i - 1]![k]! - way[i]![k]!) * t) as unknown as Vec3; return { at: this.stage.space.landing(at, 0.6) ?? at, way: [at, ...way.slice(i)] }; } rest -= l; }
    return { at: way[0]!, way };
  }
  /** The end of a way, as short as it can be with its beginning outside the room: nobody waits long for somebody who comes in. */
  private unseen(way: Vec3[]): { at: Vec3; way: Vec3[] } {
    const { min, max } = this.room.box;
    for (let most = SHORTEST; most < LONGEST; most += 0.4) { const own = this.along(way, most), [x, y, z] = own.at; if (x < min[0] || x > max[0] || z < min[2] || z > max[2] || Math.abs(y - min[1]) > 1.5) return own; }
    return this.along(way, LONGEST);
  }
  private cut(way: readonly Vec3[], most: number): Vec3 { return this.along([...way].reverse(), most).at; }

  // ---- things ----

  private within({ at }: Mark, named: Named): boolean { const { min, max } = boxOf(named); return Math.max(min[0] - at[0], at[0] - max[0], min[2] - at[2], at[2] - max[2]) < 0.62; }
  /** Something to lay a thing on. */
  private top(name: string, near?: Readonly<Vec3>): Named | null {
    const named = this.names.thing(name, this.room, near);
    if (named?.item && this.flat(named).length > 0) { if (named.instead) this.note(`there is no "${name}": ${named.type} in ${named.room.name} is taken`); return named; }
    const other = this.names.tops(this.room).find((t) => this.flat(t).length > 0) ?? null;
    this.note(other ? `nothing can lie on "${name}": ${other.type} is taken` : `nothing in ${this.room.name} for a thing to lie on`);
    return other;
  }
  private flat({ item, zone }: Named): Vec3[] { let own = this.flats.get(item!); if (!own) this.flats.set(item!, own = flatsOf(item!, zone, this.stage.plan.batches)); return own; }
  /** Where a thing lies on a top: within reach of whoever takes it, and not on another one. */
  private lay(id: string, top: Named | null, by: Mark | null): Rest | null {
    if (!top?.item) return null;
    const like = this.scene.things![id]!.like as Like, size = sizeOf(like), wide = Math.max(size[0], size[2] > 0.05 ? size[2] : size[1]) / 2, hands = by && ([by.at[0] + Math.sin(by.yaw) * 0.5, 0, by.at[2] + Math.cos(by.yaw) * 0.5] as Vec3), others = [...this.world.things].flatMap(([o, t]) => { const at = o === id ? null : t.rest ?? (t.holder ? null : this.rests.get(o)); return at ? [at.at] : []; });
    const cells = this.flat(top).filter((c) => others.every((o) => flat(o, c) > wide + 0.13) && (!by || flat(c, by.at) > 0.26));
    const goal = hands ?? ([top.at[0], 0, top.at[2]] as Vec3), best = cells.sort((a, b) => flat(a, goal) - flat(b, goal))[0];
    return best ? { at: restOf(like, best), yaw: by ? heading(by.at, best) + Math.PI : (top.turn * Math.PI) / 180 } : null;
  }
  /** Turned half to the other, so that both see what is held up. */
  private shared(own: Mark, other: Mark): number { const to = heading(own.at, other.at); return to - Math.sign(wrap(to - own.yaw) || 1) * 0.5; }
}

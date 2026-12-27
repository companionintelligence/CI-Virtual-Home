import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { wrap } from '../people/rig';
import type { Carried, People, Person } from '../people/People';
import type { PlacedPrint } from '../scene/prints/places';
import type { Doing } from './act';
import type { Blocked, Cue, Eyes, Line, Mark, Move } from './blocking';

/** A companion's light on the stage. */
export interface Spark { readonly at: Vec3; go(to: Vec3, seconds: number): void; put(at: Vec3): void; speak(seconds: number): void; show(on: boolean): void }
/** What a scene needs of the figures of a home. */
export type Players = Pick<People, 'persons' | 'things' | 'bring' | 'clearAway'>;
/** Nobody at all, where the files of the figures are missing: a scene is then told by its words and by what the camera sees. */
export const NOBODY: Players = { persons: new Map(), things: new Map(), bring: (): Carried => ({ prop: null!, holder: null, rest: null }), clearAway: () => undefined };

export interface PlayOptions {
  people: Players;
  /** Where the light of a companion is told what to do; null where there are none. */ spark(id: string): Spark | null;
  /** Everybody is at his mark at once, and only the words take their time. */ still(): boolean;
  /** The picture of a staged thing, for one that is handed about. */ print?(type: string): PlacedPrint | null;
  /** Something has changed that is told beside the picture: who speaks, the question, the end. */ changed(): void;
}
/** Where a scene is: before its question, at it, in the ending that was chosen, or over. */
export type Phase = 'plays' | 'asks' | 'ends' | 'over';
/** What a camera needs to know of a moment. */
export interface Shot { kind: 'wide' | 'two' | 'over' | 'thing'; who: readonly string[]; thing: string | null; /** Changes when another picture is wanted. */ key: string }

/** Seconds between two steps, and that a hand takes at most to a thing. */
const BREATH = 0.35, REACHES = 1.5, NEAR = 0.075;
const DOES: Partial<Record<Doing, 'type' | 'work' | 'water' | 'drink'>> = { types: 'type', stirs: 'work', waters: 'water', drinks: 'drink' };
/** How a palm goes to a thing. */
const PALM = { 'picks up': 'down', 'puts down': 'down', opens: 'ahead', 'hands over': 'in' } as const;

interface Track { moves: Move[]; i: number; t: number; begun: boolean; arrived: boolean; touched: boolean }

/** Plays a scene that was worked out for this home with the figures that are in it: one cue after the other, each over when everybody in it is done. */
export class Play {
  phase: Phase = 'plays';
  paused = false;
  /** What is being said, or was said last. */
  line: Line | null = null;
  outcome: string | null = null;
  chosen: number | null = null;
  private tracks: Track[] = [];
  private cues: readonly Cue[];
  private at = -1;
  private rest = 0;
  private over = false;
  private speaking = 0;
  private readonly eyes = new Map<string, Eyes>();
  private readonly marks = new Map<string, Mark | null>();
  private readonly turns = new Map<string, number>();
  /** To whom somebody holds something up. */
  private readonly meets = new Map<string, string>();
  private shown: Shot;

  constructor(readonly blocked: Blocked, private readonly options: PlayOptions) { this.cues = blocked.cues; this.shown = { kind: 'wide', who: [...blocked.start.keys()], thing: null, key: 'start' }; this.begin(); }

  /** Whoever is on the stage, by the ids of the cast. */
  private person(id: string): Person | null { return this.options.people.persons.get(id) ?? null; }
  /** Everybody and everything as it is when the scene opens. */
  private begin(): void {
    const { blocked: { start, things }, options: { people, print, spark } } = this;
    this.phase = 'plays'; this.at = -1; this.tracks = []; this.rest = 0.9; this.line = null; this.chosen = null; this.outcome = null; this.cues = this.blocked.cues; this.eyes.clear(); this.turns.clear(); this.meets.clear(); this.speaking = 0;
    for (const [id, { mark, doing }] of start) {
      this.marks.set(id, mark);
      const light = spark(id), person = this.person(id);
      if (light) { light.show(mark !== null); if (mark) light.put(mark.at); continue; }
      if (!person) continue;
      person.acting = true; person.gaze = null; person.figure.bears = null; person.figure.shows = false; person.figure.touch = null; person.figure.points = null;
      person.presence = mark ? 1 : 0;
      if (mark) { this.put(person, mark); this.busy(person, doing); }
    }
    for (const [id, { thing, like, rest, holder }] of things) {
      const carried = people.bring(id, like, { color: thing.color, print: thing.print ? print?.(thing.print) ?? null : null });
      carried.rest = rest;
      if (holder) this.take(id, holder, true);
    }
    // Before anything happens they are busy with each other.
    const seen = [...start].filter(([, { mark }]) => mark).map(([id]) => id);
    for (const id of seen) if (!start.get(id)!.doing) { const other = seen.find((o) => o !== id); if (other) this.eyes.set(id, { who: other }); }
    this.look();
  }
  private put(person: Person, { at, yaw, place }: Mark): void {
    if (place) { person.settle(place, 'idle'); return; }
    person.walker.place([...at], yaw); person.figure.settle(null); person.leaveSeat();
  }
  private busy(person: Person, doing: Doing | null): void {
    const { figure, place } = person, act = doing && DOES[doing];
    figure.shows = doing === 'reads';
    if (act && (place?.hands || act === 'drink')) { figure.act = act; figure.hands = place?.hands ?? null; }
  }

  // ---- what a visitor can do ----

  answer(i: number): void {
    const ending = this.blocked.endings[i];
    if (this.phase !== 'asks' || !ending) return;
    this.chosen = i; this.line = null; this.cues = ending.cues; this.outcome = ending.outcome ?? this.blocked.scene.outcome; this.at = -1; this.tracks = []; this.rest = 0.2; this.phase = 'ends'; this.paused = false;
    this.options.changed();
  }
  /** On to the next step: whoever is on the way is there at once. */
  next(): void { if (this.phase === 'asks' || this.phase === 'over') return; for (const track of this.tracks) this.finish(track); this.tracks = []; this.rest = 0; this.speaking = 0; this.advance(); }
  /** To the question, or to the end. */
  skip(): void { const { phase } = this; for (let i = 0; i < 99 && this.phase === phase && phase !== 'asks' && phase !== 'over'; i++) this.next(); }
  /** Where it is, to go on from there in a home that was built again. */
  get place(): { cue: number; chosen: number | null } { return { cue: this.phase === 'asks' || this.phase === 'over' ? 99 : this.at, chosen: this.chosen }; }
  resume({ cue, chosen }: { cue: number; chosen: number | null }): void {
    const to = (): void => { const { phase } = this; while (this.phase === phase && (phase === 'plays' || phase === 'ends') && this.at < cue) this.next(); };
    if (chosen !== null) { this.skip(); this.answer(chosen); }
    to();
  }
  again(): void { this.begin(); this.paused = false; this.options.changed(); }
  /** Everybody goes back to a life of his own. */
  leave(): void {
    this.over = true;
    for (const id of this.blocked.start.keys()) { this.options.spark(id)?.show(false); const p = this.person(id); if (!p) continue; p.acting = false; p.gaze = null; p.says = 0; p.figure.bears = null; p.figure.shows = false; p.figure.touch = null; p.figure.points = null; if (p.presence === 0) p.presence = 1; }
    for (const id of this.blocked.things.keys()) this.options.people.clearAway(id);
  }

  /** Where somebody is on his way to, for a camera that is there before him. */
  goalOf(id: string): Mark | null { const track = this.tracks.find((t) => t.moves[0]?.who === id), move = track?.moves[track.i]; return move?.mark && !move.gone ? move.mark : null; }
  /** The way somebody will face once he has turned. */
  yawOf(id: string): number | null { return this.turns.get(id) ?? null; }
  /** Where somebody was last to be, also where no figure stands for them. Null: not on stage. */
  markOf(id: string): Mark | null { return this.marks.get(id) ?? null; }

  // ---- frames ----

  update(seconds: number): void {
    if (this.paused || this.over) return;
    this.speaking = Math.max(0, this.speaking - seconds);
    this.look();
    if (this.phase === 'asks' || this.phase === 'over') return;
    if (this.tracks.length > 0) { for (const track of this.tracks) this.run(track, seconds); if (this.tracks.some((t) => t.i < t.moves.length)) return; this.tracks = []; this.rest = BREATH; return; }
    this.rest -= seconds;
    if (this.rest <= 0) this.advance();
  }
  private advance(): void {
    const cue = this.cues[++this.at];
    if (cue) { this.tracks = cue.map(({ moves }) => ({ moves, i: 0, t: 0, begun: false, arrived: false, touched: false })); return; }
    this.phase = this.phase === 'ends' ? 'over' : 'asks';
    for (const id of this.blocked.start.keys()) this.quiet(id);
    this.options.changed();
  }
  /** Hands and eyes come to rest. */
  private quiet(id: string): void { const p = this.person(id); if (!p) return; p.figure.points = null; p.figure.touch = null; if (['talk', 'wave', 'drink'].includes(p.figure.act)) p.figure.act = 'none'; }

  private run(track: Track, seconds: number): void {
    const move = track.moves[track.i];
    if (!move) return;
    if (!track.begun) { track.begun = true; track.t = 0; track.arrived = false; track.touched = false; this.start(move, track); }
    track.t += seconds;
    const person = this.person(move.who), { figure } = person ?? {}, late = track.t > move.seconds * 1.7 + 5, still = this.options.still();
    if (move.mark || move.gone) {
      if (!person) track.arrived = still || track.t >= move.seconds;
      this.marks.set(move.who, move.gone ? null : move.mark ?? null);
      if (!track.arrived && !late && !still) return;
      if (!track.arrived) this.end(move);
      if (move.gone && person) person.presence = 0;
      // Words that began on the way are heard to their end.
      if (move.says && this.speaking > 0) return;
      this.done(track); return;
    }
    if (!person && track.t >= move.seconds) { this.done(track); return; }
    if (move.hand && move.thing && figure) {
      const other = move.with ? this.person(move.with)?.figure ?? null : null;
      if (!track.touched && ((track.t > 0.35 && figure.short < NEAR && (other?.short ?? 0) < NEAR) || track.t > REACHES || still)) { track.touched = true; track.t = 0; this.pass(move); if (other && other.touch) other.touch = null; figure.touch = null; }
      if (track.touched && track.t > 0.45) this.done(track);
      return;
    }
    if (move.hand && figure) { if (!track.touched && (figure.short < NEAR || track.t > 1.1)) { track.touched = true; track.t = 0; } if (track.touched && track.t > 0.6) { figure.touch = null; this.done(track); } return; }
    if (track.t < (still && !move.says ? 0.05 : move.seconds)) return;
    this.done(track);
  }
  private done(track: Track): void { const move = track.moves[track.i]!; this.after(move); track.i++; track.begun = false; }
  /** What a move leaves behind when it is over. */
  private after(move: Move): void {
    const person = this.person(move.who);
    if (!person) return;
    const { figure } = person;
    if (move.does === 'points at') figure.points = null;
    if (move.does === 'waves' || move.does === 'drinks' || figure.act === 'talk') figure.act = 'none';
  }

  /** What begins with a move. */
  private start(move: Move, track: Track): void {
    const { does, who, says, mark } = move, person = this.person(who), light = this.options.spark(who), still = this.options.still();
    if (says) this.say(says);
    if (move.eyes) this.eyes.set(who, move.eyes);
    if (move.turn !== undefined) this.turns.set(who, move.turn); else if (mark || move.gone) this.turns.delete(who);
    if (move.hand || mark || does === 'reads') this.meets.delete(who); else if (does === 'shows' && move.with) this.meets.set(who, move.with);
    this.frame(move);
    if (light) {
      if (move.enter) { light.put(move.enter); light.show(true); }
      if (move.gone) light.show(false);
      if (mark) { if (still) light.put(mark.at); else light.go(mark.at, move.seconds); }
      if (says) light.speak(move.seconds);
      return;
    }
    if (!person) return;
    const { figure, walker } = person;
    if (says && !says.unseen) { person.says = move.seconds; if (!mark && !figure.bears && figure.act !== 'type' && figure.act !== 'work') figure.act = 'talk'; }
    if (mark) {
      if (move.enter) { person.presence = 1; person.faded = 0; walker.place([...move.enter], Math.atan2(mark.at[0] - move.enter[0], mark.at[2] - move.enter[2])); figure.settle(null); person.leaveSeat(); }
      if (still) return;
      figure.shows = false; if (move.eyes === null) this.eyes.set(who, null);
      const there = mark.place ? person.send(mark.place, 'idle') : person.walkTo([...mark.at], move.gone ? null : mark.yaw);
      // Where somebody else stands in the way for good he is put at his mark, and nobody waits for him.
      void there.then((ok) => { if (this.over || track.moves[track.i] !== move || track.arrived) return; if (!ok) { this.end(move); person.faded = 0; } track.arrived = true; });
      return;
    }
    if (move.turn !== undefined && !figure.sitting && Math.abs(wrap(move.turn - walker.yaw)) > 0.12) { if (still) walker.place([...walker.at], move.turn); else walker.face(move.turn); }
    if (move.hand) {
      const palm = PALM[does as keyof typeof PALM] ?? 'down', other = move.with ? this.person(move.with) : null;
      figure.act = 'none'; figure.shows = false;
      figure.touch = { side: figure.bears || move.thing ? 1 : this.near(person, move.hand), at: move.hand, palm: does === 'hands over' && figure.bears?.grip !== 'box' ? 'up' : palm };
      if (other) { other.figure.act = 'none'; other.figure.touch = { side: 1, at: move.hand, palm: 'up' }; this.eyes.set(other.id, { thing: move.thing! }); if (!other.figure.sitting) other.walker.face(Math.atan2(walker.at[0] - other.walker.at[0], walker.at[2] - other.walker.at[2])); }
      return;
    }
    switch (does) {
      case 'shows': figure.shows = true; if (move.with) this.eyes.set(move.with, { thing: move.thing! }); break;
      case 'reads': figure.shows = true; break;
      case 'points at': { const at = this.seen(move.eyes); if (at) figure.points = at; break; }
      case 'nods': figure.signal('nod'); break;
      case 'shakes head': figure.signal('shake'); break;
      case 'waves': figure.act = 'wave'; break;
      case 'types': if (move.thing) figure.shows = true; else this.busy(person, does); break;
      case 'drinks': case 'stirs': case 'waters': this.busy(person, does); break;
      default:
    }
  }
  private near({ walker }: Person, [x, , z]: Vec3): 0 | 1 { const s = Math.sin(walker.yaw), c = Math.cos(walker.yaw); return (x - walker.at[0]) * c - (z - walker.at[2]) * s > 0 ? 0 : 1; }

  private say(line: Line): void {
    this.line = line; this.speaking = Math.max(1.8, 0.9 + line.text.length * 0.054);
    // Whoever is spoken to looks at the speaker, and so does everybody else who has nothing in view.
    for (const id of this.blocked.start.keys()) if (id !== line.who && !line.unseen) this.eyes.set(id, { who: line.who });
    for (const id of this.blocked.start.keys()) { const p = this.person(id); if (p && id !== line.who && p.figure.act === 'none' && !p.figure.bears && !p.figure.sitting) p.figure.act = 'listen'; else if (p && id === line.who && p.figure.act === 'listen') p.figure.act = 'none'; }
    this.options.changed();
  }

  /** A thing goes from where it is to where the move takes it. */
  private pass({ who, thing, with: to, rest }: Move): void {
    if (to) this.take(thing!, to);
    else if (rest) { const t = this.options.people.things.get(thing!); if (t) { t.prop.pass(); this.free(t.holder); t.holder = null; t.rest = rest; } } else this.take(thing!, who);
  }
  private free(person: Person | null): void { if (person) { person.figure.bears = null; person.figure.shows = false; } }
  private take(id: string, who: string, atOnce = false): void {
    const thing = this.options.people.things.get(id), person = this.person(who);
    if (!thing) return;
    if (!atOnce) thing.prop.pass();
    this.free(thing.holder);
    thing.holder = person; thing.rest = person ? null : thing.rest;
    if (person) { const { grip, size } = thing.prop; person.figure.bears = { grip, wide: size[0] }; person.figure.carries = null; if (person.figure.act !== 'type') person.figure.act = 'none'; }
  }

  /** All of what is left of a track, at once. */
  private finish(track: Track): void { for (; track.i < track.moves.length; track.i++) { const move = track.moves[track.i]!; if (move.says) this.say(move.says); this.end(move, track.touched); this.after(move); track.touched = false; } }
  private end(move: Move, passed = false): void {
    if (move.mark || move.gone) this.marks.set(move.who, move.gone ? null : move.mark ?? null);
    const { who, mark, thing, hand, gone, turn, does } = move, person = this.person(who), light = this.options.spark(who);
    if (light) { if (mark) light.put(mark.at); light.show(!gone); return; }
    if (!person) return;
    if (move.eyes) this.eyes.set(who, move.eyes);
    if (gone) { person.presence = 0; return; }
    if (mark) { person.presence = 1; person.faded = 1; this.put(person, mark); }
    if (turn !== undefined && !person.figure.sitting) person.walker.place([...person.walker.at], turn);
    if (hand && thing && !passed) this.pass(move);
    person.figure.touch = null; if (move.with) { const o = this.person(move.with); if (o) o.figure.touch = null; }
    if (does === 'shows' || does === 'reads') person.figure.shows = true;
  }

  // ---- eyes ----

  private seen(eyes: Eyes): Vec3 | null {
    if (!eyes) return null;
    if ('at' in eyes) return eyes.at;
    if ('who' in eyes) return this.options.spark(eyes.who)?.at ?? this.person(eyes.who)?.figure.eye ?? null;
    return this.options.people.things.get(eyes.thing)?.prop.at ?? null;
  }
  private look(): void { for (const [id, eyes] of this.eyes) { const p = this.person(id), to = this.meets.get(id); if (p) p.figure.meets = to ? this.person(to)?.figure.eye ?? null : null; if (p) p.gaze = p.walker.moving && !(eyes && 'who' in eyes && this.speaking > 0) ? null : this.seen(eyes); } }

  // ---- the picture ----

  get shot(): Shot { return this.shown; }
  private frame(move: Move): void {
    const here = [...this.blocked.start.keys()].filter((id) => this.marks.get(id)), other = move.with ?? move.says?.to ?? (move.eyes && 'who' in move.eyes ? move.eyes.who : null) ?? here.find((id) => id !== move.who) ?? null, both = [move.who, ...(other && other !== move.who ? [other] : [])];
    if (move.enter || move.gone) this.shown = { kind: 'wide', who: [...new Set([...here, move.who])], thing: null, key: `wide-${this.at}` };
    else if (move.thing && ['picks up', 'shows', 'hands over', 'puts down', 'reads'].includes(move.does)) this.shown = { kind: 'thing', who: both, thing: move.thing, key: `thing-${move.thing}-${move.who}-${move.with ?? ''}` };
    else if (move.does === 'speaks' && !move.says?.unseen && other) { if (this.shown.kind !== 'thing' || this.shown.who[0] !== move.who) this.shown = { kind: 'over', who: both, thing: null, key: `over-${move.who}-${other}` }; }
    else if (move.says || move.mark) this.shown = { kind: here.length > 2 ? 'wide' : 'two', who: here, thing: null, key: `two-${here.length}${move.mark ? this.at : ''}` };
  }
}

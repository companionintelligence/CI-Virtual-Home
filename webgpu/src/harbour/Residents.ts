import {
  createHarbourCast,
  HANDOFF_SECONDS,
  profiles,
  residents,
  type HarbourBench,
  type HarbourCast,
  type Place,
  type Resident,
} from '@opencompanion/harbour';
import { VillageLife } from './villageLife';
import type { Group } from 'three/webgpu';
import type { HomeSession } from '../app/HomeSession';
import type { Way } from '../navigation/Ways';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { stations, stops } from './layout';

interface Walker {
  id: Resident;
  feet: Vec3;
  place: Place;
  yaw: number;
  metres: number;
  speed: number;
  walk?: { way: Way; progress: number };
  target?: Vec3;
}
interface Exchange {
  pair: [Resident, Resident];
  bench: HarbourBench;
  place: Place;
  phase: string;
  seconds: number;
}
const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const face = (from: Vec3, to: Vec3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const pos = ({ x, y, z }: { x: number; y: number; z: number }): Vec3 => [x, y, z];
const slots = [
  [-0.87, 0.9],
  [0.87, 0.9],
  [-1.67, 1.85],
  [1.67, 1.85],
  [-0.58, 2.55],
  [0.58, 2.55],
];
const indoors: Vec3[] = [
  [-3, 0, 2.5],
  [-2, 0, 2.5],
  [4, 0, 1.4],
  [5.4, 0, 1.4],
  [-5, 0, 2.67],
  [-4, 0, 2.7],
];

// Timed to the hinge and the crossing of the prop, so a reply cannot run
// ahead of the actors during a paused rehearsal.
function cue(step: number, rival: boolean): [string, string] {
  switch (step) {
    case 0:
      return [
        'Liv, listen to the gap between those two clicks.',
        'Like two people waiting for the other one to go first.',
      ];
    case 1:
      return [
        'Hear that little splash against the wall?',
        'Leave the microphone there, Rose. The ferry’s coming back.',
      ];
    case 2:
      return ['The man in the front row is holding out his hand.', 'Give him a second. He’s counting the beats.'];
    case 3:
      return rival
        ? [
            'That scratch is right on the handshake. Can we lose it?',
            'I hear a ring scraping a coat button. Play it once more.',
          ]
        : ['I kept the ending open for your record.', 'Then let’s see whether Felix has a duet under the counter.'];
    default:
      return ['Nadia, that bit before the bell stays between us.', 'I cut it, Liv. We’ve got ten seconds to fill.'];
  }
}

export class Residents {
  readonly life = new VillageLife();
  private readonly cast: HarbourCast;
  private readonly benches = new Map<Place, HarbourBench>();
  readonly people = new Map<Resident, Walker>();
  private readonly failed = new Set<Resident>();
  private readonly unpick: () => void;
  private stopped = false;
  private gossipAt = 0;
  private speaking?: { id: Resident; until: number };
  private meetingUntil = 0;
  private meeting?: [Resident, Resident, Place];
  private elapsed = 0;
  private lastHour: number;
  private opening = true;
  private guide?: { id: Resident; target: Vec3 };
  guideTo(id?: Resident, at?: Vec3) {
    if (this.guide) this.people.get(this.guide.id)!.target = undefined;
    this.guide = undefined;
    if (!id || !at || this.exchange) return;
    const target = this.session.nav.site?.space.landing(at, 1.35);
    if (!target) return;
    this.people.get(id)!.target = undefined;
    // A chapter change cuts to the next address. Stage a distant speaker
    // with the visitor, then let them walk the last step to the workbench.
    const person = this.people.get(id)!;
    if (distance(person.feet, target) > 6) {
      const approach = this.session.nav.site?.space.landing([target[0] + 0.64, target[1], target[2]], 0.28);
      person.feet = approach ?? target;
      person.walk = undefined;
      person.speed = 0;
      person.yaw = target[2] > 1 && target[0] < -56 ? Math.PI : 0;
    }
    this.guide = { id, target };
  }
  nearFeet(point: Vec3) {
    return distance(this.eye, point) < 5.6;
  }
  exchange?: Exchange;
  completed = false;
  talk?: Resident;
  constructor(
    private session: HomeSession,
    parent: Group,
    pick: (id: Resident) => void,
    private refresh: () => void,
    private report: (id: Resident, text: string) => void
  ) {
    this.cast = createHarbourCast(parent, './opencompanion');
    for (const place of stations) {
      const [x, y, z] = stops[place];
      this.benches.set(place, this.cast.bench(place === 'shop' ? 'tin' : 'reel', { x, y, z, yaw: 0 }));
    }
    this.lastHour = Math.floor(session.hour);
    for (const id of residents) {
      const place = this.destination(id);
      this.people.set(id, { id, feet: this.slot(id, place), place, yaw: 0, metres: 0, speed: 0 });
      this.load(id);
    }
    this.unpick = session.nav.onPick((origin, direction) => {
      const id = session.nav.pickResident(
        origin,
        direction,
        [...this.people.values()].filter((p) => this.cast.root(p.id))
      ) as Resident | null;
      if (id) pick(id);
      return !!id;
    });
  }

  private load(id: Resident) {
    this.failed.delete(id);
    this.cast
      .load(id)
      .then(() => {
        if (!this.stopped) this.refresh();
      })
      .catch((error) => {
        if (this.stopped) return;
        console.error('OpenCompanion could not load ' + id, error);
        this.failed.add(id);
        this.refresh();
      });
  }
  retry() {
    for (const id of [...this.failed]) this.load(id);
  }
  get missing() {
    return [...this.failed];
  }
  get ready() {
    return residents.filter((id) => !!this.cast.root(id)).length;
  }
  get eye() {
    return pos(this.session.nav.viewer);
  }
  near(place: Place) {
    return distance(this.eye, stops[place]) < 6.6;
  }
  get hour() {
    return this.session.hour;
  }
  speak(id: Resident, text: string) {
    this.speaking = { id, until: this.elapsed + Math.min(10, 1 + text.length * 0.058) };
  }
  get pair(): [Resident, Resident] {
    return this.life.story().step === 4 ? ['liv', 'nadia'] : ['rose', 'liv'];
  }

  private slot(id: Resident, place: Place): Vec3 {
    const i = residents.indexOf(id),
      [dx, dz] = slots[i],
      [x, y, z] = stops[place];
    const desired: Vec3 = place === 'home' ? indoors[i] : [x + dx, y, z + dz];
    return this.session.nav.site?.space.landing(desired, 1.8) ?? [x + dx, y, z + dz];
  }
  private destination(id: Resident): Place {
    const story = this.life.story();
    if (this.exchange?.pair.includes(id)) return this.exchange.place;
    if (this.meeting && (id === this.meeting[0] || id === this.meeting[1])) return this.meeting[2];
    if (this.opening && story.choices.length && this.pair.includes(id)) return story.place;
    return this.life.routine(id, this.hour).place;
  }
  private send(p: Walker, target: Vec3) {
    const ways = this.session.nav.site?.ways;
    if (!ways || !ways.prepare(3)) return false;
    const way = ways.find(p.feet, target);
    if (way?.reached) {
      p.target = target;
      p.walk = way.length > 0.01 ? { way, progress: 0 } : undefined;
      return true;
    }
  }
  start() {
    const { place, choices } = this.life.story(),
      bench = this.benches.get(place);
    if (!bench || this.exchange || !choices.length || !this.near(place)) return;
    this.guideTo();
    this.talk = undefined;
    this.meeting = undefined;
    this.opening = false;
    this.exchange = { bench, pair: this.pair, place, phase: 'Meeting', seconds: 0 };
    for (const id of this.pair) this.people.get(id)!.target = undefined;
    this.refresh();
  }
  cancel() {
    if (this.exchange) {
      this.exchange.bench.reset();
      for (const id of this.exchange.pair) this.people.get(id)!.target = undefined;
    }
    this.exchange = undefined;
    this.completed = false;
    this.meeting = undefined;
  }
  choose(answer: 0 | 1) {
    const task = this.exchange;
    if (!this.completed || !task || !this.near(task.place)) return '';
    const seen = [...this.people.values()]
      .filter((p) => this.cast.root(p.id) && distance(p.feet, stops[task.place]) < 4)
      .map((p) => p.id);
    const line = this.life.choose(answer, seen);
    this.cancel();
    return line;
  }
  invite(id: Resident, other: Resident) {
    if (this.exchange || id === other) return;
    this.opening = false;
    this.meeting = [id, other, this.people.get(id)!.place];
    this.meetingUntil = this.elapsed + 120;
  }
  private chat() {
    if (this.elapsed < this.gossipAt || this.exchange) return;
    this.gossipAt = this.elapsed + 4;
    for (const a of this.people.values())
      for (const b of this.people.values()) {
        if (
          a === b ||
          a.walk ||
          b.walk ||
          distance(a.feet, b.feet) > 3.6 ||
          !this.cast.root(a.id) ||
          !this.cast.root(b.id)
        )
          continue;
        const line = this.life.meet(a.id, b.id);
        if (!line) continue;
        this.gossipAt = this.elapsed + 13;
        a.yaw = face(a.feet, b.feet);
        b.yaw = face(b.feet, a.feet);
        if (!this.talk && distance(this.eye, a.feet) < 7) this.report(a.id, profiles[b.id].name + ', ' + line);
        return;
      }
  }

  update(dt: number) {
    this.elapsed += dt;
    if (this.meeting && this.elapsed > this.meetingUntil) this.meeting = undefined;
    if (Math.floor(this.hour) !== this.lastHour) {
      this.opening = false;
      this.lastHour = Math.floor(this.hour);
      this.refresh();
    }
    const task = this.exchange,
      marks = task?.bench.marks(task.seconds);
    const speaking = this.speaking && this.speaking.until > this.elapsed ? this.speaking.id : undefined;
    let gathered = true;
    for (const p of this.people.values()) {
      const i = task?.pair.indexOf(p.id) ?? -1,
        mark = i >= 0 ? marks?.[i] : undefined;
      if (mark && task!.seconds > 0) continue;
      const place = this.destination(p.id);
      if (!p.target || p.place !== place) {
        if (this.send(p, mark ? pos(mark) : this.guide?.id === p.id ? this.guide.target : this.slot(p.id, place)))
          p.place = place;
      }
      let yaw = p.yaw;
      if (p.walk) {
        const w = p.walk;
        const stride = Math.min(w.way.length - w.progress, dt * (1.36 + 0.06 * residents.indexOf(p.id)));
        p.metres += stride;
        w.progress += stride;
        const point = w.way.at(w.progress);
        p.feet = point.at;
        yaw = point.yaw + Math.PI;
        if (w.progress >= w.way.length - 0.001) p.walk = undefined;
      } else if (mark) yaw = mark.yaw;
      else if (this.guide?.id === p.id || this.talk === p.id || speaking === p.id || distance(this.eye, p.feet) < 2.8)
        yaw = face(p.feet, this.eye);
      else if (this.meeting?.slice(0, 2).includes(p.id))
        yaw = face(p.feet, this.people.get(this.meeting[0] === p.id ? this.meeting[1] : this.meeting[0])!.feet);
      p.yaw += Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw)) * Math.min(1, dt * 7);
      p.speed += ((p.walk ? 1 : 0) - p.speed) * Math.min(1, dt * 10);
      if (mark && (!this.cast.root(p.id) || p.walk || distance(p.feet, pos(mark)) > 0.12)) gathered = false;
      const [x, y, z] = p.feet;
      this.cast.pose(
        p.id,
        {
          x,
          y,
          z,
          yaw: p.yaw,
          distance: p.metres,
          walking: p.speed,
          speaking: speaking === p.id,
          attention: !p.walk && this.talk === p.id ? this.session.nav.viewer : undefined,
        },
        this.elapsed
      );
    }
    if (task && gathered) {
      if (this.near(task.place)) task.seconds = Math.min(HANDOFF_SECONDS, task.seconds + dt);
      const [a, b] = task.pair,
        status = task.bench.pose(a, b, task.seconds, speaking);
      task.bench.marks(task.seconds).forEach((m, i) => {
        const p = this.people.get(task.pair[i])!;
        p.feet = pos(m);
        p.yaw = m.yaw;
      });
      if (status.ready && task.seconds >= HANDOFF_SECONDS && !this.completed) {
        this.completed = true;
        this.refresh();
      }
      if (task.phase !== status.phase) {
        if (!this.talk && (status.phase === 'open' || status.phase === 'pair') && this.near(task.place)) {
          const story = this.life.story(),
            lines = cue(story.step, story.bond.includes('rivals'));
          if (status.phase === 'open') this.report(a, lines[0]);
          else this.report(b, lines[1]);
        }
        task.phase = status.phase;
        this.refresh();
      }
    }
    this.chat();
  }
  dispose() {
    this.stopped = true;
    this.unpick();
    this.cast.dispose();
  }
}

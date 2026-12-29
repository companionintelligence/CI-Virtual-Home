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
import { dressResident } from './wardrobe';
import { furnishStation } from './workstations';
import { manner, performanceFor, speechCue } from './performance';
import type { Group } from 'three/webgpu';
import type { HomeSession } from '../app/HomeSession';
import type { Way } from '../navigation/Ways';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import { stations, stops } from './layout';
import { walkStep, stepTurn } from './locomotion';
import { completePlan, nextPlan, planFor, type Plan } from './plans';
import { createPlanProps } from './planProps';

interface Walker {
  id: Resident;
  feet: Vec3;
  place: Place;
  yaw: number;
  metres: number;
  speed: number;
  walk?: { way: Way; progress: number };
  target?: Vec3;
  perform?: ReturnType<typeof performanceFor>;
}
type Mark = { id: Resident; target: Vec3 };
interface Exchange {
  pair: [Resident, Resident];
  bench: HarbourBench;
  place: Place;
  phase: string;
  seconds: number;
}
interface Work extends Exchange {
  plan: Plan;
  deadline: number;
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
  life: VillageLife;
  private readonly cast: HarbourCast;
  private readonly benches = new Map<Place, HarbourBench>();
  private readonly stations = new Map<Place, ReturnType<typeof furnishStation>>();
  readonly people = new Map<Resident, Walker>();
  private readonly failed = new Set<Resident>();
  private readonly unpick: () => void;
  private stopped = false;
  private gossipAt = 0;
  private speaking?: ReturnType<typeof speechCue>;
  private meetingUntil = 0;
  private meeting?: [Resident, Resident, Place];
  private elapsed = 0;
  private lastHour: number;
  private opening = true;
  private readonly wardrobe: (() => void)[] = [];
  private guide?: Mark;
  private guest?: Mark;
  private readonly props = new Map<Place, ReturnType<typeof createPlanProps>>();
  private nextMeeting = 8;
  private lastHost?: Resident;
  work?: Work;
  result?: { id: Resident; line: string };

  // Real routes and two free hands are required, even off camera. A visitor
  // can bring a meeting forward without moving either resident by fiat.
  arrange(id: Resident) {
    if (this.exchange) return;
    if (this.work?.plan.id === id) return this.work;
    this.endWork();
    this.guideTo();
    this.meeting = undefined;
    const plan = planFor(this.life, id);
    const bench = this.benches.get(plan.place);
    if (!bench) return;
    this.result = undefined;
    this.work = {
      plan, bench, place: plan.place, pair: [id, plan.partner],
      phase: 'Meeting', seconds: 0, deadline: this.elapsed + 100,
    };
    this.clearBench(this.work);
    return this.work;
  }

  private clearBench(task: Work) {
    for (const p of this.people.values())
      if (task.pair.includes(p.id) || p.place === task.place) p.target = undefined;
  }

  endWork() {
    const task = this.work;
    if (!task) return;
    this.work = undefined;
    this.lastHost = task.plan.id;
    this.nextMeeting = this.elapsed + 24;
    this.props.get(task.place)?.show();
    task.bench.reset();
    this.stations.get(task.place)?.exchange(false);
    this.clearBench(task);
  }

  private schedule() {
    if (this.work) {
      if (this.work.seconds === 0 && this.elapsed > this.work.deadline) {
        this.result = { id: this.work.plan.id, line: 'We couldn’t both get to the bench. Try meeting again.' };
        this.endWork();
        this.refresh();
      }
      return;
    }
    if (this.elapsed < this.nextMeeting || this.exchange || this.meeting || this.guide || this.talk) return;
    this.nextMeeting = this.elapsed + 15;
    const next = nextPlan(this.life, this.hour, this.lastHost, id => !!this.cast.root(id));
    if (next) {
      this.arrange(next.id);
      this.refresh();
    } else this.lastHost = undefined;
  }

  guideTo(id?: Resident, at?: Vec3) {
    if (id) this.endWork();
    this.partner();
    if (this.guide) this.release(this.guide);
    this.guide = undefined;
    if (!id || !at || this.exchange) return;
    const target = this.session.nav.site?.space.landing(at, 1.35);
    if (!target) return;
    this.guide = { id, target };
    this.stage(this.guide);
  }
  /** A guest takes the other side of the same counter or workbench. */
  partner(id?: Resident) {
    if (this.guest) this.release(this.guest);
    this.guest = undefined;
    if (!id || !this.guide || id === this.guide.id || this.exchange) return;
    const [x, y, z] = this.guide.target;
    const target = this.session.nav.site?.space.landing([x + (x < -56 ? -0.94 : 1.66), y, z], 0.4);
    if (!target || distance(target, this.guide.target) < 0.68) return;
    this.guest = { id, target };
    this.stage(this.guest);
  }
  private release({ id, target }: Mark) {
    for (const p of this.people.values())
      if (p.id === id || distance(p.feet, target) < 5) p.target = undefined;
  }
  private stage({ id, target }: Mark) {
    const person = this.people.get(id)!;
    person.target = undefined;
    for (const p of this.people.values())
      if (p.target && distance(p.target, target) < 1.1) p.target = undefined;
    // A chapter change cuts to the next address. Stage a distant speaker
    // with the visitor, then let them walk the last step to the workbench.
    if (distance(person.feet, target) > 3.4) {
      const direction = (target[0] < -56 ? 1 : -1) * (id === this.guide?.id ? 1 : -1);
      const approach = this.session.nav.site?.space.landing([target[0] + direction * 0.56, target[1], target[2]], 0.26);
      person.feet = approach ?? target;
      person.walk = undefined;
      person.speed = 0;
      person.yaw = target[2] > 1 && target[0] < -56 ? Math.PI : 0;
    }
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
    private report: (id: Resident, text: string) => void,
    storage?: Storage
  ) {
    this.life = new VillageLife(storage);
    this.cast = createHarbourCast(parent, './opencompanion');
    for (const place of stations) {
      const [x, y, z] = stops[place];
      const bench = this.cast.bench(place === 'shop' ? 'tin' : 'reel', { x, y, z, yaw: 0 });
      this.benches.set(place, bench);
      this.props.set(place, createPlanProps(bench));
      if (place === 'studio' || place === 'yard') this.stations.set(place, furnishStation(parent, place, bench));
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

  // The scene stays loaded. Replace every visitor-dependent decision and walk
  // before the first frame of the restored story, including any pending handoff.
  resume(storage?: Storage) {
    this.cancel();
    this.guideTo();
    this.stopSpeaking();
    this.talk = undefined;
    this.opening = true;
    this.clearPlans();
    this.lastHour = Math.floor(this.hour);
    this.gossipAt = this.elapsed + 4;
    this.life = new VillageLife(storage);
    for (const p of this.people.values()) {
      p.walk = p.target = undefined;
      p.speed = p.metres = 0;
      p.place = this.destination(p.id);
      p.feet = this.slot(p.id, p.place);
    }
  }

  clearPlans() {
    this.endWork();
    this.glance = undefined;
    this.result = this.lastHost = undefined;
    this.nextMeeting = this.elapsed + 8;
  }

  private load(id: Resident) {
    this.failed.delete(id);
    this.cast
      .load(id)
      .then(actor => {
        if (this.stopped) return;
        this.wardrobe.push(dressResident(id, actor));
        this.people.get(id)!.perform = performanceFor(id, actor);
        this.refresh();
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
  speak(id: Resident, text: string, duration?: number, activity?: string) {
    const length = duration !== undefined && Number.isFinite(duration) && duration > 0
      ? duration
      : Math.min(10, 1 + text.length * 0.058);
    this.speaking = speechCue(id, text, this.elapsed, length, activity);
  }
  stopSpeaking() {
    this.speaking = undefined;
  }
  get pair(): [Resident, Resident] {
    return this.life.story().step === 4 ? ['liv', 'nadia'] : ['rose', 'liv'];
  }

  private slot(id: Resident, place: Place): Vec3 {
    const i = residents.indexOf(id),
      [dx, dz] = slots[i],
      [x, y, z] = stops[place];
    // Leave a clear sightline when another resident normally occupies a speaker's mark.
    const offset = this.work?.place === place || (this.guide && distance(this.guide.target, stops[place]) < 2)
      ? Math.sign(dx) * (2.15 + 0.4 * Math.floor(i / 2)) : dx;
    const desired: Vec3 = place === 'home' ? indoors[i] : [x + offset, y, z + dz];
    return this.session.nav.site?.space.landing(desired, 1.8) ?? [x + dx, y, z + dz];
  }
  private destination(id: Resident): Place {
    const story = this.life.story();
    if (this.exchange?.pair.includes(id)) return this.exchange.place;
    if (this.work?.pair.includes(id)) return this.work.place;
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
    this.endWork();
    this.guideTo();
    this.talk = undefined;
    this.meeting = undefined;
    this.opening = false;
    this.exchange = { bench, pair: this.pair, place, phase: 'Meeting', seconds: 0 };
    this.stations.get(place)?.exchange(true);
    for (const id of this.pair) this.people.get(id)!.target = undefined;
    this.refresh();
  }
  cancel() {
    if (this.exchange) {
      this.exchange.bench.reset();
      this.stations.get(this.exchange.place)?.exchange(false);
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
    this.endWork();
    this.opening = false;
    this.meeting = [id, other, this.people.get(id)!.place];
    this.meetingUntil = this.elapsed + 120;
  }
  private chat() {
    if (this.elapsed < this.gossipAt || this.exchange || this.guest) return;
    this.gossipAt = this.elapsed + 4;
    for (const a of this.people.values())
      for (const b of this.people.values()) {
        if (
          a === b ||
          this.work?.pair.includes(a.id) || this.work?.pair.includes(b.id) ||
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
        this.glance = { pair: [a, b], until: this.elapsed + 3.2 };
        if (!this.talk && distance(this.eye, a.feet) < 7) this.report(a.id, profiles[b.id].name + ', ' + line);
        return;
      }
  }

  private glance?: { pair: [Walker, Walker]; until: number };

  update(dt: number, allowWork = true) {
    this.elapsed += dt;
    if (allowWork) this.schedule();
    else if (this.work) this.endWork();
    if (this.glance && this.elapsed > this.glance.until) this.glance = undefined;
    if (this.meeting && this.elapsed > this.meetingUntil) this.meeting = undefined;
    if (Math.floor(this.hour) !== this.lastHour) {
      this.opening = false;
      this.lastHour = Math.floor(this.hour);
      this.refresh();
    }
    const job = this.work, task = this.exchange ?? job,
      marks = task?.bench.marks(task.seconds);
    if (this.speaking && this.elapsed - this.speaking.start >= this.speaking.duration) this.stopSpeaking();
    const speaking = this.speaking?.id;
    let gathered = true;
    for (const p of this.people.values()) {
      const i = task?.pair.indexOf(p.id) ?? -1,
        mark = i >= 0 ? marks?.[i] : undefined;
      if (mark && task!.seconds > 0) continue;
      const place = this.destination(p.id);
      const host = this.guide?.id === p.id, guest = this.guest?.id === p.id;
      const paired = host ? this.guest : guest ? this.guide : undefined;
      const partner = paired && this.people.get(paired.id);
      if (!p.target || p.place !== place) {
        const target = host ? this.guide!.target : guest ? this.guest!.target : this.slot(p.id, place);
        if (this.send(p, mark ? pos(mark) : target))
          p.place = place;
      }
      let yaw = p.yaw;
      let attention;
      const moving = !!p.walk;
      if (moving) walkStep(p, dt, manner[p.id].pace, this.people.values());
      else if (mark) yaw = mark.yaw;
      else if (partner) {
        const forward = face(p.feet, this.eye), turn = face(p.feet, partner.feet) - forward;
        yaw = forward + Math.atan2(Math.sin(turn), Math.cos(turn)) * (speaking === p.id ? 0.47 : 0.68);
        attention = { x: partner.feet[0], y: partner.feet[1] + 1.61, z: partner.feet[2] };
      } else if (host || this.talk === p.id || speaking === p.id || distance(this.eye, p.feet) < 2.8) {
        yaw = face(p.feet, this.eye);
        attention = this.session.nav.viewer;
      } else if (this.meeting?.slice(0, 2).includes(p.id))
        yaw = face(p.feet, this.people.get(this.meeting[0] === p.id ? this.meeting[1] : this.meeting[0])!.feet);
      else if (this.glance?.pair.includes(p)) {
        const [a, b] = this.glance.pair;
        const other = p === a ? b : a;
        yaw = face(p.feet, other.feet);
        attention = { x: other.feet[0], y: other.feet[1] + 1.58, z: other.feet[2] };
      } else if (job && job.place === place && job.seconds > 0) {
        const bench = stops[place];
        yaw = face(p.feet, bench);
        attention = { x: bench[0], y: bench[1] + 1.14, z: bench[2] + 0.5 };
      }
      if (!moving) stepTurn(p, dt, yaw);
      if (mark && (!this.cast.root(p.id) || p.walk || distance(p.feet, pos(mark)) > 0.12 ||
          Math.cos(p.yaw - mark.yaw) < 0.98)) gathered = false;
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
          attention,
        },
        this.elapsed
      );
      // The bench takes full ownership once a handoff starts.
      p.perform?.(mark ? undefined : this.speaking, this.elapsed, !!partner && partner.id === speaking && !p.walk);
    }
    if (task && gathered) {
      if (job && task.seconds === 0) {
        this.props.get(task.place)?.show(job.plan.id);
        this.stations.get(task.place)?.exchange(true);
      }
      if (job || this.near(task.place)) task.seconds = Math.min(HANDOFF_SECONDS, task.seconds + dt);
      const [a, b] = task.pair,
        status = task.bench.pose(a, b, task.seconds, speaking);
      task.bench.marks(task.seconds).forEach((m, i) => {
        const p = this.people.get(task.pair[i])!;
        p.feet = pos(m);
        p.yaw = m.yaw;
        p.speed = 0;
      });
      if (job) {
        if (status.ready && task.seconds >= HANDOFF_SECONDS) {
          const { plan } = job;
          const recorded = !plan.done && completePlan(this.life, plan);
          this.result = {
            id: a,
            line: recorded || plan.done ? plan.step[2] : 'We finished, but couldn’t save this step. Check browser storage.',
          };
          this.endWork();
          this.refresh();
        } else if (task.phase !== status.phase) {
          task.phase = status.phase;
          if (!this.talk && this.near(task.place)) {
            if (status.phase === 'open') this.report(a, job.plan.step[0]);
            if (status.phase === 'pair') this.report(b, job.plan.step[1]);
          }
          this.refresh();
        }
        this.chat();
        return;
      }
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
    for (const prop of this.props.values()) prop.dispose();
    for (const cart of this.stations.values()) cart.dispose();
    for (const release of this.wardrobe) release();
    this.wardrobe.length = 0;
    this.stopSpeaking();
    for (const p of this.people.values()) p.perform = undefined;
    this.cast.dispose();
  }
}

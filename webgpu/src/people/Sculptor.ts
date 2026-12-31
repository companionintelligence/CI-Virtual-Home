import { Group } from 'three/webgpu';
import type { Vec3 } from '../scene/geometry/MeshBuilder';
import type { People, Person } from './People';
import type { Place } from './places';
import { CHEST } from './rig';
import type { Bearing, Figure, Sculptor } from './shape';
import type { Being } from './types';

/** Whom a being looks like: the body it names, or, when it names none, one that nobody else here has and that always is the same for it. */
export function bodyFor(being: Pick<Being, 'id' | 'body'>, bodies: readonly string[], taken: ReadonlySet<string>): string | null {
  if (bodies.includes(being.body)) return being.body;
  const free = bodies.filter((b) => !taken.has(b));
  let sum = 7;
  for (const c of being.id) sum = (sum * 31 + c.charCodeAt(0)) >>> 0;
  return free[sum % Math.max(1, free.length)] ?? null;
}

/** Lends bodies to companions. The figures of `people` are then moved by whoever holds a shape, one call a frame each. */
export function sculptor(people: () => Promise<People | null>, kept: () => ReadonlySet<string> = () => new Set()): Sculptor {
  return async (being) => {
    const home = await people(), body = home && bodyFor(being, home.bodies, new Set([...kept(), ...[...home.persons.values()].map((p) => p.build)]));
    const person = body ? await home.add({ id: being.id, body, ...(being.height ? { height: being.height } : {}) }) : null;
    return home && person ? new Lent(home, person) : null;
  };
}

class Lent implements Figure {
  /** Nothing hangs in it: the figure is drawn in the frame of the home. Whoever hides it hides the figure. */
  readonly group = new Group();
  private last = 0;
  /** Where its day has sent it. */
  private sent: Place | null = null;
  constructor(private readonly people: People, private readonly person: Person) { person.presence = 0; person.lent = true; }
  /** Before the breastbone, wherever that is while it walks, stands or sits. */
  get heart(): Vec3 {
    const { figure, walker: { at, yaw } } = this.person;
    const [x, y, z] = figure.rig.place(CHEST), dx = x - at[0], dz = z - at[2], s = Math.sin(yaw), c = Math.cos(yaw);
    return [dx * c - dz * s, y - at[1] + 0.06, dx * s + dz * c + 0.165];
  }
  get feet(): Readonly<Vec3> { return this.person.walker.at; }
  get facing(): number { return this.person.walker.yaw * 180 / Math.PI; }
  get atCapacity(): boolean { return this.people.atCapacity; }
  get height(): number { return this.person.figure.height; }

  update(seconds: number, { at, turn, doing, look, speaking, presence, still, place = null, holds = null }: Bearing): boolean {
    const { person, people } = this, { walker } = person, yaw = turn * Math.PI / 180;
    // It comes out where its light is.
    if (this.last === 0 && presence > 0) { this.sent = place; if (place) person.settle(place, doing); else { person.place = null; walker.place([...at], yaw); person.figure.settle(null); } }
    const changed = presence !== this.last;
    this.last = presence; person.presence = this.group.visible ? presence : 0; person.gaze = look; person.figure.speaking = speaking;
    if (place) {
      // What its day asks for. Where it cannot get to on foot it is all the same: it is light, and comes up there.
      if (place !== this.sent) { this.sent = place; if (still) person.settle(place, doing); else void person.send(place, doing).then((there) => { if (!there && this.sent === place) person.settle(place, doing); }); }
      return people.move(person, seconds) || changed;
    }
    // Called away on its way there, it turns round.
    person.figure.carries = holds;
    if (this.sent) { this.sent = null; if (person.busy) void person.walkTo([...at], yaw, doing); }
    if (!still) person.follow(at, yaw, doing); else if (Math.hypot(at[0] - walker.at[0], at[2] - walker.at[2]) > 0.05) { walker.place([...at], yaw); person.figure.settle(null); }
    return people.move(person, seconds) || changed;
  }
  dispose(): void { this.people.remove(this.person.id); this.group.removeFromParent(); }
}

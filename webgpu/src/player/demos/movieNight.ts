import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, PlaneGeometry, Vector3, type Node } from 'three/webgpu';
import { Fn, exp, float, length, max, mix, mx_noise_float, smoothstep, step, uniform, uv, vec2, vec3 } from 'three/tsl';
import { nits } from '../../core/photometry';
import { lampsByDay } from '../../scene/lamplit';
import type { Glazing } from '../../scene/plan';
import { button, fill, h, icon } from '../../ui/dom';
import { frame, type DemoMaker } from './demo';
import { Props, clothIn, displayIn, wallAt, type Face } from './props';

type F = Node<'float'>; type V3 = Node<'vec3'>;

/** Seconds until the curtains have met, the lights are down and the film is on. */
export const CLOSED = 2.5, DIMMED = 4.2, DONE = 5.5;
const LOW = 0.1;
/** Stops the picture stays darker than a camera would have it. */
const HUSH = 2;
const COLUMNS = 84, FOLD = 0.105;
const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** What happens at a second of the routine, each from 0 to 1. */
export const routine = (time: number): { closed: number; dimmed: number; film: number } => ({ closed: smooth(0, CLOSED, time), dimmed: smooth(CLOSED, DIMMED, time), film: smooth(DIMMED, DONE, time) });
export const stateAt = (on: boolean, time: number): string => (!on ? 'Lights 100% · TV off' : time < CLOSED ? 'Closing curtains' : time < DIMMED ? 'Dimming lights' : 'Lights 10% · TV on');

/** One half of a pair of curtains: cloth that keeps its folds and gathers at the side of the window. */
class Drape {
  private readonly geometry = new BufferGeometry();
  private readonly positions = new Float32Array((COLUMNS + 1) * 6);
  private readonly normals = new Float32Array((COLUMNS + 1) * 6);

  constructor(props: Props, private readonly pane: Glazing, private readonly side: -1 | 1, private readonly bottom: number, private readonly top: number, /** Metres it hangs into the room from the pane. */ private readonly away: number, color: Color) {
    const indices: number[] = [], uvs: number[] = [], cloth = pane.width * 0.95;
    for (let i = 0; i <= COLUMNS; i++) { uvs.push(i / COLUMNS * cloth, 0, i / COLUMNS * cloth, top - bottom); if (i < COLUMNS) indices.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 2, i * 2 + 3, i * 2 + 1); }
    this.geometry.setAttribute('position', new BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('normal', new BufferAttribute(this.normals, 3));
    this.geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
    this.geometry.setIndex(indices);
    this.set(0);
    const half = props.add(this.geometry, props.finish('linen', DoubleSide), color), [x, y, z] = pane.center;
    half.frustumCulled = false;
    // One light for both halves, or a line would show where they meet.
    half.userData.place = new Vector3(x - pane.outward[0] * away, y, z - pane.outward[2] * away);
  }

  /** 0 gathers it at the side, 1 brings it to the middle. */
  set(closed: number): void {
    const { pane: { center, outward, width }, side, bottom, top, away, positions, normals } = this, half = width / 2 + 0.2, gathered = Math.max(0.16, half * 0.24), wide = gathered + (half + 0.03 - gathered) * closed;
    const [ox, , oz] = outward, folds = Math.round(half / FOLD) * 2 * Math.PI, deep = 0.052 - 0.026 * closed;
    for (let i = 0; i <= COLUMNS; i++) {
      const s = i / COLUMNS, along = side * (half - s * wide), turn = s * folds, slope = deep * folds * Math.cos(turn) / wide * -side, run = Math.hypot(1, slope);
      for (const [row, y, flare] of [[0, bottom, 1.25], [1, top, 0.85]] as const) {
        const inward = away + deep * flare * Math.sin(turn), at = (i * 2 + row) * 3;
        // Across the window is the outward direction turned by a quarter.
        positions.set([center[0] - oz * along - ox * inward, y, center[2] + ox * along - oz * inward], at);
        normals.set([(-ox + oz * slope) / run, 0, (-oz - ox * slope) / run], at);
      }
    }
    this.geometry.getAttribute('position').needsUpdate = this.geometry.getAttribute('normal').needsUpdate = true;
  }
}

/** A boat crossing a bay at sundown. Nothing but light and color, drawn anew for every moment. */
const film = (time: F): V3 => Fn(() => {
  const at = uv().toVar(), wide = vec2(16 / 9, 1), sun = vec2(0.62, 0.55), coast = float(0.44), away = length(at.sub(sun).mul(wide)).toVar();
  const sky = mix(vec3(1, 0.5, 0.24), vec3(0.09, 0.15, 0.42), smoothstep(0.42, 1, at.y)).add(vec3(1, 0.55, 0.25).mul(exp(away.mul(-5.5))).mul(0.8)).toVar();
  sky.assign(mix(sky, vec3(1, 0.9, 0.66).mul(1.5), smoothstep(0.078, 0.07, away)));
  sky.addAssign(vec3(0.6, 0.28, 0.2).mul(mx_noise_float(vec3(at.x.mul(3).add(time.mul(0.012)), at.y.mul(17), 2)).max(0)).mul(smoothstep(0.5, 0.72, at.y)));
  const ridge = (offset: number, rise: number, scale: number): F => coast.add(mx_noise_float(vec3(at.x.mul(scale).add(offset), 0.5, offset)).mul(0.5).add(0.5).mul(rise)) as unknown as F;
  sky.assign(mix(sky, vec3(0.4, 0.2, 0.26), step(at.y, ridge(3.1, 0.13, 3.4)).mul(smoothstep(0.66, 0.44, at.x.sub(0.3).abs().add(0.2)))));
  sky.assign(mix(sky, vec3(0.13, 0.08, 0.16), step(at.y, ridge(8.4, 0.2, 2.2)).mul(step(0.74, at.x).add(step(at.x, 0.17)).min(1))));
  const deep = coast.sub(at.y).max(0).toVar(), wave = mx_noise_float(vec3(at.x.mul(float(6).div(deep.mul(3).add(0.16))), at.y.mul(90).div(deep.mul(7).add(1)), time.mul(0.7))).toVar();
  const sea = mix(vec3(0.72, 0.36, 0.26), vec3(0.02, 0.06, 0.17), smoothstep(0, 0.32, deep)).mul(wave.mul(0.28).add(1)).toVar();
  sea.addAssign(vec3(1, 0.68, 0.36).mul(smoothstep(0.05, 0.42, wave)).mul(exp(at.x.sub(sun.x).abs().mul(deep.mul(-22).add(17)).negate())).mul(1.2));
  const picture = mix(sky, sea, step(at.y, coast)).toVar();
  const x = at.x.sub(float(0.2).add(time.mul(0.0035))).div(0.075).toVar(), y = at.y.sub(coast.sub(0.055).add(time.mul(1.3).sin().mul(0.0025))).div(0.21).toVar();
  const hull = step(0, y).mul(step(y, 0.13)).mul(step(x.abs(), y.mul(1.6).add(0.62))), sail = (from: number, to: number, foot: number, head: number): F => step(foot, y).mul(step(y, head)).mul(step(from, x)).mul(step(x, mix(float(to), float(from), y.sub(foot).div(head - foot)))) as unknown as F;
  picture.assign(mix(picture, vec3(0.05, 0.04, 0.08), hull.min(1)));
  picture.assign(mix(picture, vec3(1, 0.86, 0.68), max(sail(0.03, 0.74, 0.19, 1.02), step(0.19, y).mul(step(y, 0.88)).mul(step(x, -0.03)).mul(step(mix(float(-0.62), float(-0.03), y.sub(0.19).div(0.69)), x)))));
  return picture;
})() as unknown as V3;

export const make: DemoMaker = (context) => {
  const { session, stop: { place, box } } = context, home = session.home!, lighting = session.lighting!, { lampLevel, revision } = lighting, { plan, probes } = home, props = new Props(session, place.zone);
  // Lamps of a room without a window to speak of burn by day as well, whatever the others do.
  const own = plan.rooms.findIndex((r) => r.id === place.zone), room = plan.rooms[own], byDay = lampsByDay(plan)[own] === true, { zones } = home.materials;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches, before = lampLevel.value, level = uniform(0), clock = uniform(0);
  const drapes: Drape[] = plan.glazing.filter((g) => g.zone === place.zone && g.height > 0.9).flatMap((pane) => {
    // Cloth that hangs there already is drawn on across the window.
    const [ox, , oz] = pane.outward, [x, y, z] = pane.center, wide = pane.width / 2 + 0.7, reach = [Math.abs(oz) * wide + Math.abs(ox) * 0.2, Math.abs(ox) * wide + Math.abs(oz) * 0.2] as const, cx = x - ox * 0.3, cz = z - oz * 0.3;
    const wall = wallAt(plan, pane), found = clothIn(plan, place.zone, { min: [cx - reach[0], y - 0.6, cz - reach[1]], max: [cx + reach[0], y + pane.height / 2 + 0.6, cz + reach[1]] }), deep = found ? (x - found.middle[0]) * ox + (z - found.middle[2]) * oz : 0;
    // Other things are made of cloth too, a blind within the window for one.
    const cloth = deep > wall ? found : null, away = cloth ? deep + 0.07 : wall + 0.085, top = cloth?.top ?? Math.min(y + pane.height / 2 + 0.1, (room?.box.max[1] ?? Infinity) - 0.03);
    if (!cloth) props.add(new CylinderGeometry(0.012, 0.012, pane.width + 0.42, 14), props.finish('blackMetal'), '#2b2a28', [x - ox * away, top + 0.004, z - oz * away]).rotation.set(0, Math.atan2(ox, oz), Math.PI / 2, 'YXZ');
    return ([-1, 1] as const).map((side) => new Drape(props, pane, side, (room?.box.min[1] ?? 0) + 0.015, top, away, cloth?.color ?? new Color('#8b8a80')));
  });
  const set: Face = displayIn(plan, place.zone, box) ?? standing(props, box, place.facing);
  const screen = props.add(new PlaneGeometry(set.width, set.height), props.glow(film(clock as unknown as F).mul(level).mul(nits(420)) as unknown as V3), '#ffffff', [set.center[0] + set.facing[0] * 0.004, set.center[1], set.center[2] + set.facing[2] * 0.004]);
  screen.rotation.y = Math.atan2(set.facing[0], set.facing[2]);

  let on = false, time = 0, frames = 0;
  const state = h('p', { class: 'demo-state', role: 'status' }), label = h('span', null), toggle = button({ label: '', class: 'btn primary', press: () => { on = !on; show(on && still ? DONE : 0); settle(); } });
  toggle.removeAttribute('aria-label'); toggle.removeAttribute('title');
  const card = frame(context, 'Home Assistant routine, simulated', state, toggle);

  /** The home at a second of the routine. */
  const show = (seconds: number): void => {
    time = seconds;
    const { closed, dimmed, film: lit } = routine(on ? time : 0);
    for (const drape of drapes) drape.set(closed);
    lampLevel.value = 1 - (1 - LOW) * dimmed;
    if (byDay) zones.keepLit(own, dimmed === 0);
    session.hush = HUSH * (0.35 * closed + 0.65 * dimmed);
    level.value = lit;
    clock.value = Math.max(0, time - DIMMED);
    const text = stateAt(on, time);
    if (state.textContent !== text) state.textContent = text;
    const action = on ? 'Reset preview' : context.activity.action;
    if (label.textContent !== action) { label.textContent = action; fill(toggle, icon(on ? 'replay' : 'moon'), label); }
    if (on && time >= DONE) card.done(); else card.undone();
    props.moved();
  };
  /** Lets every room see the change. */
  const settle = (): void => { probes.invalidate(on && time < DONE ? 0 : 1); };
  show(0);
  settle();

  return {
    element: card.element,
    update: ({ delta }) => {
      if (!on) return false;
      if (still) return false;
      const running = time < DONE;
      if (running) {
        show(time + Math.min(delta, 0.1));
        // Only this room is captured while its light changes, often enough that no step is seen.
        if (time >= DONE) settle(); else if (frames++ % 2 === 0) probes.renew(props.zone);
      } else { time += delta; clock.value = time - DIMMED; }
      return true;
    },
    dispose: () => {
      props.dispose();
      // A light the visitor chose meanwhile stands.
      if (lighting.revision === revision) lampLevel.value = before;
      if (byDay && session.home === home) zones.keepLit(own, true);
      session.hush = 0;
      if (session.home === home) probes.invalidate();
    },
  };
};

/** A set of its own where the home has none. */
function standing(props: Props, { min, max }: { min: readonly number[]; max: readonly number[] }, facing: readonly [number, number] | null): Face {
  const [fx, fz] = facing ?? [0, 1], width = 1.24, height = 0.7, center = [(min[0]! + max[0]!) / 2, max[1]! + 0.4, (min[2]! + max[2]!) / 2] as const, back = props.add(new PlaneGeometry(width + 0.03, height + 0.03), props.finish('plastic', DoubleSide), '#141517', center);
  back.rotation.y = Math.atan2(fx, fz);
  return { center: [center[0] + fx * 0.002, center[1], center[2] + fz * 0.002], facing: [fx, 0, fz], width, height };
}

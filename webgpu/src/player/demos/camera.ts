import { BufferGeometry, DoubleSide, Float32BufferAttribute, PlaneGeometry, type Node } from 'three/webgpu';
import { Fn, exp, float, mx_noise_float, positionLocal, sin, smoothstep, uniform, vec3 } from 'three/tsl';
import type { Aabb, Vec2, Vec3 } from '../../scene/geometry/MeshBuilder';
import type { Site } from '../../navigation/Site';
import { remembered } from '../../app/ShadeMeter';
import { seeded } from '../../scene/noise';
import type { HomePlan, Plant } from '../../scene/plan';
import { button, fill, h, icon } from '../../ui/dom';
import { frame, type DemoMaker } from './demo';
import { Props } from './props';
import { makeSwan } from './swan';

type F = Node<'float'>;

const FROM = 1.5, TO = 7;
/** The moments the buttons step through. The last one is the answer itself. */
export const MOMENTS = [{ at: 2.45, caption: 'A bird clears the reeds.' }, { at: 5.6, caption: 'Frigate detects two birds.' }, { at: TO, caption: '' }] as const;
export const momentAt = (seconds: number): number => (seconds >= MOMENTS[2].at ? 2 : seconds >= MOMENTS[1].at ? 1 : 0);
export const stamp = (seconds: number): string => `07:14:0${Math.floor(seconds)}`;

/** Metres along the way and across it, of the first bird and the one that catches up. */
export function crossing(s: number): [Vec2, Vec2] {
  const ease = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); }, x = -0.1 + 0.547 * (s - 4) + 0.021 * Math.sin(2.84 * s);
  return [[x, -0.23 + 0.07 * Math.sin(0.8 * s)], [x - 1.57 + 0.275 * ease((s - 2) / 4.7), 0.57 + 0.091 * Math.sin(0.9 * s - 1.7) + 0.44 * (1 - ease(s / 4))]];
}

const within = (loop: readonly Vec2[], x: number, z: number): boolean => { let inside = false; for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) { const [ax, az] = loop[i]!, [bx, bz] = loop[j]!; if (az > z !== bz > z && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside; } return inside; };
export interface Crossing { eye: Vec3; middle: Vec3; /** Unit direction the birds swim in. */ along: Vec2; /** Metres of open water behind and ahead of the middle. */ free: number }

/** Natural water and how high it stands. */
export interface OpenWater { outline: readonly Vec2[]; holes: readonly (readonly Vec2[])[]; surface: number }
/** Ponds and the like in the garden, and the lake, river or sea the land is cut open for. */
export const openWaters = ({ waters, ground }: Pick<HomePlan, 'waters' | 'ground'>): OpenWater[] => [
  ...waters.filter((w) => !['pool', 'fountain'].includes(w.kind)).map(({ outline, holes = [], surface }) => ({ outline, holes, surface })),
  ...(ground.kind === 'lot' ? ground.cuts.flatMap(({ outline, water }) => (water ? [{ outline, holes: [], surface: water.level }] : [])) : []),
];

/** Depth of water a bird can swim in. */
const AFLOAT = 0.25;
/** The grid the water around a deck is looked at on, wide enough for a crossing 14 m away. */
const CELL = 0.5, CELLS = 72;

/** Whether nothing of the home, no rise of the land and no plant stands between an eye and a point. */
function inSight(site: Site, land: Site['ground'], plants: readonly Plant[], eye: Vec3, to: Vec3): boolean {
  const d = [to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]] as const, far = Math.hypot(...d), flat = Math.hypot(d[0], d[2]);
  for (let i = 1; i < 20; i++) { const t = i / 20; if (land(eye[0] + d[0] * t, eye[2] + d[2] * t) > eye[1] + d[1] * t) return false; }
  for (const { x, z, y, height } of plants) {
    const t = ((x - eye[0]) * d[0] + (z - eye[2]) * d[2]) / flat ** 2;
    if (height < 0.3 || t <= 0 || t >= 1 || Math.hypot(eye[0] + d[0] * t - x, eye[2] + d[2] * t - z) > Math.max(0.4, height * 0.28)) continue;
    if ((y ?? land(x, z)) + height > eye[1] + d[1] * t) return false;
  }
  return site.space.raycast(eye, [d[0] / far, d[1] / far, d[2] / far], far - 0.2) === null;
}

/** The best stretch of natural water to watch from a deck: open, near, lying across the view, and in sight down to its surface. */
export function findCrossing(site: Site, waters: readonly OpenWater[], { min, max }: Aabb, plants: readonly Plant[] = []): Crossing | null {
  const cx = (min[0] + max[0]) / 2, cz = (min[2] + max[2]) / 2, land = remembered(site.ground, CELL);
  const floats = (w: OpenWater, x: number, z: number): boolean => (x < min[0] - 0.4 || x > max[0] + 0.4 || z < min[2] - 0.4 || z > max[2] + 0.4) && within(w.outline, x, z) && !w.holes.some((hole) => within(hole, x, z)) && land(x, z) < w.surface - AFLOAT && !site.space.blocked(x, z, w.surface, 0.3);
  const posts: Vec3[] = [0.08, 0.36, 0.64, 0.92].flatMap((t): Vec3[] => { const x = min[0] + (max[0] - min[0]) * t, z = min[2] + (max[2] - min[2]) * t, y = max[1] + 1.5; return [[x, y, min[2] + 0.3], [x, y, max[2] - 0.3], [min[0] + 0.3, y, z], [max[0] - 0.3, y, z]]; });
  /** Metres of the deck itself that lie in front of a post. */
  const boards = (post: Vec3, dx: number, dz: number): number => Math.min(dx > 0 ? (max[0] - post[0]) / dx : dx < 0 ? (min[0] - post[0]) / dx : Infinity, dz > 0 ? (max[2] - post[2]) / dz : dz < 0 ? (min[2] - post[2]) / dz : Infinity);
  let best: Crossing | null = null, most = -Infinity;
  for (const water of waters) {
    // Asked about the same places again and again, so each is worked out once: 0 not yet, 1 open, 2 not.
    const known = new Uint8Array(CELLS * CELLS), open = (x: number, z: number): boolean => {
      const i = Math.round((x - cx) / CELL) + CELLS / 2, k = Math.round((z - cz) / CELL) + CELLS / 2, at = k * CELLS + i;
      return (known[at] ||= floats(water, cx + (i - CELLS / 2) * CELL, cz + (k - CELLS / 2) * CELL) ? 1 : 2) === 1;
    };
    const reach = (x: number, z: number, dx: number, dz: number): number => { let run = 0; while (run < 3.4 && open(x + dx * (run + 0.5), z + dz * (run + 0.5))) run += 0.3; return run; };
    for (let x = cx - 14; x <= cx + 14; x += 0.7) for (let z = cz - 14; z <= cz + 14; z += 0.7) {
      if (!open(x, z)) continue;
      for (let turn = 0; turn < Math.PI; turn += Math.PI / 12) {
        const dx = Math.cos(turn), dz = Math.sin(turn), side = Math.min(reach(x, z, -dz, dx), reach(x, z, dz, -dx)), free = Math.min(reach(x, z, dx, dz) + 1.4, reach(x, z, -dx, -dz));
        if (side < 0.6 || free < 1.8) continue;
        for (const post of posts) {
          const ex = x - post[0], ez = z - post[2], away = Math.hypot(ex, ez), across = Math.abs(ex * dz - ez * dx) / away;
          const score = Math.min(free, 3) * 0.7 + across * 1.6 - Math.abs(away - 8) * 0.16 + Math.min(side, 1.6) * 0.3 - boards(post, ex / away, ez / away) * 0.2;
          if (away < 4.5 || away > 13 || score <= most) continue;
          if (![-1.6, 0, 1.6].every((t) => inSight(site, land, plants, post, [x + dx * t, water.surface + 0.06, z + dz * t]))) continue;
          most = score;
          // From left to right, as the clip runs.
          const right = ex * dz - ez * dx > 0 ? 1 : -1;
          best = { eye: post, middle: [x, water.surface, z], along: [dx * right, dz * right], free };
        }
      }
    }
  }
  return best;
}

/** Two crests that spread behind a bird, and small ripples between them. */
const wake = (seconds: F): F => Fn(() => {
  const p = positionLocal.xz.toVar(), age = float(0.34).sub(p.x).toVar(), side = p.y.abs().toVar(), ripple = mx_noise_float(vec3(p.mul(7), seconds)).toVar();
  const wave = side.sub(age.max(0).sqrt().mul(0.32)).sub(age.mul(0.12)).add(ripple.mul(0.026)).toVar(), wide = age.mul(0.014).add(0.047);
  const near = wave.div(wide).toVar(), crest = exp(near.mul(near).negate()), echo = sin(wave.mul(37).add(ripple)).mul(smoothstep(-0.65, -0.1, wave)).mul(smoothstep(0, -0.085, wave)).max(0);
  return crest.add(echo.mul(0.4)).mul(smoothstep(0, 0.12, age)).mul(smoothstep(3.2, 0.3, age)).mul(ripple.mul(0.3).add(0.6)).mul(0.5);
})() as unknown as F;

/** Blades that lean every which way out of the water. */
function reeds(blades: number): BufferGeometry {
  const random = seeded(71), points: number[] = [], uvs: number[] = [], indices: number[] = [];
  for (let i = 0; i < blades; i++) {
    const turn = random() * 7, far = Math.sqrt(random()) * 0.55, x = Math.cos(turn) * far, z = Math.sin(turn) * far * 0.6, tall = 0.75 + random() * 0.75, face = random() * 7, lean = 0.05 + random() * 0.3, to = random() * 7, wide = 0.008 + random() * 0.007, first = points.length / 3;
    for (let k = 0; k <= 6; k++) { const t = k / 6, bend = lean * t * t * tall, w = wide * (1 - t ** 3); for (const s of [-1, 1]) { points.push(x + Math.cos(to) * bend + Math.cos(face) * w * s, t * tall * (1 - lean * t * 0.35) - 0.1, z + Math.sin(to) * bend + Math.sin(face) * w * s); uvs.push(s * w, t * tall); } if (k < 6) { const a = first + k * 2; indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const CORNERS = '<path d="M2 14V2h12M86 2h12v12M98 56v12H86M14 68H2V56" fill="none" stroke="#a6ffdc" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';

export const make: DemoMaker = (context) => {
  const { session, stop, stage, project, look } = context, { plan } = session.home!, place = findCrossing(session.nav.site!, openWaters(plan), stop.place.type === 'deck' ? stop.place.box : stop.box, plan.plants);
  if (!place) throw new Error('There is no open water to watch');
  const { eye, middle, along, free } = place, props = new Props(session, null), k = Math.min(1, free / 3), birds = [makeSwan(props, false), makeSwan(props, true)], clock = uniform(0), still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The way they swim is +X of the group; the camera is on its +Z side.
  props.group.position.set(...middle);
  props.group.rotation.y = -Math.atan2(along[1], along[0]);
  const ripple = props.plain(0.25);
  ripple.transparent = true; ripple.depthWrite = false; ripple.opacityNode = wake(clock as unknown as F);
  const wakes = birds.map(() => { const sheet = props.add(new PlaneGeometry(4.2, 3.2).rotateX(-Math.PI / 2).translate(-1.5, 0, 0), ripple, '#e6f1f2'); sheet.renderOrder = 3; sheet.castShadow = false; return sheet; });
  const green = props.finish('leaf', DoubleSide);
  for (const [x, z, size, turn] of [[-1.95, 0.95, 1, 0], [-2.7, 1.25, 1.15, 2], [-1.45, 1.5, 0.75, 4]] as const) { const clump = props.add(reeds(64), green, '#8a9a55', [x * k, 0, z]); clump.scale.setScalar(size); clump.rotation.y = turn; }
  const marks = birds.map(() => { const mark = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); mark.setAttribute('viewBox', '0 0 100 70'); mark.setAttribute('preserveAspectRatio', 'none'); mark.setAttribute('class', 'demo-mark'); mark.innerHTML = CORNERS; return mark; });
  const time = h('b', null), label = h('p', { class: 'demo-stamp', 'aria-hidden': 'true' }, 'Frigate simulation', time);
  stage.append(...marks, label);

  let at = FROM + 0.95, playing = false, step = -1;
  const caption = h('p', { class: 'demo-state', role: 'status' }), count = h('span', { class: 'demo-count' }), scrub = h('input', { type: 'range', class: 'range', min: FROM, max: TO, step: 0.01, 'aria-label': 'Time in the deck camera clip' });
  const run = (go: boolean): void => { playing = go; fill(play, icon(go ? 'pause' : 'play')); play.setAttribute('aria-label', go ? 'Pause the clip' : 'Play the clip'); session.wake(); };
  const play = button({ icon: 'play', label: 'Play the clip', class: 'tool', press: () => { if (!playing && at >= TO) show(FROM); run(!playing); } });
  const previous = button({ label: 'Previous', text: true, press: () => { run(false); show(MOMENTS[Math.max(0, step - 1)]!.at); } }), next = button({ label: 'Next', text: true, class: 'btn', press: () => { const last = step === 2; show(last ? FROM : MOMENTS[step + 1]!.at); run(last && !still); } });
  const card = frame(context, 'Frigate simulation', caption, h('div', { class: 'demo-line' }, play, scrub), h('div', { class: 'demo-line' }, previous, count, next));

  const show = (seconds: number): void => {
    at = seconds;
    clock.value = at;
    const now = crossing(at), ahead = crossing(at + 0.01);
    birds.forEach((bird, i) => {
      const [x, z] = now[i]!, [ax, az] = ahead[i]!, turn = -Math.atan2(az - z, ax - x);
      bird.root.position.set(x * k, bird.root.position.y, z);
      bird.root.rotation.y = turn;
      bird.pose(at);
      wakes[i]!.position.set(x * k, 0.008 + i * 0.002, z);
      wakes[i]!.rotation.y = turn;
    });
    props.moved();
    scrub.valueAsNumber = at;
    scrub.style.setProperty('--at', `${(at - FROM) / (TO - FROM) * 100}%`);
    scrub.setAttribute('aria-valuetext', `${stamp(at)} in the morning`);
    time.textContent = stamp(at);
    const now_ = momentAt(at);
    if (now_ === step) return;
    step = now_;
    count.textContent = `${step + 1} of 3`;
    previous.disabled = step === 0;
    next.replaceChildren(h('span', null, step === 2 ? 'Replay' : 'Next'));
    caption.textContent = MOMENTS[step]!.caption;
    caption.hidden = step === 2;
    if (step === 2) card.done(); else card.undone();
  };
  scrub.addEventListener('input', () => { run(false); show(scrub.valueAsNumber); });
  show(at);
  const across: Vec3 = [Math.abs(along[0]) * 1.5 + 0.4, 0.45, Math.abs(along[1]) * 1.5 + 0.4], focus: Vec3 = [middle[0], middle[1] + 0.4, middle[2]];
  void look({ eye, focus, box: { min: [focus[0] - across[0], focus[1] - across[1], focus[2] - across[2]], max: [focus[0] + across[0], focus[1] + across[1], focus[2] + across[2]] }, place: stop.place, whole: false });

  return {
    element: card.element,
    update: ({ delta }) => {
      if (playing) { show(Math.min(TO, at + Math.min(delta, 0.1))); if (at >= TO) run(false); }
      // Corners around each bird once it has been noticed.
      birds.forEach(({ root }, i) => {
        const mark = marks[i]!, { x, z } = root.position, turn = props.group.rotation.y, c = Math.cos(turn), s = Math.sin(turn), wx = middle[0] + x * c + z * s, wz = middle[2] - x * s + z * c;
        const spots = at < MOMENTS[1].at ? [] : [[-0.72, -0.02], [0.92, -0.02], [-0.72, 0.98], [0.92, 0.98]].map(([dx, y]) => project([wx + dx! * c, middle[1] + y!, wz - dx! * s]));
        if (spots.length === 0 || spots.some((p) => !p)) { mark.style.display = 'none'; return; }
        const xs = spots.map((p) => p!.x), ys = spots.map((p) => p!.y), left = Math.min(...xs), top = Math.min(...ys);
        mark.style.cssText = `left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;width:${(Math.max(...xs) - left).toFixed(1)}px;height:${(Math.max(...ys) - top).toFixed(1)}px`;
      });
      return playing;
    },
    dispose: () => props.dispose(),
  };
};

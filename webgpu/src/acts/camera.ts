import { facing, headingOf, turnTo } from '../navigation/pose';
import type { Site } from '../navigation/Site';
import { LENS } from '../navigation/WalkSpace';
import type { Aabb, Vec3 } from '../scene/geometry/MeshBuilder';
import type { HomePlan, Leaf } from '../scene/plan';
import { composed, type Framing } from '../player/views';

/** Somebody in the picture: his eyes, the way he faces, and his feet. */
export interface Seen { eye: Vec3; yaw: number; floor: number; /** A light has no face and no body. */ light?: boolean; /** Where he still walks: the turns of his way. */ way?: readonly Vec3[] }
/** What a picture has to show. */
export interface Ask {
  kind: 'wide' | 'two' | 'over' | 'thing';
  /** Whoever counts first: the one who speaks or does something, then the other. */ who: readonly Seen[];
  thing: Vec3 | null;
  /** Everybody who is there, as they may stand in the way. */ all: readonly Seen[];
  /** The lamps that hang or stand about: their shades are in nobody's way on foot, and in everybody's in a picture. */ lamps?: readonly Readonly<Vec3>[];
  /** What else stands about that nobody walks into: see `standing`. */ about?: readonly Aabb[];
  /** The middle of what card and bar leave free, from -1 to 1 to the right and up, and half its width and height. */ free: { x: number; y: number; w: number; h: number };
}
export interface Look { eye: Vec3; target: Vec3; /** On which side of the two it stands: it stays there for the whole scene. */ side: number; score: number }

/** Metres from a lens to a face at least, and how wide a body is that stands in the way. */
const FACE = 0.85, BODY = 0.5;
/** Metres from the bulb of a lamp to the edge of its shade. */
const SHADE = 0.32;
/** Metres around the middle of a light in which one looks into it, seen at the distance of a face. */
const GLOW = 0.42;
/** Share of the free part of the picture that a subject may fill. */
const FILLS = 0.8;
/** Radians from straight ahead within which a face still counts as seen. */
const PROFILE = 1.75, BEHIND = 1.95;
const TESTED = 160;
/** The worth of a picture below which another one is looked for. */
const POOR = -1.5;
/** Metres around a face that are a head, and around a body with its arms. */
const HEAD = 0.17, ARMS = 0.36;
/** What a second face is worth in a picture of two, and what it costs to see somebody without his head. */
const SECOND = 0.5, HEADLESS = 1.8;
/** Plants, lamps and screens, and the leaves of doors as they stand open: a visitor walks past them, and a picture of people does not go through them. */
const STANDS = /plant|palm|paradise|peace-lily|fiddle|fern|cactus|pampas|monstera|tree|aloe|lamp$|vase|jug|desk-set|monitor|bouquet|lantern|laptop/, HANGS = /pendant|hanging|wall|ceiling/;
export function standing({ items, leaves = [] }: Pick<HomePlan, 'items' | 'leaves'>): Aabb[] {
  return [...leaves.flatMap(slats), ...items.filter((i) => i.size[1] > 0.2 && STANDS.test(i.type) && !HANGS.test(i.type)).map(({ at: [x, y, z], size: [w, h, d], turn }): Aabb => { const a = turn * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), e = (w * c + d * s) * 0.4, f = (w * s + d * c) * 0.4; return { min: [x - e, y, z - f], max: [x + e, y + h, z + f] }; })];
}
/** Metres around a leaf within which it hides half of a face, and in how many upright strips one is taken that stands askew: a single box around it would be a cupboard. */
const LEAF = 0.13, STRIPS = 5;
function slats({ from: [x, z], to, y, high }: Leaf): Aabb[] {
  const dx = to[0] - x, dz = to[1] - z, n = Math.min(Math.abs(dx), Math.abs(dz)) < 0.06 ? 1 : STRIPS;
  return Array.from({ length: n }, (_, i): Aabb => { const a = [x + dx * i / n, z + dz * i / n] as const, b = [x + dx * (i + 1) / n, z + dz * (i + 1) / n] as const; return { min: [Math.min(a[0], b[0]) - LEAF, y, Math.min(a[1], b[1]) - LEAF], max: [Math.max(a[0], b[0]) + LEAF, y + high, Math.max(a[1], b[1]) + LEAF] }; });
}
/** Whether a line passes through one of them. */
function veiled(eye: Vec3, to: Vec3, about: readonly Aabb[] = []): boolean {
  const d = minus(to, eye), l = length(d);
  return about.some(({ min, max }) => { let near = 0, far = 1 - 0.12 / l; for (const k of [0, 1, 2] as const) { if (Math.abs(d[k]) < 1e-6) { if (eye[k] < min[k] || eye[k] > max[k]) return false; continue; } const a = (min[k] - eye[k]) / d[k], b = (max[k] - eye[k]) / d[k]; near = Math.max(near, Math.min(a, b)); far = Math.min(far, Math.max(a, b)); } return near < far; });
}
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v)), minus = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], length = (v: Readonly<Vec3>): number => Math.hypot(...v);

/** What of them has to be in the picture: faces and hands; of the whole company from the knees up. */
function points({ kind, who, thing }: Ask): Vec3[] {
  const own: Vec3[] = [];
  for (const { eye, floor, light } of kind === 'over' ? who.slice(0, 1) : who) { own.push([eye[0], eye[1] + (light ? 0.14 : 0.2), eye[2]]); if (!light) own.push([eye[0], kind === 'wide' ? floor + 0.45 : eye[1] - (kind === 'over' ? 0.6 : 0.68), eye[2]]); }
  if (thing) own.push([thing[0], thing[1] - 0.12, thing[2]]);
  return own;
}
/** Metres that a camera has to stand away for all of it, seen along a heading. */
function away(own: readonly Vec3[], focus: Vec3, heading: number, { tan, aspect }: Framing, { w, h }: Ask['free']): number {
  const right = facing(heading - Math.PI / 2), ahead = facing(heading);
  let need = 0;
  for (const p of own) { const d = minus(p, focus), x = Math.abs(d[0] * right[0] + d[2] * right[2]) + 0.24, deep = d[0] * ahead[0] + d[2] * ahead[2]; need = Math.max(need, x / (tan * aspect * w * FILLS) - deep, (Math.abs(d[1]) + 0.05) / (tan * h * FILLS) - deep); }
  return need;
}
/** Whether a line from a lens passes somebody else's body. */
function hidden(eye: Vec3, to: Vec3, all: readonly Seen[]): boolean {
  const d = minus(to, eye), run = Math.hypot(d[0], d[2]) || 1;
  return all.some((o) => { if (o.light) return false; const ox = o.eye[0] - eye[0], oz = o.eye[2] - eye[2], along = (ox * d[0] + oz * d[2]) / run; if (along < 0.15 || along > run - 0.3) return false; const off = Math.abs(ox * d[2] - oz * d[0]) / run, y = eye[1] + d[1] * along / run; return off < BODY && y < o.eye[1] + 0.2 && y > o.floor; });
}
/** Whether a lampshade hangs before it. */
function shaded(eye: Vec3, to: Vec3, { lamps = [] }: Ask): boolean {
  const d = minus(to, eye), l = length(d);
  return lamps.some((at) => { const o = minus(at, eye), along = (o[0] * d[0] + o[1] * d[1] + o[2] * d[2]) / l; return along > 0 && along < l - 0.1 && length(o) ** 2 - along ** 2 < SHADE ** 2; });
}
/** Whether a companion's light shines in the picture before it. */
function dazzled(eye: Vec3, to: Vec3, all: readonly Seen[]): boolean {
  const d = minus(to, eye), l = length(d);
  return all.some((o) => { if (!o.light) return false; const q = minus(o.eye, eye), along = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / l; return along > 0 && along < l - 0.12 && length(q) ** 2 - along ** 2 < (GLOW * along / l) ** 2; });
}
/** Metres at which a way passes a place. */
function pass([x, , z]: Vec3, from: Vec3, to: Vec3): number { const dx = to[0] - from[0], dz = to[2] - from[2], t = clamp(((x - from[0]) * dx + (z - from[2]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(from[0] + dx * t - x, from[2] + dz * t - z); }
function sees(site: Site, eye: Vec3, to: Vec3, all: readonly Seen[]): boolean {
  const d = minus(to, eye), l = length(d), hit = site.space.raycast(eye, [d[0] / l, d[1] / l, d[2] / l], l);
  return (!hit || hit.distance > l - 0.3) && !hidden(eye, to, all);
}
const inAir = (site: Site, eye: Vec3, inside: boolean): boolean => site.air.indoors(eye) === inside && !site.space.blocked(eye[0], eye[2], eye[1], 0.22, LENS);

/** Where something is in a picture whose middle is at `focus`: to the right and up, 1 at the edge, and how far ahead. */
function inPicture(eye: Vec3, at: Vec3, focus: Vec3, { tan, aspect }: Framing): { right: number; up: number; deep: number } {
  const f = minus(focus, eye), d = minus(at, eye), run = Math.hypot(f[0], f[2]) || 1, deep = (d[0] * f[0] + d[2] * f[2]) / run, far = Math.max(0.01, deep);
  return { right: (d[2] * f[0] - d[0] * f[2]) / run / far / (tan * aspect), up: (d[1] / far - f[1] / run) / tan, deep };
}
/** Whether a body is in the picture without all of its head. */
function headless(eye: Vec3, { eye: head, floor, light }: Seen, focus: Vec3, lens: Framing, { w, h }: Ask['free']): boolean {
  const { right, up, deep } = inPicture(eye, head, focus, lens), size = 1 / Math.max(0.1, deep) / lens.tan, r = HEAD * size, x = Math.abs(right);
  if (light || deep < -0.1 || x - ARMS * size / lens.aspect > w || up - (head[1] - floor) * size > h || up + r < -h) return false;
  return x + r / lens.aspect > w || up + r > h;
}
/** Whether somebody is seen in the picture that is there: his face is free, within it, and not turned away. */
export function shows(site: Site, { eye, target }: Pick<Look, 'eye' | 'target'>, who: Seen, { all, free, about }: Pick<Ask, 'all' | 'free' | 'about'>, lens: Framing): boolean {
  const { right, up, deep } = inPicture(eye, who.eye, target, lens);
  if (!who.light && Math.abs(turnTo(who.yaw, Math.atan2(eye[0] - who.eye[0], eye[2] - who.eye[2]))) > BEHIND) return false;
  return deep > 0.3 && Math.abs(right - free.x) < free.w && Math.abs(up - free.y) < free.h && sees(site, eye, who.eye, all) && !veiled(eye, who.eye, about);
}

/** How well a place shows what is asked, higher is better; null where it does not at all. */
function judge(site: Site, eye: Vec3, ask: Ask, focus: Vec3, lens: Framing): number | null {
  const near = Math.min(Infinity, ...(ask.lamps ?? []).map((l) => length(minus(l, eye))));
  if (near < SHADE * 2) return null;
  if (ask.all.some((o) => Math.hypot(o.eye[0] - eye[0], o.eye[2] - eye[2]) < (ask.kind === 'over' ? 0.7 : FACE))) return null;
  let score = Math.min(0, near - 1.3) * 0.8;
  const faces = ask.kind === 'over' ? ask.who.slice(0, 1) : ask.who;
  faces.forEach((o, i) => {
    const weight = i === 0 ? 1.5 : 1;
    if (!sees(site, eye, o.eye, ask.all) || shaded(eye, o.eye, ask) || veiled(eye, o.eye, ask.about)) { score -= 2.6 * weight; return; }
    if (o.light) return;
    if (dazzled(eye, o.eye, ask.all)) score -= 2 * weight; else if (dazzled(eye, [o.eye[0], o.eye[1] - 0.5, o.eye[2]], ask.all)) score -= weight;
    const off = Math.abs(turnTo(o.yaw, Math.atan2(eye[0] - o.eye[0], eye[2] - o.eye[2])));
    score += weight * (off < PROFILE ? 0.5 - Math.max(0, off - 0.7) * 0.35 : -0.5 - (off - PROFILE));
  });
  // Nobody walks right past the lens.
  for (const { way } of ask.all) if (way) { const near = Math.min(...way.slice(1).map((to, i) => pass(eye, way[i]!, to))); if (near < 0.95) score -= near < 0.65 ? 4.5 : 1.6; }
  // From the next room one looks through frames and panes.
  if (site.roomAt(eye)?.id !== site.roomAt(ask.who[0]!.eye)?.id) score -= 2.6;
  // Whoever else is there is in the picture with all of his head, or not at all.
  for (const o of ask.all) if (!o.way && o !== ask.who[0] && headless(eye, o, focus, lens, ask.free)) score -= HEADLESS;
  if (ask.thing && (shaded(eye, ask.thing, ask) || veiled(eye, ask.thing, ask.about))) score -= 1.6;
  else if (ask.thing && !sees(site, eye, ask.thing, ask.all.filter((o) => Math.hypot(o.eye[0] - ask.thing![0], o.eye[2] - ask.thing![2]) > 0.55))) score -= 1.6;
  // Something close before the lens spoils a picture, and a wall right behind them makes it flat.
  const yaw = headingOf(focus[0] - eye[0], focus[2] - eye[2]);
  const beside = (dx: number): Vec3 => { const f = facing(yaw - dx, -0.12); return [eye[0] + f[0] * 0.9, eye[1] + f[1] * 0.9, eye[2] + f[2] * 0.9]; };
  for (const dx of [-0.3, 0, 0.3]) if (veiled(eye, beside(dx), ask.about)) score -= 0.8;
  for (const dx of [-0.5, 0.5, -0.25, 0.25]) score += Math.min(0, (site.space.raycast(eye, facing(yaw - dx, -0.12), 2)?.distance ?? 2) - 0.9) * 0.7;
  score += Math.min(4, site.space.raycast([focus[0], eye[1], focus[2]], facing(yaw), 4)?.distance ?? 4) * 0.07;
  return score;
}

/** Finds where to stand for a picture of people: they are seen from the front or the side, whole within what is free of the picture, with nothing before them. `last`: where the camera stands, which is kept where it will do. */
export function lookAt(site: Site, ask: Ask, lens: Framing, last: Look | null = null): Look | null {
  const all = find(site, ask, lens, last);
  // Where somebody stands so close that his head is cut off, both are shown.
  if (ask.kind === 'over' && ask.who.length > 1 && (!all || all.score < 0)) { const both = find(site, { ...ask, kind: 'two', thing: null }, lens, last); return both && (!all || both.score - SECOND > all.score) ? both : all; }
  if (ask.kind === 'over' || (all && all.score > POOR)) return all;
  // A room too small for all of them, or a card too tall: then the one who counts, well seen.
  const one = find(site, { ...ask, kind: 'over', thing: null }, lens, last);
  return one && (!all || one.score > all.score) ? one : all;
}
function find(site: Site, ask: Ask, lens: Framing, last: Look | null): Look | null {
  const own = points(ask);
  if (own.length === 0) return null;
  const middle = (k: 0 | 1 | 2): number => { const all = own.map((p) => p[k]); return (Math.min(...all) + Math.max(...all)) / 2; }, focus: Vec3 = [middle(0), middle(1), middle(2)], inside = site.air.indoors(ask.who[0]!.eye), [a, b] = ask.who, line = a && b ? headingOf(b.eye[0] - a.eye[0], b.eye[2] - a.eye[2]) : null, floor = Math.min(...ask.who.map((o) => o.floor)), found: { eye: Vec3; score: number; side: number }[] = [];
  const sideOf = (eye: Vec3): number => (line === null ? 0 : Math.sign(turnTo(line, headingOf(eye[0] - focus[0], eye[2] - focus[2]))) * (a!.eye[0] + a!.eye[2] * 1.37 < b!.eye[0] + b!.eye[2] * 1.37 ? 1 : -1));
  for (let i = 0; i < 30; i++) {
    const turn = i / 30 * 2 * Math.PI, out = facing(turn), base = Math.max(ask.kind === 'thing' ? 0.95 : 1.25, away(own, focus, turn + Math.PI, lens, ask.free));
    for (const stretch of [1, 1.18, 0.86, 1.4, 1.75]) for (const lift of [0.05, 0.3, -0.18]) {
      const d = base * stretch, eye: Vec3 = [focus[0] + out[0] * d, clamp(focus[1] + lift + (ask.kind === 'wide' ? 0.22 : 0), floor + 0.85, floor + 1.95), focus[2] + out[2] * d], side = sideOf(eye);
      let score = -Math.abs(Math.log(stretch)) * (stretch < 1 ? 2.6 : 1) - Math.abs(lift - 0.05) * 0.5 - Math.max(0, d - 4.5) * 0.25;
      if (last && last.side !== 0 && side !== 0 && side !== last.side) score -= 1.1;
      // For two who talk the lens looks past the shoulder of the one who listens.
      if (ask.kind === 'over' && line !== null) score -= Math.abs(Math.abs(turnTo(line, turn)) - 0.55) * 0.8;
      if ((ask.kind === 'two' || ask.kind === 'thing') && line !== null) score -= Math.abs(Math.abs(turnTo(line, turn)) - Math.PI / 2) * 0.22;
      if (last) { const moved = length(minus(eye, last.eye)); if (moved > 0.12 && moved < 0.9) score -= 0.25; }
      found.push({ eye, score, side });
    }
  }
  let best: Look | null = null, tested = 0;
  for (const { eye, score, side } of found.sort((x, y) => y.score - x.score)) {
    if ((best && best.score > 0 && tested >= TESTED) || (best && score + 3.6 < best.score)) break;
    if (!inAir(site, eye, inside)) continue;
    tested++;
    const worth = judge(site, eye, ask, focus, lens);
    if (worth !== null && (!best || score + worth > best.score)) best = { eye, target: focus, side, score: score + worth };
  }
  // The picture that is there goes on as long as it is nearly as good: every cut has to be worth it.
  if (last && inAir(site, last.eye, inside)) {
    const heading = headingOf(focus[0] - last.eye[0], focus[2] - last.eye[2]), d = Math.hypot(focus[0] - last.eye[0], focus[2] - last.eye[2]), need = away(own, focus, heading, lens, ask.free), worth = judge(site, last.eye, ask, focus, lens), stretch = d / Math.max(0.8, need);
    if (worth !== null && stretch > 0.85 && stretch < (ask.kind === 'over' ? 1.4 : 2.1)) { const score = worth - Math.abs(Math.log(stretch)) * 0.8 + 0.55; if (!best || score > best.score) best = { eye: last.eye, target: focus, side: last.side, score }; }
  }
  return best && { ...best, target: composed({ eye: best.eye, focus: best.target }, lens, ask.free.x, ask.free.y) };
}

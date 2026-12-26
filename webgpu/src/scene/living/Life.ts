import { BufferAttribute, Vector3, type Group, type Mesh } from 'three/webgpu';
import type { HomePlan, PackedBatch } from '../plan';
import type { SkyAndLightingSystem } from '../SkyAndLightingSystem';
import { Drift } from './Drift';
import { Movers, REACH } from './Movers';
import type { MarkKind } from './marks';
import { Rain } from './Rain';
import { shelter } from './shelter';
import { weather } from './weather';

/** The wind of a fair day, and how much of it is left for somebody who asks for less motion. It grows with the rain. */
const FAIR = 1.5, CALM = 0.3, STORMY = 1.1;
/** Seconds over which everything comes to rest or wakes, the evening's windows light up, and the breath of wind that somebody drags along dies down. */
const EASE = 2.5, DUSK = 80, DRAFT = 0.5;
/** Seconds in which rain sets in at the soonest, and milliseconds of a frame for finding out what it falls on. */
const SETS_IN = 1.2, PER_FRAME = 2;

export interface Spot { at: readonly [number, number, number]; reach: number }
/** Metres from which one sees that something steams or breathes. */
const SEEN: Partial<Record<MarkKind, number>> = { cup: 4, pot: 6, kettle: 5, core: 6 };

export interface Watched { elapsed: number; viewer: Vector3; exposure: number; /** The home lies open like a doll's house. */ opened: boolean; reduced: boolean; /** Nobody has touched a phone for a while. */ asleep: boolean }

/** All that lives in a home when nobody acts. */
export class Life {
  private readonly drift: Drift;
  private readonly rain: Rain;
  private readonly movers: Movers;
  private readonly before = new Vector3(NaN);
  private readonly pace = new Vector3();
  private readonly lasting: readonly Spot[];
  private readonly candles: readonly Spot[];
  private sheltering: Generator<void, void> | null = null;
  private sheltered = false;
  private awake = 1;
  private evening = 0;
  /** How high candles burn: with the lamps, and not by day, when nobody would have lit them. */
  private burning = 1;
  private now = 0;

  constructor(private readonly plan: HomePlan, private readonly ground: (x: number, z: number) => number, private readonly lighting: SkyAndLightingSystem, meshes: readonly Mesh[], group: Group, level: 1 | 2, gathered: boolean) {
    this.drift = new Drift(plan, level, gathered);
    this.rain = new Rain(level, gathered);
    this.movers = new Movers(plan.living?.moves ?? [], meshes);
    const { marks = [], moves = [] } = plan.living ?? {};
    this.lasting = [...marks.flatMap(({ kind, at }) => { const reach = SEEN[kind]; return reach ? [{ at, reach }] : []; }), ...moves.filter((m) => m.kind !== 'flame' && m.kind !== 'still').map(({ kind, pivot }) => ({ at: pivot, reach: REACH[kind] }))];
    this.candles = [...this.lasting, ...moves.filter((m) => m.kind === 'flame').map(({ kind, pivot }) => ({ at: pivot, reach: REACH[kind] }))];
    group.add(this.drift.mesh, this.rain.mesh);
    weather.alive.value = 1;
  }

  /** Where something moves now. */
  get spots(): readonly Spot[] { return this.burning > 0 ? this.candles : this.lasting; }
  /** What no probe may catch. */
  get meshes(): Mesh[] { return [this.drift.mesh, this.rain.mesh]; }
  /** Everything has come to rest, and the picture may stay as it is. */
  get resting(): boolean { return this.awake === 0; }
  /** It rains, but not here yet. */
  get gathering(): boolean { return (weather.rain.value as number) < this.lighting.rain; }

  update({ elapsed, viewer, exposure, opened, reduced, asleep }: Watched): void {
    const { lighting } = this, passed = Math.max(0, Math.min(0.2, elapsed - this.now));
    this.now = elapsed;
    this.awake = Math.min(1, Math.max(0, this.awake + (asleep ? -passed : passed) / EASE));
    if (this.resting) { weather.wind.value = 0; return; }
    if (lighting.rain > 0 && !this.sheltered) this.seekShelter();
    weather.rain.value = this.sheltered ? Math.min(lighting.rain, (weather.rain.value as number) + passed / SETS_IN) : 0;
    weather.wind.value = (reduced ? CALM : FAIR + STORMY * (weather.rain.value as number)) * this.awake;
    // Whoever arrives in the dark finds most of them lit.
    const dark = lighting.lampLevel.value > 0.45 && lighting.sunPosition.elevation < 0.03;
    this.evening = dark ? Math.min(1, this.evening === 0 ? 0.55 : this.evening + passed / DUSK) : 0;
    weather.evening.value = dark ? this.evening : 1;
    if (passed > 0 && !Number.isNaN(this.before.x) && this.before.distanceToSquared(viewer) < 1) this.pace.lerp(this.before.subVectors(viewer, this.before).divideScalar(passed).clampLength(0, 2.5), 1 - Math.exp(-passed / DRAFT));
    this.before.copy(viewer);
    this.burning = Math.round(Math.min(1, Math.max(0, lighting.lampLevel.value * 5 - 0.75)) * 8) / 8;
    if (!opened) this.movers.update({ t: elapsed, hour: lighting.hour, viewer, pace: this.pace, calm: reduced, burning: this.burning });
    this.drift.update(viewer, lighting, exposure, this.burning, !opened && !reduced);
    this.rain.update(lighting.ambience.outdoor, this.awake, !opened && !reduced);
  }

  /** Finds out what stops the rain, a little in every frame. */
  private seekShelter(): void {
    const steps = this.sheltering ??= shelter(this.plan, this.ground), start = performance.now();
    do this.sheltered = steps.next().done === true; while (!this.sheltered && performance.now() - start < PER_FRAME);
  }

  dispose(): void {
    this.movers.dispose(); this.drift.dispose(); this.rain.dispose();
    weather.alive.value = 0; weather.wind.value = 1; weather.rain.value = 0; weather.evening.value = 1;
  }
}

/** Marks the corners of what turns fast. */
export function spinning(plan: HomePlan, batch: number, corners: number): BufferAttribute | null {
  const own = (plan.living?.moves ?? []).filter((m) => m.kind === 'fan').flatMap((m) => m.corners).filter((c) => c.batch === batch);
  if (own.length === 0) return null;
  const out = new Float32Array(corners);
  for (const { from, to } of own) out.fill(1, from, to);
  return new BufferAttribute(out, 1);
}

/** How far each corner of hanging cloth may swing: nothing at its head and most at its hem. */
export function swings(plan: HomePlan, batch: number, corners: number, positions: ArrayLike<number>): BufferAttribute | null {
  const out = new Float32Array(corners);
  let any = false;
  for (const { top, bottom, corners: own } of plan.living?.sways ?? []) for (const { batch: at, from, to } of own) if (at === batch) {
    any = true;
    for (let i = from; i < to; i++) { const down = (top - positions[i * 3 + 1]!) / Math.max(top - bottom, 0.1); out[i] = down * down * Math.min(0.02, (top - bottom) * 0.012); }
  }
  return any ? new BufferAttribute(out, 1) : null;
}

/** Square metres from which a piece of glass counts as a pane, and metres before and behind it at which one tells what lies there. */
const PANE = 0.02, STEP_OUT = 0.45;
/** Which side of its panes the weather is on, along their normals: 1, -1, 2 for both, as with a railing, and 0 for what stands in a room, as the door of a cupboard. */
export function weathersides({ glazing, rooms }: Pick<HomePlan, 'glazing' | 'rooms'>, { positions: p, indices }: Pick<PackedBatch, 'positions' | 'indices'>): BufferAttribute {
  const out = new Float32Array(p.length / 3), boxes = rooms.filter((r) => r.indoor).map((r) => r.box);
  const inside = (x: number, y: number, z: number, beyond: number): boolean => boxes.some(({ min, max }) => x > min[0] - beyond && x < max[0] + beyond && z > min[2] - beyond && z < max[2] + beyond && y > min[1] - 0.3 && y < max[1] + 0.3);
  for (let t = 0; t < indices.length; t += 3) {
    const corners = [indices[t]!, indices[t + 1]!, indices[t + 2]!] as const, [a, b, c] = corners, side = (i: number, k: number): number => p[i * 3 + k]! - p[a * 3 + k]!;
    const nx = side(b, 1) * side(c, 2) - side(b, 2) * side(c, 1), ny = side(b, 2) * side(c, 0) - side(b, 0) * side(c, 2), nz = side(b, 0) * side(c, 1) - side(b, 1) * side(c, 0), flat = Math.hypot(nx, nz);
    if (Math.hypot(nx, ny, nz) < PANE * 2 || Math.abs(ny) > flat) continue;
    const [x, y, z] = [0, 1, 2].map((k) => (p[a * 3 + k]! + p[b * 3 + k]! + p[c * 3 + k]!) / 3) as [number, number, number], ahead = [nx / flat, nz / flat] as const;
    const own = glazing.find(({ center, width, height, outward }) => { const dx = x - center[0], dz = z - center[2]; return Math.abs(dx * outward[0] + dz * outward[2]) < 0.2 && Math.abs(dx * outward[2] - dz * outward[0]) < width / 2 + 0.1 && Math.abs(y - center[1]) < height / 2 + 0.15 && Math.abs(ahead[0] * outward[0] + ahead[1] * outward[2]) > 0.95; });
    let faces = 0;
    if (own) faces = Math.sign(ahead[0] * own.outward[0] + ahead[1] * own.outward[2]);
    else if (!inside(x, y, z, -0.04)) { const front = inside(x + ahead[0] * STEP_OUT, y, z + ahead[1] * STEP_OUT, 0), back = inside(x - ahead[0] * STEP_OUT, y, z - ahead[1] * STEP_OUT, 0); faces = front && back ? 0 : front ? -1 : back ? 1 : 2; }
    for (const i of corners) out[i] = faces;
  }
  return new BufferAttribute(out, 1);
}

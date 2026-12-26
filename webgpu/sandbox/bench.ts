// Times the CPU work of loading a home, part by part. `node sandbox/bench.mjs` builds it and runs it in Node and in Chromium, each home in a thread of its own, as the app plans it.
import { NavGrid } from '../src/navigation/NavGrid';
import { WalkSpace } from '../src/navigation/WalkSpace';
import { MeshBuilder, type Surface, type Vec3 } from '../src/scene/geometry/MeshBuilder';
import { OCCLUSION_DEFAULTS, prepareBake } from '../src/scene/geometry/occlusionBake';
import { seeded } from '../src/scene/noise';
import { packBatches, type Luminaire, type PlanRoom } from '../src/scene/plan';
import { bring } from '../src/scene/furniture/things';
import { planPlace } from '../src/scene/planPlace';
import { createGround } from '../src/scene/terrain';
import { bakePlain } from '../src/wasm/bake';
import { bakeFast } from '../src/wasm/fastBake';

await bring('all');

/** Milliseconds by part. The runner wraps the functions named in `bench.mjs`, which add themselves up here. */
export type Times = Record<string, number>;
export interface BenchResult { /** The first run, before the engine has warmed up: what a visitor waits for. */ cold: Times; /** Median of the later runs. */ warm: Times; size: Record<string, number> }
declare global { var benchTimes: Times | undefined }

const timed = <T>(name: string, run: () => T): T => { const t = performance.now(), out = run(), times = globalThis.benchTimes ??= {}; times[name] = (times[name] ?? 0) + performance.now() - t; return out; };

/** The last builder used, for the sizes of what went into the bake. */
let builder = new MeshBuilder();
const batch = MeshBuilder.prototype.batch;
MeshBuilder.prototype.batch = function (this: MeshBuilder, ...given) { builder = this; return batch.apply(this, given); };

/** A furnished two-storey house as large as the biggest home, for when the real ones are still being built. */
export function crowded(b: MeshBuilder, { boxes, charts, vertices }: { boxes: number; charts: number; vertices: number }): { rooms: PlanRoom[]; lamps: Luminaire[] } {
  const random = seeded(5), rooms: PlanRoom[] = [], lamps: Luminaire[] = [], W = 4.5, D = 4, H = 2.9, wall: Surface = { finish: 'plaster' }, wood: Surface = { finish: 'oak' };
  const span = (a: number, z: number): number => a + (z - a) * random();
  for (let level = 0; level < 2; level++) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const id = `room-${level}-${i}-${j}`, x = i * W, y = level * 3.2, z = j * D;
    rooms.push({ id, name: id, indoor: true, level, box: { min: [x, y, z], max: [x + W, y + H, z + D] }, capture: [x + W / 2, y + 1.5, z + D / 2] });
    b.box(b.batch(id, wall), [x, y - 0.3, z], [x + W, y, z + D]); b.box(b.batch(id, wall), [x, y + H, z], [x + W, y + H + 0.02, z + D]);
    b.box(b.batch(id, wall), [x, y, z], [x + 0.12, y + H, z + D]); b.box(b.batch(id, wall), [x, y, z], [x + W - 1, y + H, z + 0.12]);
    for (const [u, v] of [[0.25, 0.3], [0.75, 0.3], [0.25, 0.7], [0.75, 0.7]] as const) lamps.push({ zone: id, kind: 'downlight', position: [x + W * u, y + H - 0.02, z + D * v], lumens: 700, facing: [0, -1, 0] });
    lamps.push({ zone: id, kind: 'pendant', position: [x + W / 2, y + 1.9, z + D / 2], lumens: 900, facing: [0, -1, 0] });
  }
  for (let piece = 0; b.occluders.length < boxes; piece++) {
    const room = rooms[piece % rooms.length]!, [x, y, z] = room.box.min, at: Vec3 = [x + span(0.6, W - 0.6), y + 0.001, z + span(0.6, D - 0.6)], w = span(0.3, 1), h = span(0.3, 1.2), d = span(0.25, 0.5), turn = random() < 0.25 ? span(0, 90) : Math.floor(random() * 4) * 90;
    b.place(at, turn, () => {
      const brush = b.batch(room.id, wood), put = (p: Vec3, q: Vec3): void => b.box(brush, p, q, { bevel: 0.004, bake: b.charts.length + 6 <= charts });
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) put([sx * w - 0.03, 0, sz * d - 0.03], [sx * w + 0.03, h, sz * d + 0.03]);
      put([-w - 0.03, h, -d - 0.03], [w + 0.03, h + 0.04, d + 0.03]); put([-w, h * 0.4, -d], [w, h * 0.4 + 0.02, d]);
      for (let k = 0; k < 6; k++) { const px = span(-w, w - 0.1), pz = span(-d, d - 0.1); put([px, h + 0.04, pz], [px + span(0.03, 0.25), h + 0.04 + span(0.03, 0.3), pz + span(0.03, 0.2)]); }
    });
  }
  for (let made = [...b.batches.values()].reduce((n, m) => n + m.vertices, 0), i = 0; made < vertices; made += 33 * 17, i++) {
    const room = rooms[i % rooms.length]!, [x, y, z] = room.box.min;
    b.ellipsoid(b.batch(room.id, wood), [x + span(0.5, W - 0.5), y + span(0.1, 1.5), z + span(0.5, D - 0.5)], [0.1, 0.12, 0.1], { segments: 32 });
  }
  return { rooms, lamps };
}

/** One load of a home from its file's text, or of the synthetic one. */
function load(id: string, text: string): Record<string, number> {
  let lamps: readonly Luminaire[];
  if (id === 'crowded') {
    const b = new MeshBuilder(), made = timed('geometry', () => crowded(b, { boxes: 5000, charts: 4000, vertices: 1_000_000 }));
    lamps = made.lamps;
    packBatches(b, made.rooms, { luminaires: lamps });
  } else {
    const source: unknown = text ? timed('parse', () => JSON.parse(text)) : undefined, answer = timed('plan', () => planPlace(text ? { kind: 'house', source, options: {} } : { kind: 'coastal', options: {} }));
    if (!answer.ok) throw new Error(answer.message);
    const { plan } = answer; lamps = plan.luminaires;
    const space = timed('walk space', () => new WalkSpace(plan)), ground = createGround(plan.ground);
    timed('nav grid', () => new NavGrid(space));
    // What the mesh of the land asks for on the middle tier: a height and four neighbors at each of 177 x 177 points.
    timed('ground', () => { let sum = 0; for (let j = -88; j <= 88; j++) for (let i = -88; i <= 88; i++) for (const [a, c] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const) sum += ground(i * 0.8 + a, j * 0.8 + c); return sum; });
  }
  // The bake once more, by each engine alone.
  const { input } = timed('bake input', () => prepareBake(builder.charts, builder.occluders, OCCLUSION_DEFAULTS, lamps));
  if (timed('bake wasm', () => bakeFast(input)) === null) throw new Error('no WebAssembly here');
  timed('bake plain', () => bakePlain(input));
  let vertices = 0, indices = 0;
  for (const m of builder.batches.values()) { vertices += m.vertices; indices += m.indexCount; }
  return { charts: builder.charts.length - 1, boxes: builder.occluders.length, lamps: lamps.length, vertices, triangles: indices / 3 };
}

export function bench(id: string, text: string, runs: number): BenchResult {
  const all: Times[] = [];
  let size: Record<string, number> = {};
  for (let i = 0; i <= runs; i++) { globalThis.benchTimes = {}; size = load(id, text); all.push(globalThis.benchTimes); }
  const [cold = {}, ...later] = all, middle = (name: string): number => later.map((t) => t[name] ?? 0).sort((a, b) => a - b)[later.length >> 1] ?? 0;
  return { cold, warm: Object.fromEntries(Object.keys(cold).map((name) => [name, middle(name)])), size };
}

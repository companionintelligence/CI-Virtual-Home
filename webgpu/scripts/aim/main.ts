// Works out the cameras of the tours; see ../aim-tours.mjs.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { Site } from '../../src/navigation/Site';
import type { RoleTable } from '../../src/player/places';
import type { Beat, Story } from '../../src/player/story';
import type { Vec3 } from '../../src/scene/geometry/MeshBuilder';
import { planPlace } from '../../src/scene/planPlace';
import { createGround } from '../../src/scene/terrain';
import { aimStory, written, type Look } from './aim';

interface Told { beat: string; type: string; usual: Look | null; best: Look | null; nth: number }
interface Answer { id: string; told: Told[]; problem?: string }
/** `scripts/cameras.json`: where the camera stands, by story and stop. */
type Cameras = Record<string, Record<string, Vec3>>;

const read = <T>(root: string, file: string): T => JSON.parse(readFileSync(`${root}/public/${file}`, 'utf8')) as T;

function work(root: string, id: string): Answer {
  const story = read<Story>(root, `stories/${id}.json`), { roles } = read<{ roles: RoleTable }>(root, 'stories/index.json');
  const planned = planPlace(story.kind === 'office' ? { kind: 'office', source: story.place, options: {} } : { kind: 'house', source: read<object>(root, `homes/${story.place}.json`), options: {} });
  if (!planned.ok) return { id, told: [], problem: planned.message };
  const { plan, places } = planned;
  // In a life the camera belongs to a thing, whether a scene is told there or somebody only goes up to look.
  if (story.life) {
    const at = [...new Set([...story.beats.flatMap((b) => (b.told && b.place ? [b.place] : [])), ...story.life.things.map((t) => t.place)])], rooms = new Set(story.beats.filter((b) => b.camera.framing === 'wide').map((b) => b.place));
    story.beats = at.map((place): Beat => ({ id: place, chapter: '', title: '', body: '', anchor: { role: place.split('@')[0]! }, place, camera: { framing: rooms.has(place) ? 'wide' : 'close' } }));
  }
  return { id, told: aimStory(story, plan, places, new Site(plan, createGround(plan.ground)), roles).map(({ beat, type, usual, best, nth }) => ({ beat, type, usual, best, nth })) };
}

async function main(root: string, args: readonly string[]): Promise<void> {
  const check = args.includes('--check'), ids = args.filter((arg) => arg !== '--check');
  const all = readdirSync(`${root}/public/stories`).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => f.slice(0, -5)), unknown = ids.filter((id) => !all.includes(id)), file = `${root}/scripts/cameras.json`;
  if (unknown.length > 0) throw new Error(`There is no story called ${unknown.join(', ')}. There are ${all.join(', ')}.`);
  const from = performance.now(), jobs = [...(ids.length ? ids : all)], cameras: Cameras = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) as Cameras : {}, answers: Answer[] = [];
  await Promise.all(Array.from({ length: Math.min(jobs.length, 24, Math.max(1, availableParallelism() >> 2)) }, async () => {
    for (let id; (id = jobs.shift());) answers.push(await new Promise<Answer>((resolve, reject) => { const worker = new Worker(new URL(import.meta.url), { workerData: { root, id }, resourceLimits: { maxOldGenerationSizeMb: 4096 } }); worker.once('message', resolve); worker.once('error', reject); }));
  }));
  for (const { id, told, problem } of answers) {
    if (problem) { console.error(`${id}: ${problem}`); process.exitCode = 1; continue; }
    cameras[id] = Object.fromEntries(told.flatMap(({ beat, best, nth }) => (best && nth === 0 ? [[beat, written(best.eye)]] : [])));
  }
  for (const id of Object.keys(cameras)) if (!all.includes(id)) delete cameras[id];
  const text = `{\n${Object.keys(cameras).sort().map((id) => ` ${JSON.stringify(id)}: ${JSON.stringify(cameras[id])}`).join(',\n')}\n}\n`;
  if (!check) writeFileSync(file, text);
  else if (!existsSync(file) || readFileSync(file, 'utf8') !== text) { console.error('scripts/cameras.json is not up to date: run pnpm aim:tours'); process.exitCode = 1; }
  const looks = answers.flatMap(({ id, told }) => told.map((t) => ({ id, ...t }))), judged = looks.filter((l) => l.best), low = judged.filter((l) => l.best!.seen < 0.8).sort((a, b) => a.best!.seen - b.best!.seen);
  console.log(`${judged.length} of ${looks.length} stops in ${((performance.now() - from) / 1000).toFixed(1)} s; seen of their subjects at least 0.8 in ${judged.length - low.length}`);
  for (const { id, beat, type, best } of low) console.log(`  ${id}/${beat} at ${type}: ${best!.seen.toFixed(2)} seen, ${(best!.fills * 100).toFixed(1)} % of the picture, ${(best!.near * 100).toFixed(0)} % taken by what is nearer`);
  for (const { id, beat, type, nth } of looks) if (nth > 0 || type === 'none') console.log(`  ${id}/${beat} cannot be shown where it is meant to be: ${type === 'none' ? 'nowhere else either' : `told at another place, ${type}`}`);
  if (process.env.AIM_REPORT) writeFileSync(process.env.AIM_REPORT, JSON.stringify(looks));
}

if (!isMainThread) { const { root, id } = workerData as { root: string; id: string }; parentPort!.postMessage(work(root, id)); }
export const done = isMainThread ? main(process.argv[2]!, process.argv.slice(3)) : null;

// Works out where one stands in every room; see ../aim-rooms.mjs.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { shutOff, type Shut } from '../../src/navigation/reach';
import { Site } from '../../src/navigation/Site';
import { steadily } from '../../src/scene/geometry/steadyMath';
import { planHouse } from '../../src/scene/house/planHouse';
import type { HouseSpec } from '../../src/scene/house/types';
import { officeOf, OFFICES } from '../../src/scene/office';
import type { HomePlan, Landing } from '../../src/scene/plan';
import { planPlace } from '../../src/scene/planPlace';
import { createGround } from '../../src/scene/terrain';
import { standOutside, type Shown } from './outside';
import { lensFor, RoomPicker, SHAPES, type Judged } from './rooms';

interface Found { room: string; name: string; at: readonly [Landing, Landing]; judged: readonly [Judged, Judged] }
interface Answer { id: string; found: Found[]; none: string[]; /** Where the whole of it is seen from, if not from where it would be by itself. */ outside?: Landing | null; shown?: readonly [Shown, Shown]; /** What nobody can walk to. */ shut?: Shut[]; problem?: string }
/** `scripts/landings.json`: by place and room, and `outside` for the first look at the whole of it. */
type Landings = Record<string, NonNullable<HomePlan['landings']>>;

/** The coastal residence has no file of its own among the homes: its places go beside its spec. */
const COASTAL = 'coastal-hillside', BESIDE = 'src/scene/homes/landings.json';

const rounded = (l: Landing): Landing => l.map((v) => Math.round(v * 1000) / 1000) as unknown as Landing;

function coastal(): HomePlan {
  const planned = planPlace({ kind: 'coastal', options: {} });
  if (!planned.ok) throw new Error(planned.message);
  return planned.plan;
}

function work(root: string, id: string): Answer {
  const office = officeOf(id), read = (path: string): unknown => JSON.parse(readFileSync(`${root}/${path}`, 'utf8'));
  const spec = id === COASTAL ? null : office ? { ...office.spec as HouseSpec, stage: (read('src/scene/office/stage.json') as Record<string, HouseSpec['stage']>)[id] ?? [] } : read(`public/homes/${id}.json`) as HouseSpec;
  // The trees make way for the first look at a home, and they stand before its windows too.
  const seen = spec && steadily(() => standOutside(spec)), plan = spec ? steadily(() => planHouse({ ...spec, landings: seen!.at ? { outside: [seen!.at, seen!.at] } : {} })) : coastal(), site = new Site(plan, createGround(plan.ground)), picker = new RoomPicker(plan, site), found: Found[] = [], none: string[] = [];
  for (const room of plan.rooms) if (room.indoor) {
    const [wide, tall] = [SHAPES.wide, SHAPES.tall].map((aspect) => picker.pick(room, lensFor(aspect)));
    if (wide && tall) found.push({ room: room.id, name: room.name, at: [rounded(wide.landing), rounded(tall.landing)], judged: [wide.judged, tall.judged] }); else none.push(room.name);
  }
  return { id, found, none, shut: shutOff(plan, site), ...(seen && { outside: seen.at, shown: [seen.was, seen.is] as const }) };
}

async function main(root: string, args: readonly string[]): Promise<void> {
  const check = args.includes('--check'), ids = args.filter((arg) => arg !== '--check'), file = `${root}/scripts/landings.json`;
  const all = [...readdirSync(`${root}/public/homes`).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => f.slice(0, -5)), ...OFFICES.map((o) => o.id), COASTAL].sort(), unknown = ids.filter((id) => !all.includes(id));
  if (unknown.length > 0) throw new Error(`There is no place called ${unknown.join(', ')}. There are ${all.join(', ')}.`);
  const from = performance.now(), jobs = [...(ids.length ? ids : all)], landings: Landings = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) as Landings : {}, answers: Answer[] = [];
  await Promise.all(Array.from({ length: Math.min(jobs.length, 44, Math.max(1, availableParallelism() >> 1)) }, async () => {
    for (let id; (id = jobs.shift());) answers.push(await new Promise<Answer>((resolve, reject) => { const worker = new Worker(new URL(import.meta.url), { workerData: { root, id }, resourceLimits: { maxOldGenerationSizeMb: 4096 } }); worker.once('message', resolve); worker.once('error', reject); }));
  }));
  for (const { id, found, outside, problem } of answers) {
    if (problem) { console.error(`${id}: ${problem}`); process.exitCode = 1; continue; }
    landings[id] = Object.fromEntries([...(outside ? [['outside', [outside, outside]] as const] : []), ...found.map(({ room, at }) => [room, at] as const)]);
  }
  for (const id of Object.keys(landings)) if (!all.includes(id)) delete landings[id];
  const text = `{\n${Object.keys(landings).sort().map((id) => ` ${JSON.stringify(id)}: ${JSON.stringify(landings[id])}`).join(',\n')}\n}\n`;
  if (!check) { writeFileSync(file, text); if (landings[COASTAL]) writeFileSync(`${root}/${BESIDE}`, `${JSON.stringify(landings[COASTAL])}\n`); }
  else if (!existsSync(file) || readFileSync(file, 'utf8') !== text) { console.error('scripts/landings.json is not up to date: run pnpm aim:rooms'); process.exitCode = 1; }
  console.log(`${answers.reduce((n, a) => n + a.found.length, 0)} rooms of ${answers.length} places in ${((performance.now() - from) / 1000).toFixed(1)} s`);
  for (const { id, none } of answers) if (none.length > 0) console.log(`  ${id}: nowhere to stand in ${none.join(', ')}; the visit finds a place by itself`);
  // Other people's flats and flat roofs are meant to be out of reach, so this only tells.
  for (const { id, shut = [] } of answers) if (shut.length > 0) console.log(`  ${id}: no way on foot leads to ${shut.map(({ kind, name, at, size }) => `the ${kind} ${name} (${size.toFixed(0)} m2 at ${at.map((v) => v.toFixed(1)).join(', ')})`).join(', ')}`);
  if (process.env.AIM_REPORT) writeFileSync(process.env.AIM_REPORT, JSON.stringify(answers));
}

if (!isMainThread) { const { root, id } = workerData as { root: string; id: string }; let answer: Answer; try { answer = work(root, id); } catch (error) { answer = { id, found: [], none: [], problem: error instanceof Error ? error.message : String(error) }; } parentPort!.postMessage(answer); }
export const done = isMainThread ? main(process.argv[2]!, process.argv.slice(3)) : null;

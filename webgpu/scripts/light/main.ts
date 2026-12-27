// Bakes the light of homes and offices; see ../bake-light.mjs.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { availableParallelism } from 'node:os';
import { readLight } from '../../src/light/LightField';
import { coastalHillside } from '../../src/scene/homes/coastalHillside';
import { OFFICES } from '../../src/scene/office';
import { planPlace, type PlanRequest } from '../../src/scene/planPlace';
import { bakeLight } from './bake';
import { packLight } from './pack';
import type { Effort } from './passes';
import { isMainThread, serve, threaded } from './threads';

/** `public/light/index.json`: the light of each home, by its id, and a shorter file for phones where that one is too large for them. */
interface Index { version: 1; homes: Record<string, string>; phones: Record<string, string> }

/** Bytes of light that a phone may load for one home. One with more to tell is told more coarsely there. */
const MOST = 500_000;
const COARSER = 1.15;

async function main(root: string, ids: readonly string[], effort: Effort): Promise<void> {
  const folder = `${root}/public/light`, list = `${folder}/index.json`, houses = readdirSync(`${root}/public/homes`).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => f.slice(0, -5)), all = [coastalHillside.id, ...houses, ...OFFICES.map((o) => o.id)];
  const unknown = ids.filter((id) => !all.includes(id));
  if (unknown.length > 0) throw new Error(`There is no home called ${unknown.join(', ')}. There are ${all.join(', ')}.`);
  mkdirSync(folder, { recursive: true });
  const index: Index = existsSync(list) ? { phones: {}, ...JSON.parse(readFileSync(list, 'utf8')) } as Index : { version: 1, homes: {}, phones: {} };
  for (const id of ids.length > 0 ? ids : all) {
    const from = performance.now(), request: PlanRequest = id === coastalHillside.id ? { kind: 'coastal', options: {} } : houses.includes(id) ? { kind: 'house', source: JSON.parse(readFileSync(`${root}/public/homes/${id}.json`, 'utf8')), options: {} } : { kind: 'office', source: id, options: {} };
    // What stands around a lot keeps clear of the first look at the home (see World.sight). Light that is baked before that look is chosen fits no plan made after it.
    if (request.kind === 'house' && !(request.source as { landings?: unknown }).landings) { console.error(`${id}: first pnpm aim:rooms ${id}, then its light: what stands around the lot depends on where the home is first seen from`); process.exitCode = 1; continue; }
    const planned = planPlace(request);
    if (!planned.ok) { console.error(`${id}: ${planned.message} ${planned.problems.join('; ')}`); process.exitCode = 1; continue; }
    const pool = threaded(new URL(import.meta.url), Math.min(64, availableParallelism())), baked = await bakeLight(planned.plan, effort, pool);
    await pool.stop();
    for (const old of readdirSync(folder)) if (old.startsWith(`${id}.`) && old.endsWith('.light')) rmSync(`${folder}/${old}`);
    const store = (file: Uint8Array): { name: string; size: number } => {
      const packed = gzipSync(file, { level: 9 }), name = `${id}.${createHash('sha256').update(packed).digest('hex').slice(0, 10)}.light`;
      if (!readLight(file, planned.plan)) throw new Error(`${id}: its light cannot be read back`);
      writeFileSync(`${folder}/${name}`, packed);
      return { name, size: packed.length };
    };
    const whole = store(packLight(planned.plan, baked)), kilobytes = [whole.size];
    index.homes[id] = whole.name; delete index.phones[id];
    if (whole.size > MOST) {
      // The coder leaves nothing for the packing to save, so a file is as long as what it holds.
      let by = COARSER, brief = packLight(planned.plan, baked, by);
      while (brief.length > MOST) brief = packLight(planned.plan, baked, by *= COARSER);
      const { name, size } = store(brief);
      index.phones[id] = name; kilobytes.push(size);
    }
    const sorted = (names: Record<string, string>): Record<string, string> => Object.fromEntries(Object.entries(names).sort(([a], [b]) => (a < b ? -1 : 1)));
    writeFileSync(list, `${JSON.stringify({ version: 1, homes: sorted(index.homes), phones: sorted(index.phones) }, null, 1)}\n`);
    console.log(`${id}: ${kilobytes.map((k) => (k / 1024).toFixed(0)).join(' and ')} KB, ${baked.scene.points} points, ${((performance.now() - from) / 1000).toFixed(1)} s (${Object.entries(baked.seconds).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ')})`);
  }
}

if (!isMainThread) serve();
else {
  const [root, ...rest] = process.argv.slice(2), given = (name: string, usual: number): number => Number(rest.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? usual);
  await main(root!, rest.filter((a) => !a.startsWith('--')), { kept: given('kept', 384), bounces: given('bounces', 10), last: given('rays', 4096) });
}

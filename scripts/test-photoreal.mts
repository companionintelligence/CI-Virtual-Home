#!/usr/bin/env -S node --experimental-strip-types
// The photoreal homes' data and wiring, read as files (no browser, no GPU):
// @check-house quick
//
//   node --experimental-strip-types scripts/test-photoreal.mts       (any cwd)
//
//   light     each bake (scripts/photoreal/bake-light.mts) is whole: its volume and its room views are the size its header says, no value
//             is negative, infinite or missing, every room is lit, and every opening joins two rooms of one storey
//   models    each cooked model (scripts/photoreal/cook-models.mts) decodes: indices inside the vertices, a size, no empty part; every
//             model the player can ask for by name has a source, and every seat in the two homes' specs has a model of its own width
//   live only the player loads the layer behind its ?no= switch, and neither the editor's page nor the offline paths name it
//   credits   the packed data (megabytes of base64) passes the portal's credit guard, which reads every file that ships: a short handle
//             can turn up in it by chance, and would stop portal:build
// Exit 0 when all hold; 1 otherwise.
import fs from 'node:fs';
import path from 'node:path';
import { builderHandles, guardTerms, scanText } from './portal-redact.mts';

const ROOT = path.resolve(import.meta.dirname, '..'), at = (...p: string[]) => path.join(ROOT, ...p), read = (...p: string[]) => fs.readFileSync(at(...p), 'utf8');
let failures = 0;
const ok = (cond: unknown, what: string): void => { if (cond) console.log(`  \x1b[32m✓\x1b[0m ${what}`); else { failures++; console.log(`  \x1b[31m✗ ${what}\x1b[0m`); } };
const HOMES = ['lakecabin', 'mesamariposa'], HOURS = ['day', 'golden'];
const half = (h: number) => { const e = h >> 10 & 31, f = h & 1023, s = h >> 15 ? -1 : 1; return s * (e === 0 ? f * 2 ** -24 : e === 31 ? (f ? NaN : Infinity) : (1 + f / 1024) * 2 ** (e - 15)); };
const u16 = (s: string) => { const b = Buffer.from(s, 'base64'); return new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };

console.log('light');
for (const home of HOMES) for (const hour of HOURS) {
  const file = `assets/photoreal/light-${home}-${hour}.ts`; if (!fs.existsSync(at(file))) { ok(false, `${file} is there`); continue; }
  const m: any = await import(new URL(`../${file}`, import.meta.url).href), meta = m.LIGHT_META, [W, NY, D] = meta.size, volume = u16(m.LIGHT_VOLUME), views = u16(m.LIGHT_ROOMS), rooms = meta.rooms;
  ok(meta.house === home && meta.hour === hour, `${home} ${hour}: the header names its home and hour`);
  ok(volume.length === W * NY * 3 * D * 4 && views.length === meta.octa ** 2 * 4 * rooms.length, `${home} ${hour}: ${W}x${NY}x${D} probes and ${rooms.length} room views of ${meta.octa} px, all there`);
  ok(volume.every(v => Number.isFinite(half(v))) && views.every(v => half(v) >= 0 && Number.isFinite(half(v))), `${home} ${hour}: every value is a finite light`);
  ok(rooms.every((r: any) => r.mean > .002 && r.nx > 1 && r.nz > 1 && r.ax + r.nx <= W && r.az + r.nz <= D), `${home} ${hour}: every room is lit and inside the volume`);
  ok(meta.sees?.length === rooms.length && rooms.length < 31 && meta.sees.every((s: number, i: number) => s >> i & 1 && rooms.every((_: any, k: number) => (s >> k & 1) === (meta.sees[k] >> i & 1))) && meta.doors.every(([a, b]: number[]) => meta.sees[a] >> b & 1), `${home} ${hour}: the lines of sight go both ways, and through every opening`);
  ok(meta.doors.length > 4 && meta.doors.every(([a, b, axis, , from, to]: number[]) => a !== b && rooms[a].level === rooms[b].level && (axis === 0 || axis === 1) && to > from), `${home} ${hour}: ${meta.doors.length} openings, each between two rooms of a storey`);
}

console.log('models');
const code = read('assets/photoreal/models.ts'), asked = new Set([...code.matchAll(/id: '([a-z-]+)'/g)].map(m => m[1])), cooked = new Set<string>();
for (const home of HOMES) {
  const m: any = await import(new URL(`../assets/photoreal/models-${home}.ts`, import.meta.url).href), bad: string[] = []; let tris = 0;
  for (const [id, parts] of Object.entries<any[]>(m.MODELS)) { cooked.add(id); if (!parts.length) bad.push(id);
    for (const p of parts) { const v = Buffer.from(p.p, 'base64').length / 6, b = Buffer.from(p.i, 'base64'), i = p.wide ? new Uint32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) : u16(p.i); tris += i.length / 3;
      if (!i.length || i.length % 3 || i.some(k => k >= v) || p.size.some((s: number) => !(s > 0)) || Buffer.from(p.n, 'base64').length !== v * 4 || Buffer.from(p.u, 'base64').length !== v * 4) bad.push(`${id}/${p.role}`); } }
  ok(!bad.length, `${home}: ${Object.keys(m.MODELS).length} models, ${tris} triangles, all sound${bad.length ? ` (${bad})` : ''}`);
  const spec = JSON.parse(read(`content/houses/${home}.json`)), seats: string[] = []; JSON.stringify(spec, (_, v) => { if (v && (v.type === 'sofa' || v.type === 'loveseat')) seats.push(`${v.type} ${v.w ?? ''}`); return v; });
  const missing = seats.filter(s => { const w = Number(s.split(' ')[1]); return w && !m.MODELS[`sofa-${Math.round(w * 1000)}`]; });
  ok(!missing.length, `${home}: every seat has a model of its own width${missing.length ? ` (none for ${missing})` : ''}`);
}
const unmade = [...asked].filter(id => !cooked.has(id)); ok(asked.size > 5 && !unmade.length, `every model the player names is cooked${unmade.length ? ` (${unmade})` : ''}`);
const sources = fs.readdirSync(at('assets/models/photoreal-sculta')).filter(f => f.endsWith('.sculta')).map(f => f.slice(0, -7)), cook = read('scripts/photoreal/cook-models.mts');
ok(sources.every(s => cook.includes(`'${s}'`)), `all ${sources.length} Sculta sources are cooked`);

console.log('live only');
const viewer = read('assets/viewer.ts');
ok(/!no\.has\('photoreal'\)/.test(viewer) && /photoreal\?\.dispose\(\)/.test(viewer), 'the player loads the layer behind ?no=photoreal and takes it down again');
ok(!/photoreal/.test(read('room-creator.html')), "the editor's page does not name it");
const strays = fs.readdirSync(at('assets')).filter(f => f.endsWith('.ts') && !['viewer.ts', 'photoreal.ts'].includes(f) && /from '\.\/photoreal/.test(read('assets', f))); ok(!strays.length, `no other module imports it${strays.length ? ` (${strays})` : ''}`);
ok(!/Math\.random|Date\.now/.test(['photoreal.ts', 'photoreal/surfaces.ts', 'photoreal/foliage.ts', 'photoreal/models.ts'].map(f => read('assets', f)).join('\n')), 'nothing it draws is random or reads a clock for a picture');

console.log('credits');
const terms = guardTerms(builderHandles(ROOT)), hits = fs.readdirSync(at('assets/photoreal')).filter(f => f.endsWith('.ts')).flatMap(f => scanText(f, read('assets/photoreal', f), terms));
ok(terms.length > 3 && !hits.length, `the data passes the credit guard (${terms.length} terms)${hits.length ? `: ${hits.slice(0, 3).join('; ').slice(0, 300)}` : ''}`);

console.log(failures ? `\n${failures} failed` : '\nall hold'); process.exit(failures ? 1 : 0);

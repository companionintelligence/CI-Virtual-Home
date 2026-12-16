#!/usr/bin/env -S node --experimental-strip-types
// Run from an already compiled checkout. See docs/showcase-geometry.md.
// PORTAL_GL=egl node --experimental-strip-types scripts/audit-showcase-geometry.mts [--all | --house id,id] [--json] [--strict]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { showcase } from '../assets/showcase.ts';
import { beatRestFrame, type TrackFrame } from '../assets/story/track.js';
import { LAUNCH_ARGS, loadPlaywright, ROOT, serve, stubGoogleFonts } from './portal-lib.mts';
import { sha256, stableJson } from './review/lib.mts';
import { GEO_SRC } from './review/geom-page.mts';
import { extractDump, loadCatalog } from './review/collide-io.mts';
import { buildParts, entId, findCollisions, type Ent, type Finding, type Part, type SceneDump } from './review/collide-lib.mts';
import { dot, sub, type Vec3 } from './review/geom-lib.mts';

const catalog = loadCatalog();
const mm = (n: number) => Math.round(n * 1000) + 0; // normalize -0 at the contact plane
const group = (e: Ent) => catalog[e.itemType]?.group;
const lamp = (e: Ent) => group(e) === 'lamp' || /lamp/.test(e.itemType);
const desktop = (e: Ent) => e.onSurface || /Monitor$/.test(e.name) || e.itemType === 'lantern' && e.at[1] > 0.1;
const hanging = (e: Ent) => ['pendant-lamp', 'chandelier', 'ceiling-light'].includes(e.itemType);
const standing = new Set(['chair', 'seating', 'storage', 'desk', 'table', 'bed', 'music', 'lamp']);
const outdoorFurniture = new Set(['outdoor-sofa', 'outdoor-table', 'patio-set', 'lounger-set', 'sun-lounger', 'picnic-table', 'umbrella-table']);
type Hero = { device: number; host: number; coreBox: number[]; surface: string };
type Shot = { key: string; frame: TrackFrame };
type Entry = { id: string; slug: string; beat: string };

// Bakes are named for families, not houses. Preserve the five gallery stops and
// use the first ordinary app stop on each other family's actual camera track.
function fleet(): Entry[] {
  const dir = path.join(ROOT, 'content/families');
  const homes = new Map<string, Entry>();
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.bake.json')).sort()) {
    const slug = file.slice(0, -'.bake.json'.length);
    const family = JSON.parse(fs.readFileSync(path.join(dir, slug + '.json'), 'utf8'));
    const id = family.house;
    assert(id && family.slug === slug && !homes.has(id), 'Invalid or duplicate family mapping for ' + file);
    const featured = showcase.find(h => h.id === id);
    assert(!featured || featured.slug === slug, 'Wrong showcase bake for ' + id);
    const beat = featured?.beat ?? family.beats.find(b =>
      b.app?.id && b.chapter !== 'ftue' && b.chapter !== 'outro' && b.category !== 'setup')?.id;
    assert(beat, 'Missing app beat for ' + slug);
    homes.set(id, { id, slug, beat });
  }
  const { houses } = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/houses/index.json'), 'utf8'));
  assert.deepEqual([...homes.keys()].sort(), houses.map(h => h.id).sort(), 'Bake coverage differs from house index');
  return houses.map(h => homes.get(h.id));
}

// The actual low face matters. For example a desk lamp's origin is 60 mm off the centre of
// its foot. Probe each foot independently, including its outer vertices, never the shade's box.
function bases(parts: Part[]) {
  const bottom = Math.min(...parts.map(p => p.hull.min[1]));
  return parts.filter(p => p.hull.min[1] <= bottom + 0.001).map(p => {
    const v = p.hull.verts, points: Vec3[] = [];
    for (let j = 0; j < v.length; j += 3) {
      if (v[j + 1] <= bottom + 0.001) points.push([v[j], bottom, v[j + 2]]);
    }
    const mean = (i: number) => points.reduce((s, x) => s + x[i], 0) / points.length;
    const centre: Vec3 = [mean(0), bottom, mean(2)];
    return { centre, points };
  });
}

// Distance beyond a rectangular support's rim. Only report this metric for a level box top.
function overhang(p: Part, vertices: Vec3[]) {
  const box = p.hull.box;
  if (!box || !box.u.some(a => Math.abs(a[1]) > 0.99999)) return null;
  let worst = 0;
  for (const v of vertices) {
    const d = sub(v, box.c);
    for (let k = 0; k < 3; k++) if (Math.abs(box.u[k][1]) < 1e-5)
      worst = Math.max(worst, Math.abs(dot(d, box.u[k])) - box.h[k]);
  }
  return mm(worst);
}

function supportProbes(dump: SceneDump, hero: Hero) {
  const parts = buildParts(dump);
  const floors = parts.filter(p => p.kind === 'floor' || group(p.ent) === 'rug' ||
    /^(?:terrace deck|balcony deck|Deck$|Patio$|Terrace \(|Porch \()/.test(p.ent.name));
  const ceilings = parts.filter(p => p.kind === 'ceiling' || p.kind === 'roof' || p.kind === 'floor');
  const targets = dump.entities.filter(e => e.i === hero.device || e.i === hero.host ||
    (e.role === 'item' && (desktop(e) || hanging(e) || (!e.mounted &&
      (standing.has(group(e)) || outdoorFurniture.has(e.itemType) || /Task Chair$/.test(e.name))))));
  const hosts = parts.filter(p => p.ent.role === 'item' && !desktop(p.ent) && !p.ent.foliage &&
    !p.ent.mounted && !/Cord|Lead|Cable/.test(p.ent.name));
  // A lamp can rest on hardbacks. Check their own contact with the table
  // independently and never allow a stacked prop to support the Core.
  const books = parts.filter(p => p.ent.itemType === 'side-set' || p.ent.itemType === 'book-stack');
  const probes = targets.flatMap(e => {
    const own = parts.filter(p => p.ent === e && !p.hull.flat);
    if (!own.length) return [];
    const shelf = e.i === hero.host && hero.surface === 'shelf';
    const mode = e.i === hero.device ? 'Core' : shelf ? 'wall' : hanging(e) ? 'ceiling' : desktop(e) ? 'surface' : 'floor';
    const up = mode === 'ceiling';
    const top: Vec3 = [e.at[0], Math.max(...own.map(p => p.hull.max[1])), e.at[2]];
    const feet = up ? [{ centre: top, points: [] }] : bases(own);
    // The two floating-shelf brackets extend along local +Z from the wall.
    // Cast backwards at the rear of each bracket instead of down to the floor.
    const back: Vec3 = shelf ? [-Math.sin(e.rotY), 0, -Math.cos(e.rotY)] : null;
    if (shelf) for (const f of feet) {
      const depth = Math.max(...f.points.map(v => dot(sub(v, f.centre), back)));
      f.centre = [f.centre[0] + depth * back[0], f.centre[1] + 0.01, f.centre[2] + depth * back[2]];
    }
    const y = feet[0].centre[1];
    const surfaces = shelf ? parts.filter(p => p.kind === 'body' || p.kind === 'finish') :
      up ? ceilings : mode === 'floor' ? floors : mode === 'Core' ? hosts : hosts.concat(floors, lamp(e) ? books : []);
    const candidates = surfaces.filter(p => {
      if (mode === 'Core') return p.ent.i === hero.host;
      const { min, max } = p.hull;
      if (shelf) return min[1] <= y && y <= max[1];
      return p.ent !== e && max[1] >= y - (up ? 0.25 : 1.5) && min[1] <= y + (up ? 1.5 : 0.15) &&
        feet.some(f => f.centre[0] >= min[0] && f.centre[0] <= max[0] && f.centre[2] >= min[2] && f.centre[2] <= max[2]);
    });
    return [{ e, mode, y, up, back, feet, candidates }];
  });
  return { parts, probes };
}

type Ray = { at: Vec3; ids: number[]; up: boolean; back: Vec3 | null; floor: boolean; rugs: number[] };
type Hit = { id: number; y: number; wallGap?: number; hardY?: number; lot?: string } | null;
function castRays(rays: Ray[]): Hit[] {
  const w = window as any, T = w.__THREE, geo = w.__geo;
  const ray = new T.Raycaster(), dir = new T.Vector3();
  // extractDump skips the entire ground role. Only the cut-out lot is walkable.
  // The separate world disc would give false support under pools and openings.
  const lot = w.__houseDebug().house.anchors.placed.find((o: any) =>
    o.userData.role === 'ground' && o.name.startsWith('Lot ('));
  const ground: any[] = [];
  lot?.traverseVisible((m: any) => { if (m.isMesh) ground.push(m); });
  return rays.map(({ at, ids, up, back, floor, rugs }) => {
    const offset = back || floor ? 0.15 : up ? 0.25 : 0.10;
    if (back) dir.set(...back);
    else dir.set(0, up ? 1 : -1, 0);
    ray.set(new T.Vector3(...at).addScaledVector(dir, -offset), dir);
    ray.far = back ? 0.5 : 1.75;
    const targets = ids.map(id => geo.meshes[id - 1]);
    if (floor) targets.push(...ground);
    // A single-sided upper floor may only face upwards. For a ceiling mount,
    // test the back face as well, restoring shared materials before the ID render.
    const sides = new Map<any, number>();
    if (up) for (const mesh of targets) for (const m of [mesh.material].flat()) {
      if (!sides.has(m)) sides.set(m, m.side);
      m.side = T.DoubleSide;
    }
    let hits: any[];
    try { hits = ray.intersectObjects(targets, false); }
    finally { for (const [m, side] of sides) m.side = side; }
    if (!hits.length) return null;
    const hit = hits[0], result: Hit = { id: geo.ids.get(hit.object), y: hit.point.y };
    if (back) result.wallGap = hit.distance - offset;
    if (ground.includes(hit.object)) result.lot = lot.name;
    if (floor && rugs.includes(result.id)) {
      const hard = hits.find((x: any) => !rugs.includes(geo.ids.get(x.object)));
      if (hard) result.hardY = hard.point.y;
    }
    return result;
  });
}

async function support(page: any, dump: SceneDump, hero: Hero) {
  const { parts, probes } = supportProbes(dump, hero);
  const rays = probes.flatMap(p => p.feet.map(f => ({ at: f.centre, ids: p.candidates.map(c => c.id),
    up: p.up, back: p.back, floor: p.mode === 'floor', rugs: p.candidates.filter(c => group(c.ent) === 'rug').map(c => c.id) })));
  const hits: Hit[] = await page.evaluate(castRays, rays);
  let index = 0;
  const rows = probes.map(({ e, mode, y, up, back, feet }) => {
    const samples = feet.map(f => {
      const hit = hits[index++];
      const host = hit && parts.find(p => p.id === hit.id);
      return { xz_m: [mm(f.centre[0]) / 1000, mm(f.centre[2]) / 1000],
        host: hit?.lot ?? (host ? entId(host.ent) : null),
        gap_mm: !hit ? null : mm(hit.wallGap ?? (y - hit.y) * (up ? -1 : 1)),
        hard_gap_mm: hit?.hardY == null ? null : mm(y - hit.hardY),
        overhang_mm: host && !up && !back && mode !== 'floor' ? overhang(host, f.points) : null };
    });
    const tol = mode === 'floor' ? 15 : 5;
    const issues: string[] = [];
    if (samples.some(s => s.gap_mm === null)) issues.push('missing support');
    if (samples.some(s => s.gap_mm > tol)) issues.push('gap');
    // A foot can compress a rug. Retain both depths and still flag a foot through the hard floor.
    if (!up && !back && samples.some(s => s.gap_mm < -tol && (s.hard_gap_mm == null || s.hard_gap_mm < -tol))) issues.push('embedded');
    if (samples.some(s => s.overhang_mm > 5)) issues.push('overhang');
    return { id: entId(e), entity: e.i, mode, contactY_mm: mm(y), samples, issues };
  });
  assert.equal(index, hits.length);
  assert(rows.some(r => r.mode === 'Core'), 'Missing Core geometry');
  return rows;
}

// Two 16:9 ID renders. Distinguish a large visible object from a visible *contact*.
// Find both entities near the projected overlap rather than assuming the full room is in view.
function exposures({ shots, owners, pairs, device }: {
  shots: Shot[]; owners: [number, number][]; pairs: { a: number; b: number; at: Vec3 }[]; device: number;
}) {
  const w = window as any, T = w.__THREE, geo = w.__geo;
  const owner = new Map(owners);
  const width = 960, height = 540, radius = 12;
  return shots.map(({ key, frame }) => {
    const cam = new T.PerspectiveCamera(frame.fov, width / height, 0.2, 160);
    cam.position.set(...frame.eye); cam.lookAt(...frame.target); cam.updateMatrixWorld(true);
    const dressing = { walls: 'up', roof: frame.roofAlpha >= 0.5 ? 'on' : 'off' };
    return geo.withSnapshot({ res: '360', dressing }, () => {
      const ids = geo.idPass(cam, width, height);
      const counts: Record<number, number> = {};
      for (const id of ids) {
        const e = owner.get(id);
        if (e !== undefined) counts[e] = (counts[e] || 0) + 1;
      }
      // A prop can completely hide the Core without touching it. Compare its visible pixels
      // with its silhouette in the same camera and attribute the blocked pixels to their owners.
      let silhouette = 0;
      const blocked = new Map<number, number>();
      if (key === 'ftue-plug-in') {
        const hidden = geo.meshes.filter((m: any) => m.visible && owner.get(geo.ids.get(m)) !== device);
        try {
          for (const m of hidden) m.visible = false;
          const solo = geo.idPass(cam, width, height);
          for (let i = 0; i < solo.length; i++) {
            if (owner.get(solo[i]) !== device) continue;
            silhouette++;
            const other = owner.get(ids[i]) ?? -1;
            if (other !== device) blocked.set(other, (blocked.get(other) || 0) + 1);
          }
        } finally { for (const m of hidden) m.visible = true; }
      }
      const contacts = pairs.map(({ a, b, at }) => {
        const p = new T.Vector3(...at).project(cam);
        if (Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) > 1) return null;
        const x = Math.floor((p.x + 1) * width / 2), y = Math.floor((1 - p.y) * height / 2);
        let aPx = 0, bPx = 0;
        for (let v = Math.max(0, y - radius); v <= Math.min(height - 1, y + radius); v++)
          for (let u = Math.max(0, x - radius); u <= Math.min(width - 1, x + radius); u++) {
            const e = owner.get(ids[v * width + u]);
            if (e === a) aPx++;
            if (e === b) bPx++;
          }
        return { x, y, aPx, bPx };
      });
      return { key, counts, contacts, silhouette, blocked: [...blocked.entries()] };
    });
  });
}

// Keep the same compiled scene across homes even if another checkout user rebuilds mid-run.
function snapshot(homes: Entry[]) {
  const files = ['room-creator.html', 'content/houses/index.json', 'content/house-catalog.json',
    ...fs.readdirSync(path.join(ROOT, 'assets'), { recursive: true, encoding: 'utf8' })
      .filter(name => name.endsWith('.js')).map(name => path.posix.join('assets', name.split(path.sep).join('/'))).sort(),
    ...homes.flatMap(h => ['content/houses/' + h.id + '.json', 'content/families/' + h.slug + '.bake.json'])];
  return new Map(files.map(file => ['/' + file, fs.readFileSync(path.join(ROOT, file))]));
}

function shotsFor(home: Entry, files: Map<string, Buffer>) {
  const specSha = sha256(files.get('/content/houses/' + home.id + '.json'));
  const bake = JSON.parse(files.get('/content/families/' + home.slug + '.bake.json').toString());
  assert.equal(bake.slug, home.slug, 'Wrong family camera track for ' + home.id);
  const shots = [home.beat, 'ftue-plug-in'].map(key => {
    const frame = beatRestFrame(bake.track, key, 16 / 9);
    assert(frame, 'No baked rest frame for ' + key);
    return { key, frame };
  });
  return { shots, specSha, cameraMatchesSpec: specSha === bake.specSha };
}

async function inspect(browser: any, origin: string, home: Entry, files: Map<string, Buffer>) {
  const { shots, specSha, cameraMatchesSpec } = shotsFor(home, files);
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
  const errors: string[] = [];
  page.on('pageerror', (e: Error) => errors.push(e.message));
  try {
    await page.route(origin + '/**', (route: any) => {
      const name = new URL(route.request().url()).pathname;
      const body = files.get(name);
      if (!body) return route.continue();
      const contentType = name.endsWith('.js') ? 'text/javascript' : name.endsWith('.json') ? 'application/json' : 'text/html';
      return route.fulfill({ body, contentType: contentType + '; charset=utf-8' });
    });
    await stubGoogleFonts(page, origin);
    await page.goto(origin + '/room-creator.html?mode=review&house=' + home.id, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction((id: string) => document.documentElement.dataset.houseReady === id, home.id, { timeout: 120000 });
    await page.evaluate(GEO_SRC);
    await page.evaluate(() => (window as any).__geo.buildRegistry());
    const { dump } = await extractDump({ page, ctx: page.context(), errors, house: home.id, close: () => page.close() });
    const hero: Hero = await page.evaluate(() => {
      const w = window as any, h = w.__houseDebug().house.anchors.hero, geo = w.__geo;
      return { device: geo.tops.indexOf(h.device), host: geo.tops.indexOf(h.surfaceObj), coreBox: h.coreBox, surface: h.surfaceType };
    });
    assert(hero.device >= 0 && hero.host >= 0, 'Missing hero or supporting furniture');
    // A canopy at the exact height of the next floor is assigned upstairs by the
    // generic origin-based classifier. Use the hanging item's own room when unique.
    for (const e of dump.entities.filter(hanging)) {
      const rooms = dump.rooms.filter(r => r.name === e.room &&
        e.at[1] >= r.y - 0.001 && e.at[1] <= r.y + r.height + 0.001);
      if (rooms.length === 1) e.level = rooms[0].level;
    }
    const { findings, stats } = findCollisions(dump, catalog);
    // The normal detector allows a 20 mm setback for anything marked against-wall
    // and up to 50 mm for resting objects. Inspect smaller hard contacts at the desk.
    const focus = (e: Ent) => e && (e.i === hero.device || desktop(e) || lamp(e));
    const fine = findCollisions({ ...dump, doors: [], parts: dump.parts.filter(p => {
      const e = dump.entities[p.e];
      return !e.foliage && group(e) !== 'rug' && !/Cord|Lead|Cable/.test(e.name) && ['item', 'hero', 'wall', 'finish'].includes(e.role);
    }) }, {}, { contact: 0.005, resting: 0.005, minDepth: 0.005 });
    for (const f of fine.findings) {
      if (!f.b || ![f.a, f.b].some(x => focus(dump.entities[x.i]))) continue;
      if (!findings.some(g => g.kind === f.kind && g.a.i === f.a.i && g.b?.i === f.b.i))
        findings.push({ ...f, rule: 'desktop/lamp ' + f.rule });
    }
    const rows = await support(page, dump, hero);
    const views: ReturnType<typeof exposures> = await page.evaluate(exposures, {
      shots, owners: dump.parts.map(p => [p.id, p.e]), device: hero.device,
      pairs: findings.map(f => ({ a: f.a.i, b: f.b?.i ?? -1, at: f.at })),
    });
    assert.deepEqual(errors, [], 'Errors building ' + home.id + ' ' + errors.join(', '));
    for (const view of views) assert(Object.keys(view.counts).length > 0, 'Empty ID pass for ' + view.key);
    const pixels = (i: number) => views.map(v => v.counts[i] || 0);
    const collisions = findings.map((f: Finding, i) => {
      const entities = [dump.entities[f.a.i], dump.entities[f.b?.i]].filter(Boolean);
      const contacts = views.map(v => v.contacts[i]);
      const near = contacts.map(c => !!c && c.aPx >= 4 && c.bPx >= 4);
      const product = entities.some(e => e.i === hero.device || e.i === hero.host);
      const priority = product || near.some(Boolean) ? 1 : entities.some(e => lamp(e) || desktop(e)) ? 2 : 3;
      return { priority, ...f, a_px: pixels(f.a.i), b_px: f.b && pixels(f.b.i), contacts, near };
    }).sort((a, b) => a.priority - b.priority || b.depth_cm - a.depth_cm);
    const core = views[1];
    const closeup = {
      visible_px: core.counts[hero.device] || 0, silhouette_px: core.silhouette,
      blocked: core.blocked.map(([i, px]: [number, number]) => ({ id: i < 0 ? 'unassigned' : entId(dump.entities[i]), px }))
        .sort((a, b) => b.px - a.px),
    };
    return { house: home.id, specSha, cameraMatchesSpec, shots, hero, stats, collisions, closeup,
      supports: rows.map(r => ({ ...r, px: pixels(r.entity) })) };
  } finally { await page.close(); }
}

type Result = Awaited<ReturnType<typeof inspect>>;
function report(r: Result) {
  console.log('\n' + r.house + '  ' + r.specSha.slice(0, 8) + '  ' + r.stats.parts + ' parts, ' +
    r.collisions.length + ' collision candidates, ' + r.supports.length + ' support checks');
  if (!r.cameraMatchesSpec) console.log('  WARNING  Camera bake uses an older spec');
  console.log('  Pixel counts in order  ' + r.shots.map(s => s.key).join(' / '));
  console.log('  Core close-up  ' + r.closeup.visible_px + '/' + r.closeup.silhouette_px + ' px visible',
    r.closeup.blocked.map(b => b.id + ' hides ' + b.px + ' px').join(', '));
  for (const s of r.supports.filter(s => s.issues.length || s.mode === 'Core')) {
    const gaps = [...new Set(s.samples.map(x => x.gap_mm ?? '?'))];
    const rim = Math.max(...s.samples.map(x => x.overhang_mm || 0));
    console.log('  ' + (s.issues.join(', ') || 'supported') + '  ' + s.id + '  ' + gaps.join('/') +
      ' mm gap' + (rim ? ', ' + rim + ' mm overhang' : '') + '  px ' + s.px.join('/'));
  }
  for (const f of r.collisions.filter(f => f.priority <= 2)) {
    const near = r.shots.filter((_, i) => f.near[i]).map(s => s.key);
    console.log('  P' + f.priority + '  ' + Math.round(f.depth_cm * 10) + ' mm  ' + f.a.id + ' × ' +
      (f.b?.id || f.kind) + '  @ ' + f.at.join(',') + (near.length ? '  near ' + near.join('/') : ''));
  }
}

const { values: args } = parseArgs({ options: {
  all: { type: 'boolean' }, house: { type: 'string' }, json: { type: 'boolean' }, strict: { type: 'boolean' },
} });
assert(!args.all || args.house === undefined, 'Choose either --all or --house');
const selected = args.house?.split(',');
const entries: readonly Entry[] = args.all || selected?.some(id => !showcase.some(h => h.id === id)) ? fleet() : showcase;
const ids = selected ?? entries.map(h => h.id);
const homes = [...new Set(ids)].map(id => {
  const home = entries.find(h => h.id === id);
  assert(home, 'Unknown house ' + id);
  return home;
});
const results: Result[] = [];
const files = snapshot(homes);
const build = sha256([...files].filter(([file]) => !file.startsWith('/content/')).map(([file, data]) => file + sha256(data)).join('\n'));
const { chromium } = await loadPlaywright();
const server = await serve(ROOT);
try {
  const browser = await chromium.launch({ headless: true, args: LAUNCH_ARGS });
  try {
    for (const home of homes) {
      const result = await inspect(browser, server.origin, home, files);
      results.push(result);
      if (args.json) console.error('Measured ' + home.id, result.collisions.length, 'candidates,',
        result.supports.filter(s => s.issues.length).length, 'support exceptions');
      else report(result);
    }
    if (args.json) process.stdout.write(stableJson({ schema: 1, build, chromium: browser.version(), results }));
  } finally { await browser.close(); }
} finally { await server.close(); }
if (args.strict && results.some(r => !r.cameraMatchesSpec || r.collisions.length ||
  !r.closeup.silhouette_px || r.closeup.visible_px < r.closeup.silhouette_px * 0.9 ||
  r.supports.some(s => s.issues.length))) process.exitCode = 1;

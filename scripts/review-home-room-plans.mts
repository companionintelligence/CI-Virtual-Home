#!/usr/bin/env -S node --experimental-strip-types
// CPU-only source review. Never builds the site or writes house plans/bakes/indexes.
// node --experimental-strip-types scripts/review-home-room-plans.mts [--no-desktop]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { build } from 'esbuild';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'reference/design/featured-layout-review-2026-12-22');
const DESKTOP = '/home/liam/Desktop/Featured home layout review - 2026-12-22';
const HOMES = ['lakecabin', 'mesamariposa', 'aurora', 'seraphine', 'studio-loft'];
const { values } = parseArgs({ options: { 'no-desktop': { type: 'boolean' }, help: { type: 'boolean' } } });
if (values.help) { console.log('CPU-only room review: node --experimental-strip-types scripts/review-home-room-plans.mts [--no-desktop]\nWrites only reference/design/featured-layout-review-2026-12-22/** and its requested Desktop mirror.'); process.exit(0); }
const hash = (v: string | Uint8Array) => createHash('sha256').update(v).digest('hex');
const esc = (v: any) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const slug = (v: any) => String(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'room';
const f = (v: number, n = 3) => Number(v.toFixed(n));
const within = (p: number[], b: any, pad = 0) => p[0] >= b.x - pad && p[0] <= b.x + b.w + pad && p[1] >= b.z - pad && p[1] <= b.z + b.d + pad;
const raw = new Map<string, string>();
function read(rel: string) { const text = fs.readFileSync(path.join(ROOT, rel), 'utf8'); raw.set(rel, text); return JSON.parse(text); }
const specs = HOMES.map(h => read(`content/houses/${h}.json`));
const families = fs.readdirSync(path.join(ROOT, 'content/families')).filter(n => n.endsWith('.json') && !n.endsWith('.bake.json')).map(n => ({ file: `content/families/${n}`, data: JSON.parse(fs.readFileSync(path.join(ROOT, 'content/families', n), 'utf8')) })).filter(x => HOMES.includes(x.data.house));
const TEMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-room-plan-source-'));
// Prefer the live .ts counterpart of every relative .js import. No frozen frontend import map is consulted.
const entry = [
  `export * from './assets/room-geo.ts';`,
  `export {roomItems} from './assets/layout-lint.ts';`,
  `export {layerOf} from './assets/room-composer.ts';`,
  `export {openingFrames,slabHoles} from './assets/arch-plan.ts';`,
  `export {perimeterEdges,outlineLoops} from './assets/house-geometry.ts';`,
  `export {houseStairs} from './assets/stairs.ts';`,
  `export {PROPS} from './assets/props/index.ts';`,
  `export {PLACEMENT} from './assets/props/placement.ts';`,
  `export {hostOf,hostRects} from './assets/room-dress-hosts.ts';`,
  `export {kidsDeskTop} from './assets/props/kids.ts';`,
  `export {heroFrame} from './assets/hero-frame.ts';`,
  `export {displayName} from './assets/home-names.ts';`,
  `export {roomWalls} from './assets/room-finish.ts';`,
  `export {SURFACE_ALIASES,HERO_SET} from './assets/item-map.ts';`,
  `export {leafKindOf} from './assets/kit-rules.ts';`,
  `export {artIssues,artVertical,ART_TYPES} from './scripts/wall-art-layout.mts';`,
  `export {trackFrameAt} from './assets/story/track.ts';`,
].join('\n');
const bundle = await build({ stdin: { contents: entry, resolveDir: ROOT, sourcefile: 'room-review-source-entry.ts' }, bundle: true, platform: 'node', format: 'esm', outfile: path.join(TEMP, 'helpers.mjs'), metafile: true,
  plugins: [{ name: 'current-uncompiled-source', setup(b) { b.onResolve({ filter: /\.js$/ }, a => { if (!a.path.startsWith('.')) return; const p = path.resolve(a.resolveDir, a.path.slice(0, -3) + '.ts'); if (fs.existsSync(p)) return { path: p }; }); } }] });
const sourceInputs = Object.keys(bundle.metafile!.inputs).filter(p => !p.startsWith('<') && fs.existsSync(path.resolve(ROOT, p))).sort().map(p => ({ file: p, sha256: hash(fs.readFileSync(path.resolve(ROOT, p))) }));
const G: any = await import(pathToFileURL(path.join(TEMP, 'helpers.mjs')).href);

type Item = { id: string; label: string; room: string; roomName: string; level: string; type: string; source: string; sourceIndex: number; sourceId: string | null; origin: string; it: any; size: any; obb: any; poly: number[][]; layer: string; group: string; vertical: number[]; top: number; supportedBy?: string; findings: string[]; note?: string };
type Finding = { id: string; code: string; kind: string; reason: string; items: string[]; rooms: string[]; level: string; evidence?: any };
const all: any[] = [];
function poly(o: any) { return G.corners(o).map((p: number[]) => p.map(v => f(v, 5))); }
function lineBox(a: number[], b: number[], thickness: number) { const dx = b[0] - a[0], dz = b[1] - a[1]; return G.obb((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, thickness, Math.hypot(dx, dz), Math.atan2(dx, dz) * 180 / Math.PI); }
function cuts(span: number, gaps: number[][]) { let runs = [[0, span]]; for (const [a, b] of gaps) runs = runs.flatMap(([x, y]) => b <= x || a >= y ? [[x, y]] : [[x, Math.max(x, a)], [Math.min(y, b), y]].filter(([x, y]) => y - x > .005)); return runs; }
function architecture(spec: any, lv: any) {
  const edges = G.perimeterEdges(lv.footprint || []), frames = G.openingFrames(lv, edges, spec), walls: any[] = [], doors: any[] = [];
  for (const [ix, e] of edges.entries()) {
    const dx = e.b[0] - e.a[0], dz = e.b[1] - e.a[1], len = Math.hypot(dx, dz); if (!len) continue;
    const u = [dx / len, dz / len];
    const here = frames.filter((o: any) => o.side === e.side && Math.abs(o.line - (u[0] ? e.a[1] : e.a[0])) < .02 && o.op.at >= (u[0] ? Math.min(e.a[0], e.b[0]) : Math.min(e.a[1], e.b[1])) - .001 && o.op.at <= (u[0] ? Math.max(e.a[0], e.b[0]) : Math.max(e.a[1], e.b[1])) + .001);
    const holes = here.filter((o: any) => ['door', 'slider', 'garage'].includes(o.kind)).map((o: any) => { const at = (o.op.at - (u[0] ? e.a[0] : e.a[1])) * (u[0] || u[1]); return [at - o.w / 2, at + o.w / 2]; });
    for (const [a, b] of cuts(len, holes)) { const p = [e.a[0] + u[0] * a, e.a[1] + u[1] * a], q = [e.a[0] + u[0] * b, e.a[1] + u[1] * b]; walls.push({ id: `exterior-${ix}-${f(a)}`, a: p, b: q, thickness: .16, obb: lineBox(p, q, .16), kind: 'perimeter', height: lv.height || 2.8 }); }
  }
  for (const [ix, p] of (lv.partitions || []).entries()) {
    if (!p.from || !p.to) continue;
    const len = Math.hypot(p.to[0] - p.from[0], p.to[1] - p.from[1]); if (len < .01) continue;
    const u = [(p.to[0] - p.from[0]) / len, (p.to[1] - p.from[1]) / len];
    const ds = [...(p.doors || []), ...(p.door != null ? [{ at: p.door, w: p.doorW || .9, style: p.doorStyle, swing: p.doorSwing }] : [])];
    for (const [j, d] of ds.entries()) { const at = [p.from[0] + u[0] * d.at, p.from[1] + u[1] * d.at], w = d.w || .9; doors.push({ id: `partition-${ix}-door-${j}`, at, w, u, into: [-u[1], u[0]], kind: 'partition door', hinged: !['none', 'cased'].includes(d.style || p.doorStyle || '') && w <= 1.1, pair: ['double', 'french'].includes(d.style || p.doorStyle), swing: d.swing || p.doorSwing || 'unspecified', source: `/partitions/${ix}`, height: d.h || p.doorH || 2.1 }); }
    for (const [a, b] of cuts(len, ds.map(d => [d.at - (d.w || .9) / 2, d.at + (d.w || .9) / 2]))) { const aa = [p.from[0] + u[0] * a, p.from[1] + u[1] * a], bb = [p.from[0] + u[0] * b, p.from[1] + u[1] * b], t = p.thickness || .14; walls.push({ id: `partition-${ix}-${f(a)}`, a: aa, b: bb, thickness: t, obb: lineBox(aa, bb, t), kind: p.glass || /glass|railing/.test(p.material || p.type || '') ? 'glass partition' : 'partition', height: p.h ?? p.height ?? lv.height ?? 2.8 }); }
  }
  for (const o of frames.filter((o: any) => ['door', 'slider', 'garage'].includes(o.kind))) doors.push({ id: `opening-${o.index}`, at: o.along[0] ? [o.op.at, o.line] : [o.line, o.op.at], w: o.w, u: o.along, into: o.out.map((v: number) => -v), kind: o.kind, hinged: o.kind === 'door' && G.leafKindOf(spec, o.op) !== 'none', pair: ['double', 'french'].includes(G.leafKindOf(spec, o.op)), swing: o.op.swing || 'in', height: o.h });
  return { edges, frames: frames.map((o: any) => ({ id: `opening-${o.index}`, side: o.side, line: o.line, at: o.op.at, w: o.w, sill: o.sill, top: o.top, kind: o.kind, a: o.along[0] ? [o.op.at - o.w / 2, o.line] : [o.line, o.op.at - o.w / 2], b: o.along[0] ? [o.op.at + o.w / 2, o.line] : [o.line, o.op.at + o.w / 2], op: o.op })), walls, doors };
}
function vertical(it: any, lv: any, layer: string, size: any) {
  if (G.ART_TYPES.has(it.type) || /curtain/.test(it.type)) return G.artVertical(it);
  const pl = G.PLACEMENT[it.type], def = G.PROPS.get(it.type);
  const y = it.y ?? (layer === 'surface' ? .77 : layer === 'wall' ? def?.mountY ?? pl?.mountY ?? 0 : layer === 'ceiling' ? (lv.height || 2.8) - size.h : 0);
  const lo = G.CENTRE_MOUNT.has(it.type) ? y - size.h / 2 : G.TOP_MOUNT.has(it.type) ? y - size.h : y + size.y0;
  return [lo, lo + size.h];
}
function topOf(it: any) { const host = G.hostOf(it), sz = G.sizeOf(it.type, it); return host?.top ?? ((it.y ?? 0) + (G.PLACEMENT[it.type]?.top ?? (sz ? sz.y0 + sz.h : 0))); }
function makeItem(home: string, lv: any, room: any, ri: number, it: any, ii: number, origin: string, source: string): Item {
  const size = G.sizeOf(it.type, it), o = G.itemObb(it), layer = G.layerOf(it.type), key = it.id ? `id-${it.id}` : it.dk ? `dk-${it.dk}` : `${it.type}-${ii + 1}`;
  return { id: `${home}.${lv.id}.${slug(room.name)}.${slug(key)}`, label: `${ri + 1}.${ii + 1}`, room: slug(room.name), roomName: room.name, level: lv.id, type: it.type, source, sourceIndex: ii, sourceId: it.id || it.dk || null, origin, it, size, obb: o, poly: o ? poly(o) : [], layer, group: G.PLACEMENT[it.type]?.group || 'unknown', vertical: size ? vertical(it, lv, layer, size) : [0, 0], top: topOf(it), findings: [] };
}
function addHero(spec: any, lv: any, rooms: any[], items: Item[]) {
  if (!spec.hero || spec.hero.level !== lv.id) return;
  const h = spec.hero, fr = G.heroFrame(h), room = rooms.find(r => within(h.at, r.bounds)); if (!room) return;
  const rs = spec.levels.find((l: any) => l.id === lv.id).rooms.find((r: any) => r.name === room.name), ri = rooms.indexOf(room), surface = h.surface || 'desk';
  if (surface === 'none' || surface === 'shelf') return;
  const type = surface === 'desk' ? 'walnut-desk' : G.SURFACE_ALIASES[surface] || surface;
  const at = [...h.at]; let shift = 0;
  // Same featured-home surface-wall cable clearance as current hero-build.ts; no geometry/GPU needed.
  if (['walnut-desk', 'writing-desk', 'media-credenza'].includes(type)) {
    const horizontal = Math.abs(fr.fwd[1]) > .999, along = horizontal ? h.at[0] : h.at[1], side = horizontal ? fr.fwd[1] > 0 ? 'N' : 'S' : fr.fwd[0] > 0 ? 'W' : 'E';
    const wall = G.roomWalls(lv, rs, spec).find((w: any) => w.side === side && along >= w.a0 && along <= w.a1);
    const halfDepth = type === 'walnut-desk' ? .425 : G.sizeOf(type)?.d / 2;
    if (wall && Number.isFinite(halfDepth)) { const clearance = Math.abs((horizontal ? h.at[1] : h.at[0]) - wall.line) - wall.half; shift = Math.min(.1, Math.max(0, halfDepth + .04 - clearance)); at[0] += fr.fwd[0] * shift; at[1] += fr.fwd[1] * shift; }
  }
  const it = { type, at, rot: (h.rot || 0) + (surface === 'desk' ? 180 : 0), ...(surface === 'desk' && h.desk?.w ? { w: h.desk.w } : {}) };
  const hero = makeItem(spec.id, lv, rs, ri, it, (rs.items || []).length, 'hero source assembly', '/hero'); hero.id = `${spec.id}.${lv.id}.hero-surface`; hero.label = 'H'; hero.note = `Source hero-build surface; wall clearance shift ${f(shift)} m. Internal monitor/device accessories are not separate room items.`; items.push(hero);
  const chair = typeof h.chair === 'string' ? { kind: h.chair } : h.chair || {};
  if (surface === 'desk' && chair.kind !== 'none') { const pose = chair.pose, pull = pose === 'tucked' && chair.kind !== 'lounge' ? .425 + .28 + .03 : pose === 'turned' ? 1 : pose === 'tucked' ? .5 : .8, off = pose === 'turned' ? -.25 : 0, base = pose === 'tucked' && chair.kind !== 'lounge' ? at : h.at;
    const ch = makeItem(spec.id, lv, rs, ri, { type: chair.kind === 'lounge' ? 'club-chair' : 'task-chair', at: [base[0] + fr.fwd[0] * pull + fr.side[0] * off, base[1] + fr.fwd[1] * pull + fr.side[1] * off], rot: fr.rot * 180 / Math.PI - (pose === 'turned' ? 35 : 0) }, (rs.items || []).length + 1, 'hero source assembly', '/hero/chair'); ch.id = `${spec.id}.${lv.id}.hero-chair`; ch.label = 'HC'; items.push(ch); }
}
function classifyLevel(spec: any, eye: number[]) {
  const candidates = spec.levels.filter((l: any) => [...(l.footprint || []), ...(l.rooms || []).map((r: any) => r.bounds)].some((b: any) => within([eye[0], eye[2]], b, .04)) && eye[1] >= (l.y || 0) + .15 && eye[1] <= (l.y || 0) + (l.height || 2.8) + .15);
  return candidates.sort((a: any, b: any) => Math.abs(eye[1] - (a.y || 0) - 1.5) - Math.abs(eye[1] - (b.y || 0) - 1.5))[0]?.id || null;
}
function camera(spec: any) {
  const family = families.find(x => x.data.house === spec.id);
  if (!family) return { provenance: 'No family track available; no invented path.', paths: [], stops: [], cuts: [], stale: true };
  const story = read(family.file), rel = `content/families/${story.slug}.bake.json`;
  if (!fs.existsSync(path.join(ROOT, rel))) return { provenance: `${rel} absent; no invented path.`, paths: [], stops: [], cuts: [], stale: true };
  const bake = read(rel), track = bake.track, stale = bake.specSha !== hash(raw.get(`content/houses/${spec.id}.json`)!);
  if (!track?.segs?.length) return { provenance: `${rel}: no track segments.`, paths: [], stops: [], cuts: [], stale: true };
  const paths: any[] = [];
  for (const [si, seg] of track.segs.entries()) {
    let run: any = null; const steps = Math.max(1, Math.ceil((seg.t1 - seg.t0) * 8));
    for (let j = 0; j <= steps; j++) {
      const t = seg.t0 + (seg.t1 - seg.t0) * j / steps, sampleT = j === steps && si < track.segs.length - 1 ? Math.max(seg.t0, seg.t1 - 1e-6) : t, frame = G.trackFrameAt(track, sampleT, 16 / 9), level = classifyLevel(spec, frame.eye), p = [f(frame.eye[0], 4), f(frame.eye[2], 4)];
      if (!run || run.level !== level) { run = { segment: si, kind: seg.k, level, t0: f(t), t1: f(t), points: [] }; paths.push(run); }
      const last = run.points.at(-1); if (!last || Math.hypot(last[0] - p[0], last[1] - p[1]) > .025 || j === steps) run.points.push(p); run.t1 = f(t);
    }
  }
  const stopEntries = Object.entries<any>(track.beats).sort((a, b) => a[1].rest - b[1].rest || a[0].localeCompare(b[0]));
  const stops = stopEntries.map(([beat, b], i) => { const frame = G.trackFrameAt(track, b.rest, 16 / 9), level = classifyLevel(spec, frame.eye); return { number: i + 1, beat, role: b.role, t: b.rest, level, anchorLevel: b.level, eye: frame.eye.map((n: number) => f(n, 4)), target: frame.target.map((n: number) => f(n, 4)), fov: f(frame.fov, 2), anchorBox: b.box, resolved: bake.poses?.[beat]?.resolved || null, rooms: level ? spec.levels.find((l: any) => l.id === level).rooms.filter((r: any) => within([frame.eye[0], frame.eye[2]], r.bounds)).map((r: any) => slug(r.name)) : [] }; });
  const cutPoints = (track.events?.cuts || []).map((t: number) => { const before = G.trackFrameAt(track, Math.max(0, t - .001), 16 / 9), after = G.trackFrameAt(track, t, 16 / 9); return { t, before: before.eye, after: after.eye, beforeLevel: classifyLevel(spec, before.eye), afterLevel: classifyLevel(spec, after.eye) }; });
  return { provenance: rel, family: story.slug, bakeSha256: hash(raw.get(rel)!), bakeSpecSha256: bake.specSha, sourceSha256: hash(raw.get(`content/houses/${spec.id}.json`)!), stale, advisory: stale ? 'STALE SOURCE HASH: current layout differs from this family bake. Recorded positions/anchors are shown unchanged; no rebake or retargeting.' : 'HouseSpec hash matches this bake. World/helper/role hashes and camera clearance are not revalidated by this source review.', sampling: 'Current source trackFrameAt at 16:9, at most 0.125 s between samples; retain plan displacement over 25 mm plus run endpoints. Runs never connect across segments/cuts; segment ends use the left-hand frame at a discontinuity. Level projection uses current floor elevation, height, and plan bounds; exterior is dashed on ground overview.', duration: track.duration, paths, stops, cuts: cutPoints };
}
function analyze(spec: any) {
  const roomItems: Map<any, any[]> = G.roomItems(spec), findings: Finding[] = [], supported: any[] = [], levels: any[] = [], geos = new Map<string, any>();
  const add = (lv: any, code: string, reason: string, its: Item[], evidence: any = null, kind = 'suspected placement') => {
    const ids = [...new Set(its.map(i => i.id))].sort(), id = `F-${hash(JSON.stringify([spec.id, lv.id, code, ids, evidence?.obstacle || evidence?.opening || ''])).slice(0, 10)}`;
    if (findings.some(x => x.id === id)) return;
    findings.push({ id, code, kind, reason, items: ids, rooms: [...new Set(its.map(i => i.room))], level: lv.id, evidence });
    for (const it of its) it.findings.push(id);
  };
  for (const [li, lv] of spec.levels.entries()) {
    const rooms = lv.rooms.map((r: any, ri: number) => ({ id: slug(r.name), name: r.name, number: ri + 1, bounds: r.bounds, source: `/levels/${li}/rooms/${ri}`, program: r.program || null }));
    const items: Item[] = [];
    for (const [ri, room] of lv.rooms.entries()) {
      geos.set(`${lv.id}/${slug(room.name)}`, G.analyzeRoom(spec, lv, room));
      for (const [ii, it] of (roomItems.get(room) || []).entries()) {
        const srcIndex = (room.items || []).indexOf(it); const obj = makeItem(spec.id, lv, room, ri, it, ii, srcIndex < 0 ? 'source composer/dress output' : 'authored', srcIndex < 0 ? `/levels/${li}/rooms/${ri} (source composer)` : `/levels/${li}/rooms/${ri}/items/${srcIndex}`);
        if (spec.hero?.level === lv.id && G.HERO_SET.has(it.type) && Math.hypot(it.at[0] - spec.hero.at[0], it.at[1] - spec.hero.at[1]) < 1.3) { obj.origin = 'suppressed by source hero duplicate rule'; obj.note = 'Source room item is suppressed near the hero by the live item-build rule.'; }
        items.push(obj);
      }
    }
    addHero(spec, lv, rooms, items);
    const arch = architecture(spec, lv), stairs = G.houseStairs(spec).filter((s: any) => s.plan.from === lv.id || s.plan.to === lv.id).map((s: any) => ({ ...s.plan, source: `source stairs.ts: ${s.plan.from} → ${s.plan.to}`, direction: s.plan.from === lv.id ? 'UP' : 'DOWN' }));
    const solid = G.stairSolids(spec, lv), holes = G.slabHoles(spec, lv), stairKeepouts = solid.keepouts.map((o: any) => ({ obb: o, poly: poly(o) }));
    const active = items.filter(x => x.obb && !x.origin.startsWith('suppressed'));
    for (const it of items) if (!it.obb) add(lv, 'unknown-footprint', `${it.type}: the current sizeOf/itemObb helper has no bounds; inspect the source definition.`, [it], null, 'data limitation');
    const body = (it: Item) => it.layer === 'body' && it.vertical[1] - it.vertical[0] > .12;
    // Explicit height + allowed host-group + oriented containment. Never blanket-exempt all elevated objects.
    for (const child of active.filter(x => x.layer === 'surface')) {
      const pl = G.PLACEMENT[child.type], hosts = active.filter(x => x !== child && body(x) && G.containsPt(x.obb, child.obb.cx, child.obb.cz, .01) && (!pl?.surfaces?.length || pl.surfaces.includes(x.group) || !!G.hostOf(x.it)));
      const atTop = (host: Item) => { if (host.type !== 'kids-desk') return host.top; const [lx, lz] = G.turn(child.it.at[0] - host.it.at[0], child.it.at[1] - host.it.at[1], -(host.it.rot || 0)); return (host.it.y || 0) + G.kidsDeskTop(host.it, lx, lz); };
      const host = hosts.sort((a, b) => Math.abs(child.vertical[0] - atTop(a)) - Math.abs(child.vertical[0] - atTop(b)))[0];
      if (!host) { add(lv, 'surface-no-support', `${child.type} has no allowed surface host under its oriented footprint centre. Default surface Y is .77 m unless specified.`, [child], { vertical: child.vertical }); continue; }
      child.supportedBy = host.id;
      const hostTop = atTop(host), delta = child.vertical[0] - hostTop, inside = child.poly.every(p => G.containsPt(host.obb, p[0], p[1], .025));
      if (Math.abs(delta) > .035) add(lv, 'surface-height', `${child.type} bottom ${f(child.vertical[0])} m differs from ${host.type} surface ${f(hostTop)} m by ${f(delta)} m.`, [child], { host: host.id, delta: f(delta, 5) });
      if (!inside) add(lv, 'surface-overhang', `${child.type} extends outside its ${host.type} support footprint by more than the 25 mm review tolerance.`, [child], { host: host.id });
      if (Math.abs(delta) <= .035 && inside) supported.push({ items: [child.id, host.id], kind: 'surface-supported', reason: `${child.type} on ${host.type}; bottom/top difference ${f(delta)} m; footprint fits.` });
    }
    for (let i = 0; i < active.length; i++) for (let j = i + 1; j < active.length; j++) {
      const a = active[i], b = active[j]; if (['floor', 'ceiling'].includes(a.layer) || ['floor', 'ceiling'].includes(b.layer) || a.layer === 'wall' || b.layer === 'wall') continue;
      const penetration = G.overlap(a.obb, b.obb); if (penetration <= .03) continue;
      if (a.supportedBy === b.id || b.supportedBy === a.id) continue;
      const seatDecor = (child: Item, host: Item) => ['throw-blanket', 'cushion-set', 'teddy-bear'].includes(child.type) && ['bed', 'seating'].includes(host.group) && child.it.y >= .25 && child.it.y <= .8 && G.containsPt(host.obb, child.obb.cx, child.obb.cz, .015);
      const entryDecor = (child: Item, host: Item) => child.type === 'shoe-row' && child.it.src === 'dress@1' && /entry/.test(child.it.dk || '') && host.type === 'console-table' && child.vertical[1] < .15 && child.poly.every(p => G.containsPt(host.obb, p[0], p[1], .025));
      if (seatDecor(a, b) || seatDecor(b, a) || entryDecor(a, b) || entryDecor(b, a)) { supported.push({ items: [a.id, b.id], kind: 'authored furniture dressing', reason: 'Authored elevated blanket/cushion/toy on a seat or bed, or dress-registry entry shoes under a console; the broad furniture envelope includes the back/under-table void.' }); continue; }
      const tuck = (ch: Item, table: Item) => G.PLACEMENT[ch.type]?.tucks && ['table', 'desk', 'fitted', 'hero'].includes(table.group);
      if (tuck(a, b) || tuck(b, a)) { supported.push({ items: [a.id, b.id], kind: 'intentional tuck', reason: 'Placement metadata allows the chair/stool to tuck under a table, desk, or fitted surface; not a solid-mesh collision finding.' }); continue; }
      const dy = Math.min(a.vertical[1], b.vertical[1]) - Math.max(a.vertical[0], b.vertical[0]); if (dy <= .03) continue;
      // Generic explicit stacking is valid only with actual top alignment and plan containment.
      const stack = (x: Item, host: Item) => x.it.y > .3 && Math.abs(x.vertical[0] - host.top) <= .035 && x.poly.every(p => G.containsPt(host.obb, p[0], p[1], .025));
      if (stack(a, b) || stack(b, a)) { supported.push({ items: [a.id, b.id], kind: 'explicit stacking', reason: 'Elevated footprint fits the supporting object and bottom agrees with its surface height.' }); continue; }
      add(lv, 'footprint-overlap', `${a.type} (${a.label}) and ${b.type} (${b.label}): oriented plan bounds overlap by ${f(penetration)} m with ${f(dy)} m vertical-envelope overlap. Bounding envelopes can include voids, foliage, and built-in accessories; inspect the geometry.`, [a, b], { planPenetration: f(penetration, 5), heightOverlap: f(dy, 5) });
    }
    for (const it of active) {
      if (body(it)) {
        const hit = arch.walls.filter((w: any) => G.overlap(it.obb, w.obb) > .045 && it.vertical[0] < w.height && it.vertical[1] > .08);
        if (hit.length) add(lv, 'wall-envelope', `${it.type}: oriented bounds enter ${hit[0].kind} ${hit[0].id} by ${f(G.overlap(it.obb, hit[0].obb))} m. Door gaps are removed; wall depth is a conservative source envelope.`, [it], { obstacle: hit[0].id });
        const supportAreas = [...(lv.footprint || []), ...rooms.map((r: any) => r.bounds)];
        if (!it.poly.every(p => supportAreas.some(b => within(p, b, .12)))) add(lv, 'outside-floor-bounds', `${it.type}: a measured footprint corner lies outside all current level footprint/room support bounds (120 mm allowance).`, [it]);
      }
      if ((body(it) || it.layer === 'floor') && it.vertical[0] < 1.2) {
        for (const [ki, k] of stairKeepouts.entries()) if (G.overlap(it.obb, k.obb) > .05) {
          const rug = it.layer === 'floor';
          add(lv, rug ? 'rug-edge-stair-advisory' : 'stair-clearance', rug ? `${it.type} crosses the stair approach/arrival zone by ${f(G.overlap(it.obb, k.obb))} m. A rug can be an intentional walkable surface; inspect its edge, grip and trip transition. This is not a solid-furniture collision.` : `${it.type} enters the source stair foot/arrival keep-out by ${f(G.overlap(it.obb, k.obb))} m; straight-flight run-in/step-off is 1.6 m.`, [it], { obstacle: `stair-keepout-${ki}` }, rug ? 'walkable surface advisory' : 'suspected placement');
        }
        for (const [si, o] of solid.obstacles.entries()) if (G.overlap(it.obb, o) > .04) add(lv, 'stair-footprint', `${it.type} intersects a source stair/landing plan envelope; overhead height may make this intentional, so review the section.`, [it], { obstacle: `stair-solid-${si}`, planPenetration: f(G.overlap(it.obb, o)) });
        for (const [hi, o] of solid.holes.entries()) if (G.overlap(it.obb, o) > .03) add(lv, 'slab-opening', `${it.type} projects into the stair's source slab opening.`, [it], { obstacle: `slab-opening-${hi}` });
        for (const [hi, r] of holes.entries()) { const b = G.rectObb(r.x, r.z, r.x + r.w, r.z + r.d); if (G.overlap(it.obb, b) > .03) add(lv, 'slab-opening', `${it.type} projects into a source slab void/double-height opening.`, [it], { obstacle: `source-opening-${hi}` }); }
      }
      if (body(it) || /curtain/.test(it.type)) for (const d of arch.doors) {
        if (it.vertical[0] >= d.height || it.vertical[1] <= .05) continue;
        const centre = d.at, rot = Math.atan2(d.u[0], d.u[1]) * 180 / Math.PI;
        const corridor = G.obb(centre[0], centre[1], 1.2, d.w, rot);
        if (G.overlap(it.obb, corridor) > .05) add(lv, 'door-clearance', `${it.type} enters the 0.60 m approach strip at ${d.kind} ${d.id}. This conservative two-sided clearance box is not a proven leaf/mesh intersection.`, [it], { opening: d.id, planPenetration: f(G.overlap(it.obb, corridor)) });
        if (d.hinged) {
          const reach = d.pair ? d.w / 2 : d.w, sign = d.kind === 'partition door' ? d.swing === 'in' ? -1 : 1 : d.swing === 'out' ? -1 : 1;
          const zone = G.obb(centre[0] + d.into[0] * reach / 2 * sign, centre[1] + d.into[1] * reach / 2 * sign, reach, d.w, rot);
          if (G.overlap(it.obb, zone) > .05) add(lv, 'door-sweep', `${it.type} enters the conservative ${f(reach)} m leaf-sweep envelope at ${d.id}; ${d.swing === 'unspecified' ? 'default swing side inferred from source' : 'source swing ' + d.swing}. Inspect the actual leaf before treating this as a collision.`, [it], { opening: d.id, planPenetration: f(G.overlap(it.obb, zone)) });
        }
      }
      const room = lv.rooms.find((r: any) => slug(r.name) === it.room), geo = geos.get(`${lv.id}/${it.room}`);
      if (G.ART_TYPES.has(it.type)) {
        const issues: string[] = G.artIssues(spec, lv, room, it.it, active.map(x => x.it), geo);
        for (const reason of issues) {
          const related = [it];
          if (/curtain envelope/.test(reason)) { const [dx, dz] = G.turn(0, .15, it.it.rot || 0), zone = G.obb(it.it.at[0] + dx, it.it.at[1] + dz, it.size.w + .14, .4, it.it.rot || 0); related.push(...active.filter(x => /curtain/.test(x.type) && G.overlap(zone, x.obb) > .000001 && it.vertical[0] < x.vertical[1] + .07 && it.vertical[1] > x.vertical[0] - .07)); }
          add(lv, 'wall-art-layout', `${it.type}: ${reason}. Checked with the current artIssues/openingFrames helpers, including edgeZ, trim/surround, height and curtain envelopes.`, related, { reason });
        }
      }
      if (/curtain/.test(it.type)) {
        const rot = ((it.it.rot || 0) % 360 + 360) % 360, side = Object.keys(G.ROT_OF_WALL).find(s => Math.abs(G.ROT_OF_WALL[s] - rot) < .1), horizontal = side === 'N' || side === 'S', t = horizontal ? it.it.at[0] : it.it.at[1], line = horizontal ? it.it.at[1] : it.it.at[0];
        const windows = arch.frames.filter((o: any) => ['window', 'glass', 'slider'].includes(o.kind) && o.side === side && Math.abs(o.line - line) <= .35 && Math.min(t + it.size.w / 2, o.at + o.w / 2) - Math.max(t - it.size.w / 2, o.at - o.w / 2) > .025);
        if (!windows.length) add(lv, 'curtain-target', `${it.type} has no overlapping window/glazing/slider on its actual facing wall within 0.35 m. Check opening edgeZ and curtain rotation/centre.`, [it]);
        else if (!windows.some((o: any) => Math.min(it.vertical[1], o.top) - Math.max(it.vertical[0], o.sill) > .03)) add(lv, 'curtain-height', `${it.type} misses the glazing's vertical span despite overlapping it in plan.`, [it], { opening: windows[0].id });
        else if (it.type === 'curtains' && windows.every((o: any) => it.vertical[1] < o.top - .12)) add(lv, 'curtain-rod-height', `Full curtains top out at ${f(it.vertical[1])} m below the associated opening head (${f(Math.min(...windows.map((o: any) => o.top)))} m). Partial/side panels may be intentional.`, [it], { opening: windows[0].id });
      }
    }
    levels.push({ id: lv.id, name: lv.name || lv.id, y: lv.y || 0, height: lv.height || 2.8, source: `/levels/${li}`, below: spec.levels[li - 1]?.id || null, above: spec.levels[li + 1]?.id || null, footprint: lv.footprint || [], rooms, items, arch, stairs, stairKeepouts, holes });
  }
  const cam = camera(spec);
  const source = `content/houses/${spec.id}.json`;
  return { id: spec.id, name: G.displayName(spec), source, sourceSha256: hash(raw.get(source)!), levels, findings, supported, camera: cam };
}
for (const spec of specs) { const h = analyze(spec); all.push(h); console.log(`${h.id}: ${h.levels.reduce((s: number, l: any) => s + l.rooms.length, 0)} rooms, ${h.levels.reduce((s: number, l: any) => s + l.items.length, 0)} footprints, ${h.findings.length} review findings; ${h.camera.stops.length} recorded stops${h.camera.stale ? ' (stale source hash)' : ''}`); }
function svg(home: any, lv: any, room: any = null) {
  const rects = [...lv.footprint, ...lv.rooms.map((r: any) => r.bounds)], bounds = room?.bounds || { x: Math.min(...rects.map((r: any) => r.x)), z: Math.min(...rects.map((r: any) => r.z)), w: 0, d: 0 };
  if (!room) { bounds.w = Math.max(...rects.map((r: any) => r.x + r.w)) - bounds.x; bounds.d = Math.max(...rects.map((r: any) => r.z + r.d)) - bounds.z; }
  const W = 1280, H = 940, area = { x: 42, y: 142, w: 1196, h: 630 }, pad = room ? .65 : .85;
  const scale = Math.min(area.w / (bounds.w + 2 * pad), area.h / (bounds.d + 2 * pad)), ox = area.x + (area.w - bounds.w * scale) / 2 - bounds.x * scale, oz = area.y + (area.h - bounds.d * scale) / 2 - bounds.z * scale;
  const x = (n: number) => f(ox + n * scale, 2), z = (n: number) => f(oz + n * scale, 2), points = (ps: number[][]) => ps.map(p => `${x(p[0])},${z(p[1])}`).join(' ');
  const rect = (b: any, attrs: string) => `<rect x="${x(b.x)}" y="${z(b.z)}" width="${f(b.w * scale, 2)}" height="${f(b.d * scale, 2)}" ${attrs}/>`;
  const line = (a: number[], b: number[], attrs: string) => `<line x1="${x(a[0])}" y1="${z(a[1])}" x2="${x(b[0])}" y2="${z(b[1])}" ${attrs}/>`;
  const visible = (p: number[], margin = 0) => within(p, bounds, room ? margin : pad);
  const scope = lv.items.filter((it: Item) => !room || it.room === room.id), flags = home.findings.filter((q: Finding) => q.level === lv.id && (!room || q.rooms.includes(room.id)));
  const cam = home.camera, stops = cam.stops.filter((s: any) => (s.level === lv.id || (!s.level && !room && lv === home.levels[0])) && visible([s.eye[0], s.eye[2]]));
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="940" viewBox="0 0 1280 940" role="img" aria-labelledby="title desc"><title id="title">${esc(home.name)} · ${esc(lv.name)} · ${esc(room?.name || 'Level overview')}</title><desc id="desc">Top-down source plan, X east/right and Z south/down, in metres. Red indicates suspected placement review, not proven mesh intersection. Current oriented furniture footprints, actual perimeter/partitions/opening frames, source stairs, and recorded family camera paths with numbered rest stops. Camera labels may be displaced by leader lines; small blue dots mark exact eyes.</desc>`,
    `<defs><clipPath id="viewport"><rect x="42" y="132" width="1196" height="650"/></clipPath><clipPath id="camera-clip">${room ? rect(bounds, '') : '<rect x="42" y="132" width="1196" height="650"/>'}</clipPath><pattern id="void" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-2,2 L2,-2 M0,8 L8,0 M6,10 L10,6" stroke="#bcc4c4" stroke-width="1"/></pattern><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#766247"/></marker></defs>`,
    `<style>text{font-family:system-ui,Segoe UI,sans-serif;fill:#203e3e} .small{font-size:12px} .meta{font-size:13px;fill:#526967} .boundary{fill:none;stroke:#a8b8b2;stroke-dasharray:4 4;stroke-width:1} .wall{stroke:#2e4544;stroke-linecap:butt} .glass{stroke:#559eab;stroke-linecap:butt} .path{fill:none;stroke:#2a69b8;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;opacity:.85} a:hover text{text-decoration:underline}</style>`,
    `<rect width="1280" height="940" fill="#f7f6ef"/><text x="42" y="35" font-size="12" letter-spacing="2">FEATURED HOME / SOURCE LAYOUT REVIEW</text><text x="42" y="75" font-size="27" font-weight="650">${esc(home.name)} · ${esc(room?.name || 'Level overview')}</text><text x="42" y="105" class="meta">${esc(lv.name)} (${esc(lv.id)}), floor Y ${f(lv.y)} m · ${scope.length} footprint labels · ${flags.length} suspected findings · ${stops.length} recorded camera stops here</text>`,
    `<g clip-path="url(#viewport)">`];
  for (const b of lv.footprint) out.push(rect(b, 'fill="#e9eee7" stroke="none"'));
  for (const r of lv.rooms) { out.push(rect(r.bounds, `fill="${room && r.id === room.id ? '#fffef8' : '#f4f4ec'}" fill-opacity="${room && r.id !== room.id ? '.25' : '.75'}" class="boundary"`)); const nm = r.name.length > 27 ? r.name.slice(0, 26) + '…' : r.name; out.push(`<text x="${x(r.bounds.x) + 6}" y="${z(r.bounds.z) + 16}" font-size="${room ? 12 : 10}" fill="#789088" opacity=".65">${r.number} · ${esc(nm)}</text>`); }
  for (const hole of lv.holes) out.push(rect(hole, 'fill="url(#void)" stroke="#8d9a98" stroke-dasharray="4 3"'));
  for (const k of lv.stairKeepouts) out.push(`<polygon points="${points(k.poly)}" fill="#e8bb75" fill-opacity=".12" stroke="#b88a4b" stroke-width="1" stroke-dasharray="5 4"><title>Stair foot/arrival clearance envelope, usually 1.6 m</title></polygon>`);
  for (const w of lv.arch.walls) out.push(line(w.a, w.b, `class="${w.kind === 'glass partition' ? 'glass' : 'wall'}" stroke-width="${f(w.thickness * scale, 2)}" opacity="${room ? '.8' : '1'}"`));
  for (const o of lv.arch.frames) { out.push(line(o.a, o.b, `stroke="#f7f6ef" stroke-width="${Math.max(4, .19 * scale)}"`)); out.push(line(o.a, o.b, `stroke="${['window', 'glass'].includes(o.kind) ? '#418fa4' : '#80998c'}" stroke-width="${Math.max(2, .055 * scale)}" ${['slider', 'garage'].includes(o.kind) ? 'stroke-dasharray="5 3"' : ''}`)); }
  for (const d of lv.arch.doors) {
    const rot = Math.atan2(d.u[0], d.u[1]) * 180 / Math.PI, zone = G.obb(d.at[0], d.at[1], 1.2, d.w, rot);
    out.push(`<polygon points="${points(poly(zone))}" fill="none" stroke="#bd9356" stroke-width="1" stroke-dasharray="3 5" opacity=".6"><title>${esc(d.id)}: 0.6 m approach on either side</title></polygon>`);
    if (!d.hinged) continue;
    const reach = d.pair ? d.w / 2 : d.w, sign = d.kind === 'partition door' ? d.swing === 'in' ? -1 : 1 : d.swing === 'out' ? -1 : 1;
    const hinge = [d.at[0] - d.u[0] * d.w / 2, d.at[1] - d.u[1] * d.w / 2], begin = [hinge[0] + d.u[0] * reach, hinge[1] + d.u[1] * reach], end = [hinge[0] + d.into[0] * reach * sign, hinge[1] + d.into[1] * reach * sign];
    const sweep = (d.u[0] * d.into[1] - d.u[1] * d.into[0]) * sign > 0 ? 1 : 0;
    out.push(`<path d="M${x(begin[0])},${z(begin[1])} A${f(reach * scale, 2)},${f(reach * scale, 2)} 0 0 ${sweep} ${x(end[0])},${z(end[1])}" fill="none" stroke="#a38960" stroke-width="1" stroke-dasharray="3 3"/>`);
    out.push(line(hinge, end, 'stroke="#a38960" stroke-width="1.5"'));
    if (d.pair) { const other = [d.at[0] + d.u[0] * d.w / 2, d.at[1] + d.u[1] * d.w / 2]; out.push(line(other, [other[0] + d.into[0] * reach * sign, other[1] + d.into[1] * reach * sign], 'stroke="#a38960" stroke-width="1.5"')); }
  }
  for (const s of lv.stairs) {
    for (const outline of s.outline) out.push(`<polygon points="${points(outline)}" fill="#e3dccb" fill-opacity=".82" stroke="#887456" stroke-width="1.2"/>`);
    for (const flight of s.flights) {
      const a = flight.rot * Math.PI / 180, u = [Math.sin(a), Math.cos(a)], v = [Math.cos(a), -Math.sin(a)];
      for (let i = 0; i <= flight.steps; i++) { const t = flight.run * i / flight.steps, p = [flight.at[0] + u[0] * t, flight.at[1] + u[1] * t]; out.push(line([p[0] - v[0] * flight.w / 2, p[1] - v[1] * flight.w / 2], [p[0] + v[0] * flight.w / 2, p[1] + v[1] * flight.w / 2], 'stroke="#a69578" stroke-width=".8"')); }
    }
    const path = s.path.map((p: number[]) => [p[0], p[2]]), directed = s.direction === 'UP' ? path : path.slice().reverse();
    out.push(`<polyline points="${points(directed)}" fill="none" stroke="#766247" stroke-width="1.5" marker-end="url(#arrow)"/>`);
    const mid = directed[Math.floor(directed.length / 2)] || s.bottom;
    out.push(`<text x="${x(mid[0]) + 6}" y="${z(mid[1]) - 8}" class="small" font-weight="700" paint-order="stroke" stroke="#f7f6ef" stroke-width="3">${s.direction === 'UP' ? '↑ UP' : '↓ DOWN'} ${esc(s.direction === 'UP' ? s.to : s.from)}</text>`);
  }
  const occupied: number[][] = [];
  function labelAt(px: number, py: number, text: string, camera = false) {
    const width = camera ? 22 : text.length * 6.3 + 8, height = camera ? 22 : 15, offsets: number[][] = [];
    for (let ring = 0; ring < 10; ring++) for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) offsets.push([dx * ring * 14, dy * ring * 14]);
    for (const [dx, dy] of offsets) {
      const b = [px + dx - width / 2, py + dy - height / 2, px + dx + width / 2, py + dy + height / 2];
      if (b[0] < 44 || b[2] > 1236 || b[1] < 134 || b[3] > 780 || occupied.some(q => Math.min(q[2], b[2]) > Math.max(q[0], b[0]) - 2 && Math.min(q[3], b[3]) > Math.max(q[1], b[1]) - 2)) continue;
      occupied.push(b); return [px + dx, py + dy];
    }
    return [px, py];
  }
  // Rugs first, then bodies, then wall/surface objects. Every affected footprint remains red.
  const itemOrder = [...lv.items].sort((a: Item, b: Item) => ({ floor: 0, body: 1, ceiling: 2, wall: 3, surface: 4 }[a.layer]! - { floor: 0, body: 1, ceiling: 2, wall: 3, surface: 4 }[b.layer]!));
  const labelItems: Item[] = [];
  for (const it of itemOrder) {
    if (!it.obb || !it.poly.some((p: number[]) => visible(p, .65)) && !visible([it.obb.cx, it.obb.cz], .65)) continue;
    const selected = !room || it.room === room.id, flagged = it.findings.length > 0, suppressed = it.origin.startsWith('suppressed'), fill = flagged ? '#e87a79' : it.layer === 'floor' ? '#d4d5c3' : it.layer === 'wall' ? '#bdadcb' : it.layer === 'surface' ? '#b5d7e1' : '#b7cbc1', stroke = flagged ? '#b8202c' : it.layer === 'wall' ? '#796782' : it.layer === 'surface' ? '#4e8ba1' : '#6f8c7f';
    const why = it.findings.map((id: string) => home.findings.find((a: Finding) => a.id === id)?.reason).join(' | ');
    out.push(`<g id="${esc(it.id)}" opacity="${suppressed ? '.15' : selected || flagged ? '1' : '.26'}"><title>${esc(it.label)} · ${esc(it.type)} · ${esc(it.roomName)} | ${esc(it.source)}${it.supportedBy ? ' | surface host: ' + esc(it.supportedBy) : ''}${why ? ' | REVIEW: ' + esc(why) : ''}</title><polygon points="${points(it.poly)}" fill="${fill}" fill-opacity="${it.layer === 'floor' || it.layer === 'ceiling' ? '.3' : '.72'}" stroke="${stroke}" stroke-width="${flagged ? '2.1' : '1'}" ${['floor', 'ceiling', 'wall'].includes(it.layer) ? 'stroke-dasharray="4 2"' : ''}/></g>`);
    if (selected || flagged) labelItems.push(it);
  }
  out.push(`<g clip-path="url(#camera-clip)">`);
  for (const p of cam.paths) if (p.level === lv.id || (!p.level && !room && lv === home.levels[0])) out.push(`<polyline points="${points(p.points)}" class="path" ${!p.level ? 'stroke-dasharray="5 6" opacity=".4"' : ''}><title>${esc(cam.provenance)} segment ${p.segment}, ${p.kind}, ${p.t0}–${p.t1} seconds</title></polyline>`);
  for (const c of cam.cuts) for (const side of ['before', 'after']) if (c[side + 'Level'] === lv.id && visible([c[side][0], c[side][2]])) { const px = x(c[side][0]), py = z(c[side][2]); out.push(`<path d="M${px - 5},${py - 5}l10,10 m-10,0l10,-10" stroke="#b86925" stroke-width="2"><title>Recorded cut ${side} at ${c.t} s; no path connector is invented.</title></path>`); }
  out.push('</g>');
  for (const it of labelItems.sort((a, b) => b.findings.length - a.findings.length || (a.layer === 'surface' ? 1 : -1))) {
    const px = x(it.obb.cx), py = z(it.obb.cz); if (!visible([it.obb.cx, it.obb.cz], room ? .4 : .7)) continue;
    const [lx, ly] = labelAt(px, py, it.label), color = it.findings.length ? '#ac1d2a' : '#34534c';
    if (Math.hypot(lx - px, ly - py) > 10) out.push(`<line x1="${px}" y1="${py}" x2="${lx}" y2="${ly}" stroke="${color}" stroke-width=".75" opacity=".65"/>`);
    out.push(`<rect x="${lx - (it.label.length * 6.3 + 6) / 2}" y="${ly - 7.5}" width="${it.label.length * 6.3 + 6}" height="15" rx="3" fill="#fffef8" opacity=".88"/><text x="${lx}" y="${ly + 3.5}" text-anchor="middle" font-size="10.5" font-weight="${it.findings.length ? '750' : '550'}" style="fill:${color}">${esc(it.label)}</text>`);
  }
  for (const s of stops) {
    const px = x(s.eye[0]), py = z(s.eye[2]), [lx, ly] = labelAt(px, py, String(s.number), true);
    out.push(`<g><title>Camera stop ${s.number}: ${esc(s.beat)}, ${s.t}s, eye [${s.eye.join(', ')}]. ${cam.stale ? 'STALE layout hash.' : 'Source spec hash matches bake.'}</title><circle cx="${px}" cy="${py}" r="2.8" fill="#175aab"/><line x1="${px}" y1="${py}" x2="${lx}" y2="${ly}" stroke="#2a69b8" stroke-width="1"/><circle cx="${lx}" cy="${ly}" r="10" fill="#2568b8" stroke="#fff" stroke-width="1.6"/><text x="${lx}" y="${ly + 3.5}" text-anchor="middle" font-size="10" font-weight="750" style="fill:white">${s.number}</text></g>`);
  }
  out.push('</g>');
  // Scale, orientation, and links are outside the plan's clipping rectangle.
  const bar = room ? 1 : 2, barPx = bar * scale;
  out.push(`<path d="M48,800 h${f(barPx)} m-${f(barPx)},-4 v8 m${f(barPx)},-8 v8" stroke="#36544a" fill="none" stroke-width="1.5"/><text x="48" y="823" class="small">${bar} m · X east → · Z south ↓</text><text x="950" y="806" class="small">↑ N (−Z) · body Y up</text>`);
  const adjacent = `${lv.below ? '↓ ' + lv.below : 'No level below'} / ${lv.above ? '↑ ' + lv.above : 'No level above'}`;
  out.push(`<text x="42" y="852" class="small"><tspan fill="#b8202c" font-weight="700">RED = suspected review item</tspan> · sage body · blue surface · purple wall · dashed rug/ceiling · ochre door/stair clearance</text><text x="42" y="874" class="small">Blue path + numbered circles = recorded camera eyes; small dots are exact eye positions. Labels may use leader lines. × = recorded cut.</text><text x="42" y="896" class="small">${esc(cam.provenance)} · ${cam.stale ? 'STALE source hash: current layout/anchors may differ.' : 'Source hash matches; no camera-clearance or world-hash revalidation.'}</text><text x="42" y="920" class="small">${esc(adjacent)} · ${esc(home.source)} · SHA ${home.sourceSha256.slice(0, 12)} · furniture label = room number.item number</text>`);
  if (lv.below) out.push(`<a href="../${esc(lv.below)}/overview.svg"><text x="940" y="920" class="small" font-weight="700">↓ Open ${esc(lv.below)}</text></a>`);
  if (lv.above) out.push(`<a href="../${esc(lv.above)}/overview.svg"><text x="1090" y="920" class="small" font-weight="700">↑ Open ${esc(lv.above)}</text></a>`);
  out.push('</svg>');
  return out.join('\n');
}
function browserApp() {
  const data = JSON.parse(document.getElementById('review-data').textContent);
  const el = (id:string):any => document.getElementById(id);
  const escape = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const query = new URLSearchParams(location.hash.slice(1));
  const state = { home: query.get('home') || data.homes[0].id, level: query.get('level') || 'l1', room: query.get('room') || '', search: '', code: '' };
  const options = (list, selected) => list.map(([id, text]) => `<option value="${escape(id)}"${id === selected ? ' selected' : ''}>${escape(text)}</option>`).join('');
  el('home').innerHTML = options(data.homes.map(h => [h.id, h.name]), state.home);
  let current;
  function render() {
    const h = data.homes.find(h => h.id === state.home) || data.homes[0]; state.home = h.id;
    const l = h.levels.find(l => l.id === state.level) || h.levels[0]; state.level = l.id;
    const r = l.rooms.find(r => r.id === state.room); state.room = r ? r.id : '';
    current = { h, l, r };
    el('home').value = h.id;
    el('level').innerHTML = options(h.levels.map(l => [l.id, `${l.name} (${l.id})`]), l.id);
    el('room').innerHTML = options([['', 'Whole level'], ...l.rooms.map(r => [r.id, `${r.number}. ${r.name}`])], state.room);
    const file = `svg/${h.id}/${l.id}/${r ? r.id : 'overview'}.svg`;
    el('plan').src = file; el('plan').alt = `${h.name}, ${l.name}, ${r ? r.name : 'whole level'}: current source layout with flagged footprints and recorded camera path`;
    el('open-svg').href = file; el('download-svg').href = file;
    el('scope-title').textContent = `${h.name} / ${l.name} / ${r ? r.name : 'Whole level'}`;
    const scopeItems = l.items.filter(i => !r || i.room === r.id);
    const findings = h.findings.filter(f => f.level === l.id && (!r || f.rooms.includes(r.id)));
    el('counts').innerHTML = `<span><strong>${scopeItems.length}</strong> footprints</span><span><strong>${new Set(findings.flatMap(f => f.items)).size}</strong> flagged items</span><span><strong>${findings.length}</strong> review findings</span><span><strong>${h.supported.filter(s => s.items.some(id => scopeItems.some(i => i.id === id))).length}</strong> supported / tucked overlaps</span>`;
    el('path-status').className = h.camera.stale ? 'advisory stale' : 'advisory';
    el('path-status').innerHTML = `<strong>${h.camera.stale ? 'Recorded path / stale source hash' : 'Recorded path / source hash matches'}</strong> · ${escape(h.camera.provenance)}<br>${escape(h.camera.advisory)}<br><small>Path: source trackFrameAt at 16:9; stops are the bake’s numbered beat rest times. Level assignment uses current elevations/bounds. No invented route or connector across cuts.</small>`;
    el('source-note').textContent = `${h.source} · SHA-256 ${h.sourceSha256} · generated ${data.generatedAt}`;
    el('below').disabled = !l.below; el('below').textContent = l.below ? `↓ ${l.below}` : 'No lower level'; el('above').disabled = !l.above; el('above').textContent = l.above ? `↑ ${l.above}` : 'No upper level';
    const kinds = [...new Set(h.findings.map(f => f.code))].sort();
    if (!kinds.includes(state.code)) state.code = '';
    el('code').innerHTML = options([['', 'All finding types'], ...kinds.map(c => [c, c])], state.code);
    const matches = text => !state.search || text.toLowerCase().includes(state.search.toLowerCase());
    const itemById = new Map<string,any>(h.levels.flatMap(l => l.items).map(i => [i.id, i]));
    const list = findings.filter(f => (!state.code || f.code === state.code) && matches(JSON.stringify(f) + f.items.map(id => itemById.get(id)?.type).join(' ')));
    el('finding-count').textContent = `${list.length} of ${findings.length} findings in this scope`;
    el('findings').innerHTML = list.length ? list.map(f => {
      const items = f.items.map(id => itemById.get(id)).filter(Boolean);
      return `<tr id="${escape(f.id)}"><td><code>${escape(f.id)}</code><br><span class="flag">${escape(f.code)}</span></td><td>${items.map(i => `<button class="jump" data-room="${escape(i.room)}" data-level="${escape(i.level)}">${escape(i.label)} · ${escape(i.type)}</button><small>${escape(i.roomName)}</small><code class="item-id">${escape(i.id)}</code>`).join('')}</td><td>${escape(f.reason)}${f.evidence ? `<details><summary>Evidence</summary><pre>${escape(JSON.stringify(f.evidence, null, 2))}</pre></details>` : ''}</td></tr>`;
    }).join('') : '<tr><td colspan="3">No findings match this view/filter. This is a source-envelope review, not a mesh-intersection or camera-clearance certificate.</td></tr>';
    const stops = h.camera.stops.filter(s => r ? s.level === l.id && s.rooms.includes(r.id) : s.level === l.id || !s.level && l.id === h.levels[0].id);
    el('stops').innerHTML = stops.length ? stops.map(s => `<tr><td><span class="stop">${s.number}</span></td><td>${escape(s.beat)}<small>${escape(s.role)} · ${s.t.toFixed(3)} s</small></td><td><code>[${s.eye.join(', ')}]</code><small>${s.level || 'Exterior / no level'}; anchor ${escape(s.anchorLevel || 'exterior')}</small></td><td><code>[${s.target.join(', ')}]</code><small>${s.fov}° source vertical FOV</small></td></tr>`).join('') : '<tr><td colspan="4">No recorded camera eye stops fall inside this room/level. No path or stop was invented to fill it.</td></tr>';
    el('inventory').innerHTML = scopeItems.filter(i => matches(i.id + ' ' + i.type + ' ' + i.label)).map(i => `<tr><td><span class="${i.findings.length ? 'flag' : 'plain'}">${escape(i.label)}</span> ${escape(i.type)}<small>${escape(i.roomName)} · ${escape(i.layer)}</small><code class="item-id">${escape(i.id)}</code></td><td><code>${escape(i.source)}</code><small>${escape(i.origin)}</small></td><td>${i.size ? `${i.size.w.toFixed(3)} × ${i.size.d.toFixed(3)} m; rot ${i.rot}°<small>Y [${i.vertical.map(n => n.toFixed(3)).join(', ')}] m</small>` : 'No footprint available'}</td><td>${i.supportedBy ? `Supported by ${escape(itemById.get(i.supportedBy)?.type || i.supportedBy)}` : i.findings.length ? `${i.findings.length} suspected findings` : 'No source-envelope finding'}${i.note ? `<small>${escape(i.note)}</small>` : ''}</td></tr>`).join('');
    const supports = h.supported.filter(s => s.items.some(id => scopeItems.some(i => i.id === id)));
    el('supports').innerHTML = supports.length ? supports.map(s => `<li><strong>${escape(s.kind)}</strong>: ${s.items.map(id => { const i = itemById.get(id); return escape(i ? `${i.label} ${i.type}` : id); }).join(' / ')}. ${escape(s.reason)}</li>`).join('') : '<li>No intentional supported/tucked overlaps in this view.</li>';
    const newHash = new URLSearchParams({ home: h.id, level: l.id, room: state.room }).toString();
    history.replaceState(null, '', '#' + newHash);
  }
  for (const id of ['home', 'level', 'room', 'code']) el(id).addEventListener('change', () => { state[id] = el(id).value; if (id === 'home') { state.level = 'l1'; state.room = ''; state.code = ''; } if (id === 'level') state.room = ''; render(); });
  el('search').addEventListener('input', () => { state.search = el('search').value; render(); });
  el('clear').addEventListener('click', () => { state.search = ''; state.code = ''; el('search').value = ''; render(); });
  el('findings').addEventListener('click', e => { const target = e.target.closest('button[data-room]'); if (!target) return; state.level = target.dataset.level; state.room = target.dataset.room; render(); el('scope-title').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  for (const [id, key] of [['below', 'below'], ['above', 'above']]) el(id).addEventListener('click', () => { if (current.l[key]) { state.level = current.l[key]; state.room = ''; render(); } });
  for (const [id, offset] of [['previous', -1], ['next', 1]] as const) el(id).addEventListener('click', () => { const ids = ['', ...current.l.rooms.map(r => r.id)], ix = ids.indexOf(state.room); state.room = ids[(ix + offset + ids.length) % ids.length]; render(); });
  el('print').addEventListener('click', () => window.print());
  render();
}
const generatedAt = new Date().toISOString();
const summary = all.map(h => ({ id: h.id, name: h.name, levels: h.levels.length, rooms: h.levels.reduce((n: number, l: any) => n + l.rooms.length, 0), footprints: h.levels.reduce((n: number, l: any) => n + l.items.length, 0), findings: h.findings.length, flaggedItems: new Set(h.findings.flatMap((q: Finding) => q.items)).size, supportedOverlaps: h.supported.length, stops: h.camera.stops.length, pathStale: h.camera.stale, codes: Object.fromEntries([...new Set<string>(h.findings.map((q: Finding) => q.code))].sort().map(c => [c, h.findings.filter((q: Finding) => q.code === c).length])) }));
const report = { schemaVersion: 1, generatedAt, generator: 'scripts/review-home-room-plans.mts', scope: 'Current source HouseSpecs and source geometry helpers; CPU only; no website/plan/bake build or GPU/browser.', redMeaning: 'Suspected review item based on oriented footprints, vertical envelopes and clearance/layout checks; not proven mesh intersection.', thresholds: { planOverlapM: .03, heightOverlapM: .03, surfaceHeightToleranceM: .035, surfaceOverhangToleranceM: .025, wallEnvelopeToleranceM: .045, doorApproachPerSideM: .6, stairRunInM: 1.6, curtainWallDistanceM: .35 }, summary, homes: all };
const uiData = { generatedAt, homes: all.map(h => ({ id: h.id, name: h.name, source: h.source, sourceSha256: h.sourceSha256, findings: h.findings, supported: h.supported, camera: { ...h.camera, paths: undefined, cuts: undefined }, levels: h.levels.map((l: any) => ({ id: l.id, name: l.name, below: l.below, above: l.above, rooms: l.rooms, items: l.items.map((i: Item) => ({ id: i.id, label: i.label, room: i.room, roomName: i.roomName, level: i.level, type: i.type, source: i.source, origin: i.origin, size: i.size, rot: i.it.rot || 0, layer: i.layer, vertical: i.vertical, findings: i.findings, supportedBy: i.supportedBy, note: i.note })) })) })) };
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Featured home layout review · 22 December 2026</title><style>
+:root{color-scheme:light;--ink:#183d39;--muted:#536b62;--paper:#f7f6ef;--line:#d6dfd5;--red:#b62532}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.5 system-ui,Segoe UI,sans-serif}main{max-width:1400px;margin:auto;padding:32px 30px 60px}header{display:flex;justify-content:space-between;gap:24px;align-items:flex-start;border-bottom:1px solid var(--line);padding-bottom:20px}.eyebrow{font-size:11px;letter-spacing:2px;text-transform:uppercase;color:var(--muted)}h1{font:42px/1.1 Georgia,serif;margin:8px 0 12px}h2{font-size:21px;margin:26px 0 10px}h3{font-size:16px}p{margin:8px 0}a{color:#21675e}button,select,input{font:inherit}button,select{border:1px solid #a9bbb0;border-radius:7px;background:#fffef8;color:var(--ink);padding:8px 12px}button{cursor:pointer}button:disabled{opacity:.4;cursor:default}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #3f85c9;outline-offset:3px}.controls{display:flex;flex-wrap:wrap;gap:14px;align-items:end;margin:24px 0 14px}.controls label{display:flex;flex-direction:column;font-size:12px;font-weight:700;gap:5px}.controls select{min-width:180px}#room{min-width:245px}.nav{display:flex;gap:6px;flex-wrap:wrap}.counts{display:flex;gap:22px;flex-wrap:wrap;font-size:13px;margin-bottom:16px}.counts strong{font-size:22px;margin-right:4px}.advisory{border-left:4px solid #599f87;background:#edf3ea;padding:12px 16px;margin:14px 0;font-size:13px}.stale{border-color:#bf8c37;background:#f6eedc}.red-note{color:#992334;background:#f9e5e0;padding:8px 12px;border-radius:5px}figure{margin:16px 0;background:#fffef8;border:1px solid var(--line);border-radius:12px;overflow:hidden}figure img{display:block;width:100%;height:auto}figcaption{padding:10px 16px;border-top:1px solid var(--line);font-size:12px;color:var(--muted)}.toolbar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.toolbar input{padding:9px 12px;border:1px solid #a9bbb0;border-radius:6px;background:#fffef8;min-width:240px}.table-wrap{overflow:auto;border:1px solid var(--line);border-radius:8px;margin:14px 0 26px;background:#fffef8}table{border-collapse:collapse;width:100%;font-size:13px;text-align:left}th{background:#e9eee5;color:#33574c;font-size:11px;text-transform:uppercase;letter-spacing:.5px}td,th{padding:12px;vertical-align:top;border-bottom:1px solid var(--line)}td:first-child{min-width:165px}td:nth-child(2){min-width:235px}tbody tr:last-child td{border:0}small{display:block;color:var(--muted);font-size:11px;margin:4px 0}code{font:11px/1.5 ui-monospace,SFMono-Regular,monospace;overflow-wrap:anywhere}pre{white-space:pre-wrap;font-size:11px}.item-id{display:block;color:var(--muted);max-width:300px}.flag{display:inline-block;color:#a31d2b;font-size:11px;font-weight:750;background:#f9e1dc;border-radius:4px;padding:3px 6px;margin-top:5px}.plain{color:var(--muted)}.jump{display:block;border:0;padding:1px 0;background:none;text-align:left;font-size:13px;font-weight:650;text-decoration:underline;text-underline-offset:3px}.stop{display:inline-grid;place-items:center;border-radius:50%;width:26px;height:26px;color:white;background:#2568b8;font-weight:750}summary{cursor:pointer;font-weight:650}details>summary{padding:9px 0}#supports{font-size:13px;padding-left:22px}#supports li{margin:8px 0}footer{margin-top:32px;border-top:1px solid var(--line);padding-top:20px;font-size:12px;color:var(--muted)}#source-note{font-size:11px;overflow-wrap:anywhere}#scope-title{scroll-margin-top:16px}@media(max-width:700px){main{padding:20px 14px}header{display:block}h1{font-size:33px}.controls label,.controls select,#room{width:100%;min-width:0}.counts{gap:12px}.counts strong{font-size:19px}td,th{padding:9px}figure{border-radius:5px}}@media print{.controls,.toolbar,button,.nav{display:none}main{padding:0}figure{break-inside:avoid}header{padding-bottom:8px}h1{font-size:28px}.table-wrap{overflow:visible}details{display:block}}
+</style></head><body><main><header><div><div class="eyebrow">Source review / five featured homes</div><h1>A floor at a time.</h1><p>Room outlines, oriented furniture footprints, and recorded camera stops.</p><p class="red-note"><strong>Red means suspected review item.</strong> Footprint and clearance envelopes can overlap without the rendered meshes colliding.</p></div><nav><a href="README.md">Methods &amp; rerun command</a><br><a href="findings.csv">Download findings CSV</a><br><a href="review.json">Full geometry &amp; evidence JSON</a></nav></header><div class="controls"><label>Home<select id="home"></select></label><label>Level<select id="level"></select></label><label>Room<select id="room"></select></label><div class="nav"><button id="previous" aria-label="Previous room">← Room</button><button id="next" aria-label="Next room">Room →</button><button id="below"></button><button id="above"></button></div></div><h2 id="scope-title"></h2><div id="counts" class="counts" aria-live="polite"></div><div id="path-status"></div><div class="toolbar"><span><a id="open-svg" target="_blank" rel="noopener">Open standalone SVG</a> · <a id="download-svg" download>Save SVG</a></span><button id="print">Print view</button></div><figure><img id="plan" width="1280" height="940" alt="Source floorplan"><figcaption>Furniture labels are room.item numbers; H / HC are the source hero surface/chair. Blue circles number recorded camera stops; small blue dots mark exact eyes. Open the SVG for item tooltips. Stair arrows link up/down levels. Dashed ochre shapes show clearance envelopes; × marks a recorded camera cut.</figcaption></figure><p id="source-note"></p><h2>Placement findings</h2><div class="toolbar"><span id="finding-count" aria-live="polite"></span><span><label for="code">Type </label><select id="code"></select> <label for="search" class="eyebrow">Filter</label> <input id="search" type="search" placeholder="Item, room, ID, or reason"><button id="clear">Clear</button></span></div><div class="table-wrap"><table><thead><tr><th>Finding / stable ID</th><th>Furniture / show room</th><th>Reason for inspection</th></tr></thead><tbody id="findings"></tbody></table></div><details><summary>Intentional supported and tucked overlaps</summary><p>These relationships are excluded from generic furniture-collision flags. Metadata-approved tucks are layout allowances, not proof that every chair component clears. Other independent findings can still affect the same item.</p><ul id="supports"></ul></details><h2>Recorded camera stops in this view</h2><p>Numbers follow the existing family bake’s chronological beat rest times. Eye and target coordinates are world XYZ metres.</p><div class="table-wrap"><table><thead><tr><th>Stop</th><th>Beat / time</th><th>Eye / projected level</th><th>Target / composition</th></tr></thead><tbody id="stops"></tbody></table></div><details><summary>All furniture labels and source locations in this view</summary><div class="table-wrap"><table><thead><tr><th>Label / furniture</th><th>Source JSON pointer</th><th>Measured footprint / height</th><th>Support / review</th></tr></thead><tbody id="inventory"></tbody></table></div></details><footer><p>Standalone review files: no website build, saved plan refresh, bake, casting, thumbnail generation, browser launch, or GPU process. Reads the current source specs and helper modules through a temporary CPU source bundle. Room bounds are semantic outlines; walls and openings come from actual source geometry. Empty rooms remain visible.</p><p>Passing this review does not establish rendered mesh clearance, structural safety, camera clearance, navigation compliance, or production acceptance. See the methods for explicit thresholds and data limits.</p></footer></main><script id="review-data" type="application/json">${JSON.stringify(uiData).replace(/</g, '\\u003c')}</script><script>(${browserApp.toString()})();</script></body></html>`.replace(/^\+/gm, '');

// All computation and consistency validation precede any output write.
for (const [file, text] of raw) if (hash(fs.readFileSync(path.join(ROOT, file))) !== hash(text)) throw new Error(`Source changed during review: ${file}; rerun after the edit settles.`);
for (const input of sourceInputs) if (hash(fs.readFileSync(path.resolve(ROOT, input.file))) !== input.sha256) throw new Error(`Helper changed during review: ${input.file}; rerun.`);
const ids = new Set<string>();
for (const h of all) for (const l of h.levels) for (const i of l.items) { if (ids.has(i.id)) throw new Error(`Duplicate stable item ID: ${i.id}`); ids.add(i.id); }
for (const h of all) for (const q of h.findings) if (!q.items.length || q.items.some((id: string) => !ids.has(id))) throw new Error('Finding has no valid item reference');
fs.mkdirSync(OUT, { recursive: true });
const write = (rel: string, value: string) => { const target = path.join(OUT, rel); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, value); };
const svgFiles: string[] = [];
for (const h of all) for (const l of h.levels) {
  const overview = `svg/${h.id}/${l.id}/overview.svg`; write(overview, svg(h, l)); svgFiles.push(overview);
  for (const r of l.rooms) { const file = `svg/${h.id}/${l.id}/${r.id}.svg`; write(file, svg(h, l, r)); svgFiles.push(file); }
}
write('index.html', html);
write('review.json', JSON.stringify(report, null, 2) + '\n');
write('source-inputs.json', JSON.stringify({ generatedAt, sources: [...raw].map(([file, text]) => ({ file, sha256: hash(text) })), helperInputs: sourceInputs, helperBundleTemporary: TEMP, sourcePreference: 'Relative .js imports resolve to live .ts when present. No existing frontend bundle or saved plan is read.' }, null, 2) + '\n');
const csv = (v: any) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
write('findings.csv', ['home,level,rooms,finding_id,code,item_ids,reason,evidence', ...all.flatMap(h => h.findings.map((q: Finding) => [h.id, q.level, q.rooms.join(' | '), q.id, q.code, q.items.join(' | '), q.reason, JSON.stringify(q.evidence)].map(csv).join(',')))].join('\n') + '\n');
const total = (key: string) => summary.reduce((n, s) => n + Number(s[key]), 0);
write('README.md', `# Featured home layout review — 2026-12-22

Open [index.html](index.html) directly from this directory or its Desktop mirror. The selectors, finding filters, room jumps and tables work offline via file URLs; no server, browser automation, external library, or network request is required. Standalone SVGs live below svg/<home>/<level>/, including each level overview and every room, even empty ones. Open an SVG directly for native tooltips and up/down level links.

Generated ${generatedAt} from CURRENT source files. This run contains **${total('rooms')} rooms, ${svgFiles.length} SVGs, ${total('footprints')} footprints, ${total('findings')} suspected findings affecting ${total('flaggedItems')} items, ${total('supportedOverlaps')} intentional supported/tucked relationships, and ${total('stops')} recorded camera stops**. Counts are review signals, not a quality score.

| Home | Levels | Rooms | Footprints | Suspected findings | Flagged items | Intentional overlaps | Camera stops | Source hash stale? |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
${summary.map(s => `| ${s.id} | ${s.levels} | ${s.rooms} | ${s.footprints} | ${s.findings} | ${s.flaggedItems} | ${s.supportedOverlaps} | ${s.stops} | ${s.pathStale ? 'yes' : 'no'} |`).join('\n')}

## Rerun after the Lake Cabin curtain/art patch

From the repository root:

\x60\x60\x60sh
node --experimental-strip-types scripts/review-home-room-plans.mts
\x60\x60\x60

This refreshes ONLY reference/design/featured-layout-review-2026-12-22/** and mirrors the complete standalone directory to:

    ${DESKTOP}

Use --no-desktop to omit the mirror. No content/houses/*.plan.json, source HouseSpec, model, application/frontend bundle, index, bake, casting, thumbnail, server, source hook or reporter is changed. The only bundle is the geometry-helper inspection bundle in a fresh /tmp/ci-room-plan-source-* directory, using installed esbuild on the CPU. No browser or GPU is launched. Input hashes are checked again before output writes; a concurrent source edit fails with a rerun instruction.

## Geometry and red flags

Red means **suspected review item**, never a proven triangle/mesh intersection. Every affected furniture footprint is red and references one or more stable finding IDs in findings.csv and review.json. SVG labels are room.item numbers in source order; full IDs prefer authored id/dk keys and otherwise use the type and source index. Transform-only fixes preserve IDs. Source JSON pointers are in the inventory. Inserting/reordering unkeyed items can change their fallback IDs. H / HC mark hero surface/chair footprints derived from the current hero source assembly, including its surface-to-wall cable shift and tucked-chair position.

Dimensions, offsets and oriented plan polygons come from live sizeOf/itemObb/corners, including measured bounds and honoured sizing parameters. Architecture uses perimeterEdges, actual partition segments (including both door and doors[] cuts), openingFrames (including explicit edgeZ and feature openings), source houseStairs/stairSolids, and slabHoles. Room rectangles are semantic selection bounds and are not substituted for actual walls. Stairs show source flights/treads, clearance zones, UP/DOWN destinations, and links to adjacent level overview SVGs. Room camera paths are clipped to the room bounds; level sheets provide context beyond each room. Footprints at a room edge are allowed to remain visible in the crop to reveal crossing/adjacent items.

Checks use oriented SAT overlap >30 mm plus vertical-envelope overlap >30 mm, wall penetration >45 mm, a conservative 600 mm approach zone on each side of a door, conservative source-side leaf sweep envelopes, the source stair keep-outs (normally 1.6 m), slab openings, furniture outside level support bounds, surface host/height/overhang, and source artIssues/openingFrames wall/window/trim/curtain checks. Curtain target tests use the actual facing wall and glazing span within 350 mm; full-curtain rods ending >120 mm below a matched opening head are review advisories (side/partial panels may be intentional). Door swing drawings infer the builder default where the spec does not identify a side/hinge; they are illustrative clearance envelopes.

A monitor on a desk or ornament on a table is not automatically a collision: host group, actual bottom/top height (35 mm tolerance) and oriented containment (25 mm tolerance) are checked. Supported child/host pairs and metadata-approved chair/stool tucks are listed separately. Authored elevated blankets/cushions/toys whose centres lie on seating or a bed, and dress-registry entry shoes contained under a console, are recorded as intentional furniture dressing; the enclosing box includes the seat back or under-table void. Other elevated objects are not blanket-exempt. Kids-desk support height uses source kidsDeskTop at the child position rather than the organiser height. Rugs and ceiling fixtures are excluded from generic pair collisions. A rug in a stair keep-out is labelled rug-edge-stair-advisory: a potentially intentional walkable surface whose edge/grip/transition warrants inspection, not a solid-furniture collision. Metadata-approved tucks are advisory layout allowances, not proof of component clearance. Wall art is checked with the source art layout function and its actual mounting convention; cafe-curtain vertical extent follows its rod-height/lift behavior. Generic collision tests include cross-room pairs on the same level, not just items sharing an authoring room.

## Camera provenance and limits

${all.map(h => `- **${h.id}**: ${h.camera.provenance}; ${h.camera.stops.length} stops, ${h.camera.cuts.length} cuts; ${h.camera.stale ? 'STALE source hash — current layout/anchors differ from the stored bake' : 'HouseSpec byte hash matches the bake'}. Source SHA ${h.sourceSha256}; bake spec SHA ${h.camera.bakeSpecSha256}.`).join('\n')}

The generator evaluates each EXISTING track with current source trackFrameAt at 16:9, at no more than 0.125 s between samples. Plan displacement samples over 25 mm and run endpoints are retained. Stop numbers are chronological beat-rest indices; exact eye/target coordinates and rest times appear in the table/JSON. Small blue dots mark exact eyes; numbered circles and furniture labels may be offset by leader lines for readability. Runs remain separate at segment boundaries; their end samples use the left-hand frame (1 microsecond before the boundary), so a cut cannot add a jump line to the previous run. Recorded cuts are crosses, never fabricated route connectors. The route is never rerouted or rebaked. Missing room stops remain explicitly empty.

Path level projection uses current footprint/room XY bounds, floor elevations and heights, choosing the plausible level nearest a 1.5 m eye height. This is a display classification of recorded points, not new camera motion. Exterior runs are dashed on the ground overview. Named anchor levels are also retained in the stops table. A matching HouseSpec hash does not verify world/role/helper hashes or current camera clearance. No camera-obstacle red flag is inferred merely from a stale recorded route.

This is a source-envelope review: it does not build rendered furniture, integral decor, feature meshes, generated site planting, exact curtain folds, chair caster adjustment, or full hero monitor/device internals. Source hero primary surfaces/chairs are included; headless Core placement is represented by the recorded camera anchor data, not an invented device footprint. Broad furniture/foliage envelopes, partially open objects, a bookcase partition’s detailed profile, or valid under-stair storage can generate conservative red flags. Structural safety, accessibility, navigation, actual material renders and mesh/camera intersections require separate review. A zero-finding room is not certified clear.

## Evidence and verification

- review.json: full inventory, oriented polygons, heights, walls/openings/stairs, camera path samples/stops/provenance, thresholds and finding evidence.
- findings.csv: stable findings with reasons and item IDs.
- source-inputs.json: source/bake/helper file SHA-256 hashes used for this run.
- SVGs: scalable, standalone, no raster images, scripts, fonts, external resources or frontend dependency.
- index.html: embedded light inventory/stop/finding data; local relative image links; no fetch calls.

The generator validates input stability, unique item IDs, and every finding-to-item reference before writing. Final artifact checks and CPU visual inspection are recorded separately in VERIFICATION.md. Parent may rerun this generator after further source patches; regenerate this directory as a unit so the index, sheets, hashes and CSV remain consistent.
`);
write('artifact-files.json', JSON.stringify({ generatedAt, svgFiles, files: ['index.html', 'README.md', 'review.json', 'source-inputs.json', 'findings.csv', 'artifact-files.json'] }, null, 2) + '\n');
if (!values['no-desktop']) { fs.mkdirSync(DESKTOP, { recursive: true }); fs.cpSync(OUT, DESKTOP, { recursive: true }); }
console.log(`Wrote ${svgFiles.length} standalone SVGs + index/data/notes to ${OUT}${values['no-desktop'] ? '' : '\nDesktop mirror: ' + DESKTOP}. No site build, browser or GPU.`);

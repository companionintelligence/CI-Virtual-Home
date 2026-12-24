// Source-level art layout: only art transforms and newly added prints may change.
// Uses the same real wall runs, opening faces and measured prop bounds as the composer.
import { analyzeRoom, alongX, INWARD, ROT_OF_WALL, sizeOf, itemObb, overlap, obb, turn, CENTRE_MOUNT, TOP_MOUNT } from '../assets/room-geo.js';
import { openingFrames } from '../assets/arch-plan.js';
import { layerOf, snapWallMount } from '../assets/room-composer.js';
import { PROCEDURAL_ART_STYLES } from '../assets/props/procedural-art.ts';
import { fnv1a } from '../assets/materials.js';
import { unitOf } from './apartment-unit.mts';

export const ART_TYPES = new Set(['wall-art', 'gallery-wall', 'framed-print', 'canvas-art', 'triptych', 'wall-hanging']);
export const ART_SOURCE = 'art@1';
export const ART_TOP = 1.8288;
const mm = (v: number) => Math.round(v * 1000) / 1000;
const shape = (it: any) => sizeOf(it.type, it);
const CURTAINS = new Set(['curtains', 'cafe-curtain']);
const OPENING_GAP = .07;
type OpeningEnvelope = { side: string; line: number; a: number; b: number; bottom: number; top: number };
const openingCache = new WeakMap<object, OpeningEnvelope[]>();
function openingEnvelopes(spec: any, lv: any, geo: any) {
  let envelopes = openingCache.get(geo);
  if (envelopes) return envelopes;
  envelopes = openingFrames(lv, undefined, spec).map(f => {
    const win = f.kind === 'window' || f.kind === 'glass', cased = win && !(f.sill < .3 && f.h > 1.8);
    // Native interior window trim: 70 mm casing, 100 mm stool horns and
    // an apron down to sill - .095 (room-creator.html). Tall low-sill glass has none.
    let side = cased ? .1 : win ? 0 : .075, below = cased ? .095 : 0, above = cased ? .07 : win ? 0 : .09;
    const surround = f.op.surround;
    if (surround && surround.kind !== 'none') {
      // Include the declared surround and its wider sill (facade.ts), even
      // where it exceeds the native trim. These are rectangular envelopes.
      const kind = surround.kind, w = surround.w ?? (kind === 'stone' ? .16 : kind === 'box-reveal' ? .06 : .1);
      const sill = win && (surround.sill ?? (kind === 'stone' ? .09 : .06)) > 0;
      side = Math.max(side, kind === 'brick-soldier' ? .1 : w, sill ? w + .03 : 0);
      below = Math.max(below, kind === 'box-reveal' && win ? w : 0, sill ? .06 : 0);
      above = Math.max(above, kind === 'brick-soldier' ? .22 : kind === 'stone' ? w * 1.3 : w);
    }
    const pad = Math.max(.09, side + OPENING_GAP);
    return { side: f.side, line: f.line, a: f.op.at - f.w / 2 - pad, b: f.op.at + f.w / 2 + pad,
      bottom: f.sill - below - OPENING_GAP, top: f.top + above + OPENING_GAP };
  });
  // choose() tests many poses against one Geo; never cache across a fresh room analysis.
  openingCache.set(geo, envelopes);
  return envelopes;
}
export function artVertical(it: any) {
  const s = shape(it); if (!s) return [0, 0];
  if (it.type === 'cafe-curtain') {
    // Its h is the rod height, not cloth length. Match windows.ts, including finials.
    const h = it.h || 1.6, y = it.y ?? 0, drop = Math.min(.75, Math.max(.3, h - .5));
    return [y + h - drop - .015, y + h + .019];
  }
  if (CENTRE_MOUNT.has(it.type)) { const y = it.y ?? 1.5; return [y - s.h / 2, y + s.h / 2]; }
  if (TOP_MOUNT.has(it.type)) { const y = it.y ?? 1.6; return [y - s.h, y]; }
  const bottom = (it.y ?? 0) + s.y0; return [bottom, bottom + s.h];
}
function pose(it: any, run: any, t: number, centre: number) {
  const s = shape(it), [nx, nz] = INWARD[run.side];
  const at = alongX(run.side) ? [t, run.face + nz * .008] : [run.face + nx * .008, t];
  return { ...it, at: at.map(mm), rot: ROT_OF_WALL[run.side], y: mm(centre + (TOP_MOUNT.has(it.type) ? s.h / 2 : 0)) };
}
function wallHeight(lv: any, run: any) {
  const height = lv.height || 2.7;
  if (run.kind !== 'part') return height;
  const partitions = (lv.partitions || []).filter(p => Array.isArray(p.from) && Array.isArray(p.to) &&
    (Math.abs(p.from[1] - p.to[1]) < 1e-6) === alongX(run.side) && Math.abs((alongX(run.side) ? p.from[1] : p.from[0]) - run.line) < .06);
  if (partitions.some(p => p.glass || /glass|railing/.test(p.material || p.type || ''))) return 0;
  return Math.min(height, ...partitions.map(p => p.h ?? p.height ?? height));
}
export function artIssues(spec: any, lv: any, room: any, it: any, others: any[], cachedGeo?: any) {
  const s = shape(it), geo = cachedGeo || analyzeRoom(spec, lv, room), box = itemObb(it);
  if (!s || !box) return ['unknown art bounds'];
  const [bottom, top] = artVertical(it), rot = ((it.rot || 0) % 360 + 360) % 360;
  const run = geo.runs.find(r => Math.abs(ROT_OF_WALL[r.side] - rot) < .1 &&
    Math.abs((alongX(r.side) ? it.at[1] : it.at[0]) - r.face) < .025 &&
    (alongX(r.side) ? it.at[0] : it.at[1]) - s.w / 2 >= r.a + .035 && (alongX(r.side) ? it.at[0] : it.at[1]) + s.w / 2 <= r.b - .035);
  if (!run) return ['frame has no complete backing wall'];
  if (bottom < .16 || top > wallHeight(lv, run) - .12) return ['floor or ceiling clearance'];
  const t = alongX(run.side) ? it.at[0] : it.at[1];
  // geo.runs[].windows uses the composer's older lookup, which ignores edgeZ.
  // Replace it rather than unioning in a window assigned to the wrong wall.
  if (run.kind === 'ext' && openingEnvelopes(spec, lv, geo).some(o => o.side === run.side && Math.abs(o.line - run.line) < .05 &&
    t + s.w / 2 > o.a && t - s.w / 2 < o.b && top > o.bottom && bottom < o.top)) return ['window or glazing overlap'];
  // Curtains can cover a frame while their cloth sits forward of its thin box.
  // Project the whole rod/panel envelope through -.05..+.35 m of the mount plane;
  // the turned box also handles treatments around a perpendicular wall corner.
  const [dx, dz] = turn(0, .15, rot), curtainZone = obb(it.at[0] + dx, it.at[1] + dz, s.w + .14, .4, rot);
  for (const other of others) {
    if (other === it || !other?.at) continue;
    const os = shape(other); if (!os || layerOf(other.type) === 'floor') continue;
    const ob = itemObb(other); if (!ob) continue;
    const [obottom, otop] = artVertical(other);
    // Treat unspecified wall-mount heights as their actual measured catalogue origin.
    if (bottom >= otop + .07 || top <= obottom - .07) continue;
    if (CURTAINS.has(other.type)) {
      if (overlap(curtainZone, ob) > 1e-6) return [`curtain envelope overlap (${other.type})`];
      continue;
    }
    const padded = { ...box, hw: box.hw + (ART_TYPES.has(other.type) ? .055 : .025), hd: box.hd + .012 };
    if (overlap(padded, ob) > .001) return [`intersects ${other.type}`];
  }
  // Parked door leaves can cover a frame without touching its closed-door opening.
  for (const portal of geo.portals.filter(p => p.hinged || p.pair)) {
    if (top < .1 || bottom > 2.2) continue;
    const sourceDoor = (lv.partitions || []).find(p => {
      if (p.door == null || !p.from || !p.to) return false;
      const dx = p.to[0] - p.from[0], dz = p.to[1] - p.from[1], len = Math.hypot(dx, dz);
      return len && Math.hypot(p.from[0] + dx / len * p.door - portal.x, p.from[1] + dz / len * p.door - portal.z) < .02;
    });
    if (sourceDoor) {
      if (['none', 'cased'].includes(sourceDoor.doorStyle)) continue;
      const horizontal=Math.abs(sourceDoor.to[1]-sourceDoor.from[1])<1e-6,sign=sourceDoor.doorSwing==='in'?-1:1;
      const into = INWARD[portal.side];
      // structure-build keeps along-X walls unrotated and turns every along-Z
      // wall +90 degrees, even when from/to are reversed. Thus local +Z faces
      // world +Z / +X respectively; endpoint direction changes the offset only.
      // A leaf beyond the far face cannot cover art on this side of the wall.
      if ((horizontal?into[1]:into[0])*sign<=0)continue;
    }
    const reach = portal.pair ? portal.w / 2 : portal.w;
    const [nx, nz] = INWARD[portal.side];
    // A native single partition leaf hinges at local -X. Its full fold spans
    // [-1.5w,+.5w], not the old symmetric [-1.5w,+1.5w] estimate. +90° turns
    // that local -X extension toward world +Z. Paired/exterior doors retain
    // their conservative symmetric envelope.
    const singlePartition=sourceDoor&&!portal.pair,shift=singlePartition?reach*.5:0,width=portal.w+reach*(singlePartition?1:2)+.1;
    const parked = alongX(portal.side) ? obb(portal.x-shift, portal.z + nz * .12, width, .24) : obb(portal.x + nx * .12, portal.z+shift, .24, width);
    if (overlap(box, parked) > .002) return ['door leaf sweep'];
  }
  return [];
}

function choose(spec: any, lv: any, room: any, it: any, others: any[], top: number, keepPosition: boolean) {
  const geo = analyzeRoom(spec, lv, room), s = shape(it);
  if (!s) return null;
  const floor = room.floorOffset || 0, desired = top + floor - s.h / 2;
  let best: any = null, bestScore = Infinity;
  for (const run of geo.runs) {
    const lo = run.a + s.w / 2 + .045, hi = run.b - s.w / 2 - .045;
    const maxY = wallHeight(lv, run) - .13 - s.h / 2;
    if (hi < lo || maxY < floor + s.h / 2 + .18) continue;
    const oldT = alongX(run.side) ? it.at?.[0] : it.at?.[1];
    const ts = [Math.max(lo, Math.min(hi, oldT ?? (lo + hi) / 2)), (lo + hi) / 2];
    for (let t = lo; t < hi + .001; t += .12) ts.push(t);
    const ys = [mm(desired)];
    for (const y of ys) {
      if (y < floor + s.h / 2 + .18 || y > maxY + .001) continue;
      for (const t of [...new Set(ts.map(mm))]) {
        const posed = pose(it, run, t, y);
        const candidate = it.src === 'compose@1' || it.src === 'dress@1' ? posed : snapWallMount(posed, geo) || posed;
        if (artIssues(spec, lv, room, candidate, others.filter(o => o !== it), geo).length) continue;
        const distance = keepPosition ? Math.hypot(candidate.at[0] - it.at[0], candidate.at[1] - it.at[1]) : Math.abs(t - (run.a + run.b) / 2) * .25;
        const rotation = keepPosition && Math.abs((candidate.rot || 0) - (it.rot || 0)) > .1 ? .8 : 0;
        const score = Math.abs(y - desired) * 12 + distance + rotation;
        if (score < bestScore) { best = candidate; bestScore = score; }
      }
    }
  }
  return best;
}

export function planHomeArt(input: any, top = ART_TOP) {
  const spec = structuredClone(input), moved: any[] = [], resized: any[] = [], unresolved: any[] = [], added: any[] = [];
  // Re-running the tool is idempotent and never accumulates more prints.
  for (const lv of spec.levels || []) for (const r of lv.rooms || []) r.items = (r.items || []).filter(i => i.src !== ART_SOURCE);
  const all = (lv: any) => (lv.rooms || []).flatMap(r => r.items || []);
  let existing = 0;
  for (const lv of spec.levels || []) for (const room of lv.rooms || []) {
    if (!room.bounds) continue;
    for (const it of (room.items || []).filter(i => ART_TYPES.has(i.type))) {
      existing++;
      let next = choose(spec, lv, room, it, all(lv), top, true);
      // An oversized print or gallery may have no safe wall in a small room.
      // Preserve its composition/aspect; reduce only after every full-size pose failed.
      if (!next) {
        const size = shape(it);
        for (const factor of [.9, .8, .7, .6]) {
          const scaled = { ...it, w: mm(size.w * factor), h: mm(size.h * factor) };
          next = choose(spec, lv, room, scaled, all(lv).filter(o => o !== it), top, true);
          if (next) { resized.push({ level: lv.id, room: room.name, type: it.type, before: { w: size.w, h: size.h }, after: { w: next.w, h: next.h } }); break; }
        }
      }
      if (!next) { unresolved.push({ level: lv.id, room: room.name, type: it.type, at: it.at, issues: artIssues(spec, lv, room, it, all(lv)) }); continue; }
      if (JSON.stringify([it.at, it.rot || 0, it.y]) !== JSON.stringify([next.at, next.rot || 0, next.y])) moved.push({ level: lv.id, room: room.name, type: it.type, motif: it.motif, before: { at: it.at, y: it.y, rot: it.rot || 0 }, after: { at: next.at, y: next.y, rot: next.rot || 0 } });
      Object.assign(it, next);
      // This is now a reviewed authored mount, rather than an output to discard
      // on the next dress bake. Retain dk so its original motif seed is unchanged.
      if (it.src === 'dress@1') it.src = 'art-mounted@1';
    }
  }
  const unit = unitOf(spec);
  const eligible = (spec.levels || []).flatMap(lv => (lv.rooms || []).filter(room => room.bounds && unit.rooms.has(`${lv.id}/${room.name}`) &&
    !/bath|toilet|wc|laundry|garage|balcony|terrace|patio|porch|closet|utility|pantry|store|stair core/i.test(room.name)).map(room => ({ lv, room })));
  eligible.sort((a, b) => {
    const rank = x => (/living|lounge|dining|study|library|bedroom|den|office/i.test(x.room.name) ? 0 : 2) + (x.lv.id === spec.hero?.level ? 0 : 1);
    return rank(a) - rank(b);
  });
  const target = Math.min(8, Math.max(3, Math.ceil(eligible.length / 3) + 2));
  const start = fnv1a(`${spec.id}:prints`) % PROCEDURAL_ART_STYLES.length;
  const styles = [...PROCEDURAL_ART_STYLES.slice(start), ...PROCEDURAL_ART_STYLES.slice(0, start)];
  for (let pass = 0; pass < 3 && added.length < target; pass++) for (const { lv, room } of eligible) {
    if (added.length >= target) break;
    if ((room.items || []).filter(i => ART_TYPES.has(i.type)).length >= 5) continue;
    const artStyle = styles[added.length];
    let next = null;
    for (const [w, h] of [[.74, .56], [.56, .68], [.46, .38], [.34, .42]]) {
      next = choose(spec, lv, room, { type: 'wall-art', artStyle, w, h, src: ART_SOURCE }, all(lv), top, false);
      if (next) break;
    }
    if (!next) continue;
    room.items ||= []; room.items.push(next); added.push({ level: lv.id, room: room.name, ...next });
  }
  if (added.length < 3) unresolved.push({ type: 'new-print-count', count: added.length, required: 3 });
  // Match the builder and dress bake's canonical order. The new prints never
  // become part of the disposable dress output, which remains last per room.
  for (const lv of spec.levels || []) for (const room of lv.rooms || []) room.items = [
    ...(room.items || []).filter(i => i.src !== 'dress@1'), ...(room.items || []).filter(i => i.src === 'dress@1'),
  ];
  return { spec, report: { house: spec.id, top, existing, moved, resized, added, target, unresolved } };
}

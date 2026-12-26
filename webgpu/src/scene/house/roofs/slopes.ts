import type { Brush, Vec2, Vec3 } from '../../geometry/MeshBuilder';
import { SPECS } from '../../../rendering/materials/finishes';
import { SKY } from '../context';
import { blend, isSheet } from '../surfaces';
import { WALL_OUT } from '../metric';
import type { Side } from '../types';
import { SIDES, TAILS, edgeOf, top, visible, within, type EdgeKind, type RoofFace, type RoofModel } from './model';
import { BOARD, LIP, board, clayOf, extrude, facingZone, joined, lay, metalOf, raised, roofingOf, run, sheet, strip, trimOf, underside, type FreeEdge, type Kit } from './parts';
import { dormerMouth } from './lining';
import { loseSlates } from './slates';
import { dormerWell } from './placed';
import { buildThatch, thatchRidge } from './thatch';
import { at, inside, overlap, rectangle, side as leftOf, spans, type Edge, type Linear } from './polygon';

export function buildSlopes(kit: Kit, m: RoofModel): void {
  const { b } = kit, roofing = b.batch(SKY, roofingOf(m));
  if (m.beam) { beam(kit, m); return; }
  const thatched = m.finish === 'thatch';
  if (thatched) buildThatch(kit, m);
  for (const f of m.faces) {
    for (const region of [...(thatched || loseSlates(kit, m, f, roofing) ? [] : [f.region]), ...f.covered]) sheet(b, roofing, region, top(m, f), true, { bake: false });
    underside(kit, m, f, m.lift, m.placed.dormers.filter((d) => d.room && d.face === f).map((d) => dormerMouth(m, d)));
    for (const e of f.region.edges) {
      if (e.tag.startsWith('fold ')) fold(kit, m, f, e); else if (e.tag.startsWith('valley')) valley(kit, m, f, e); else if (e.tag === 'wall') againstWall(kit, m, f, e); else if (e.tag === 'under') close(kit, m, f, e); else if (m.ends[e.tag as Side] === 'eave' && !m.outside[e.tag as Side] && !kit.free.some((o) => o.face === f && o.side === e.tag)) valley(kit, m, f, e);
      if (SIDES.includes(e.tag as Side)) for (const { a, b: c } of joined(kit.models, m, f, e)) skirt(kit, m, f, a, c);
    }
    if (isSheet(m.finish) && m.finish !== 'corrugated') seams(kit, m, f);
  }
  if (!thatched) for (const e of kit.free) if (e.model === m) edge(kit, e);
}

/** A sloping beam of laid-up strips. */
function beam({ b, house }: Kit, m: RoofModel): void {
  const f = m.faces[0]!, paint = b.batch(house.yardAt((m.over.x0 + m.over.x1) / 2, m.over.z1 + 1), { finish: 'paintedWood', color: trimOf(house, m) }), long = m.over.x1 - m.over.x0 > m.over.z1 - m.over.z0;
  const mid = long ? (m.over.z0 + m.over.z1) / 2 : (m.over.x0 + m.over.x1) / 2, half = (long ? m.over.z1 - m.over.z0 : m.over.x1 - m.over.x0) / 2, p: Vec2 = long ? [m.over.x0, mid] : [mid, m.over.z0], q: Vec2 = long ? [m.over.x1, mid] : [mid, m.over.z1];
  run(b, paint, [p[0], at(f.under, ...p), p[1]], [q[0], at(f.under, ...q), q[1]], [[-half, 0.006], [-half + 0.006, 0], [half - 0.006, 0], [half, 0.006], [half, m.deck - 0.006], [half - 0.006, m.deck], [-half + 0.006, m.deck], [-half, m.deck - 0.006]], { bake: true });
}

/** Everything along an open edge: the lip of the roofing, the board behind it, and what it carries. */
function edge(kit: Kit, e: FreeEdge): void {
  const { b, house } = kit, { model: m } = e, mid: Vec2 = [(e.from[0] + e.to[0]) / 2, (e.from[2] + e.to[2]) / 2], zone = facingZone(house, e.side, ...mid), up = m.lift, trim = b.batch(zone, { finish: 'paintedWood', color: trimOf(house, m) });
  const slope = Math.hypot(e.to[0] - e.from[0], e.to[2] - e.from[2]) / Math.hypot(e.to[0] - e.from[0], e.to[1] - e.from[1], e.to[2] - e.from[2]), cover = m.cover * slope, deep = (m.cover + m.deck) * slope, inwardRise = e.kind === 'eave' ? e.face.tan : e.kind === 'high' ? -e.face.tan : 0;
  run(b, b.batch(SKY, roofingOf(m)), e.from, e.to, [[-LIP - 0.01, -cover + (LIP + 0.01) * inwardRise], [0, -cover], [0, 0]], { open: true, miter: e.miter });
  if (e.kind === 'rake') {
    // Close to a wall it goes back to it: along a corner one would look in between the two.
    const low = deep + 0.014, room = Math.abs(edgeOf(m.over, e.side) - edgeOf(m.walls, e.side)) - LIP, thick = room > 0.028 && room < 0.06 ? room - 0.002 : 0.028;
    run(b, trim, e.from, e.to, board(-LIP - thick, -LIP, -low, -cover), { bake: true });
    if (molded(kit, m)) run(b, trim, e.from, e.to, [[-LIP, -cover - 0.052], [-LIP + 0.008, -cover - 0.048], [-LIP + 0.022, -cover - 0.018], [-LIP + 0.022, -cover], [-LIP, -cover]]);
    return;
  }
  // The board ends behind a bargeboard, and its top follows the roofing above it.
  const extend: [number, number] = [e.rake[0] ? -LIP - 0.026 : 0, e.rake[1] ? -LIP - 0.026 : 0], drop = deep - up + (up > 0 ? 0.02 : 0.012) - (LIP + BOARD) * Math.min(0, inwardRise);
  run(b, trim, e.from, e.to, [[-LIP - BOARD, -drop], [-LIP - 0.003, -drop], [-LIP, -drop + 0.003], [-LIP, -cover + LIP * inwardRise], [-LIP - BOARD, -cover + (LIP + BOARD) * inwardRise]], { miter: e.miter, extend, bake: true });
  if (e.kind === 'eave') { if (up > 0) tails(kit, e, up); if (m.finish === 'tile') tileEnds(kit, e); }
}
const molded = ({ house }: Kit, m: RoofModel): boolean => ['farmhouse', 'cottage', 'craftsman'].includes(house.palette.style.key) && !isSheet(m.finish) && m.finish !== 'tile';

/** Rafters under an eave, from the wall to the board at the edge. */
function tails(kit: Kit, e: FreeEdge, up: number): void {
  const { b, house } = kit, { model: m, face, side } = e, wall = edgeOf(m.walls, side), along = side === 'N' || side === 'S', reach = Math.abs((along ? e.from[2] : e.from[0]) - wall) - LIP - BOARD - 0.004;
  if (reach < 0.12) return;
  const lo = Math.max(Math.min(along ? e.from[0] : e.from[2], along ? e.to[0] : e.to[2]), along ? m.walls.x0 : m.walls.z0), hi = Math.min(Math.max(along ? e.from[0] : e.from[2], along ? e.to[0] : e.to[2]), along ? m.walls.x1 : m.walls.z1), count = Math.round((hi - lo - 0.1) / 0.6);
  if (count < 1) return;
  const wood = b.batch(facingZone(house, side, (e.from[0] + e.to[0]) / 2, (e.from[2] + e.to[2]) / 2), { finish: 'paintedWood', color: trimOf(house, m) }), t = face.tan, scroll = TAILS[house.palette.style.key] === 'scroll', w = 0.024;
  // Seen from the side: out along z, y from the rafter's lower edge at the wall.
  const y = (z: number): number => -z * t, shape: Vec2[] = scroll
    ? [[0, y(0)], [reach - 0.16, y(reach - 0.16)], [reach - 0.12, y(reach - 0.12) + up * 0.12], [reach - 0.07, y(reach - 0.07) + up * 0.08], [reach - 0.03, y(reach - 0.03) + up * 0.3], [reach - 0.02, y(reach - 0.02) + up * 0.7], [reach, y(reach) + up]]
    : [[0, y(0)], [reach - 0.035, y(reach - 0.035)], [reach, y(reach) + up * 0.4], [reach, y(reach) + up]];
  b.small = true;
  for (let i = 0; i <= count; i++) {
    const u = lo + 0.05 + (hi - lo - 0.1) * i / count, x = along ? u : wall, z = along ? wall : u;
    if (!within(m.over, x, z)) continue;
    b.place([x, at(face.under, x, z), z], side === 'S' ? 0 : side === 'E' ? 90 : side === 'N' ? 180 : 270, () => extrude(b, wood, [...shape, [0, up] as Vec2], () => -w, () => w));
  }
  b.small = false;
}

/** Clay tiles as the pattern `roofTile` lays them: metres from one to the next across and up the slope, and where in that a cover has its crest and its edges. */
const TILE = { across: SPECS.roofTile.size[0] / 5, up: SPECS.roofTile.size[1] / 4, crest: 0.3, half: 0.3, high: 0.05 } as const;
/** How far tiles run on under the cap of a hip. */
const UNDER_CAP = 0.08;
/** How far the lowest rows of tiles go up from an eave, measured level: to where a row of the picture begins. `line` is how far in the eave lies, `y` how high. */
const rowsFrom = (line: number, y: number, tan: number): number => { const cos = 1 / Math.hypot(1, tan), foot = (line + y * tan) * cos / TILE.up; return (Math.ceil(foot + 1.4) - foot) * TILE.up * cos; };
/** How high their covers stand over the roofing `up` metres behind that eave; nothing where the rows are only a picture. */
export function coversAt(line: number, y: number, tan: number, up: number): number { const v = (up + 0.02) / (rowsFrom(line, y, tan) + 0.02); return v < 1 ? (TILE.high + 0.012 * (1 - v)) * (1 - v * 0.94) : 0; }
/**
 * The lowest two courses of clay tiles, whose open ends show over an eave. They lie on the lines of the picture on the roof above and sink
 * into it as they climb, so nobody sees where one ends and the other begins. Their ends follow a hip and stand square at a gable.
 */
function tileEnds({ b }: Kit, e: FreeEdge): void {
  const clay = b.batch(SKY, clayOf(e.model)), roofing = b.batch(SKY, roofingOf(e.model)), t = e.face.tan, cos = 1 / Math.hypot(1, t), out = 0.02, [m0, m1] = e.miter.map((m) => Math.max(0, m)) as [number, number], { from, to } = e, flat = Math.hypot(to[0] - from[0], to[2] - from[2]), d: Vec2 = [(to[0] - from[0]) / flat, (to[2] - from[2]) / flat];
  // Where the pattern stands at the start of the edge, in tiles.
  const first = (from[0] * d[0] + from[2] * d[1]) / TILE.across, line = from[0] * d[1] - from[2] * d[0], foot = (line + from[1] * t) * cos / TILE.up, full = rowsFrom(line, from[1], t) + out;
  // A dormer that stands close to the eave cuts them short: under it they end at its front, and beside it they go on.
  const whole = Math.hypot(to[0] - from[0], to[2] - from[2]), mouths = e.model.placed.dormers.filter((o) => (o.room !== null || o.lived) && o.face === e.face).map((o) => { const r = dormerWell(o), us = [[r.x, r.z], [r.x + r.w, r.z + r.d]].map(([x, z]) => (x! - from[0]) * d[0] + (z! - from[2]) * d[1]), ins = [[r.x, r.z], [r.x + r.w, r.z + r.d]].map(([x, z]) => (x! - from[0]) * d[1] - (z! - from[2]) * d[0]); return { a: Math.min(...us) - 0.04, z: Math.max(...us) + 0.04, deep: Math.min(...ins) }; }).filter((o) => o.deep < full - out && o.deep > 0.05 && o.z > 0 && o.a < whole).sort((p, q) => p.a - q.a);
  const parts: { a: number; z: number; long: number }[] = [];
  let done = 0;
  for (const o of mouths) { if (o.a > done) parts.push({ a: done, z: o.a, long: full }); parts.push({ a: Math.max(done, o.a), z: Math.min(whole, o.z), long: o.deep - 0.03 + out }); done = o.z; }
  if (done < whole) parts.push({ a: done, z: whole, long: full });
  lay(b, from, to, () => { for (const { a: start, z: stop, long } of parts) {
    const length = stop - start, corner = (u: 0 | 1): boolean => (u === 0 ? start < 1e-6 : stop > whole - 1e-6), k0 = corner(0) ? m0 : 0, k1 = corner(1) ? m1 : 0;
    const columns = Math.max(4, Math.round(length / TILE.across * 8)), tile = (x: number): number => first + x / TILE.across;
    const roll = (x: number): number => { const at = tile(x), c = (at - Math.floor(at) - TILE.crest) / TILE.half; return Math.sqrt(Math.max(0, 1 - c * c)); };
    // Behind the edge a row is as long as the face is there, which a hip may cut where this edge does not say so.
    const reach = [0, 0.5, 1].map((v): readonly [number, number] => {
      const z = out - v * long, x0 = from[0] - d[1] * z, z0 = from[2] + d[0] * z;
      if (z >= 0) return [start - k0 * z, stop + k1 * z];
      const [span] = spans(e.face.region, [x0, z0], [x0 + d[0] * whole, z0 + d[1] * whole]).map(([p, q]) => [Math.max(start, p - UNDER_CAP), Math.min(stop, q + UNDER_CAP)] as const).filter(([p, q]) => q > p).sort((p, q) => q[1] - q[0] - p[1] + p[0]);
      return span ? [span[0], span[1]] : [start + length / 2, start + length / 2];
    });
    const along = (u: number, v: number): number => { const [least, most] = reach[Math.round(v * 2)]!; return Math.min(most, Math.max(least, start + u * length + ((k0 + k1) * u - k0) * out)); };
    const top = (x: number, v: number): Vec3 => [x, 0.004 + (roll(x) * TILE.high + 0.012 * (1 - v)) * (1 - v * 0.94) + (v * long - out) * t, out - v * long], low = (x: number, v: number): Vec3 => [x, v * long * t - (1 - v) * 0.012 - out * t, out - v * long];
    const uv = ([x, , z]: Vec3): Vec2 => [(first + x / TILE.across) * TILE.across, foot * TILE.up - z / cos];
    b.grid(roofing, columns, 2, (u, v) => top(along(u, v), v), { shade: () => 1, uv });
    b.grid(clay, columns, 1, (u, v) => { const x = along(u, 0); return [x, top(x, 0)[1] * v - (1 - v) * 0.012, out]; }, { shade: () => 0.6 });
    b.polygon(clay, [[start, -0.012, 0], [stop, -0.012, 0], [stop + k1 * out, -0.012, out], [start - k0 * out, -0.012, out]], { bake: false });
    // The rolls of two rows seldom meet at a hip, so each is closed there too.
    for (const u of [0, 1]) { const rim = [0, 0.5, 1].map((v) => top(along(u, v), v)), base = [1, 0].map((v) => low(along(u, v), v)); b.polygon(clay, u === 0 ? [...base, ...rim] : [...base, ...rim].reverse(), { bake: false }); }
  } });
}

/** Raised seams of a metal roof, on the lines of its pattern. */
function seams({ b }: Kit, m: RoofModel, f: RoofFace): void {
  const metal = b.batch(SKY, roofingOf(m)), height = top(m, f), pitch = 0.45, xs = f.whole.points.map((p) => p[0]), zs = f.whole.points.map((p) => p[1]), across = f.side === 'N' || f.side === 'S', all = across ? xs : zs, from = Math.min(...all), to = Math.max(...all);
  const low = across ? (f.side === 'S' ? Math.max(...zs) : Math.min(...zs)) : f.side === 'E' ? Math.max(...xs) : Math.min(...xs), high = across ? (f.side === 'S' ? Math.min(...zs) : Math.max(...zs)) : f.side === 'E' ? Math.min(...xs) : Math.max(...xs);
  for (let k = Math.ceil((from + 0.03) / pitch); k * pitch < to - 0.03; k++) {
    const u = k * pitch + 1e-4, a: Vec2 = across ? [u, low] : [low, u], c: Vec2 = across ? [u, high] : [high, u], length = Math.abs(high - low);
    for (const [s, t] of spans(f.region, a, c)) {
      const point = (d: number): Vec3 => { const x = a[0] + (c[0] - a[0]) * d / length, z = a[1] + (c[1] - a[1]) * d / length; return [x, at(height, x, z), z]; };
      run(b, metal, point(s), point(t), [[0.007, 0], [0.007, 0.036], [-0.007, 0.036], [-0.007, 0]], { open: true });
      run(b, metal, point(s), point(s + 0.004), [[-0.007, 0], [0.007, 0], [0.007, 0.036], [-0.007, 0.036]], { caps: [true, false] });
    }
  }
}

/** An edge that two faces share gets a cap; where the other face is cut away it is an open end. */
function fold(kit: Kit, m: RoofModel, f: RoofFace, e: Edge<EdgeKind>): void {
  const own = m.faces.indexOf(f), other = Number(e.tag.slice(5)), length = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]), d: Vec2 = [(e.b[0] - e.a[0]) / length, (e.b[1] - e.a[1]) / length], line = leftOf(e.a, e.b), point = (t: number): Vec2 => [e.a[0] + d[0] * t, e.a[1] + d[1] * t];
  const shared = m.faces[other]!.region.edges.filter((o) => o.tag === `fold ${own}` && Math.abs(at(line, ...o.a)) < 2e-3 && Math.abs(at(line, ...o.b)) < 2e-3).map((o): [number, number] => { const [p, q] = [o.a, o.b].map((c) => (c[0] - e.a[0]) * d[0] + (c[1] - e.a[1]) * d[1]) as [number, number]; return [Math.max(0, Math.min(p, q)), Math.min(length, Math.max(p, q))]; }).filter(([p, q]) => q - p > 0.01).sort((p, q) => p[0] - q[0]);
  if (own < other) for (const [p, q] of shared) ridge(kit, m, f, { a: point(p), b: point(q), tag: e.tag });
  let from = 0;
  for (const [p, q] of [...shared, [length, length] as const]) { if (p - from > 0.02) close(kit, m, f, { a: point(from), b: point(p), tag: 'under' }); from = Math.max(from, q); }
}
/** The cap along a ridge or a hip. */
function ridge(kit: Kit, m: RoofModel, f: RoofFace, e: Edge<EdgeKind>): void {
  // The sheets of an arch run on over its strips.
  if (m.roof.arch && f.side !== null) return;
  // Hips of reed are only rounded.
  if (m.finish === 'thatch') { if (Math.abs(at(f.under, ...e.a) - at(f.under, ...e.b)) < 0.02) thatchRidge(kit, m, e); return; }
  const g = m.faces[Number(e.tag.slice(5))]!, height = top(m, f), ends = [e.a, e.b].map((p): Vec3 => [p[0], at(height, ...p), p[1]]), [from, to] = (ends[0]![1] <= ends[1]![1] ? ends : [ends[1]!, ends[0]!]) as [Vec3, Vec3], flipped = from !== ends[0];
  const flat = Math.hypot(to[0] - from[0], to[2] - from[2]), h: Vec2 = [-(to[2] - from[2]) / flat, (to[0] - from[0]) / flat], c = flat / Math.hypot(flat, to[1] - from[1]), [right, left] = flipped ? [g, f] : [f, g];
  const { x0, x1, z0, z1 } = m.over, corner = to[1] - from[1] > 0.05 && Math.min(Math.abs(from[0] - x0), Math.abs(from[0] - x1)) < 0.02 && Math.min(Math.abs(from[2] - z0), Math.abs(from[2] - z1)) < 0.02;
  cap(kit, m, from, to, (right.under.a * h[0] + right.under.b * h[1]) * c, -(left.under.a * h[0] + left.under.b * h[1]) * c, corner);
}
/**
 * Lays a cap from one point to another; `r` and `l` are how the roofing rises away from it to the right and the left of travel, square to
 * it. Over a corner of the roof its lower end is cut in line with the two eaves.
 */
export function cap({ b }: Kit, m: RoofModel, from: Vec3, to: Vec3, r: number, l: number, corner = false): void {
  const surface = m.finish === 'tile' ? clayOf(m) : roofingOf(m), dx = to[0] - from[0], dz = to[2] - from[2], inset = 0.003;
  const wing = (slope: number, w: number, y: number): Vec2 => { const k = w / Math.hypot(1, slope); return [k, slope * k + y]; };
  lay(b, from, to, (length, rise) => {
    const cut = (x: number, z: number, y: number): number => (corner ? Math.max(x, inset + Math.max(z * dz / dx, -z * dx / dz) * Math.hypot(1, rise) + y * rise) : x);
    // Closes an end down into the roofing, each half on its own. It lies a little way in, or it would share a plane with the edge of the roof.
    const shut = (brush: Brush, section: readonly Vec2[], first: boolean): void => {
      const half = section.length >> 1;
      for (const part of [section.slice(0, half + 1), section.slice(half)]) { const ring = [...part, [0, corner || rise > 0.05 ? Math.min(-0.012, section[0]![1], section.at(-1)![1]) : -0.012] as Vec2].map(([z, y]): Vec3 => [first ? cut(inset, z, y) : length - inset, y, z]); b.polygon(brush, first ? ring : ring.reverse(), { bake: false }); }
    };
    if (isSheet(m.finish) || m.finish === 'membrane') {
      const metal = b.batch(SKY, metalOf(m)), w = 0.13, [rz, ry] = wing(r, w, 0.04), [lz, ly] = wing(l, w, 0.04), section: Vec2[] = [[rz, ry - 0.044], [rz, ry], [0, 0.05], [-lz, ly], [-lz, ly - 0.044]];
      extrude(b, metal, section, (z, y) => cut(inset, z, y), () => length - inset, { open: true });
      shut(metal, section, true); shut(metal, section, false);
      return;
    }
    if (m.finish === 'tile' || m.clay) {
      const clay = b.batch(SKY, surface), count = Math.max(1, Math.round(length / 0.36)), step = length / count, n = b.quality < 0.75 ? 6 : 8;
      // Half round, with sides that reach down into the roofing.
      const arc = (u: number, v: number, k = 1): Vec2 => { const radius = (0.105 - 0.018 * v) * k, z = Math.cos(Math.PI * u) * radius; return [z, u === 0 ? r * z - 0.012 : u === 1 ? -l * z - 0.012 : Math.sin(Math.PI * u) * radius - 0.008 - 0.012 * v]; }, section = (v: number): Vec2[] => Array.from({ length: n + 1 }, (_, k) => arc(k / n, v));
      for (let i = 0; i < count; i++) {
        const x0 = Math.max(inset, i * step - 0.03), x1 = Math.min(length - inset, (i + 1) * step + 0.02);
        b.grid(clay, n, 1, (u, v) => { const [z, y] = arc(1 - u, v); return [cut(x0 + (x1 - x0) * v, z, y), y, z]; }, { shade: () => 1 });
        if (i > 0) b.grid(clay, n, 1, (u, v) => { const [z, y] = arc(u, 0, 0.86 + 0.14 * (1 - v)); return [x0, y, z]; }, { shade: () => 0.8 });
      }
      shut(clay, section(0), true); shut(clay, section(1), false);
      return;
    }
    const caps = b.batch(SKY, m.finish === 'slate' ? { finish: 'roofSlate', color: blend(m.color, '#6a7076', 0.15) } : surface), [w, show, thick] = m.finish === 'slate' ? [0.16, 0.42, 0.014] : m.finish === 'shake' ? [0.13, 0.2, 0.016] : [0.15, 0.145, 0.009], count = Math.max(1, Math.round(length / show)), step = length / count;
    for (let i = 0; i < count; i++) {
      const x0 = i * step, x1 = Math.min(length, x0 + step * 1.12), y0 = 0.004 + thick, y1 = 0.004, [rz, ry] = wing(r, w, 0), [lz, ly] = wing(l, w, 0), point = (x: number, y: number, z: number): Vec3 => [cut(x, z, y), y, z];
      b.polygon(caps, [point(x0, y0, 0), point(x0, ry + y0, rz), point(x1, ry + y1, rz), point(x1, y1, 0)], { bake: false });
      b.polygon(caps, [point(x1, y1, 0), point(x1, ly + y1, -lz), point(x0, ly + y0, -lz), point(x0, y0, 0)], { bake: false });
      b.polygon(caps, [point(x0, 0, 0), point(x0, ry, rz), point(x0, ry + y0, rz), point(x0, y0, 0)], { bake: false });
      b.polygon(caps, [point(x0, y0, 0), point(x0, ly + y0, -lz), point(x0, ly, -lz), point(x0, 0, 0)], { bake: false });
    }
  });
}

/** Sheet metal along a valley. Each roof lays its own half; one that runs on under this one has no edge there, and gets its half from here. */
function valley({ b, models }: Kit, m: RoofModel, f: RoofFace, e: Edge<EdgeKind>): void {
  if (m.finish === 'thatch') return;
  const half = (r: RoofModel, g: RoofFace, line: Edge<EdgeKind>): void => { const patch = overlap(strip(line, r.finish === 'tile' ? 0.1 : 0.075), g.whole); if (patch) sheet(b, b.batch(SKY, metalOf(r)), visible(g, patch, [], 0.004), raised(top(r, g), 0.005), true, { bake: false }); };
  half(m, f, e);
  const [, i, k] = e.tag.split(' ').map(Number), o = models.find((r) => r.index === i && r.type !== 'flat'), g = o?.faces[k!];
  if (!o || !g) return;
  const long = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]), way: Vec2 = [(e.b[0] - e.a[0]) / long, (e.b[1] - e.a[1]) / long], along = (p: Vec2): number => (p[0] - e.a[0]) * way[0] + (p[1] - e.a[1]) * way[1], point = (t: number): Vec2 => [e.a[0] + way[0] * t, e.a[1] + way[1] * t];
  const laid = g.region.edges.filter((q) => q.tag === `valley ${m.index} ${m.faces.indexOf(f)}`).map((q): Vec2 => [Math.min(along(q.a), along(q.b)), Math.max(along(q.a), along(q.b))]).sort((x, y) => x[0] - y[0]);
  let from = 0;
  for (const [start, end] of [...laid, [long, long] as Vec2]) { if (Math.min(start, long) - from > 0.1) half(o, g, { a: point(Math.min(start, long)), b: point(from), tag: '' }); from = Math.max(from, end); }
}
/** The cut end of a roof that stops under another one. */
function close({ b, house, models }: Kit, m: RoofModel, f: RoofFace, { a, b: c }: Edge<EdgeKind>): void {
  const high = top(m, f), n = leftOf(a, c), length = Math.hypot(c[0] - a[0], c[1] - a[1]), at2 = (t: number): Vec2 => (t <= 0 ? a : t >= length ? c : [a[0] + (c[0] - a[0]) * t / length, a[1] + (c[1] - a[1]) * t / length]), point = (t: number, up: boolean, by = 0): Vec3 => { const p = at2(t); return [p[0] + n.a * behind, up ? at(high, ...p) - 0.002 : at(f.under, ...p) + by, p[1] + n.b * behind]; };
  // Nothing shows on the face of a gable wall that goes up past it.
  const walls = models.filter((o) => o !== m && SIDES.some((s) => { const axis = s === 'N' || s === 'S' ? 1 : 0, line = edgeOf(o.walls, s); return (o.ends[s] === 'gable' || o.ends[s] === 'high') && Math.abs(a[axis] - line) < 0.03 && Math.abs(c[axis] - line) < 0.03; })), hidden = (t: number): boolean => { const p = at2(t); return walls.some((o) => within(o.walls, ...p, 0.03) && o.top(...p) > m.top(...p) - 0.02); };
  // What rises past the top of such a wall starts behind its face.
  const behind = walls.length > 0 ? 0.003 : 0;
  // Off the walls it ends a little below the boards there, as the one along the eave does.
  // A room under glass that ends at it goes on under it to its wall, and there one looks up behind it. What one sees of it there is part of the room.
  const under = house.rooms.flatMap((r) => {
    const { x, z, w, d } = r.bounds, box = rectangle<EdgeKind>(x, z, x + w, z + d, ['', '', '', '']);
    const patch = r.indoor && r.spec.ceiling?.kind === 'glass' && Math.abs(r.ceiling - at(f.under, ...at2(length / 2))) < 1 && overlap(strip({ a: c, b: a }, 0.05), box) ? overlap(strip({ a, b: c }, 3), box) : null;
    return patch ? [{ box, patch, zone: r.zone }] : [];
  }), foot = Math.min(...under.flatMap((o) => o.patch.points.map((p) => at(f.under, ...p)))), below = (t: number): number => under.findIndex((o) => inside(o.box, ...at2(t), 1e-3));
  const hangs = (t: number): boolean => m.lift > 0 && under.length === 0 && !m.carriers.some((v) => within(v.bounds, ...at2(t), WALL_OUT + 0.01)), kind = (t: number): number => (hidden(t) ? 2 : 0) + (hangs(t) ? 1 : 0) + 4 * (below(t) + 1);
  const steps = Math.max(1, Math.ceil(length / 0.1)), turns: number[] = [];
  for (let i = 0; (walls.length > 0 || m.lift > 0 || under.length > 0) && i < steps; i++) {
    let [lo, hi] = [(i + 0.01) * length / steps, (i + (i === steps - 1 ? 0.99 : 1.01)) * length / steps];
    const was = kind(lo);
    if (kind(hi) === was) continue;
    for (let k = 0; k < 10; k++) { const mid = (lo + hi) / 2; if (kind(mid) === was) lo = mid; else hi = mid; }
    turns.push((lo + hi) / 2);
  }
  const stops = [0, ...turns, length];
  stops.slice(1).forEach((q, i) => {
    const p = stops[i]!, mid = at2((p + q) / 2), x = mid[0] - n.a * 0.05, z = mid[1] - n.b * 0.05;
    if (q - p < 0.02) return;
    if (hidden((p + q) / 2)) {
      // Flashed as far as the wall stands well above it.
      const stands = (t: number): boolean => { const c = at2(t); return walls.some((o) => within(o.walls, ...c, 0.03) && o.under(...c) > at(high, ...c) + 0.15); };
      for (let t = p, from: number | null = null; t < q + 0.1; t += 0.1) { if (t < q && stands(t)) from ??= t; else if (from !== null) { if (t - from > 0.25) flashing({ b }, m, high, at2(from), at2(Math.min(t, q))); from = null; } }
      return;
    }
    // A small step down to the roofing of the next roof reads as part of it.
    const step = models.some((o) => o !== m && !o.beam && o.type !== 'glass' && within(o.over, x, z) && Math.abs(o.top(x, z) - m.top(x, z)) < 0.06);
    const by = hangs((p + q) / 2) ? m.lift - 0.02 : 0;
    b.polygon(b.batch(under[below((p + q) / 2)]?.zone ?? SKY, step ? roofingOf(m) : { finish: 'paintedWood', color: trimOf(house, m) }), [point(q, false, by), point(p, false, by), point(p, true), point(q, true)], { bake: false });
  });
  for (const o of under) b.polygon(b.batch(o.zone, { finish: 'paintedWood', color: trimOf(house, m) }), [...o.patch.points].map(([x, z]): Vec3 => [x, foot, z]), { bake: false });
}
/** Closes the small step where another roof carries this one on a little lower. Its end shows at an eave, so it goes no deeper than the step. */
function skirt({ b, models }: Kit, m: RoofModel, f: RoofFace, p: Vec2, q: Vec2): void {
  const high = top(m, f), n = leftOf(p, q), point = (c: Vec2, down: number): Vec3 => [c[0], at(high, ...c) - down, c[1]];
  const step = Math.max(...[0.02, 0.5, 0.98].map((t) => { const x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t; return at(high, x, z) - Math.max(...models.filter((o) => o !== m && !o.beam && o.type !== 'glass' && within(o.over, x - n.a * 0.04, z - n.b * 0.04)).map((o) => o.top(x, z))); })), deep = step < 0.2 ? step + 0.02 : 0.12;
  if (step > 0.004) b.polygon(b.batch(SKY, roofingOf(m)), [point(q, deep), point(p, deep), point(p, 0), point(q, 0)], { bake: false });
}
/** Flashing where a slope runs along or into a wall, as far as the wall stands above it. */
function againstWall(kit: Kit, m: RoofModel, f: RoofFace, e: Edge<EdgeKind>): void {
  const { b, models } = kit, metal = b.batch(SKY, metalOf(m)), height = top(m, f), length = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]), n = leftOf(e.a, e.b), steps = Math.max(1, Math.ceil(length / 0.08)), point = (i: number): Vec2 => [e.a[0] + (e.b[0] - e.a[0]) * i / steps, e.a[1] + (e.b[1] - e.a[1]) * i / steps];
  const stands = (i: number): boolean => {
    const p = point(i + 0.5), x = p[0] - n.a * 0.05, z = p[1] - n.b * 0.05, behind = m.rising.filter((v) => within(v.bounds, x, z, WALL_OUT + 0.01));
    return Math.max(...behind.map((v) => v.top), ...models.filter((o) => o !== m && o.type !== 'glass' && o.carriers.some((v) => behind.includes(v))).map((o) => o.top(x, z))) > at(height, ...p) + 0.15;
  };
  for (let i = 0, from = 0; i < steps; i++) {
    const wall = stands(i);
    if (i + 1 < steps && stands(i + 1) === wall) continue;
    const p = point(from), q = point(i + 1);
    from = i + 1;
    if (!wall) { skirt(kit, m, f, p, q); continue; }
    const patch = overlap(strip({ a: p, b: q }, 0.1), f.whole);
    if (patch) sheet(b, metal, visible(f, patch, [], 0.004), raised(height, 0.005), true, { bake: false });
    flashing(kit, m, height, p, q);
  }
}
/** Metal turned up against a wall from the slope at its foot. */
const flashing = ({ b }: Pick<Kit, 'b'>, m: RoofModel, height: Linear, p: Vec2, q: Vec2): void => run(b, b.batch(SKY, metalOf(m)), [p[0], at(height, ...p), p[1]], [q[0], at(height, ...q), q[1]], [[0.005, -0.03], [0.005, 0.11], [0, 0.114]], { open: true });

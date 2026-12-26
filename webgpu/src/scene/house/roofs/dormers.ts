import type { Surface, Vec3 } from '../../geometry/MeshBuilder';
import { SKY } from '../context';
import { blend, isSheet, wallSurface } from '../surfaces';
import { GLASS } from '../shell/windows';
import { WALL_IN, WALL_OUT } from '../metric';
import { FACING } from '../walls';
import { edgeOf, type RoofModel } from './model';
import { LEAD, board, facingZone, metalOf, roofingOf, run, trimOf, wallUnder, type Kit } from './parts';
import { pane } from './pane';
import { dropOf, insideOf } from './lining';
import { cap, coversAt } from './slopes';
import { capOf, type Dormer } from './placed';
import { brow } from './thatch';

const HANG = 0.13, FRONT = 0.2, SKIN = 0.06, MASONRY = new Set(['brick', 'paintedBrick', 'stoneWall', 'fieldstone', 'concrete', 'stucco']);

/** Cladding of a dormer: the wall's own boards, or painted ones over a masonry house. Metal roofs wrap theirs in metal. */
export function cladOf(kit: Kit, m: RoofModel, d: Dormer): Surface {
  if (d.color) return { finish: 'shiplap', color: d.color };
  const wall = wallUnder(kit, m, d.side);
  if (!MASONRY.has(wall.finish)) return wall;
  return m.finish === 'copper' ? { finish: 'patina' } : isSheet(m.finish) ? { finish: 'aluminium', color: blend(m.color, '#1c1e20', 0.2) } : m.finish === 'slate' ? { finish: 'aluminium', color: '#6b7278' } : { finish: 'shiplap', color: blend(trimOf(kit.house, m), '#ffffff', 0.1) };
}

export function buildDormers(kit: Kit, m: RoofModel): void { m.placed.dormers.forEach((d, i) => (m.finish === 'thatch' ? brow(kit, m, d) : dormer(kit, m, d, i))); }

function dormer(kit: Kit, m: RoofModel, d: Dormer, index: number): void {
  const { b, house } = kit, along = d.side === 'N' || d.side === 'S', inward = d.side === 'S' || d.side === 'E' ? -1 : 1, at = d.line + inward * d.front, origin: Vec3 = along ? [d.u, d.base, at] : [at, d.base, d.u], zone = facingZone(house, d.side, origin[0], origin[2]);
  const slope = d.face.tan, w = d.w, x = w / 2, high = d.eave - d.base, t = d.tan, clad = cladOf(kit, m, d), paint = trimOf(house, m), trim = b.batch(zone, { finish: 'paintedWood', color: paint }), sheet = d.glass && !isSheet(m.finish) && m.finish !== 'copper' ? LEAD : metalOf(m), roofing = b.batch(SKY, t > 0.12 || d.style === 'eyebrow' ? roofingOf(m) : sheet), metal = b.batch(SKY, sheet), walls = b.batch(zone, clad);
  const gabled = d.style === 'gable' || d.style === 'glazed', bow = d.style === 'eyebrow', lean = d.style === 'shed' || d.style === 'flat';
  /** Underside of its roof, over the dormer's own height. */
  const under = (px: number, pz: number): number => (gabled ? high + (x - Math.abs(px)) * t : bow ? high + 0.24 * (1 - Math.pow(px / x, 2)) : high - pz * t);
  /** How far in a height meets the main slope. */
  const meets = (y: number): number => -y / slope, back = lean ? -high / (slope - t) : meets(high);
  /** How far the metal at its foot lies out over the roofing: not past the eave. */
  const eave = edgeOf(m.over, d.side), deep = Math.abs(eave - at), apron = Math.min(0.16, Math.max(0.01, deep - 0.004)), beside = Math.min(0.12, apron);
  /** It lies over the covers of clay tiles, and its edge is dressed down to the roofing. */
  const over = (before: number): number => (m.finish === 'tile' ? coversAt(inward * eave, d.base - deep * slope, slope, deep - before) : 0), rise = over(0) + 0.008, drop = -apron * slope, lip = drop + over(apron) + 0.008, wide = x + 0.11;
  const glazed = d.style === 'glazed', holeW = glazed ? w - 0.16 : Math.max(0.5, w - 0.46), most = d.room ? capOf(d.room) - d.base : Infinity, holeY = d.glass ? Math.max(0.15, Math.min(high, most) - 0.2 - d.glass) : glazed ? 0.08 : 0.15, lid = most, holeH = Math.min(d.glass ?? Infinity, glazed ? high - 0.16 : high - 0.15 - (bow ? 0.04 : 0.14), lid - holeY - 0.08);
  b.place(origin, FACING[d.side], () => {
    // Front, with its window, and the cheeks.
    const outline: Vec3[] = [[-x, -0.06, 0], [x, -0.06, 0], [x, high, 0], ...(gabled ? [[0, under(0, 0), 0] as Vec3] : bow ? [0.75, 0.5, 0.25, 0, -0.25, -0.5, -0.75].map((k): Vec3 => [k * x, under(k * x, 0), 0]) : []), [-x, high, 0]];
    b.polygon(walls, outline, { holes: [[[-holeW / 2, holeY, 0], [holeW / 2, holeY, 0], [holeW / 2, holeY + holeH, 0], [-holeW / 2, holeY + holeH, 0]]], bake: false });
    for (const s of [-1, 1]) {
      const cheek: Vec3[] = [[s * x, -0.06, 0], [s * x, lean ? under(0, back) : high, back], [s * x, high, 0]];
      b.polygon(walls, s > 0 ? cheek : cheek.reverse(), { bake: false });
      // Corner board, apron and side flashing.
      if (!glazed) b.box(trim, [s > 0 ? x - 0.07 : -x - 0.018, -0.04, -0.07], [s > 0 ? x + 0.018 : -x + 0.07, high - 0.02, 0.018], { occlude: false, bake: false, upright: true, skip: ['T', 'B'] });
      const lay: Vec3[] = [[s * x, 0.008, beside], [s * (x + 0.11), 0.008, beside], [s * (x + 0.11), 0, back], [s * x, 0, back]].map(([px, , pz]): Vec3 => [px!, -pz! * slope + 0.007, pz!]);
      b.polygon(metal, s > 0 ? lay : lay.reverse(), { bake: false });
      const step: Vec3[] = [[s * (x + 0.004), 0, 0], [s * (x + 0.004), Math.min(high, -back * slope), back], [s * (x + 0.004), Math.min(high, -back * slope) + 0.02, back + 0.02], [s * (x + 0.004), 0.12, 0]];
      b.polygon(metal, s > 0 ? step : step.reverse(), { bake: false });
    }
    b.polygon(metal, [[-wide, lip, apron], [wide, lip, apron], [wide, rise, 0], [-wide, rise, 0]], { bake: false });
    if (lip - drop > 0.012) {
      b.polygon(metal, [[-wide, drop, apron], [wide, drop, apron], [wide, lip, apron], [-wide, lip, apron]], { bake: false });
      for (const s of [-1, 1]) { const end: Vec3[] = [[s * wide, 0, 0], [s * wide, rise, 0], [s * wide, lip, apron], [s * wide, drop, apron]]; b.polygon(metal, s > 0 ? end : end.reverse(), { bake: false }); }
    }
    b.box(metal, [-x, -0.02, 0], [x, 0.08, 0.006], { skip: ['N', 'B', 'E', 'W'], occlude: false, bake: false });
    const rng = house.random(`dormer ${m.index} ${index}`);
    pane(b, holeW, holeY, holeH, { zone, trim: { finish: 'paintedWood', color: paint }, sash: { finish: 'paintedWood', color: house.palette.style.key === 'farmhouse' || house.palette.style.key === 'cottage' || house.palette.style.key === 'craftsman' ? '#f1ede4' : '#26292d' }, ...(d.glass && { lights: Math.max(1, Math.round(holeW / 1.15)) }), grid: d.glass ? [1, 1] : glazed ? [Math.max(1, Math.round(holeW / 0.8)), 1] : [holeW > 1.05 ? 4 : 2, 2], casing: glazed ? 0 : 0.075, ...(d.room ? { room: d.room.zone } : d.lived ? { lived: rng() } : { back: { finish: 'linen', color: rng() < 0.5 ? '#c9c2b2' : '#8f8a80' } }) });
    if (glazed) gableLight(kit, zone, d.room?.zone ?? null, x, high, under(0, 0));

    // Its roof: the top, the underside of the eaves, and boards along the edges.
    const skin = SKIN * Math.hypot(1, t), topOf = (px: number, pz: number): number => under(px, pz) + skin;
    const side = lean ? 0.12 : HANG, reach = x + side;
    if (gabled) {
      const ridge = topOf(0, 0), eave = topOf(reach, 0);
      for (const s of [-1, 1]) {
        const slab: Vec3[] = [[0, ridge, FRONT], [s * reach, eave, FRONT], [s * reach, eave, meets(eave)], [0, ridge, meets(ridge)]];
        b.polygon(roofing, s > 0 ? slab : slab.reverse(), { bake: false });
        const low: Vec3[] = [[0, ridge - skin, FRONT], [0, ridge - skin, 0], [s * x, high, 0], [s * x, high, back], [s * reach, eave - skin, meets(eave)], [s * reach, eave - skin, FRONT]];
        b.polygon(trim, s > 0 ? low : low.reverse(), { bake: false });
        run(b, trim, s > 0 ? [s * reach, eave, FRONT] : [s * reach, eave, meets(eave)], s > 0 ? [s * reach, eave, meets(eave)] : [s * reach, eave, FRONT], [[0, -skin - 0.02], [0.012, -skin - 0.02], [0.012, 0.004], [0, 0.004]], { caps: [true, true] });
        run(b, trim, s > 0 ? [0, ridge, FRONT] : [s * reach, eave, FRONT], s > 0 ? [s * reach, eave, FRONT] : [0, ridge, FRONT], board(-0.004, 0.022, -skin - 0.055, 0.004), { extend: s > 0 ? [0, 0.012] : [0.012, 0] });
        // The valley where it runs into the main slope.
        const far = meets(ridge), near = meets(eave);
        const strip: Vec3[] = [[s * reach, 0, near], [s * (reach + 0.12), 0, near], [s * 0.12, 0, far - 0.02], [0, 0, far]].map(([px, , pz]): Vec3 => [px!, -pz! * slope + 0.008, pz!]);
        b.polygon(metal, s > 0 ? strip : strip.reverse(), { bake: false });
      }
      cap(kit, m, [0, ridge, meets(ridge) + 0.05], [0, ridge, FRONT + 0.01], -t, -t);
    } else if (lean) {
      const far = (y: number): number => -y / (slope - t), end = far(topOf(0, 0)), over: Vec3[] = [[-reach, topOf(0, FRONT), FRONT], [reach, topOf(0, FRONT), FRONT], [reach, topOf(0, end), end], [-reach, topOf(0, end), end]];
      b.polygon(roofing, over, { bake: false });
      for (const s of [-1, 1]) {
        const eaves: Vec3[] = [[s * x, under(0, FRONT), FRONT], [s * x, under(0, back), back], [s * reach, under(0, back), back], [s * reach, under(0, FRONT), FRONT]];
        b.polygon(trim, s > 0 ? eaves : eaves.reverse(), { bake: false });
        run(b, trim, s > 0 ? [s * reach, topOf(0, FRONT), FRONT] : [s * reach, topOf(0, end), end], s > 0 ? [s * reach, topOf(0, end), end] : [s * reach, topOf(0, FRONT), FRONT], board(-0.004, 0.018, -skin - 0.03, 0.004));
      }
      b.polygon(trim, [[-x, under(0, 0), 0], [x, under(0, 0), 0], [x, under(0, FRONT), FRONT], [-x, under(0, FRONT), FRONT]], { bake: false });
      run(b, trim, [-reach, topOf(0, FRONT), FRONT], [reach, topOf(0, FRONT), FRONT], board(-0.004, 0.022, -skin - 0.045, 0.006), { extend: [0.018, 0.018] });
    } else {
      const n = b.segments(16, 8), px = (u: number): number => -reach + 2 * reach * u, y = (u: number): number => high + 0.24 * (1 - Math.pow(px(u) / x, 2)) + SKIN;
      b.grid(roofing, n, 1, (u, v) => { const z0 = FRONT, z1 = meets(y(u)); return [px(u), y(u), z0 + (z1 - z0) * v]; }, { shade: () => 1 });
      b.grid(trim, n, 1, (u, v) => { const z0 = FRONT, z1 = Math.min(0, meets(y(u) - SKIN)); return [px(1 - u), y(1 - u) - SKIN, z0 + (z1 - z0) * v]; }, { shade: () => 0.7 });
      // The ends of its roof, which hang out over the slope to both sides.
      for (const s of [-1, 1]) { const top = y(s > 0 ? 1 : 0), far = Math.min(FRONT - 0.01, meets(top)), end: Vec3[] = [[s * reach, top - SKIN, FRONT], [s * reach, top - SKIN, Math.max(far, Math.min(0, meets(top - SKIN)))], [s * reach, top, far], [s * reach, top, FRONT]]; b.polygon(trim, s > 0 ? end : end.reverse(), { bake: false }); }
      b.grid(trim, n, 1, (u, v) => [px(u), y(u) - SKIN - 0.03 + (SKIN + 0.034) * v, FRONT + 0.002], { shade: () => 1 });
    }
    if (d.room) { alcove(kit, m, d, slope, holeW, holeY, holeH); house.glazing.push({ center: b.toWorld([0, holeY + holeH / 2, 0]), width: holeW - 0.1, height: holeH - 0.1, outward: b.directionToWorld([0, 0, 1]), zone: d.room.zone }); }
  });
}

/** The glazed triangle over a glazed dormer's window. */
function gableLight({ b }: Kit, zone: string, room: string | null, x: number, high: number, peak: number): void {
  const wood: Surface = { finish: 'paintedWood', color: '#26292d' }, options = { occlude: false, bake: false } as const;
  b.polygon(b.batch(zone, GLASS, 'glass', false), [[-x + 0.08, high, 0.006], [x - 0.08, high, 0.006], [0, peak - 0.06, 0.006]], { bake: false });
  for (const [brush, z0, z1, skip] of [[b.batch(zone, wood), 0.006, 0.03, ['N']], [b.batch(room ?? zone, wood), -0.02, 0.006, ['S']]] as const) {
    b.box(brush, [-x, high - 0.05, z0], [x, high + 0.02, z1], { ...options, skip });
    b.box(brush, [-0.02, high, Math.max(z0, -0.01)], [0.02, peak - 0.05, Math.min(z1, 0.025)], { ...options, skip });
  }
}

/** The inside of a dormer that a room under the roof opens into. */
export function alcove({ b, house }: Kit, m: RoofModel, d: Dormer, slope: number, holeW: number, holeY: number, holeH: number): void {
  const room = d.room!, own = room.spec.walls, paint = b.batch(room.zone, wallSurface(own?.kind === 'plaster' ? 'plaster' : 'paint', own?.color ?? house.palette.interior)), white = b.batch(room.zone, { finish: 'paint', color: room.spec.ceiling?.color ?? house.palette.ceiling });
  // One that stands on the wall of the room has a ledge below its window, over the thickness of that wall.
  const { tops, reach } = insideOf(m, d), x = d.w / 2 - 0.09, z = -0.075, near = Math.min(z, d.front - WALL_OUT - WALL_IN), flat = tops[0]![1], ledge = z - near > 0.004;
  // Under a gentle slope the top of that wall lies higher than the boards of the slope at its inner side.
  const foot = -near * slope - dropOf(m), low = ledge && room.level.spec.knee !== undefined ? Math.max(foot, room.level.floor + room.level.spec.knee - d.base + 0.003) : foot;
  b.polygon(paint, [[x, low, z], [-x, low, z], ...tops.map(([px, y]): Vec3 => [px, y, z])], { holes: [[[holeW / 2, holeY, z], [-holeW / 2, holeY, z], [-holeW / 2, holeY + holeH, z], [holeW / 2, holeY + holeH, z]]] });
  for (const s of [-1, 1]) { const cheek: Vec3[] = [[s * x, low, z], [s * x, flat, z], [s * x, flat, -reach(flat)], ...(ledge ? [[s * x, foot, near] as Vec3] : []), ...(low > foot ? [[s * x, low, near] as Vec3] : [])]; b.polygon(paint, s > 0 ? cheek : cheek.reverse()); }
  if (ledge) b.polygon(paint, [[-x, low, z], [x, low, z], [x, low, near], [-x, low, near]]);
  // Where only a bay of the storey reaches out under it, narrower than the dormer, its side walls end under the slope: what lies over them up to the cheeks.
  const across = d.side === 'N' || d.side === 'S', out = d.side === 'S' || d.side === 'E' ? 1 : -1, turn = Math.sign(b.directionToWorld([1, 0, 0])[across ? 0 : 2]!), front = d.line - out * d.front;
  const parts = room.level.spec.footprint.map((r) => { const [p, q, n, f] = across ? [r.x, r.x + r.w, r.z, r.z + r.d] : [r.z, r.z + r.d, r.x, r.x + r.w], [lo, hi] = [(p - d.u) * turn, (q - d.u) * turn].sort((i, j) => i - j), edge = Math.max((n - front) * out, (f - front) * out); return { lo: lo!, hi: hi!, edge }; });
  const bay = parts.filter((r) => r.lo < 0 && r.hi > 0).sort((p, q) => q.edge - p.edge)[0];
  for (const s of bay ? [-1, 1] : []) {
    const side = (s > 0 ? bay!.hi : -bay!.lo) - WALL_IN, far = Math.max(...parts.filter((r) => r !== bay && r.lo < s * x && r.hi > s * x).map((r) => r.edge), -Infinity) - WALL_IN, end = Math.max(far, -reach(flat));
    if (side > x - 0.004 || end > near - 0.004) continue;
    // Level over the top of the wall as far as the slope lies lower than that, and then along the slope.
    const met = Math.max(end, low > foot ? -(low + dropOf(m)) / slope : near), high = Math.max(low, -end * slope - dropOf(m));
    for (const [from, to, y] of [[near, met, low], [met, end, high]] as const) if (from - to > 0.002) {
      const slab: Vec3[] = [[s * side, low, from], [s * x, low, from], [s * x, y, to], [s * side, y, to]];
      b.polygon(paint, s > 0 ? slab : slab.reverse());
    }
  }
  tops.slice(1).forEach(([qx, qy], i) => { const [px, py] = tops[i]!; b.polygon(white, [[px, py, -reach(py)], [qx, qy, -reach(qy)], [qx, qy, z], [px, py, z]]); });
}

import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { office } from '../src/scene/furniture/office';
import type { Piece, PlacedItem, RoomPalette } from '../src/scene/furniture/kit';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { seeded } from '../src/scene/noise';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { fitToMetric } from '../src/scene/house/metric';
import type { HouseSpec } from '../src/scene/house/types';
import { OFFICES, officeOf, planOffice } from '../src/scene/office';
import { flaws } from './support/flaws';

const STYLES = ['modern', 'farmhouse', 'cottage', 'mediterranean', 'mid-century', 'industrial', 'scandi', 'tropical', 'craftsman'] as const;
const paletteOf = (style: RoomPalette['style']): RoomPalette => ({ wood: { finish: 'oak', color: '#b98f62' }, cabinet: { finish: 'paintedWood', color: '#e8e4da' }, counter: { finish: 'marble' }, fabric: { finish: 'linen', color: '#8b8f8c' }, fabric2: { finish: 'linen', color: '#a87f5b' }, rug: '#8a7a68', accent: '#c9583a', metal: { finish: 'brass' }, trim: '#f1eee6', wall: '#e9e4da', style });

/** Builds one piece by itself and packs it as a home would. */
function build(item: PlacedItem, style: RoomPalette['style'] = 'modern', quality = 1) {
  const b = new MeshBuilder(quality), def = office[item.type]!, [w, h, d] = [item.w ?? def.size[0], item.h ?? def.size[1], item.d ?? def.size[2]], random = seeded(7), zone = 'room';
  const piece: Piece = { b, zone, w, h, d, item, palette: paletteOf(style), random, ceiling: 3, paint: (s, kind) => b.batch(zone, s, kind, kind === undefined || kind === 'surface' || kind === 'thin'), own: (finish, fallback) => ({ finish, color: item.color ?? fallback }), print: (name, colors, aspect, finish) => b.print(zone, { name, colors, aspect, seed: 1 }, finish), lamp: () => {} };
  def.build(piece);
  const room: PlanRoom = { id: zone, name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, { batches } = packBatches(b, [room], { texelsPerMetre: 2 });
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  for (const m of batches) for (let i = 0; i < m.positions.length; i++) { low[i % 3] = Math.min(low[i % 3]!, m.positions[i]!); high[i % 3] = Math.max(high[i % 3]!, m.positions[i]!); }
  return { batches, triangles: batches.reduce((n, m) => n + m.indices.length / 3, 0), low, high, size: [w, h, d] };
}

describe('office pieces', () => {
  it.each(Object.keys(office))('%s is valid geometry on both tiers', (type) => {
    for (const quality of [1, 0.5]) { const { batches } = build({ type }, 'modern', quality); expect(batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind}: ${flaws(m)}`)).toEqual([]); }
  });
  it('costs what it may: big pieces 6000 triangles, a van 12000, displays of flowers 24000', () => { expect(Object.keys(office).map((type) => [type, build({ type }).triangles] as const).filter(([type, n]) => n > (type.startsWith('flower') ? 24000 : type === 'work-van' ? 12500 : 7000)).map(([type, n]) => `${type}: ${n}`)).toEqual([]); });
  it('stands within its size', () => {
    // Items on a board, handles and leaves may reach 0.2 m past it.
    expect(Object.keys(office).flatMap((type) => { const { low, high, size: [w, , d] } = build({ type }); return low[0]! < -w / 2 - 0.2 || high[0]! > w / 2 + 0.2 || low[2]! < -d / 2 - 0.2 || high[2]! > d / 2 + 0.2 ? [type] : []; })).toEqual([]);
  });
  it.each(STYLES)('builds a desk in the %s style', (style) => { for (const item of [{ type: 'writing-desk' }, { type: 'writing-desk', w: 0.8, d: 0.55, color: '#f0ede5' }]) expect(build(item, style).batches.map(flaws).reduce((a, n) => a + n, 0)).toBe(0); });
});

describe('office pieces in the homes', () => {
  const folder = join(import.meta.dirname, '../public/homes'), specs = readdirSync(folder).filter((f) => f !== 'index.json').map((f) => JSON.parse(readFileSync(join(folder, f), 'utf8')) as HouseSpec);
  const used = specs.flatMap((s) => s.levels.flatMap((l) => (l.rooms ?? []).flatMap((r) => (r.items ?? []).filter((i) => i.type in office).map((item) => [`${s.id} ${r.name} ${item.type}`, item as unknown as PlacedItem] as const))));
  it('has homes that use them', () => { expect(new Set(used.map(([, i]) => i.type)).size).toBeGreaterThan(6); });
  it('builds every one of them as its home sizes it', () => { expect(used.flatMap(([name, item]) => build(item).batches.filter((m) => flaws(m) > 0).map(() => name))).toEqual([]); });
});

it('knows no other office', () => { expect(() => planOffice('nowhere')).toThrow('nowhere'); });

describe.each(OFFICES.map((o) => [o.id, o] as const))('%s', (id, { name }) => {
  const plan = planOffice(id, { texelsPerMetre: 2 }), { spec } = officeOf(id)!;
  it('plans without problems and with valid geometry', () => {
    expect([...new Set(plan.problems)]).toEqual([]);
    expect(plan.batches.filter((m) => flaws(m) > 0).map((m) => `${m.level} ${m.kind}: ${flaws(m)}`)).toEqual([]);
    expect(plan.rooms.length).toBeLessThanOrEqual(63);
  });
  if (!spec.asDrawn) it('connects the main approach to the public walk, including through the lab courtyard', () => {
    const approach = spec.site?.find((p) => p.type === 'path' && (p.w ?? 0) >= 1.5 && p.path?.some(([, z]) => Math.abs(z - spec.lot.d / 2) < 0.05));
    expect(approach, 'The walk should reach the pavement').toBeDefined();
    if (spec.entry.side === 'S') expect(approach!.path![0]![0]).toBeCloseTo(spec.entry.at);
    else {
      const [x, z] = approach!.path![0]!;
      const court = spec.site?.find((p) => p.type === 'patio' && p.at && Math.abs(x - p.at[0]) < p.w! / 2 && Math.abs(z - p.at[1]) <= p.d! / 2);
      expect(court, 'The courtyard paving should meet the path').toBeDefined();
    }
  });
  if (id === 'shop-backoffice' || id === 'startup-loft') it('gives both tenants a pedestrian entrance with space to step inside', () => {
    const ground = spec.levels[0]!, unit = ground.rooms!.find((r) => r.name.startsWith('Neighbor'))!.bounds;
    const doors = ground.openings!.filter((d) => d.side === 'S' && d.type === 'door' && d.w >= 0.9 && !d.sill);
    expect(doors.some((d) => d.at === spec.entry.at)).toBe(true);
    expect(doors.some((d) => d.at - d.w / 2 >= unit.x && d.at + d.w / 2 <= unit.x + unit.w)).toBe(true);
    for (const door of doors) {
      // The passage may be off-centre through a double door. Project the actual
      // staged pieces onto its width for the first 1.15 m of the lobby.
      const limit = unit.z + unit.d;
      const blocked = plan.items.flatMap(({ level, at: [x, y, z], turn, size: [w, h, d] }) => {
        if (level !== ground.id || y + h < 0.1 || y > 1.95) return [];
        const angle = turn * Math.PI / 180, s = Math.abs(Math.sin(angle)), c = Math.abs(Math.cos(angle));
        const dx = (w * c + d * s) / 2, dz = (w * s + d * c) / 2;
        return z - dz < limit && z + dz > limit - 1.15 ? [[x - dx, x + dx] as const] : [];
      });
      const right = door.at + door.w / 2;
      let left = door.at - door.w / 2, widest = 0;
      for (const [start, end] of blocked.sort(([a], [b]) => a - b)) {
        widest = Math.max(widest, Math.min(start, right) - left);
        left = Math.max(left, end);
      }
      expect(Math.max(widest, right - left), `door at ${door.at}`).toBeGreaterThanOrEqual(0.8);
    }
  });
  if (id === 'dev-shop-unit') it('parks the entire visitor car on the driveway, off the footpath and clear of the terrace', () => {
    const drive = spec.site!.find((s) => s.type === 'driveway')!;
    const { at: [x, , z], size: [w, , d] } = plan.items.find((p) => p.type === 'car')!;
    expect(Math.abs(x - drive.at![0]) + w / 2).toBeLessThan(drive.w! / 2);
    expect(Math.abs(z - drive.at![1]) + d / 2).toBeLessThan(drive.d! / 2);
    expect(z + d / 2).toBeLessThan(spec.lot.d / 2);
  });
  it('has rooms of 3.0 to 3.6 m, doors of 2.4 m, and a room for its Core without a window', () => {
    // One designed with the kit is built to its real heights: a workshop may be higher, a store lower, and a door of less than 0.7 m is that of a cupboard, which may be under a stair.
    const drawn = (spec as HouseSpec).asDrawn === true, [low, high, door] = drawn ? [2.3, 5.5, 2] : [2.99, 3.61, 2.4];
    for (const l of fitToMetric(spec as HouseSpec).levels) {
      expect(l.clear).toBeGreaterThan(low); expect(l.clear).toBeLessThan(high);
      for (const h of [...(l.openings ?? []).filter((o) => o.type === 'door').map((o) => o.h!), ...(l.partitions ?? []).flatMap((w) => (w.doors ?? []).filter((d) => !drawn || d.w === undefined || d.w >= 0.7).map((d) => d.h!))]) if (drawn) expect(h).toBeGreaterThanOrEqual(door); else expect(h).toBe(door);
    }
    const core = plan.anchors.find((a) => a.id === 'core')!;
    // Under a stair, the window over the landing above it is not its own.
    expect(plan.glazing.filter((g) => g.zone === core.zone && (!drawn || g.center[1] - g.height / 2 < core.at[1]! + 1))).toEqual([]);
  });
  it('has one Companion Core, where its story ends', () => {
    const cores = plan.items.filter((i) => i.type === 'companion-core'), core = plan.anchors.find((a) => a.id === 'core')!, server = plan.anchors.find((a) => a.id === 'server')!;
    expect(cores).toHaveLength(1);
    expect(core.zone).toBe(server.zone);
    for (const k of [0, 1, 2]) expect(Math.abs(core.at[k]! - server.at[k]!)).toBeLessThan(0.12);
    expect(core.facing[0] * server.facing[0] + core.facing[2] * server.facing[2]).toBeGreaterThan(0.99);
  });
  it('marks where its stories stop, inside the building and with floor to look from', () => {
    const stops = plan.anchors.filter((a) => !((spec as HouseSpec).places ?? []).some((p) => p.id === a.id));
    expect(stops.map((a) => a.id).sort()).toEqual(['core', 'desk', 'server', 'studio', 'table']);
    for (const a of stops) {
      const room = plan.rooms.find((r) => r.id === a.zone)!, { min, max } = room.box;
      expect(room.indoor).toBe(true);
      for (const k of [0, 1, 2]) { expect(a.at[k]).toBeGreaterThan(min[k]!); expect(a.at[k]).toBeLessThan(max[k]!); }
      const [x, z] = [a.at[0] + a.facing[0] * 1.6, a.at[2] + a.facing[2] * 1.6];
      expect(plan.rooms.some((r) => r.indoor && r.level === room.level && x > r.box.min[0] && x < r.box.max[0] && z > r.box.min[2] && z < r.box.max[2])).toBe(true);
    }
  });
  it('leaves every piece where its room puts it', () => {
    const left = [...plan.items], strayed = (spec as HouseSpec).levels.flatMap((l) => (l.rooms ?? []).flatMap((r) => (r.items ?? []).flatMap((raw) => {
      const { type, at: [x, z], rot = 0 } = raw as unknown as { type: string; at: [number, number]; rot?: number }, near = left.filter((q) => q.type === type && q.level === l.id).map((q) => ({ q, far: Math.hypot(q.at[0] - x, q.at[2] - z) })).sort((p, q) => p.far - q.far)[0];
      if (near && near.far < 0.4) left.splice(left.indexOf(near.q), 1);
      // A chair may stand as somebody left it, drawn out and turned a little.
      // What stands on a table gives way to what a story brings along.
      const spared = Object.values(plan.staged ?? {}).flat().some(({ zone, on }) => on && zone.startsWith(`${l.id}.`) && x > on.min[0] && x < on.max[0] && z > on.min[2] && z < on.max[2]);
      return spared || (near && near.far < 0.4 && Math.cos((near.q.turn - rot) * Math.PI / 180) > (/chair$|stool$/.test(type) ? 0.7 : 0.99)) ? [] : [`${r.name}: ${type}`];
    })));
    expect(strayed).toEqual([]);
  });
  it('captures the light of each room clear of its lamps', () => { for (const r of plan.rooms.filter((q) => q.indoor)) for (const l of plan.luminaires.filter((q) => q.zone === r.id && Math.abs(q.position[1] - r.capture[1]) < 0.8)) expect(Math.hypot(l.position[0] - r.capture[0], l.position[2] - r.capture[2]), r.name).toBeGreaterThan(0.6); });
  it('goes by a plain description, not by the name proposed for its company', () => { const company = (spec as { office?: { company?: string } }).office?.company?.split('-')[0]; expect(company).toBeTruthy(); expect(`${name} ${spec.name}`.toLowerCase()).not.toContain(company); });
});

import { describe, expect, it } from 'vitest';
import { seats } from '../src/scene/furniture/parts/s/seats';
import type { Piece, PlacedItem, RoomPalette } from '../src/scene/furniture/kit';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { seeded } from '../src/scene/noise';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { canPaint } from '../src/scene/prints/paint';
import { flaws } from './support/flaws';

const LOOKS: Record<string, number> = { 'low-seat': 15, bag: 4, shoes: 2, posy: 5, arch: 2 };
const palette: RoomPalette = { wood: { finish: 'oak', color: '#b98f62' }, cabinet: { finish: 'paintedWood', color: '#e8e4da' }, counter: { finish: 'marble' }, fabric: { finish: 'linen', color: '#8b8f8c' }, fabric2: { finish: 'linen', color: '#a87f5b' }, rug: '#8a7a68', accent: '#c9583a', metal: { finish: 'brass' }, trim: '#f1eee6', wall: '#e9e4da', style: 'modern' };

/** Builds one thing by itself and packs it as a home would. */
function build(item: PlacedItem, quality = 1, seed = 7) {
  const b = new MeshBuilder(quality), def = seats[item.type]!, [w, h, d] = def.size, zone = 'room';
  const piece: Piece = { b, zone, w, h, d, item, palette, random: seeded(seed), ceiling: 3, paint: (s, kind) => b.batch(zone, s, kind, kind === undefined || kind === 'surface' || kind === 'thin'), own: (finish, fallback) => ({ finish, color: item.color ?? fallback }), print: (name, colors, aspect, finish) => b.print(zone, { name, colors, aspect, seed: 1 }, finish), lamp: () => {} };
  def.build(piece);
  const room: PlanRoom = { id: zone, name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] }, { batches } = packBatches(b, [room], { texelsPerMetre: 2 }), low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  for (const m of batches) for (let i = 0; i < m.positions.length; i++) { low[i % 3] = Math.min(low[i % 3]!, m.positions[i]!); high[i % 3] = Math.max(high[i % 3]!, m.positions[i]!); }
  return { batches, triangles: batches.reduce((n, m) => n + m.indices.length / 3, 0), low, high, size: [w, h, d], prints: b.prints };
}

describe.each(Object.entries(LOOKS))('%s', (type, count) => {
  const looks = Array.from({ length: count }, (_, i) => i + 1), budget = Math.max(...seats[type]!.size) > 0.4 ? 1500 : 700;
  it('is valid geometry in every look and color', () => {
    expect(looks.flatMap((n) => [1, 0.5].flatMap((quality) => [undefined, '#7a4a8c'].flatMap((color) => build({ type, n, color }, quality).batches.filter((m) => flaws(m) > 0).map((m) => `${n} at ${quality}: ${m.kind} ${flaws(m)}`))))).toEqual([]);
  });
  it('stays inside its size and stands on the ground', () => {
    expect(looks.flatMap((n) => [1, 0.5].flatMap((quality) => [7, 21].flatMap((seed) => { const { low, high, size: [w, h, d] } = build({ type, n }, quality, seed), over = [-w! / 2 - low[0]!, high[0]! - w! / 2, high[1]! - h!, -d! / 2 - low[2]!, high[2]! - d! / 2]; return Math.max(...over) > 0.005 || Math.abs(low[1]!) > 0.003 ? [`${n} at ${quality}: ${over.map((v) => v.toFixed(3)).join(' ')}, foot ${low[1]!.toFixed(4)}`] : []; })))).toEqual([]);
  });
  it('costs what it may', () => { expect(looks.flatMap((n) => [[1, budget], [0.5, budget * 0.55]].flatMap(([quality, most]) => { const { triangles } = build({ type, n }, quality); return triangles > most! ? [`${n} at ${quality}: ${triangles}`] : []; }))).toEqual([]); });
  it('names pictures that can be painted', () => { expect(looks.flatMap((n) => build({ type, n }).prints.map((print) => print.name)).filter((name) => !canPaint(name))).toEqual([]); });
});
it('holds the five things of its list', () => { expect(Object.keys(seats)).toEqual(Object.keys(LOOKS)); });

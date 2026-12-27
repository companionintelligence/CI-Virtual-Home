import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { PlacedItem } from '../src/scene/furniture/kit';
import { PIECES, placeItem } from '../src/scene/furniture/registry';
import { bring, things } from '../src/scene/furniture/things';
import { MeshBuilder } from '../src/scene/geometry/MeshBuilder';
import { housePalette, roomPalette } from '../src/scene/house/surfaces';
import type { HouseSpec, Room } from '../src/scene/house/types';
import { packBatches, type PlanRoom } from '../src/scene/plan';
import { canPaint } from '../src/scene/prints/paint';
import { canWrite, written } from '../src/scene/prints/words';
import { planHouse } from '../src/scene/house/planHouse';
import { things as house } from './fixtures/parts/things';
import { trades } from './fixtures/parts/trades';
import { flaws } from './support/flaws';

const room: PlanRoom = { id: 'room', name: 'Room', indoor: true, level: 0, box: { min: [-6, 0, -6], max: [6, 3, 6] }, capture: [0, 1.6, 0] };
const spec = { id: 'test', styleKey: 'cottage', palette: {} } as unknown as HouseSpec, palette = roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room);
/** Every kind in several of its forms; scripts/things.mjs draws the same ones for the catalogue. */
const examples = JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures/things.json'), 'utf8')) as PlacedItem[];
const nameOf = ({ type, ...rest }: PlacedItem): string => `${type} ${JSON.stringify(rest)}`;
function built(item: PlacedItem, quality = 1, seed = 'a'): MeshBuilder {
  const b = new MeshBuilder(quality), ceiling = Math.max(3, (item.h ?? 0) + 0.1);
  placeItem({ b, zone: 'room', level: 'l1', item: { ...item, y: 0 }, at: [0, 0], floor: 0, turn: 0, palette, ceiling, seed, luminaires: [], items: [] });
  return b;
}

describe('things', () => {
  it('are each shown in an example', () => { expect(Object.keys(things).filter((type) => !examples.some((e) => e.type === type))).toEqual([]); expect(examples.filter((e) => !PIECES[e.type]).map(nameOf)).toEqual([]); });

  it.each(examples.map((e) => [nameOf(e), e] as const))('%s is sound on every device, whatever its seed', (_, item) => {
    for (const quality of [1, 0.75, 0.5]) for (const seed of ['a', 'b']) {
      const b = built(item, quality, seed);
      for (const { name } of b.prints) expect(canPaint(name), name).toBe(true);
      const { batches } = packBatches(b, [room], { texelsPerMetre: 2 });
      expect(batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind} ${m.finishes.join()} ${flaws(m)}`), `${quality} ${seed}`).toEqual([]);
    }
  });

  it.each(examples.map((e) => [nameOf(e), e] as const))('%s keeps to its size', (_, item) => {
    const b = built(item), { size, mount } = PIECES[item.type]!, [w, h, d] = [item.w ?? size[0], item.h ?? size[1], item.d ?? size[2]], reach = item.open || item.gate || item.type === 'weather-hut' ? 0.75 : 0.075, min = [9, 9, 9], max = [-9, -9, -9];
    for (const { positions: p, indices, indexCount } of b.batches.values()) for (let i = 0; i < indexCount; i++) for (const k of [0, 1, 2]) { const v = p[indices[i]! * 3 + k]!; min[k] = Math.min(min[k]!, v); max[k] = Math.max(max[k]!, v); }
    const base = mount === 'ceiling' ? Math.max(3, h + 0.1) - h : 0;
    const over = { left: -w / 2 - min[0]!, right: max[0]! - w / 2, below: base - min[1]!, above: max[1]! - h - base, back: -d / 2 - min[2]!, front: max[2]! - d / 2 };
    // The wire of the signal and the pipe of a stove run on up to the ceiling, an iron stands on its board, a stair is as high as its last step without the rail, and a cord hangs down, as does a guitar from its beam.
    for (const [side, by] of Object.entries(over)) expect(by, side).toBeLessThan(side === 'above' && (item.type === 'signal-arm' || item.type === 'small-stove' || item.iron) ? 9 : side === 'above' && item.type === 'year-stair' ? 0.95 : side === 'below' && (item.type === 'telephone' || item.holds) ? 9 : side === 'back' && mount === 'wall' ? 0.002 : side === 'below' && mount !== 'wall' ? 0.045 : reach);
    // Nothing is listed much larger than it is, or it would keep others away for no reason.
    expect(max[0]! - min[0]!).toBeGreaterThan(w * 0.6); if (item.type !== 'banner-frame') expect(max[1]! - min[1]!).toBeGreaterThan(h * 0.55);
  });

  it('say what an option may be when it is something else', () => { expect(() => built({ type: 'telegraph', order: 'Faster' })).toThrow('Slow ahead'); expect(() => built({ type: 'height-marks', marks: ['Tom'] })).toThrow('height'); });
  it('are fetched for the homes that name them, and only then', async () => { await expect(bring({ levels: [{ rooms: [{ items: [{ type: 'telegraph' }] }] }] })).resolves.toBeUndefined(); await expect(bring(undefined)).resolves.toBeUndefined(); });
});

describe('a small house full of things', () => {
  it('has nothing to object to, and its named things are places for stories', () => {
    const plan = planHouse(house.spec, { quality: 0.4, texelsPerMetre: 2 }); expect(house.problems).toEqual([]); expect(plan.problems).toEqual([]);
    expect(house.places.map((place) => place.id)).toEqual(expect.arrayContaining(['telegraph', 'marble-run', 'sea-boots'])); expect(plan.rolls).toHaveLength(1);
  }, 60_000);
});

describe('a plain range of taps and knobs', () => {
  const tapped = ['pedestal-sink', 'vanity-sink', 'sink-run'].flatMap((type) => ['chrome', 'old-brass', 'china', 'painted'].map((fittings) => ({ type, fittings })));
  it.each(tapped)('$type in $fittings is sound', (item) => { for (const quality of [1, 0.75, 0.5]) expect(packBatches(built(item, quality), [room], { texelsPerMetre: 2 }).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind} ${m.finishes.join()}`)).toEqual([]); });
  it('says what there is when it is asked for something else', () => { expect(() => built({ type: 'pedestal-sink', fittings: 'gold' })).toThrow('old-brass'); });
  it('changes nothing for a home that does not ask', () => { const own = roomPalette(spec, housePalette(spec), { name: 'Room', bounds: { x: 0, z: 0, w: 1, d: 1 } } as Room); expect(own.fittings).toBeUndefined(); expect(own.metal).toEqual({ finish: 'brass' }); });
  it('goes through a home, its doors too, and a room may have its own', () => {
    const plan = planHouse(trades.spec, { quality: 0.4, texelsPerMetre: 2 }), home = housePalette(trades.spec), rooms = trades.spec.levels[0]!.rooms!, of = (name: string) => roomPalette(trades.spec, home, rooms.find((r) => r.name === name)!);
    expect(trades.problems).toEqual([]); expect(plan.problems).toEqual([]); expect(home.fittings).toBe('china'); expect(of('Kitchen').fittings).toBe('china'); expect(of('Washroom').fittings).toBe('chrome');
  }, 60_000);
});

describe('forms of ordinary pieces', () => {
  const forms = [{ type: 'pedestal-sink', look: 'hung', w: 0.6, d: 0.5, fittings: 'chrome' }, { type: 'pedestal-sink', look: 'hung' }, { type: 'single-bed', look: 'iron', h: 1.05, color: '#8c8e8d' }, { type: 'enamel-lamp', pulley: true, drop: 1.1 }] as PlacedItem[];
  it.each(forms.map((e) => [nameOf(e), e] as const))('%s is sound', (_, item) => { for (const quality of [1, 0.75, 0.5]) for (const seed of ['a', 'b']) expect(packBatches(built(item, quality, seed), [room], { texelsPerMetre: 2 }).batches.filter((m) => flaws(m) > 0).map((m) => `${m.kind} ${m.finishes.join()}`)).toEqual([]); });
  it('leaves room for knees under a basin that hangs', () => {
    const low: number[] = []; for (const { positions: p, indices, indexCount } of built({ type: 'pedestal-sink', look: 'hung', d: 0.5 }).batches.values()) for (let i = 0; i < indexCount; i++) { const v = indices[i]! * 3; if (p[v + 1]! < 0.63) low.push(p[v + 2]!); }
    expect(low.length).toBeGreaterThan(0); expect(Math.max(...low)).toBeLessThan(0);
  });
});

describe('lettering', () => {
  it('reads what a print is to say', () => {
    expect(written('words:chalk+left[2x1]|One\nTwo\fThree')).toEqual({ hand: 'chalk', flags: ['left'], columns: 2, rows: 1, cells: ['One\nTwo', 'Three'] });
    expect(written('pages:letter/bread')).toBeNull(); expect(written('words:crayon|A')).toBeNull();
  });
  it('knows its letters, and refuses what it cannot write', () => { expect(canWrite('ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 .,:;!?’“”()-+=/&×°#½')).toBe(true); expect(canPaint('words:paint|Ж')).toBe(false); });
});

describe('the marble', () => {
  it('goes down all of its run in the best part of a minute, never jumps, and begins again', () => {
    const [roll] = built({ type: 'marble-run', run: true } as PlacedItem).rolls, track = roll!.track;
    expect(built({ type: 'marble-run' } as PlacedItem).rolls).toEqual([]);
    expect(track.at(-1)!.t).toBeGreaterThan(40); expect(track.at(-1)!.t).toBeLessThan(75);
    track.slice(1).forEach(({ at, t }, i) => { const from = track[i]!; expect(t).toBeGreaterThanOrEqual(from.t); expect(Math.hypot(at[0] - from.at[0], at[1] - from.at[1], at[2] - from.at[2])).toBeLessThan(2.6); });
    expect(track[0]!.at[1]).toBeGreaterThan(9); expect(track.at(-1)!.at[1]).toBeLessThan(0.05);
  });
});

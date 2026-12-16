// @check-house node-test
import assert from 'node:assert/strict';
import test from 'node:test';
import { bakeFamily } from './story-bake.mts';
import { camera, projectBox } from '../assets/shot-probe.js';
import type { Box6 } from '../assets/shot-world.js';
import { trackFrameAt, type StoryTrack } from '../assets/story/track.js';
import { lintLayout } from '../assets/layout-lint.js';
import { stackOnSurface } from '../assets/room-composer.js';
import spec from '../content/houses/mesamariposa.json' with { type: 'json' };

// Read the compiled player's offset without pulling its DOM modules into the Node project.
const { PHONE_SHIFT } = await import(new URL('../assets/story/director.js', import.meta.url).href);
// Use the current story in memory so copy edits can retime the stops.
const { ctx, lock } = await bakeFamily('iyer');
const track = lock.track as StoryTrack;
const upstairs = spec.levels.find(l => l.id === 'l2')!;
const floor = ctx.world.levels.find(l => l.id === upstairs.id)!.y;

for (const [beat, motif, room, rot] of [
  ['guest-match', 'story-frog', 'Primary Bedroom', 90],
  ['kids-label', 'story-frog-rana', "Kids' Room", 270],
] as const) {
  test(`Mesa Mariposa keeps the framed frog in view throughout ${beat}`, () => {
    const { items, bounds } = upstairs.rooms.find(r => r.name === room)!;
    const art = items.find(i => i.type === 'wall-art' && 'motif' in i && i.motif === motif);
    assert.ok(art && 'frame' in art && art.frame && art.rot === rot);
    const [x, z] = art.at, y = floor + art.y;
    const dir = rot === 90 ? 1 : -1;
    const inset = dir * (x - (dir > 0 ? bounds.x : bounds.x + bounds.w));
    assert.ok(inset >= 0.075 && inset <= 0.09, 'frame must sit on the room side of the wall');
    const front = x + dir * 0.04;
    const box: Box6 = [Math.min(x, front), y - art.h / 2, z - art.w / 2, Math.max(x, front), y + art.h / 2, z + art.w / 2];
    assert.ok(ctx.world.names.some((name, i) => name === 'wall-art' &&
      box.every((v, j) => Math.abs(ctx.world.boxes[i * 6 + j] - v) < 0.001)), 'regenerate the house plan');

    const start = track.beats[beat].rest, end = lock.timeline.beats.find(b => b.id === beat)!.t1;
    for (const t of [start, (start + end) / 2, end - 0.05]) {
      for (const [w, h] of [[1440, 810], [390, 844], [360, 780]]) {
        const f = trackFrameAt(track, t, w / h);
        const p = projectBox(camera(f.eye, f.target, f.fov, w / h), box);
        assert.ok(p && p.minX > -1 && p.maxX < 1, `horizontal crop at ${w} × ${h}`);
        const shift = w < h ? Math.round(PHONE_SHIFT * h) : 0;
        // At phone widths the top controls and disclosure occupy rows 0–86.
        assert.ok(Math.round((1 - p.maxY) * h / 2) - shift >= 87, 'frame behind the phone header');
        assert.ok((1 - p.minY) * h / 2 - shift < h * (w < h ? 0.5 : 0.86), 'frame behind player controls');
        assert.ok((p.maxX - p.minX) * w / 2 > 70, 'frog too small to read');
        assert.ok(ctx.probe.clear(f.eye, [front, y, z]), 'blocked sightline to the painting');
      }
    }
  });
}

test('the Core is visible on a phone when Arjun unboxes it', () => {
  const t = track.beats['ftue-unbox'].rest;
  assert.ok(track.core);
  for (const aspect of [390 / 844, 360 / 780, 412 / 732]) {
    for (const offset of [-0.5, 0, 0.5]) {
      const f = trackFrameAt(track, t + offset, aspect);
      const rect = projectBox(camera(f.eye, f.target, f.fov, aspect), track.core);
      assert.ok(rect && rect.minX > -0.95 && rect.maxX < 0.95);
      assert.ok(rect.maxY < 0.42 && rect.minY > -0.2, 'clear of phone header and card');
    }
  }
});

test('guest-session shows the whole racing display above the story card', () => {
  const room = upstairs.rooms.find(r => r.name === 'Guest Bedroom')!;
  const tv = room.items.find(i => i.type === 'wall-tv');
  assert.ok(tv && 'display' in tv && tv.display === 'racing' && tv.rot === 0);
  const beat = track.beats['guest-session'];
  assert.equal(beat.role, 'tv');
  const [left, bottom, back, right, top, front] = beat.box!;
  assert.ok(back > room.bounds.z + 0.075 && back < room.bounds.z + 0.09, 'clear of the finished wall');
  assert.ok(Math.abs((bottom + top) / 2 - (floor + tv.y)) < 0.001);
  assert.ok(Math.abs((left + right) / 2 - tv.at[0]) < 0.001);
  const end = lock.timeline.beats.find(b => b.id === 'guest-session')!.t1;
  for (const t of [beat.rest, (beat.rest + end) / 2, end - 0.05]) {
    for (const [w, h] of [[1440, 810], [390, 844], [360, 780], [540, 960]]) {
      const f = trackFrameAt(track, t, w / h);
      const rect = projectBox(camera(f.eye, f.target, f.fov, w / h), beat.box!);
      assert.ok(rect && rect.minX > -0.95 && rect.maxX < 0.95);
      const shift = w < h ? Math.round(PHONE_SHIFT * h) : 0;
      assert.ok((1 - rect.maxY) * h / 2 - shift >= 87, 'screen behind header');
      assert.ok((1 - rect.minY) * h / 2 - shift < h * (w < h ? 0.5 : 0.86), 'screen behind controls');
      for (const x of [left + 0.04, right - 0.04]) {
        for (const y of [bottom + 0.04, top - 0.04]) {
          assert.ok(ctx.probe.clear(f.eye, [x, y, front + 0.005]), 'blocked screen corner');
        }
      }
    }
  }
});

test('the Villa layout keeps its 0.8 m through lane, clear surfaces and varied dressing', () => {
  assert.deepEqual(lintLayout(spec), []);
});

test('desk lamps sit on their actual worktop, pencil shelf or raised cubby', () => {
  const kids = upstairs.rooms.find(r => r.name === "Kids' Room")!;
  const lamps = kids.items.filter(i => i.type === 'desk-lamp');
  assert.equal(lamps.length, 2);
  for (const lamp of lamps) {
    assert.equal(stackOnSurface(lamp, kids.items), null);
    assert.equal(stackOnSurface({ ...lamp, y: 0.82 }, kids.items)?.y, 0.60);
  }
  const desk = { type: 'kids-desk', at: [-5.77, -3.315], rot: 180 };
  const height = (at: number[]) => stackOnSurface({ type: 'desk-lamp', at, y: 0 }, [desk])?.y;
  assert.equal(height([-6.02, -3.177]), 0.82);
  assert.equal(height([-5.77, -2.945]), 0.72);
  assert.equal(height([-5.77, -3.135]), 0.60);
});

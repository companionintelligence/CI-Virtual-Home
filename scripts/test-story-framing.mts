#!/usr/bin/env -S node --experimental-strip-types
// @check-house node-test
// @check-house quick
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { camera, projectBox } from '../assets/shot-probe.js';
import { ASPECT_WIDE, ASPECT_SQUARE, ASPECT_TALL, composeAt } from '../assets/story/poses.js';
import { beatRestFrame, trackFrameAt, type StoryTrack } from '../assets/story/track.js';
import type { Story } from '../assets/story/types.js';

const dir = path.join(import.meta.dirname, '../content/families');
const read = (file: string) => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
const bakes = fs.readdirSync(dir).filter(file => file.endsWith('.bake.json')).sort().map(file => {
  const slug = file.slice(0, -'.bake.json'.length);
  const story: Story = read(`${slug}.json`);
  const { track }: { track: StoryTrack } = read(file);
  return { slug, story, track };
});

test('every family beat fits in full, including the first run and room views', () => {
  assert.ok(bakes.length >= 36, `only ${bakes.length} family bakes`);
  const bad: string[] = [];
  for (const { slug, story, track } of bakes) {
    assert.deepEqual(Object.keys(track.beats).sort(), story.beats.map(b => b.id).sort(), `${slug} baked beats`);
    for (const [id, bf] of Object.entries(track.beats)) {
      if (bf.fits !== true || bf.partial !== false) bad.push(`${slug}/${id} (${bf.role}) fits=${bf.fits} partial=${bf.partial}`);
    }
  }
  assert.equal(bad.length, 0, `${bad.length} beats without a full fit\n${bad.join('\n')}`);
});

test('at rest the whole anchor is in the usable frame at 16:9, 1:1 and 1:2', () => {
  // poses.ts fitAt reserves the bottom of the phone frame for the sheet. Allow
  // 0.001 NDC for millimetre rounding and the first half-second of drift after a cut.
  const eps = 0.001;
  const aspects = [
    ['16:9', ASPECT_WIDE, -0.88],
    ['1:1', ASPECT_SQUARE, -0.88],
    ['1:2', ASPECT_TALL, -0.18],
  ] as const;
  const bad: string[] = [];
  for (const { slug, story, track } of bakes) {
    const kind = new Map(story.chapters.map(c => [c.id, c.kind]));
    // The planner films the first run. A room view puts the eye inside its box.
    const holds = story.beats.filter(b => kind.get(b.chapter) !== 'ftue' && b.anchor.role !== 'room');
    assert.ok(holds.length, `${slug} has no authored anchor holds to check`);
    for (const b of holds) {
      const bf = track.beats[b.id];
      for (const [label, aspect, bottom] of aspects) {
        const key = `${slug}/${b.id} ${label}`;
        const f = beatRestFrame(track, b.id, aspect);
        assert.ok(f && f.beat === b.id && track.segs[f.seg].k === 'hold', `${key} missing its hold at rest`);
        const p = projectBox(camera(f.eye, f.target, f.fov, aspect), bf.box);
        if (p && p.minX >= -0.9 - eps && p.maxX <= 0.9 + eps && p.minY >= bottom - eps && p.maxY <= 0.88 + eps) continue;
        const bounds = p ? `x [${p.minX.toFixed(5)}, ${p.maxX.toFixed(5)}] y [${p.minY.toFixed(5)}, ${p.maxY.toFixed(5)}]` : 'corner behind the eye';
        bad.push(`${key} (${bf.role}) ${bounds}`);
      }
    }
  }
  assert.equal(bad.length, 0, `${bad.length} anchors outside the usable frame\n${bad.join('\n')}`);
});

test('reframed subjects stay clear of the edges and phone header through the closing push', () => {
  const bad: string[] = [];
  let fitted = 0;
  for (const { slug, track } of bakes) {
    for (const seg of track.segs) {
      if (seg.k !== 'hold') continue;
      const { compose, box } = track.beats[seg.beat];
      if (!compose.some(r => r.liftLimit !== undefined)) continue;
      fitted++;
      for (const aspect of [16 / 9, 4 / 3, 1, .8, .75, .6, 9 / 16, .53, .5, 390 / 844, 360 / 800]) {
        const row = composeAt(compose, aspect);
        const lift = aspect < .8 ? 2 * Math.min(.17, row.liftLimit ?? .17) : 0;
        for (let i = 0; i <= 8; i++) {
          const f = trackFrameAt(track, seg.t0 + (seg.t1 - seg.t0 - .001) * i / 8, aspect);
          const p = projectBox(camera(f.eye, f.target, f.fov, aspect), box);
          if (p && p.minX >= -.901 && p.maxX <= .901 && p.minY >= (aspect < .8 ? -.181 : -.881) && p.maxY + lift <= .881) continue;
          bad.push(`${slug}/${seg.beat} aspect ${aspect}, hold ${i}/8, lift ${lift}, bounds ${JSON.stringify(p)}`);
          break;
        }
      }
    }
  }
  assert.ok(fitted > 0, 'expected at least one full-subject hold');
  assert.equal(bad.length, 0, bad.join('\n'));
});

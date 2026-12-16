#!/usr/bin/env -S node --experimental-strip-types
// The scene social batch contract. No browser or GPU: the renderer's later
// gates cover pixels, safe areas, type, codec and blank frames. This test holds
// the editorial batch to ten distinct, ready cuts for every current 3D scene.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CUT } from '../assets/story/film/cut/plan.js';
import { buildPlans, buildSceneVariantPlans, copyProblems, endModelOf, loadClaims, timesOf } from './film/ads-lib.mts';

const claims = loadClaims();
const built = buildPlans();

test('every baked 3D scene has ten distinct social video plans', () => {
  assert.equal(built.plans.size, 36, 'the current gallery has 36 scenes');
  for (const [slug, { fam }] of built.plans) {
    const plans = buildSceneVariantPlans(fam, 10);
    assert.equal(plans.length, 10, `${slug}: ten variants`);
    assert.equal(new Set(plans.map(p => p.id)).size, 10, `${slug}: unique output ids`);
    assert.equal(new Set(plans.map(p => p.hook.beat)).size, 10, `${slug}: ten distinct story hooks`);
    for (const [i, plan] of plans.entries()) {
      assert.equal(plan.status, 'ready', `${plan.id}: ${plan.notes.join('; ')}`);
      assert.ok(plan.duration >= CUT.minS - 1e-9 && plan.duration <= CUT.maxS + 1e-9, `${plan.id}: ${plan.duration}s`);
      assert.equal(plan.frames, Math.ceil(plan.duration * CUT.fps - 1e-9), `${plan.id}: whole-frame duration`);
      assert.ok(plan.parts.length >= 1, `${plan.id}: has a story part`);
      assert.ok(plan.parts.every(p => p.tour), `${plan.id}: every part has a baked camera time`);
      assert.deepEqual(copyProblems(plan, claims), [], `${plan.id}: copy lint`);
      const end = endModelOf(plan, claims);
      const want = i % 2 === 0
        ? { cta: 'Buy Companion Core', url: 'ci.computer/core' }
        : { cta: 'Download Companion', url: 'ci.computer/download' };
      assert.equal(end.cta, want.cta, `${plan.id}: CTA label`);
      assert.equal(end.url, want.url, `${plan.id}: CTA destination`);
      assert.ok(end.lines.includes('Scenes are written for this site. They show what the listed apps do. They are not recordings of a real session.'), `${plan.id}: scripted-scene disclosure`);
    }
  }
});

test('scene variant plans use the same baked timeline as the live tour', () => {
  for (const [slug, { fam }] of built.plans) {
    const times = timesOf(fam.rs!);
    for (const plan of buildSceneVariantPlans(fam, 10)) {
      for (const part of plan.parts) {
        const t = times[part.beat];
        assert.ok(t, `${slug}/${part.beat}: bake time exists`);
        assert.ok(part.tour!.from >= t.t0 - 1e-9, `${plan.id}/${part.beat}: starts inside beat`);
        assert.ok(part.tour!.to <= t.t1 + 1e-9, `${plan.id}/${part.beat}: ends inside beat`);
      }
    }
  }
});

import { Bone, Group, Mesh, Quaternion } from 'three/webgpu';
import { residents } from '@opencompanion/harbour';
import { it, expect } from 'vitest';
import { performanceFor, speechCue } from '../src/harbour/performance';
import { personas } from '../src/harbour/personas';
import voiceLevels from '../src/harbour/voiceLevels.json';

const face = () => {
  const actor = new Group(), head = new Bone(), skin = new Mesh();
  head.name = 'Bip01_Head';
  skin.morphTargetDictionary = {
    AA_VI_01_PP: 0, AA_VI_10_aa: 1, AA_VI_13_O: 2,
    AK_44_MouthSmileLeft: 3, AK_03_BrowInnerUp: 4, AK_09_EyeBlinkLeft: 5,
  };
  skin.morphTargetInfluences = [0, 0, 0, 0, 0, 0.68];
  actor.add(head, skin);
  return { actor, head, weights: skin.morphTargetInfluences };
};

it('times closures, breaths and rounded vowels to the supplied duration without disturbing blinks', () => {
  const { actor, weights } = face();
  const pose = performanceFor('rose', actor);
  const cue = speechCue('rose', 'Mama. Oh!', 3, 4);
  const samples = Array.from({ length: 80 }, (_, i) => {
    pose(cue, 3 + i * 0.05, false);
    return weights.slice(0, 3);
  });
  expect(samples.some(([lips]) => lips > 0.28)).toBe(true);
  expect(samples.some(([, open]) => open > 0.28)).toBe(true);
  expect(samples.some(([, , round]) => round > 0.28)).toBe(true);
  expect(samples.slice(21, 56).some(frame => frame.every(w => w === 0))).toBe(true);
  expect(samples.flat().every(v => v <= 1 && v >= 0)).toBe(true);
  pose(undefined, 8, false);
  expect(weights.slice(0, 3)).toEqual([0, 0, 0]);
  expect(weights[5]).toBe(0.68);
});

it('gives listeners different nods while leaving the SDK’s captured hand pose alone', () => {
  const nods = new Set<string>();
  for (const id of residents) {
    const { actor, head, weights } = face(), hands = new Bone();
    hands.name = 'Bip01_R_Hand';
    actor.add(hands);
    const pose = performanceFor(id, actor);
    const cue = speechCue(id === 'rose' ? 'liv' : 'rose', 'Wait until tomorrow.', 10, 3);
    const angles = Array.from({ length: 30 }, (_, i) => {
      head.quaternion.identity(); // The SDK writes a fresh base pose each frame.
      pose(cue, 10 + i * 0.1, true);
      expect(weights[0]).toBe(0);
      expect(hands.quaternion.equals(new Quaternion())).toBe(true);
      return head.quaternion.angleTo(new Quaternion());
    });
    expect(Math.max(...angles)).toBeGreaterThan(0.07);
    expect(Math.max(...angles)).toBeLessThan(0.22);
    nods.add(angles.join(','));
  }
  expect(nods.size).toBe(6);
});

it('closes over real pauses and crossfades between 40 ms activity samples at any playback rate', () => {
  const { actor, weights } = face(), pose = performanceFor('rose', actor);
  // Sustained vowel to isolate the activity envelope from the caption's mouth shapes.
  const track = '9990009999';
  for (const duration of [0.4, 0.8]) {
    const cue = speechCue('rose', 'aaaaaaaaaa', 12, duration, track);
    const sample = (at: number) => {
      pose(cue, 12 + duration * at, false);
      return weights[1];
    };
    expect(sample(0.25)).toBeCloseTo(0.47);
    expect(sample(0.3)).toBeCloseTo(0.235);
    expect(sample(0.42)).toBe(0);
    expect(sample(0.54)).toBe(0);
    expect(sample(0.6)).toBeCloseTo(0.235);
    expect(sample(0.75)).toBeCloseTo(0.47);
    expect(weights[5]).toBe(0.68);
  }
});

it('skips silent samples when advancing the caption and handles missing or malformed activity', () => {
  const { actor, weights } = face(), pose = performanceFor('rose', actor);
  const phrase = 'aaa. O O O';
  const cue = speechCue('rose', phrase, 2, 1, '9900000000');
  pose(cue, 2.15, false);
  expect(weights[2]).toBeGreaterThan(0.25);
  pose(cue, 2.45, false);
  expect(weights.slice(0, 3)).toEqual([0, 0, 0]);
  const sample = (activity?: string) => {
    pose(speechCue('rose', 'aaaaaaaa', 0, 1, activity), 0.5, false);
    return weights[1];
  };
  expect(sample('')).toBe(sample());
  expect(sample('0x0')).toBe(sample());
  expect(sample('000')).toBe(0);
  expect(sample('333')).toBeGreaterThan(0);
  expect(sample('333')).toBeLessThan(sample('999'));
});

it.each(residents)('closes the mouth at each silent sample in the recorded %s takes', host => {
  const persona = personas[host];
  for (const take of ['quote', 'aside', 'reply', 0, 1] as const) {
    const speaker = take === 'reply' ? persona.confidant : host;
    const words = typeof take === 'number' ? persona.outcomes[take] : persona[take];
    const track = voiceLevels[`${host}-${take}`];
    expect(track).toMatch(/^[0-9]+$/);
    const { actor, weights } = face(), pose = performanceFor(speaker, actor);
    const cue = speechCue(speaker, words, 0, track.length * 0.04, track);
    let sound = 0, silence = 0;
    for (let i = 0; i < track.length; i++) {
      pose(cue, (i + 0.5) * 0.04, false);
      const opening = Math.max(...weights.slice(0, 3));
      if (track[i] === '0') silence = Math.max(silence, opening);
      else sound = Math.max(sound, opening);
    }
    expect(sound).toBeGreaterThan(0.2);
    expect(silence).toBeCloseTo(0, 6);
  }
});

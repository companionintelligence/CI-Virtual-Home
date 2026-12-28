import type { Resident } from '@opencompanion/harbour';
import { Euler, type Group, type Mesh, Quaternion } from 'three/webgpu';

// Metres per second, then facial weights, listening delay in seconds and tilt in radians.
// Liv leans into a cue. Felix hangs back. Nadia waits until the speaker has made their point.
export const manner = {
  rose:  { pace: 1.36, smile: 0.14, brow: 0.28, wait: 0.36, tilt: -0.063 },
  liv:   { pace: 1.56, smile: 0.29, brow: 0.32, wait: 0.24, tilt:  0.076 },
  felix: { pace: 1.27, smile: 0.09, brow: 0.13, wait: 0.56, tilt: -0.042 },
  nadia: { pace: 1.45, smile: 0.11, brow: 0.21, wait: 0.64, tilt:  0.034 },
  nell:  { pace: 1.61, smile: 0.36, brow: 0.24, wait: 0.28, tilt: -0.074 },
  hugo:  { pace: 1.21, smile: 0.16, brow: 0.12, wait: 0.48, tilt:  0.054 },
} as const satisfies Record<Resident, object>;

const visemes = ['01_PP', '02_FF', '06_CH', '07_SS', '10_aa', '11_E', '13_O', '14_U'];
const viseme = (c: string) => {
  if ('pbm'.includes(c)) return 0;
  if ('fv'.includes(c)) return 1;
  if (c === 'ch' || c === 'sh') return 2;
  if ('sz'.includes(c)) return 3;
  if (c === 'a') return 4;
  if ('eiy'.includes(c)) return 5;
  if (c === 'o') return 6;
  if ('uw'.includes(c) || c === 'oo') return 7;
  return -1;
};

// One digit per audio window, measured offline. The caption should advance only
// during voiced windows, so a pause can't consume the first syllable after it.
function activityTrack(activity?: string) {
  if (!activity || !/^[0-9]+$/.test(activity)) return;
  const levels = new Float32Array(activity.length);
  const voiced = new Uint32Array(activity.length + 1);
  for (let i = 0; i < levels.length; i++) {
    levels[i] = Math.sqrt(Number(activity[i]) / 9);
    voiced[i + 1] = voiced[i] + Number(levels[i] > 0);
  }
  return { levels, voiced, total: voiced[levels.length] };
}

// Only keep numeric cues for the current line. No transcript, audio analysis or extra timers.
export function speechCue(id: Resident, text: string, start: number, duration: number, activity?: string) {
  const track = activityTrack(activity);
  const shapes = [-1];
  for (const token of text.toLowerCase().match(/ch|sh|oo|[a-z]|[,.!?…;:]/g) ?? []) {
    if (/[,.!?…;:]/.test(token)) {
      if (!track) shapes.push(-1, -1, -1);
    } else {
      const shape = viseme(token);
      if (shape >= 0 || shapes.at(-1) !== -1) shapes.push(shape);
      if (shape >= 4) shapes.push(shape);
    }
  }
  shapes.push(-1);
  return { id, start, duration, shapes, track, question: text.trimEnd().endsWith('?') };
}
type Cue = ReturnType<typeof speechCue>;
const pulse = (age: number, seconds: number) =>
  age <= 0 || age >= seconds ? 0 : Math.sin(Math.PI * age / seconds) ** 2;

// OpenCompanion writes the base pose first, including the head, gaze, blink and hand contacts.
// Keep the performance layer on the face and the head. Never write a hand or a grip track.
export function performanceFor(id: Resident, actor: Group) {
  const head = actor.getObjectByName('Bip01_Head');
  const basis = head?.getWorldQuaternion(new Quaternion()).invert().multiply(actor.getWorldQuaternion(new Quaternion()));
  const inverse = basis?.clone().invert(), delta = new Quaternion(), angles = new Euler();
  const m = manner[id];
  const faces: { values: number[]; slots: number[]; smile: number; other: number; brow: number }[] = [];
  actor.traverse(node => {
    const { morphTargetDictionary: index, morphTargetInfluences: values } = node as Mesh;
    if (index && values && index.AA_VI_10_aa !== undefined) {
      faces.push({
        values, slots: visemes.map(key => index['AA_VI_' + key]),
        smile: index.AK_44_MouthSmileLeft, other: index.AK_45_MouthSmileRight, brow: index.AK_03_BrowInnerUp,
      });
    }
  });
  return (line: Cue | undefined, now: number, listening: boolean) => {
    const age = line ? now - line.start : 0;
    const speaker = line?.id === id;
    const beat = line && listening ? pulse(age - m.wait, 0.54) + 0.72 * pulse(age - line.duration + 0.57, 0.48) : 0;
    const lift = speaker && line?.question ? pulse(age - line.duration + 0.86, 0.86) : 0;
    if (head && basis && inverse && (beat || lift)) {
      angles.set(0.103 * beat - 0.058 * lift, 0, m.tilt * (beat + lift));
      head.quaternion.multiply(delta.setFromEuler(angles).premultiply(basis).multiply(inverse));
    }
    let progress = speaker && line ? Math.max(0, Math.min(1, age / line.duration)) : 0;
    let amount = speaker ? 0.47 : 0;
    if (speaker && line?.track) {
      const { levels, voiced, total } = line.track;
      const window = progress * levels.length, k = Math.min(Math.floor(window), levels.length - 1);
      progress = (voiced[k] + (levels[k] ? window - k : 0)) / Math.max(1, total);
      // Smoothstep between window centres, fading to zero at either edge of the recording.
      const left = Math.floor(window - 0.5), t = window - 0.5 - left;
      const mix = t * t * (3 - 2 * t);
      amount *= (levels[left] ?? 0) * (1 - mix) + (levels[left + 1] ?? 0) * mix;
    }
    const frame = line ? progress * (line.shapes.length - 1) : 0;
    const i = Math.floor(frame), a = line?.shapes[i], b = line?.shapes[i + 1];
    for (const { values, slots, smile, other, brow } of faces) {
      for (let j = 0; j < slots.length; j++) {
        if (slots[j] === undefined) continue;
        const w = (a === j ? 1 - (frame - i) : 0) + (b === j ? frame - i : 0);
        values[slots[j]] = w * amount;
      }
      const warmth = m.smile * (speaker ? 0.45 : 0.72 + 0.32 * beat);
      if (smile !== undefined) values[smile] = warmth;
      if (other !== undefined) values[other] = warmth * (id === 'hugo' ? 0.65 : 0.94);
      if (brow !== undefined) values[brow] = m.brow * (0.17 + 0.55 * Number(speaker) + beat * 0.53 + lift * 0.6);
    }
  };
}

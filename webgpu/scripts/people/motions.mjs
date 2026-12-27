// The motions of women or of men, cut to what the homes need, on the joints that are kept, fifteen pictures a second.
import { Writer } from './glb.mjs';
import { add, back, JOINTS, jointOf, nodesOf, PARENT, standing, times, turned } from './rig.mjs';

/** What is kept, under the name it has here. `round`: seconds that it takes before it starts again; the best place to cut is looked for around that length, where the hands, left and right, are as `held` says. `once`: it has a beginning and an end. */
const CLIPS = {
  stand: { of: 'idle', round: 11 }, look: { of: 'idle_look_around', once: true }, walk: { of: 'walk', step: true }, stroll: { of: 'stroll', step: true },
  sit: { of: 'sit_down_chair', once: true }, seated: { of: 'sit_chair_idle', round: 14 }, rise: { of: 'stand_up_chair', once: true }, talk: { of: 'talk', round: 13 }, listen: { of: 'listen', round: 10 }, wave: { of: 'wave', once: true },
  text: { of: 'phone_text', round: 9 }, call: { of: 'phone_talk', round: 10 }, drink: { of: 'drink', round: 11, held: (_, r) => r[1] > 1 }, work: { of: 'work_table', round: 8, held: (l, r) => l[2] > 0.18 && r[2] > 0.18 },
};
const FPS = 30, KEPT = 15;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
function between(a, b, t) { const s = dot(a, b) < 0 ? -1 : 1, q = a.map((v, i) => v * (1 - t) + s * b[i] * t), l = Math.hypot(...q); return q.map((v) => v / l); }

export function buildMotions(source, body, notice) {
  const rig = nodesOf(body.json), joints = JOINTS.map((j) => rig.byName.get(j.source)), { json, read } = source, w = new Writer(), clips = [];
  const soles = solesOf(standing(rig), joints), sitting = {};
  for (const [name, { of, round, once, step, held }] of Object.entries(CLIPS)) {
    const animation = json.animations.find((a) => a.name === of), tracks = animation.channels.map(({ target, sampler }) => ({ node: rig.byName.get(json.nodes[target.node].name), path: target.path, values: read(animation.samplers[sampler].output) })).filter((t) => t.node !== undefined && (t.path === 'rotation' || t.path === 'translation'));
    const total = Math.max(...tracks.map((t) => t.values.length / (t.path === 'rotation' ? 4 : 3)));
    /** The turns of the joints and the place of the hips at one picture of the source. */
    const frame = (k) => {
      const pose = new Map();
      for (const { node, path, values } of tracks) { const n = path === 'rotation' ? 4 : 3, i = Math.min(k, values.length / n - 1); pose.set(node, { ...pose.get(node), [path]: [...values.subarray(i * n, i * n + n)] }); }
      const all = standing(rig, pose), at = joints.map((n) => all[n]);
      return { hips: at[0].at, turns: at.map(({ turn }, i) => (PARENT[i] < 0 ? turn : times(back(at[PARENT[i]].turn), turn))), at };
    };
    let frames = Array.from({ length: total }, (_, k) => frame(k));
    const more = {};
    if (step) Object.assign(more, stepsOf(frames, soles));
    if (round) frames = loop(frames, round * FPS, held && frames.map(({ at }) => (held(at[jointOf('handL')].at, at[jointOf('handR')].at) ? 0 : 1)));
    // A walk is kept as it is: every picture counts in a second and a half.
    const fps = step ? FPS : KEPT, every = FPS / fps, kept = frames.filter((_, k) => k % every === 0), n = kept.length;
    if (name === 'sit') sitting.sit = [kept[0].hips, kept.at(-1).hips];
    const turns = new Int16Array(JOINTS.length * n * 4), hips = new Int16Array(n * 4);
    JOINTS.forEach((_, j) => { let last = null; kept.forEach(({ turns: q }, k) => { let v = q[j]; if (last && dot(last, v) < 0) v = v.map((x) => -x); last = v; turns.set(v.map((x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767)), (j * n + k) * 4); }); });
    kept.forEach(({ hips: p }, k) => hips.set(p.map((x) => Math.round(x * 8000)), k * 4));
    clips.push({ name, fps, frames: n, round: !once, turns: w.packed(turns, JOINTS.length * n, 8), hips: w.packed(hips, n, 8), ...more });
  }
  return { bytes: w.file({ asset: { version: '2.0', generator: 'scripts/build-people.mjs', copyright: notice }, extras: { joints: JOINTS.map((j) => j.name), metre: 8000, height: rig.nodes[joints[0]].translation && standing(rig)[joints[0]].at[1], clips } }), clips, sitting };
}

/** Heel and ball of each foot, seen from the ankle and from the toes. */
function solesOf(rest, joints) {
  return ['L', 'R'].map((s) => { const foot = jointOf(`foot${s}`), toe = jointOf(`toe${s}`), a = rest[joints[foot]], b = rest[joints[toe]]; return { foot, toe, heel: turned(back(a.turn), [0, -a.at[1], -0.05]), ball: turned(back(b.turn), [0, -b.at[1], 0]) }; });
}

/** How far a walk goes in one round, and from when to when each foot stands. Shares of the round; the end may lie beyond 1. */
function stepsOf(frames, soles) {
  const n = frames.length - 1, travel = frames[n].hips[2] - frames[0].hips[2], stands = {};
  soles.forEach(({ foot, toe, heel, ball }, side) => {
    const point = (k, joint, off) => { const turn = Math.floor(k / n), { at, turn: q } = frames[k - turn * n].at[joint], p = add(at, turned(q, off)); return [p[0], p[1], p[2] + turn * travel]; };
    const low = Math.min(...Array.from({ length: n }, (_, k) => Math.min(point(k, foot, heel)[1], point(k, toe, ball)[1])));
    const on = Array.from({ length: n }, (_, k) => [[foot, heel], [toe, ball]].some(([j, off]) => { const a = point(k + n - 1, j, off), b = point(k + n + 1, j, off); return point(k, j, off)[1] - low < 0.045 && Math.hypot(b[0] - a[0], b[2] - a[2]) * FPS / 2 < 0.4; }));
    // The longest run counts.
    let best = [0, 0];
    for (let k = 0; k < n; k++) { if (!on[k] || on[(k + n - 1) % n]) continue; let l = 0; while (l < n && on[(k + l) % n]) l++; if (l > best[1]) best = [k, l]; }
    stands['LR'[side]] = [best[0] / n, (best[0] + best[1]) / n].map((x) => Math.round(x * 1000) / 1000);
  });
  return { travel: Math.round(travel * 1000) / 1000, stands };
}

/** A part of a long motion that ends as it begins. */
function loop(frames, length, idle = frames.map(() => 0)) {
  const lost = [0];
  for (const v of idle) lost.push(lost.at(-1) + v);
  const n = frames.length, seam = 12, far = (a, b) => { let d = 0; for (let j = 0; j < 36; j++) d += (1 - Math.abs(dot(frames[a].turns[j], frames[b].turns[j]))) * (j < 12 ? 3 : 1); return d + 4 * Math.hypot(...frames[a].hips.map((v, k) => v - frames[b].hips[k])); };
  if (n <= length * 1.2) length = n - seam - 4;
  let best = null;
  for (let from = seam; from < n - length * 0.8; from += 3) for (let to = from + Math.floor(length * 0.8); to < Math.min(n - 1, from + length * 1.2); to += 3) { const d = far(from, to) + far(from - seam, to - seam) + far(from - (seam >> 1), to - (seam >> 1)) + (lost[to + 1] - lost[from - seam]) * 0.2; if (!best || d < best.d) best = { d, from, to }; }
  const { from, to } = best ?? { from: seam, to: n - 1 };
  // The last pictures turn into those that come before the first.
  return Array.from({ length: to - from + 1 }, (_, k) => { const own = frames[from + k], left = to - from - k; if (left >= seam) return own; const t = 1 - left / seam, s = t * t * (3 - 2 * t), other = frames[from - left]; return { hips: own.hips.map((v, i) => v + (other.hips[i] - v) * s), turns: own.turns.map((q, j) => between(q, other.turns[j], s)) }; });
}

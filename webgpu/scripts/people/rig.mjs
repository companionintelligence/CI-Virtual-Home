// The skeleton that every figure of the homes has, and what the source calls its joints. Parents come before their children.
const SIDES = [['L', 'left'], ['R', 'right']];
/** Name, parent, joint of the source. */
const middle = [['hips', null, 'Pelvis'], ['spine', 'hips', 'Spine'], ['chest', 'spine', 'Spine1'], ['upper', 'chest', 'Spine2'], ['neck', 'upper', 'Neck'], ['head', 'neck', 'Head'], ['eyeL', 'head', 'LEye'], ['eyeR', 'head', 'REye']];
const arms = SIDES.flatMap(([s]) => [[`shoulder${s}`, 'neck', `${s} Clavicle`], [`arm${s}`, `shoulder${s}`, `${s} UpperArm`], [`fore${s}`, `arm${s}`, `${s} Forearm`], [`hand${s}`, `fore${s}`, `${s} Hand`],
  ...['thumb', 'index', 'middle', 'ring', 'little'].flatMap((f, i) => [[`${f}${s}`, `hand${s}`, `${s} Finger${i}`], [`${f}${s}2`, `${f}${s}`, `${s} Finger${i}1`]])]);
const legs = SIDES.flatMap(([s]) => [[`thigh${s}`, 'spine', `${s} Thigh`], [`shin${s}`, `thigh${s}`, `${s} Calf`], [`foot${s}`, `shin${s}`, `${s} Foot`], [`toe${s}`, `foot${s}`, `${s} Toe0`]]);
export const JOINTS = [...middle, ...arms, ...legs].map(([name, parent, source]) => ({ name, parent, source: `Bip01 ${source}` }));
export const PARENT = JOINTS.map(({ parent }) => JOINTS.findIndex((j) => j.name === parent));
export const jointOf = (name) => JOINTS.findIndex((j) => j.name === name);

/** The face shapes that are kept, each the sum of these of the source. */
export const SHAPES = {
  blinkL: ['AK_09_EyeBlinkLeft'], blinkR: ['AK_10_EyeBlinkRight'], lower: ['AK_11_EyeLookDownLeft', 'AK_12_EyeLookDownRight'], wide: ['AK_21_EyeWideLeft', 'AK_22_EyeWideRight'], squint: ['AK_19_EyeSquintLeft', 'AK_20_EyeSquintRight'],
  frown: ['AK_01_BrowDownLeft', 'AK_02_BrowDownRight'], raise: ['AK_04_BrowOuterUpLeft', 'AK_05_BrowOuterUpRight'], worry: ['AK_03_BrowInnerUp'], smile: ['AK_44_MouthSmileLeft', 'AK_45_MouthSmileRight'], cheek: ['AK_07_CheekSquintLeft', 'AK_08_CheekSquintRight'],
  press: ['AK_36_MouthPressLeft', 'AK_37_MouthPressRight'], jaw: ['AK_25_JawOpen'], PP: ['AA_VI_01_PP'], FF: ['AA_VI_02_FF'], DD: ['AA_VI_04_DD'], CH: ['AA_VI_06_CH'], SS: ['AA_VI_07_SS'], aa: ['AA_VI_10_aa'], E: ['AA_VI_11_E'], O: ['AA_VI_13_O'], U: ['AA_VI_14_U'],
};

// ---- turns, as x y z w ----
export const times = ([ax, ay, az, aw], [bx, by, bz, bw]) => [aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz];
export const back = ([x, y, z, w]) => [-x, -y, -z, w];
export const turned = (q, [x, y, z]) => times(times(q, [x, y, z, 0]), back(q)).slice(0, 3);
export const add = (a, b) => a.map((v, i) => v + b[i]);
export const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };

/** The nodes of a source file by name, each with its parent. */
export function nodesOf({ nodes }) {
  const byName = new Map(nodes.map((n, i) => [n.name, i])), parents = new Map(nodes.flatMap((n, i) => (n.children ?? []).map((c) => [c, i])));
  return { byName, parents, nodes };
}
/** Where every node of a source stands: `pose` maps a node to its own turn and place, where they are not those of the file. */
export function standing({ nodes, parents }, pose = new Map()) {
  const out = [], of = (i) => {
    if (out[i]) return out[i];
    const { translation: t = [0, 0, 0], rotation: r = [0, 0, 0, 1] } = { ...nodes[i], ...pose.get(i) }, up = parents.has(i) ? of(parents.get(i)) : { at: [0, 0, 0], turn: [0, 0, 0, 1] };
    return (out[i] = { at: add(up.at, turned(up.turn, t)), turn: times(up.turn, r) });
  };
  nodes.forEach((_, i) => of(i));
  return out;
}

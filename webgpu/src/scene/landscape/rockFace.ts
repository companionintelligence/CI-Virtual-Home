import { ClampToEdgeWrapping, DataTexture, FloatType, NearestFilter, RepeatWrapping, RGBAFormat, type Node } from 'three/webgpu';
import { exp, float, floor, Fn, max, min, mix, select, smoothstep, texture, uv, vec2, vec4 } from 'three/tsl';
import { fbm, noise, rand, wrap, type F, type V2, type V4 } from '../../rendering/materials/patterns/noise';
import { seeded } from '../noise';
import type { Made } from './country';

export type Rock = Made['rock'];
/** Metres that the picture of a rock's wall covers, along it and up it. */
export const FACE = [256, 192] as const;
type Span = readonly [from: number, to: number];

/** How a rock is built, as its walls show it. Lengths are in metres. */
interface Build {
  /** Thick beds that stand as one, thin ones that lie in packs between them, and how high such a pack is. */ thick: Span; thin: Span; pack: Span;
  /** Shares of the seams between two thick beds that are no more than a parting, and that are a few thin beds; the rest are whole packs. */ seams: readonly [parting: number, few: number];
  /** How far hard thin beds stand out before the thick ones, and soft ones lie back. */ out: Span; back: Span;
  /** From one joint through the whole wall to the next, how far the pillars between them stand before each other, by how much each is turned, and how round it is. */ pillar: number; apart: number; turned: number; round: number;
  /** From joint to joint within a thick bed and a thin one, and how far their blocks stand apart. */ blocks: readonly [thick: number, thin: number]; steps: number;
  /** Share of thick beds from which a slab has broken off under an arch, and how deep. */ scars: number; scar: number;
  /** How rough it is, in large and small. */ rough: readonly [number, number];
  /** How strongly water and what grows in it has stained it. */ stain: number;
  /** Tones of thick beds, of hard thin ones and of soft ones, 0 dark to 1 pale, and how far they stray. */ tones: readonly [thick: number, hard: number, soft: number]; strays: number;
}
export const BUILDS: Readonly<Record<Rock, Build>> = {
  sandstone: { thick: [12, 48], thin: [0.5, 2.1], pack: [4, 12], seams: [0.35, 0.3], out: [0.3, 1.5], back: [0.7, 2], pillar: 21, apart: 3.4, turned: 2.6, round: 1.5, blocks: [8, 2.7], steps: 0.8, scars: 0.2, scar: 2.2, rough: [0.75, 0.16], stain: 1, tones: [0.6, 0.78, 0.22], strays: 0.2 },
  limestone: { thick: [6, 17], thin: [0.35, 1.4], pack: [2, 7], seams: [0.35, 0.35], out: [0.2, 0.9], back: [0.5, 1.3], pillar: 17, apart: 2.6, turned: 2.2, round: 0.7, blocks: [4.6, 1.9], steps: 0.7, scars: 0.3, scar: 1, rough: [0.7, 0.2], stain: 0.7, tones: [0.66, 0.74, 0.34], strays: 0.2 },
  granite: { thick: [28, 64], thin: [2, 5], pack: [4, 8], seams: [0.7, 0.2], out: [0.2, 1.4], back: [0.4, 1], pillar: 15, apart: 4.4, turned: 5.2, round: 0.5, blocks: [6.5, 4], steps: 1.8, scars: 0.5, scar: 1.8, rough: [1.6, 0.3], stain: 0.6, tones: [0.56, 0.6, 0.4], strays: 0.3 },
  slate: { thick: [5, 14], thin: [0.25, 1.1], pack: [5, 16], seams: [0.1, 0.3], out: [0.2, 1.1], back: [0.3, 1.2], pillar: 11, apart: 2.4, turned: 3.4, round: 0.2, blocks: [3.4, 1.6], steps: 1, scars: 0.2, scar: 0.9, rough: [0.9, 0.24], stain: 0.4, tones: [0.5, 0.62, 0.36], strays: 0.26 },
  basalt: { thick: [15, 30], thin: [0.8, 2.4], pack: [3, 7], seams: [0.2, 0.4], out: [0.2, 0.8], back: [0.8, 2.2], pillar: 6.5, apart: 1.7, turned: 1.6, round: 0.6, blocks: [1.7, 2.6], steps: 0.6, scars: 0.2, scar: 1, rough: [0.5, 0.2], stain: 0.3, tones: [0.52, 0.5, 0.3], strays: 0.16 },
};

/** Rows of the table of beds: one for about every twenty centimetres of the wall. */
const LINES = 1024;
/** Metres over which the upper edge of a bed is worn round, and height of a parting between two. */
const WORN = 0.7, PARTING = 0.45;

/** The beds of a wall from its foot to its top, repeating there. Per row: metres it stands out, tone, 1 in a thick bed, number of the bed; metres to its upper edge and its lower one, joint to joint. */
function bedsOf(rock: Rock): Float32Array {
  const b = BUILDS[rock], random = seeded(61), of = ([from, to]: Span): number => from + (to - from) * random(), beds: { tall: number; out: number; tone: number; thick: boolean; joint: number }[] = [], stray = (): number => (random() - 0.5) * 2 * b.strays;
  for (let y = 0; y < FACE[1];) {
    const tall = of(b.thick);
    beds.push({ tall, out: (random() - 0.5) * 1.2, tone: b.tones[0] + stray() * 0.7, thick: true, joint: b.blocks[0] * (0.75 + random() * 0.6) });
    y += tall;
    const seam = random(), high = seam < b.seams[0] ? PARTING : seam < b.seams[0] + b.seams[1] ? of(b.pack) * 0.3 : of(b.pack);
    for (let left = high, hard = high > PARTING && random() < 0.5; left > 0; hard = !hard) { const thin = high > PARTING ? of(b.thin) * (hard ? 1 : 1.25) : PARTING; beds.push({ tall: thin, out: hard ? of(b.out) : -of(b.back), tone: b.tones[hard ? 1 : 2] + stray(), thick: false, joint: b.blocks[1] * (0.7 + random() * 0.9) }); left -= thin; y += thin; }
  }
  // The last bed ends where the picture comes round.
  const all = beds.reduce((sum, { tall }) => sum + tall, 0), fit = FACE[1] / all, rows = new Float32Array(LINES * 8);
  let k = 0, foot = 0;
  for (let i = 0; i < LINES; i++) {
    const y = (i + 0.5) / LINES * FACE[1];
    while (k + 1 < beds.length && y > foot + beds[k]!.tall * fit) { foot += beds[k]!.tall * fit; k++; }
    const { tall, out, tone, thick, joint } = beds[k]!, up = foot + tall * fit - y;
    rows.set([out, tone, thick ? 1 : 0, k], i * 4);
    rows.set([up, y - foot, joint, tall * fit], (LINES + i) * 4);
  }
  return rows;
}

/** A row of joints: `u` runs 0 to 1 along the picture, `count` pieces lie on it. Gives metres to the nearest joint, the place between two from -1 to 1, and two random numbers of the piece. */
const jointed = Fn(([u, count, salt]: [F, F, F]) => {
  const q = u.mul(count).toVar(), i = floor(q).toVar(), edge = (n: Node): F => (n as F).add(rand(vec2(wrap(n as F, count), 1) as unknown as V2, salt).x.sub(0.5).mul(0.78)) as unknown as F;
  const lo = edge(i).toVar(), hi = edge(i.add(1)).toVar(), cell = select(q.lessThan(lo), i.sub(1), select(q.greaterThan(hi), i.add(1), i)).toVar(), from = edge(cell).toVar(), to = edge(cell.add(1)).toVar(), own = rand(vec2(wrap(cell as unknown as F, count), 2) as unknown as V2, salt);
  return vec4(min(q.sub(from), to.sub(q)).div(count).mul(FACE[0]), q.sub(from).div(to.sub(from)).mul(2).sub(1), own.x, own.y);
}).setLayout({ name: 'jointed', type: 'vec4', inputs: [{ name: 'u', type: 'float' }, { name: 'count', type: 'float' }, { name: 'salt', type: 'float' }] }) as unknown as (u: Node, count: Node | number, salt: Node | number) => V4;

/** Cells of the arches along the picture and up it, and metres around a joint in which the rock is broken away: through the wall, and in one bed. */
const ARCHES = [6, 5] as const, CLEFT = { wide: 0.75, deep: 2.6 }, CRACK = { wide: 0.28, deep: 0.8 };
/** Metres that stains run down from an edge, at least and at most. */
const RUNS = [7, 46] as const;

/** A wall of rock: red is how far it stands out in metres, green its tone from 0 dark to 1 pale, blue how stained it is and alpha 1 in thick beds. The second is what has to be freed again. */
export function rockFace(rock: Rock): { node: Node<'vec4'>; free(): void } {
  const b = BUILDS[rock], table = new DataTexture(bedsOf(rock), LINES, 2, RGBAFormat, FloatType), across = (metres: number): number => Math.max(1, Math.round(FACE[0] / metres)), up = (metres: number): number => Math.max(1, Math.round(FACE[1] / metres)), cells = (x: number, y: number): V2 => vec2(across(x), up(y)) as unknown as V2;
  table.name = 'rock.beds'; table.minFilter = table.magFilter = NearestFilter; table.wrapS = RepeatWrapping; table.wrapT = ClampToEdgeWrapping; table.needsUpdate = true;
  const node = Fn(() => {
    const at = uv().toVar() as unknown as V2, bent = fbm(at, cells(64, 70), 3, 3).toVar();
    // Beds swell and thin out a little, and joints are not drawn with a ruler.
    const v = at.y.add(noise(at, cells(70, 96), 5).mul(1.5 / FACE[1])).add(noise(at, cells(11, 13), 7).mul(0.16 / FACE[1])).toVar(), row = texture(table, vec2(v, 0.25)).toVar(), more = texture(table, vec2(v, 0.75)).toVar(), thick = row.z.toVar(), bed = row.w.toVar();
    const u = at.x.add(noise(at, cells(90, 21), 9).mul(0.8 / FACE[0])).add(noise(at, cells(9, 5), 11).mul(0.14 / FACE[0])).toVar() as unknown as F;
    const wall = jointed(u, across(b.pillar), 13).toVar(), own = jointed(u, floor(float(FACE[0]).div(more.z)).toVar(), bed.add(20)).toVar(), half = jointed(u, floor(float(FACE[0]).div(more.z.mul(0.37))).toVar(), bed.add(70)).toVar();
    const place = wall.y, stands = wall.z.sub(0.5).mul(b.apart).add(place.mul(wall.w.sub(0.5)).mul(b.turned)).add(place.mul(place).oneMinus().mul(b.round)).toVar();
    // Thin beds run out into the wall here and there, and not every joint is as deep as the next, nor runs through all of a bed.
    const goes = mix(smoothstep(-0.04, 0.46, noise(at, cells(38, 24), 15).add(noise(at, cells(11, 24), 16).mul(0.5))), float(1), thick).toVar(), deep = noise(at, cells(19, 170), 17).mul(0.62).add(0.62).clamp(0.12, 1.2);
    const opened = smoothstep(0.25, 0.6, own.w.add(bent.mul(0.5))).toVar(), block = own.z.sub(0.5).mul(b.steps).add(own.y.mul(own.w.sub(0.5)).mul(b.steps * 0.9)).add(half.z.sub(0.5).mul(b.steps * 0.35));
    const cleft = exp(wall.x.div(CLEFT.wide).negate()).mul(CLEFT.deep).mul(deep).add(exp(own.x.div(CRACK.wide).negate()).mul(CRACK.deep).mul(opened)).add(exp(half.x.div(0.16).negate()).mul(0.22).mul(thick.oneMinus()));
    // Under an arch a slab has come off: a sharp edge above, and it runs out below.
    const cell = at.mul(vec2(...ARCHES)).toVar(), home = floor(cell).toVar(), luck = rand(home as unknown as V2, 31).toVar(), form = rand(home as unknown as V2, 37).toVar(), wide = luck.y.mul(luck.y).mul(0.2).add(0.2), tall = form.x.mul(0.2).add(0.16);
    const from = cell.sub(home).sub(vec2(form.y.mul(0.3).add(0.35), float(0.52))).add(vec2(noise(at, cells(13, 9), 33), noise(at, cells(12, 7), 34)).mul(0.1)).add(vec2(noise(at, cells(3.4, 3), 35), noise(at, cells(3.1, 2.6), 36)).mul(0.02)).toVar(), high = from.y.div(tall).clamp(0, 1), under = smoothstep(-0.42, 0, from.y), side = wide.mul(high.mul(high).oneMinus().max(0).sqrt()).sub(from.x.abs()).toVar();
    const scar = smoothstep(0, mix(float(0.12), float(0.016), high), side).mul(under).mul(smoothstep(0, 0.02, float(tall).sub(from.y))).mul(luck.x.lessThan(b.scars).select(float(1), float(0))).mul(thick).toVar();
    const rough = fbm(at, cells(9, 7), 4, 41).mul(b.rough[0]).add(fbm(at, cells(1.6, 1.3), 3, 43).mul(b.rough[1])).toVar();
    // Where a thin bed has run out the wall goes on as if there were none: neither its tone nor its edge may be left, or from afar a dark line would follow the whole wall as on a map.
    const shows = mix(goes.mul(goes).mul(0.8), float(1), thick), edged = smoothstep(-0.12, 0.34, noise(at, cells(31, 60), 19).add(noise(at, cells(8, 40), 21).mul(0.4))).mul(0.85).add(0.15).mul(mix(goes, float(1), thick));
    const worn = float(WORN).sub(more.x).max(0).div(WORN).toVar(), out = row.x.mul(goes).add(stands.mul(mix(float(0.7), float(1), thick))).add(block).add(rough).sub(cleft).sub(scar.mul(b.scar)).sub(worn.mul(worn).mul(0.45).mul(edged)).toVar();
    // Water runs from the edges down: broad curtains of it, each of many fine threads.
    const curtain = smoothstep(-0.26, 0.3, noise(at, cells(17, 150), 51).add(noise(at, cells(5.5, 90), 53).mul(0.5))).toVar(), thread = noise(at, cells(2.3, 70), 55).mul(0.75).add(noise(at, cells(0.8, 34), 57).mul(0.45)).add(0.58).clamp(0, 1), length = mix(float(RUNS[0]), float(RUNS[1]), noise(at, cells(12, 200), 59).mul(0.5).add(0.5).clamp(0, 1));
    const wet = curtain.mul(thread).mul(smoothstep(length, length.mul(0.15), more.x)).mul(mix(float(0.35), float(1), thick)).mul(scar.mul(0.8).oneMinus()), damp = exp(wall.x.div(1.5).negate()).mul(0.4).mul(thread);
    const tone = mix(float(b.tones[0]), row.y, shows).add(wall.z.sub(0.5).mul(b.strays * 0.9)).add(own.z.sub(0.5).mul(b.strays * 0.5)).add(bent.mul(b.strays * 0.9)).add(fbm(at, cells(26, 5), 3, 61).mul(b.strays * 0.6)).add(rough.mul(0.05)).add(scar.mul(0.16));
    return vec4(out, tone.clamp(0, 1), max(wet, damp).mul(b.stain).clamp(0, 1), thick);
  })() as unknown as Node<'vec4'>;
  return { node, free: () => { table.dispose(); } };
}

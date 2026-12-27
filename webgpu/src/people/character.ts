import { Color, LinearSRGBColorSpace } from 'three/webgpu';

/** The four colors of a companion's light, from the body of the ball to its middle. */
export interface OrbColors { deep: Color; mid: Color; bright: Color; hot: Color }
/** The little figure a companion flies when it is pleased. */
export type Flourish = 'loop' | 'nod' | 'spiral' | 'sway';
/** What makes one companion's light move unlike another's. */
export interface Habits {
  /** How quickly everything about it goes, 1 for the usual. */ tempo: number;
  /** Metres it bobs up and down. */ bob: number;
  /** How far it leans out of its way toward things it passes, 0 to 1. */ curious: number;
  /** Which way its sparks run around it, in radians. */ tilt: number;
  /** Where its pattern begins, so that no two show the same. */ seed: number;
  flourish: Flourish;
}
export interface Character { name: string; /** Degrees around the wheel of colors. */ hue: number; colors: OrbColors; habits: Habits }

/** The color of each companion's light. Many have the color of the thing they are named after; one that got another name has kept its color: 25 is red, 85 yellow, 145 green, 205 the blue of ice, 255 blue, 300 violet, 345 pink. */
const HUES: Record<string, number> = {
  Acorn: 88, Aspen: 112, Backstroke: 40, Ballast: 104, Barley: 92, Basil: 145, Baton: 122, Belfry: 62, Biscotti: 78, Biscuit: 74, Bobbin: 345, Bramble: 318, Canopy: 58, Castor: 76, Clover: 142, Crumpet: 82, Dahlia: 352, Dugout: 132, Dumpling: 95, Elbow: 38, Ember: 32, Fern: 150, Footnote: 12,
  Fret: 316, Gadget: 225, Gantry: 210, Gingersnap: 54, Hazel: 90, Hyphen: 98, Jumpseat: 46, Juniper: 192, Landmark: 66, Lathe: 60, Legend: 88, Linnet: 14, Lupin: 292, Mallow: 335, Maple: 36, Margin: 10, Marigold: 72, Marmalade: 56, Mitten: 124, Moraine: 70, Mudguard: 128, Nettle: 138,
  Nibs: 268, Parsley: 146, Pebble: 222, Pennant: 20, Pippin: 118, Poppy: 24, Proviso: 28, Quill: 262, Quorum: 230, Rafter: 80, Retort: 78, Rivet: 240, Rosemary: 178, Rowan: 22, Smudge: 44, Soapbox: 30, Sparrow: 236, Sparrowhawk: 248, Spoilsport: 356, Sprocket: 200, Squeegee: 42, Strop: 50,
  Syllable: 34, Tally: 170, Tansy: 102, Thimble: 252, Thyme: 160, Tilly: 330, Truffle: 306, Tuppence: 64, Willow: 134, Witness: 100,
};
/** Degrees that lie between two companions of one household at least: a visitor tells them apart by their color. */
const APART = 48;
const FLOURISHES: readonly Flourish[] = ['loop', 'nod', 'spiral', 'sway'];

/** A number from 0 to 1 that belongs to a name. */
const drawn = (name: string, which: number): number => {
  let h = 2166136261 ^ which * 7919;
  for (const letter of name) h = Math.imul(h ^ letter.codePointAt(0)!, 16777619);
  h = Math.imul(h ^ h >>> 15, 2246822507);
  return ((h ^ h >>> 13) >>> 0) / 4294967296;
};

/** A color by how light it is, how strong and of which hue, as eyes compare them (OKLCH). What no screen can show is made paler until one can. */
function perceived(light: number, strong: number, hue: number): Color {
  for (let c = strong; ; c *= 0.94) {
    const a = c * Math.cos(hue * Math.PI / 180), b = c * Math.sin(hue * Math.PI / 180), l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s] as const;
    if (c < 0.004 || rgb.every((v) => v >= -0.0005 && v <= 1.0005)) return new Color().setRGB(...rgb.map((v) => Math.min(1, Math.max(0, v))) as [number, number, number], LinearSRGBColorSpace);
  }
}
/** The picture's film makes strong colors paler. These are sent in stronger by as much. */
const rich = (color: Color): Color => { const gray = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b, [r, g, b] = color.toArray().map((c) => Math.max(0, gray + (c - gray) * 1.35)) as [number, number, number]; return color.setRGB(r, g, b, LinearSRGBColorSpace); };
export const colorsOf = (hue: number): OrbColors => ({ deep: rich(perceived(0.44, 0.2, hue)), mid: rich(perceived(0.66, 0.24, hue)), bright: rich(perceived(0.82, 0.2, hue)), hot: perceived(0.97, 0.045, hue) });

const apart = (a: number, b: number): number => Math.abs((a - b + 540) % 360 - 180);

/** The companions of one household. The first keeps the color of its name; a later one that would look the same moves on around the wheel. */
export function charactersOf(names: readonly string[]): Character[] {
  const taken: number[] = [];
  return names.map((name) => {
    const own = HUES[name] ?? Math.round(drawn(name, 1) * 360);
    let hue = own;
    // To the nearer free side, a few degrees at a time.
    for (let step = 1; taken.some((t) => apart(t, hue) < APART) && step < 60; step++) hue = (own + (step % 2 ? 1 : -1) * Math.ceil(step / 2) * 6 + 360) % 360;
    taken.push(hue);
    return {
      name, hue, colors: colorsOf(hue),
      habits: { tempo: 0.86 + drawn(name, 2) * 0.32, bob: 0.009 + drawn(name, 3) * 0.011, curious: drawn(name, 4), tilt: drawn(name, 5) * Math.PI * 2, seed: drawn(name, 6) * 40, flourish: FLOURISHES[Math.floor(drawn(name, 7) * FLOURISHES.length)]! },
    };
  });
}

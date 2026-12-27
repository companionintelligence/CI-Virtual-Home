import type { Made } from './country';

/** How the surface of a country looks, as `countryNodes.ts` paints it. Every value that decides about that has its name here. Colors are the share of light that comes back, lengths are metres, steepness is metres down for each metre out. Two values in a row are where something begins and where it is complete, noise runs from about -0.5 to 0.5. */

/** How steep the ground has to be for bare rock to come out, in a canyon, where rock is hard and where it is soft; how far swells of 31 and 8 metres shift that, the ribs that worn rock has, and the two patterns that tear its edge. */
export const BARE = { canyon: 0.72, hard: 0.74, soft: 0.82, swells: [0.16, 0.12], ribs: [0.22, 0.14], torn: [0.13, 0.08] } as const;
/** Nobody builds among crags: how much steeper than elsewhere land close to a home has to be for rock to show, over which metres from it that ends, by how much where the finely modeled ground of the home begins, up to which share of the rows of the land, and how much the tones of a rock tear its edge. */
export const TAMED = { steeper: 0.13, home: [70, 260], none: 0.5, rim: 0.05, torn: 0.2 } as const;
/** Metres that the large and the small ribs of worn rock stand out, about, on slopes of rock up to a steepness, and how much light is lost in the grooves of each. */
export const RIBS = { high: [7, 2.4], steep: [2.6, 1.3], dark: [0.5, 0.4] } as const;
/** The dark streaks that water leaves on worn rock: what light is left of its color in them, from which value of their pattern to which they show, and over which metres from the viewer they fade. */
export const RUNS = { color: [0.68, 0.66, 0.63], shows: [-0.1, 0.34], to: [900, 2600] } as const;
/** Ledges with grass on worn rock: metres that one is long and high, from which value of their pattern to which they show, how much steeper than the first rock a wall may be to have some, and over which height above the home they end in high mountains. */
export const LEDGES = { long: 26, high: 6.5, shows: [0.14, 0.2], steeper: [0.75, 0.2], to: [900, 500] } as const;
/** Rubble under walls: how much less steep than the first rock it lies, how hollow, over which height above the home it begins in high mountains, how much of it there is in a canyon and elsewhere, from which value of its pattern to which it breaks through turf and how much the patterns tear that, how pale its stones are beside the rock in a canyon and elsewhere, and how much of what grows there stands on through it. */
export const RUBBLE = { less: [0.34, 0.14], hollow: [-0.02, 0.05], high: [150, 520], share: { canyon: 0.86, elsewhere: 0.55 }, shows: [0.42, 0.6], torn: [0.34, 0.26], pale: { canyon: 0.02, elsewhere: 0.24 }, kept: 0.8 } as const;
/** Blocks that have come down on it: how many lie where it is least steep and how many more where it is most, how much less steep than the first rock that is, and their tone, in a canyon and elsewhere. */
export const BLOCKS = { share: [0.06, 0.34], less: [0.3, -0.05], tone: { canyon: 0.34, elsewhere: 0.42 } } as const;
/** The furrows that rain leaves in rubble: metres that one is deep, about, how much the large and the small pattern have in it, and how much light is lost in them. */
export const FURROWS = { deep: 1.1, of: [1.6, 0.7], dark: 0.24 } as const;
/** As how much of itself a face shows, 0 from its edge to 1, between which such fine relief comes in. */
export const EDGEWISE = [0.2, 0.5] as const;

/** Dry country: what rain has washed out of its earth, the two tones of its low shrubs, the least of the ground that those cover and how much more where they stand densest, on which slopes and from how far off they are painted. */
export const DESERT = { washed: [1.12, 0.9, 0.72], sage: [[0.098, 0.096, 0.05], [0.185, 0.17, 0.098]], covers: [0.05, 0.3], steep: [0.9, 0.5], far: [14, 46] } as const;
/** Open land that nobody plows: what turns the grass of the lot into bracken and straw and into grass that stands long, and how much its color changes from patch to patch, large and small. */
export const WILD = { straw: [1.06, 0.93, 0.74], long: [0.6, 0.72, 0.52], patches: [0.3, 0.22] } as const;
/** Grass over the last trees, short and yellow or green, and over which height above the home it takes over. */
export const ALPINE = { yellow: [0.15, 0.142, 0.056], green: [0.092, 0.108, 0.038], from: [260, 620] } as const;
/** Tufts of grass close by: what each has of the color of the ground, in its shade and in the light, how many there are, on which slopes, and metres from the viewer over which they come and go. */
export const TUFTS = { tones: [[0.55, 0.64, 0.5], [1.12, 1.08, 0.95]], share: 0.6, steep: [0.75, 0.3], from: [20, 60], to: [140, 60] } as const;
/** Shrubs at the edge of woods and out on wild land: from which density of a wood on, from which value of their pattern, how many there are of both, and over which height above the home they end in high mountains. */
export const SCRUB = { woods: [0.03, 0.26], open: [0.1, 0.45], share: [0.8, 0.55], to: [620, 380] } as const;
/** Metres from the viewer over which shrubs come in that are painted on the ground: from close by one would see that they are flat. */
export const SHRUBS = [55, 170] as const;
/** What stands on the ground one by one, painted with `grow`: metres of the pattern, how it is turned, how much its relief turns the light and how dark it is at its foot. */
export const GROWN = {
  sage: { size: 1.9, turn: 0.4, relief: 0.5, depth: 0.5 }, tufts: { size: 0.46, turn: 1.1, relief: 0.25, depth: 0.3 }, scrub: { size: 2.3, turn: 0.35, relief: 0.5, depth: 0.7 }, gardens: { size: 3.4, turn: 0.9, relief: 0.5, depth: 0.7 },
  townTrees: { size: 6.2, turn: 0.5, relief: 0.5, depth: 0.7 }, blocks: { size: 3.1, turn: 1.9, relief: 1, depth: 0.6 }, junipers: { size: 5.2, turn: 0.2, relief: 0.8, depth: 0.8 },
} as const;

/** Land that is farmed: how steep it may be, over which height above the home that ends in high mountains, and from which share of it a hedge or a tree is there as a whole. */
export const FARMED = { steep: [0.52, 0.34], to: [330, 170], whole: [0.42, 0.5] } as const;
/** What grows on a field, and how strongly the swaths of a mower (below 0) or the wheels of a sprayer (above 0) show in it. */
export const CROPS = {
  grazed: [0.06, 0.106, 0.021, 0], meadow: [0.083, 0.13, 0.029, 0], dry: [0.118, 0.139, 0.042, 0], mown: [0.15, 0.17, 0.058, -0.07], grain: [0.288, 0.226, 0.094, 0.17], stubble: [0.262, 0.214, 0.122, -0.045], plowed: [0.128, 0.09, 0.06, -0.05], roots: [0.044, 0.086, 0.019, 0.14],
  /** Bare ground between vines, and the grass under fruit trees. */ soil: [0.235, 0.172, 0.112, 0], orchard: [0.098, 0.13, 0.038, 0],
} as const satisfies Record<string, readonly [number, number, number, number]>;
/** The leaves of vines and fruit trees, two tones of them. */
export const PLANTED = [[0.062, 0.105, 0.022], [0.115, 0.14, 0.034]] as const;
/** Metres from one swath of a mower to the next, between the wheels of a sprayer and between rows of vines, each with the share of that which is dark; metres between the trees of an orchard, how wide a crown is as a share of them, and how much of the ground they cover seen from far off. */
export const ROWS = { swaths: [6.4, 0.5], wheels: [24, 0.06], vines: [2.3, 0.46], trees: 6.5, crowns: [0.42, 0.3], cover: 0.4 } as const;
/** How the color of a field changes: with the swells of the land, by patches and from one field to the next, over the least it has; and how much darker it is where the ground lies hollow and wet than out on a dry knoll. */
export const SHADES = { swells: 0.13, patches: 0.15, fields: 0.26, least: 0.9, hollow: [-0.05, 0.06], wet: 0.24, dry: 1.1 } as const;
/** What farmers there have on their fields, with the share of all fields up to which it is that. */
export const SOWN: Readonly<Record<Exclude<Made['fields'], 'none'>, readonly (readonly [keyof typeof CROPS, number])[]>> = {
  hedged: [['grazed', 0.24], ['meadow', 0.46], ['dry', 0.6], ['mown', 0.74], ['grain', 0.85], ['stubble', 0.91], ['plowed', 0.95], ['roots', 1]],
  pasture: [['grazed', 0.36], ['meadow', 0.66], ['dry', 0.82], ['mown', 1]],
  open: [['meadow', 0.14], ['dry', 0.22], ['mown', 0.32], ['grain', 0.6], ['stubble', 0.76], ['plowed', 0.86], ['roots', 1]],
  vines: [['soil', 0.72], ['orchard', 1]], orchard: [['orchard', 0.86], ['grazed', 1]],
};
/** Metres from the home within which nobody plows, and the shares above between which the fields there have what they have. */
export const NEAR_HOME = 60, BESIDE_HOME: Readonly<Record<Exclude<Made['fields'], 'none'>, readonly [number, number]>> = { hedged: [0.25, 0.6], pasture: [0.3, 0.82], open: [0, 0.22], vines: [0, 1], orchard: [0, 1] };
/** Leaves of a hedge, stones of a wall and the rough grass beside them; how dark a hedge is at its foot, and how much of the sun gets through it; metres from the home over which hedges begin to stand up, and metres that a look over the ground falls on each metre for them to do so, since along the ground there is nothing to paint them on. Up to `sure` metres it has to fall more, and what is painted reaches back no farther than so many metres and that share of the way to the viewer: the ground bends on its way there. What runs along with the way is looked up where the look is so many metres `tall` over the ground, higher than a hedge as a rule; what crosses it up to so many times as far, for its trees; and it is reckoned to cross it by so much `along` at least. How far a hedge has to run across the way, 0 along it to 1, for its trees to be drawn, since along it they would be cut; how soon a knoll falls away under a look, by how far it stands out; and how dark leaves are at least, and how much their tones add. */
export const BORDERS = { leaf: [0.04, 0.066, 0.015], leaves: [0.082, 0.112, 0.029], stone: [0.29, 0.275, 0.24], verge: [0.092, 0.108, 0.036], width: 1.9, foot: 0.22, through: 0.16, from: [85, 135], flat: [0.02, 0.075], sure: 280, reach: [5, 0.09], along: 0.03, tall: 2.6, reaches: 15, beside: [0.26, 0.4], bends: 22, tones: [0.62, 0.55] } as const;
/** Half the width and the height of the smallest and the largest tree in a hedge, in metres, where along that the middle of its crown is and how far it reaches from there, and how much light it has at its foot, how much more at its top, and between which heights in it that grows. */
export const TREES = { wide: [2.3, 4.7], tall: [5.5, 12.5], middle: 0.6, half: 0.42, lit: [-1.1, 0.5], light: [0.36, 0.7] } as const;

/** Woods: from which density on they are there, and how far patches of 23 and 6 metres shift that; how much of a stand is conifers by the swells of the land, by patches and for each metre up in high mountains, and how much at most there and elsewhere. */
export const WOODED = { shows: [0.18, 0.46], patches: [0.12, 0.1], needles: { from: [-0.12, 0.22], patch: 0.35, up: 0.0016, high: 0.9, low: 0.6 } } as const;
/** How much trees that nobody planted add to far woods: in hollows between so deep and so deep, and in groups out in the open, from which value of their pattern on; and over which height above the home they end, in high mountains and elsewhere. */
export const COPSES = { hollow: [0.012, 0.05], gully: 0.4, open: 0.36, groups: [0.12, 0.42], to: { high: [700, 380], low: [900, 500] } } as const;
/** Metres that the edge of a far wood strays, how much steeper than bare rock begins to show the ground is where trees grow thin and where the last of them hold on, and how far that differs from one place to the next. */
export const GROVES = { strays: 60, steep: [0.02, 0.3], tongues: [0.3, 0.3] } as const;
/** Junipers in dry country: from which density of a wood on, and how many at most. */
export const JUNIPERS = { woods: [0.08, 0.6], share: 0.42 } as const;
/** The floor of a wood under trees that stand there one by one: dead leaves and what grows between them, how much of the shrubs shows, and how much of the sky the crowns hide from it. */
export const FLOOR = { litter: [0.088, 0.065, 0.038], green: [0.058, 0.082, 0.027], shrubs: 0.7, closed: 0.34 } as const;

/** Snow that never melts: its color; metres that mountains rise over which it keeps to its line only roughly, less where hills are lower; how far up and down that line strays with the swells of the land, with drifts, for each of its `hollow`, and toward the sun; over which metres about it snow closes; how much the relief of a wall counts against its slope as a whole, how steep it is where none stays and where all does, and how much of what grows shows through. */
export const SNOW = { color: [0.86, 0.88, 0.91], rise: 700, strays: { swells: 240, drifts: 110, hollow: 900, sunward: 190 }, closes: [-90, 170], ledges: 0.62, sheer: 1.6, gentle: 0.9, stands: 0.86 } as const;

/** Around a house in dry country lie sand and trodden earth, elsewhere mown grass and beds. How much of its own color a meadow gives up where it is mown, and where it is dug, and metres of what tears the edge of a bed; and how many shrubs there are, in dry country and elsewhere. */
export const YARDS = { sand: [0.4, 0.265, 0.165], earth: [0.3, 0.2, 0.125], mown: [0.095, 0.135, 0.036], soil: [0.17, 0.135, 0.088], even: 0.62, bare: 0.72, torn: 1.3, shrubs: { dry: 0.12, elsewhere: 0.34 } } as const;
/** Metres from the home over which the painted part of a town begins, behind the last street that has houses, and ends; and between which shares of the hill's height, below the home. */
export const TOWN_FROM = [415, 470] as const, TOWN_TO = [1900, 2500] as const, TOWN_BELOW = [0.24, 0.44] as const;
/** The lots of that town, each of which may have a lamp: metres, the share of them above which it has one, and metres of its pool as shares of a lot. */
export const TOWN_LAMPS = { lot: [13.7, 19.3], above: [0.8, 0.86], pool: [0.24, 0.1] } as const;
/** What roads are made of, and what grows beside them; how far from the road that is, how much of it shows, and how much of a road trees hide. */
export const ROADS = { paved: [0.13, 0.128, 0.125], gravel: [0.232, 0.208, 0.168], dust: [0.33, 0.262, 0.19], verge: [0.112, 0.118, 0.046], sand: [0.27, 0.215, 0.145], beside: [2.8, 0.4], kept: 0.55, hidden: 0.94 } as const;

/** Half the width of a river, and its water, in a canyon and elsewhere. */
export const RIVER = { half: { canyon: 9, elsewhere: 7 }, water: { canyon: [0.055, 0.066, 0.04], elsewhere: [0.022, 0.045, 0.043] } } as const;
/** What a river leaves on its banks, dark and pale, up to which metres from its water, how far that strays in a canyon and elsewhere, on which slopes, and how much of it shows. */
export const BANKS = { gravel: [0.185, 0.17, 0.14], bright: [0.285, 0.265, 0.22], dust: [0.36, 0.3, 0.23], to: [6, 2.5], strays: { canyon: 9, elsewhere: 13 }, steep: [0.35, 0.2], share: 0.8 } as const;
/** The shore of a lake or the sea: its stones, dark and pale, over which height above the water they lie and over which they are wet, how much each color of light loses for a metre of water, and the color of water that is deep. */
export const SHORE = { stones: [[0.27, 0.25, 0.215], [0.4, 0.37, 0.31]], strand: [1.7, 0.7], /** Where grass grows down to the water. */ soft: [0.4, 0.1], damp: [0.35, 0.05], clear: [2.2, 0.9, 1.1], deep: [0.012, 0.03, 0.028] } as const;

import type { SiteItem } from '../../../../assets/spec/index';

declare module '../../../../assets/spec/kit' {
  interface KitOpening {
    /** A window or glass wall of so many sheets side by side, each in one piece from sill to head. A sheet is at most 3.2 m by 9 m. */
    panes?: number;
    /** For a `slider`: a wall of glass whose leaves fold together at its side instead. `open` runs from 0, shut, to 1, all of them stacked (the default). */
    folding?: { leaves?: number; to?: 'left' | 'right' | 'both'; open?: number };
  }
}

/**
 * Parts of buildings and gardens that the filed format has no words for. docs/PARTS.md shows each with a picture and good measures.
 * Those of the garden go into `site`, those of the house into `features`; every field but the first few may be left out.
 */
type At = [x: number, z: number];

/** A way through a garden wall, `at` metres from the wall's first point. */
export interface WallGate {
  at: number; /** Default 1. */ w?: number; /** Default 2.05. */ h?: number;
  /** `door` planks, `iron` bars, `slats` upright and modern, `open` nothing, `window` an opening at `sill` with bars. Default `door`. */ kind?: 'door' | 'iron' | 'slats' | 'open' | 'window';
  /** Default square. `moon` is a full circle that stands on the ground; `w` is its width. */ head?: 'round' | 'segmental' | 'moon';
  /** Its leaf. */ color?: string; /** Degrees the leaf stands open; 0 is shut and nobody gets through. Default 78. */ ajar?: number; /** For a window. */ sill?: number;
}
/** A garden wall as tall as a person or taller, with piers, a coping and ways through it. */
export interface GardenWall { type: 'garden-wall'; path: At[]; /** Default 2.2. */ h?: number; /** Thickness, default 0.33. */ t?: number;
  material?: 'brick' | 'stone' | 'render' | 'concrete' | 'earth'; color?: string; coping?: 'stone' | 'brick' | 'tile' | 'metal' | 'none'; copingColor?: string;
  /** Metres between piers; 0 for none. Default 3.2 for brick and stone, otherwise none. */ piers?: number; gates?: WallGate[] }

/** A glasshouse with fine bars: against a wall (`lean-to`) or on its own (`span`). `rot` 0 turns its glass front, or its door end, south. */
export interface Glasshouse { type: 'glasshouse'; at: At; rot?: number; style?: 'lean-to' | 'span'; /** Along the wall or the ridge, default 6. */ w?: number; /** Default 2.2, or 3 with a ridge. */ d?: number; /** Its highest point, default 2.9. */ h?: number; /** Height of its eave, default 1.75. */ eave?: number;
  /** Its bars, default white. */ color?: string; /** The low wall it stands on; h 0 brings the glass to the ground. */ base?: { h?: number; material?: 'brick' | 'stone' | 'render'; color?: string }; door?: 'left' | 'right' | 'front'; /** `empty` leaves it to furniture from the list of the site. */ inside?: 'pots' | 'bed' | 'empty'; /** How far its panes are steamed up from within, 0 to 1: drops run down them and stand along the sill. */ steam?: number; /** Of a lean-to that stands taller than the wall it leans on: over the height `h` its back is glass too, from `from` to `to` metres along it from its middle, and a lead gutter lies between it and the tiles behind. */ back?: { h: number; from?: number; to?: number } }

/** Fruit trees trained flat along a wall or on wires, `from` on the left as one stands before them. */
export interface Espalier { type: 'espalier'; from: At; to: At; /** Default 2. */ h?: number; tiers?: number; /** `fan` spreads its arms from the foot. */ shape?: 'tiers' | 'fan'; /** Metres between trees, default 2.4. */ apart?: number; /** What it is; `fruit` paints its fruit. */ tree?: 'apple' | 'pear' | 'fig'; fruit?: string; /** 0 young to 1 as old as the house: a trunk like a leg, knuckles, moss. */ old?: number; /** Posts and wires to hold them where there is no wall. */ wires?: boolean }
/** Trees in a row whose crowns are clipped into one hedge on bare trunks. */
export interface Pleached { type: 'pleached'; path: At[]; /** Top of the crown, default 3.4. */ h?: number; /** Bare trunk below it, default 1.9. */ stem?: number; /** Depth of the crown, default 0.7. */ w?: number; apart?: number; color?: string }
/** One clipped shrub. `standard` is a ball on a stem, `cloud` several balls on bare branches. */
export interface Topiary { type: 'topiary'; at: At; shape?: 'ball' | 'cone' | 'cube' | 'column' | 'standard' | 'cloud' | 'beehive'; /** Width, default 0.9. */ w?: number; h?: number; color?: string; rot?: number }
/** Fruit trees on a grid, each on a stake in a ring of mulch. */
export interface Orchard { type: 'orchard'; at: At; w: number; d: number; rot?: number; /** Metres between trees, default 4. */ apart?: number; species?: 'apple' | 'cherry' | 'citrus' | 'olive'; h?: number }
/** Beds for vegetables one above the other, with a flight of steps between them. The lowest is on the +Z side at rot 0. */
export interface TerraceBeds { type: 'terrace-beds'; at: At; rot?: number; w?: number; steps?: number; /** Depth of each, default 1.3. */ deep?: number; /** Height of each above the last, default 0.4. */ rise?: number; material?: 'brick' | 'stone' | 'timber' | 'render' | 'steel'; color?: string; /** Width of the flight; 0 for none. */ stair?: number; crop?: 'vegetables' | 'herbs' | 'flowers' }

type Covering = 'seam' | 'tile' | 'shingle' | 'membrane' | 'glass' | 'planted' | 'slats';
/** A roof on posts: over a door, a terrace, a car, a walk between two buildings. At rot 0 a `mono` roof falls south, and ridges and valleys run along `w`. */
export interface Canopy { type: 'canopy'; at: At; w: number; d: number; rot?: number; /** Clear height under its lowest edge, default 2.5. */ h?: number; roof?: 'flat' | 'mono' | 'gable' | 'butterfly'; /** Degrees, default 6; 28 for a gable. */ pitch?: number;
  /** Where posts stand: at both long edges, only the front (a wall holds the back), or one row in the middle. */ posts?: 'both' | 'front' | 'middle' | 'none'; post?: 'round' | 'square' | 'steel' | 'timber' | 'brick' | 'branching'; /** Of the posts and beams. */ color?: string; /** Metres between posts, default 3.2. */ apart?: number;
  finish?: Covering; roofColor?: string; /** Boards under the roof; `none` shows its rafters. */ soffit?: string; /** How the rain comes down. */ drain?: 'pipe' | 'chain' | 'none'; /** Round lamps in its underside, so many along `w`; a deep one has two rows. */ lamps?: number }
/** A row of arches, or of openings under a straight beam, with a roofed walk behind it if `deep` says so. The walk lies to the left when one looks from `from` to `to`. */
export interface Arcade { type: 'arcade'; from: At; to: At; /** Top of its wall, default 2.9. */ h?: number; /** Metres from the middle of one opening to the next, default 2.2. */ bay?: number; arch?: 'round' | 'segmental' | 'straight'; on?: 'piers' | 'columns'; /** Thickness, default 0.36. */ t?: number; material?: 'brick' | 'stone' | 'render' | 'concrete'; color?: string; /** Depth of the walk; 0 for none. */ deep?: number; finish?: Covering; roofColor?: string; /** Paving of the walk; `none` for whatever lies there. */ floor?: string }
/** A bridge for people on foot, over water, a dip or between two buildings. Its ends lie on the ground, or at `y`. */
export interface Footbridge { type: 'footbridge'; from: At; to: At; y?: number; w?: number; style?: 'timber' | 'steel' | 'stone' | 'glass'; /** How much higher its middle is than its ends. */ rise?: number; rail?: 'timber' | 'metal' | 'glass' | 'none'; color?: string }
/** Steps deep enough to sit on, with a flight for feet beside them. They come down towards +Z at rot 0; `at` is the middle of the lowest edge. */
export interface SittingSteps { type: 'sitting-steps'; at: At; rot?: number; w: number; tiers?: number; /** Height and depth of each, default 0.42 and 0.8. */ rise?: number; deep?: number; material?: 'timber' | 'concrete' | 'stone' | 'brick'; color?: string; stair?: 'left' | 'right' | 'middle' | 'both' | 'none'; stairWidth?: number; cushions?: string }
/** What gathers rain. `butt` is a barrel, `steel` a round corrugated tank, `timber` one with staves and hoops, `slim` a flat one against a wall. */
export interface RainTank { type: 'rain-tank'; at: At; rot?: number; style?: 'butt' | 'steel' | 'timber' | 'slim'; /** Across, default by style. */ w?: number; h?: number; color?: string }
/** Cups on a chain that lead the rain from a gutter at height `h` down into a bowl of pebbles. */
export interface RainChain { type: 'rain-chain'; at: At; h: number; color?: string }
/** A platform at the height of a lorry's floor, with its steps, bumpers and rail. Lorries back up to its +Z side at rot 0. */
export interface LoadingDock { type: 'loading-dock'; at: At; rot?: number; w?: number; d?: number; h?: number; steps?: 'left' | 'right'; color?: string }

/** A landing stage on piles. `from` lies on land and `to` over the water; its boards lie at `y`, by default a step over the lawn. */
export interface Jetty { type: 'jetty'; from: At; to: At; /** Default 1.8. */ w?: number; y?: number; /** A platform across its end, and how far it reaches back. */ head?: { w: number; d: number }; color?: string; /** Of its piles and beams. */ piles?: string; /** Down into the water, at the far end; default true. */ ladder?: boolean; /** Rope between its tall piles. */ ropes?: boolean; /** Old tyres hang at its tall piles, for boats to lie against. */ tyres?: boolean; /** A rowing boat made fast beside it, on that side as one walks out. */ boat?: 'left' | 'right'; boatColor?: string }
/** A shed on piles over the water with a boat inside, open to the water at its front: +Z at rot 0. Its door is at the back. */
export interface BoatHouse { type: 'boat-house'; at: At; rot?: number; /** Default 4.8. */ w?: number; /** Default 7. */ d?: number; /** Height of its walls over the boards, default 2.3. */ h?: number; y?: number; /** Degrees, default 40. */ pitch?: number; color?: string; trim?: string; finish?: 'shingle' | 'seam' | 'tile'; roofColor?: string; boat?: boolean; boatColor?: string }

/** A crane that walks along a dock on rails and lifts over the water: four legs a wagon passes between, a house for its winches, a cab and a jib. At rot 0 its rails run east and its water lies south. */
export interface DockCrane { type: 'dock-crane'; at: At; rot?: number; y?: number; /** Tip of its jib over the quay, default 24. */ h?: number; /** Degrees its upper part is turned from facing the water. */ turn?: number; /** How far out its hook hangs, default 12.5. */ reach?: number; /** Height of its hook, 0 just over the ground to 1 under the tip; default 0.4. */ hook?: number; /** Painted on its house. */ number?: number; color?: string; /** Of its house and cab. */ cab?: string; /** The cab's door stands open; default true. */ door?: boolean }
/** The edge of a dock: big stones, bollards, rings, a ladder. The water lies to the right as one goes from `from` to `to`. */
/** A small playing field with its lines and two goals. Its long side runs along x at `rot` 0. */
export interface Pitch { type: 'pitch'; at: At; rot?: number; y?: number; /** Length and width, default 24 by 15. */ w?: number; d?: number; /** Width and height of the goals, or none. Default 3 by 2. */ goals?: [number, number] | false; color?: string; lines?: string }
/** A mast with lamps that look down at a field, in the direction of `rot`. */
export interface Floodlight { type: 'floodlight'; at: At; rot?: number; y?: number; /** Default 9. */ h?: number; /** Side by side, default 3. */ lamps?: number; color?: string }
/** Two numbers for all to see, beside the colors of the two teams. It is read from the side that `rot` looks to. */
export interface Scoreboard { type: 'scoreboard'; at: At; rot?: number; y?: number; w?: number; /** Height of its legs, default 1.9; 0 where it hangs or stands on something. */ legs?: number; score?: [number, number]; teams?: [string, string]; color?: string }
/** What carries a home whose floor stands clear of the ground, in place of the timber posts that it gets by itself. Steel tubes that spread like fingers from a few footings, or round piles of old pier timber in rows. */
export interface Stilts { type: 'stilts'; style?: 'splayed' | 'piles'; /** Only under this storey; under every one that has nothing below it when left out. */ level?: string; color?: string }
/** A row of slender posts that lean out under the edge of a roof or balcony. Their feet are on the line from `from` to `to`, and they lean to the right of it. */
export interface RakingPosts { type: 'raking-posts'; from: At; to: At; y?: number; /** Height of what they carry over their feet, default 2.7. */ h?: number; /** Metres that their heads stand out, default 0.9. */ lean?: number; /** Most metres between two, default 3.2. */ every?: number; color?: string }
/** The outer bank of a bend that a river has eaten into: turf that hangs over bare earth, roots in the air, clods at its foot. The water is to the right of the way from `from` to `to`. */
export interface RiverBank { type: 'river-bank'; from: At; to: At; y?: number; /** Down to the water, default 0.8. */ drop?: number; /** How far the turf stands out over the line, default 1.25. A lot whose water has `edge: 'wall'` loses its masonry there. */ out?: number; /** Trees that stand on its brink, as shares of its length: their thick roots hang out of it. */ trees?: number[]; /** Color of the earth. */ color?: string }
export interface QuayEdge { type: 'quay'; from: At; to: At; y?: number; /** Down to the water, default 2.8. */ drop?: number; /** Its face; false where the lot's own water has a wall already. Default true. */ wall?: boolean; material?: 'stone' | 'concrete'; color?: string; /** Metres between bollards, 0 for none. Default 9. */ bollards?: number; rings?: boolean; /** Shares of its length, 0 to 1. */ ladders?: number[]; /** Metres between timbers that boats lie against, 0 for none. Default 4.5. */ fenders?: number; /** Two rails for a crane, let into the paving, 5.5 m apart or as many metres as it says: a crane needs 0.23 of its height. The first lies 1.7 m behind the edge. */ rails?: boolean | number }

/** The dug yard before the windows of a cellar storey, with railings along the pavement, a way over it to the door, and steps down. `at` is the middle of its edge at the house; at rot 0 the street lies south. */
export interface Area { type: 'area'; at: At; rot?: number; /** Along the wall. */ w: number; /** Out to the pavement, default 1.6. */ d?: number; /** Its floor under the ground, default 2.6. */ deep?: number; /** The slab before the front door: its middle from the area's middle, and its width. */ bridge?: { at: number; w: number }; /** The end at which they begin, seen from the street; default right. */ steps?: 'left' | 'right' | 'none'; /** Width of the steps, default 0.9. */ stair?: number; material?: 'render' | 'brick' | 'stone'; color?: string; /** Color of the iron. */ rail?: string; /** Height of the railings, default 1.05. */ tall?: number }
/** A public way that goes down between houses by flights of steps, from `from`, the top, to `to`. */
export interface SteppedLane { type: 'stepped-lane'; from: At; to: At; y?: number; /** Default 2.8. */ drop?: number; /** Default 2.4. */ w?: number; rail?: 'middle' | 'left' | 'right' | 'none'; railColor?: string; /** Metres between lamps, 0 for none; default 9. */ lamps?: number; /** Walls that hold the ground beside it, as one goes down. Default both. */ walls?: 'both' | 'left' | 'right' | 'none'; wallColor?: string; /** Of its setts. */ color?: string }

/** Column, ceiling, lamp and floor for a door in a corner that the ground storey leaves out under the storey above. */
export interface CornerEntrance { type: 'corner-entrance'; /** Where the two walls above meet. */ corner: At; /** Which corner of the house it is; default SE. */ out?: 'NE' | 'SE' | 'SW' | 'NW'; /** What the footprint leaves out, east to west and north to south. */ w: number; d: number; y?: number; column?: 'stone' | 'iron' | 'none'; /** Of the column. */ color?: string; soffit?: string; floor?: string; lamp?: boolean }

/** A block of maisonettes on open galleries, with the home as one of its flats. Its galleries look south at rot 0. */
export interface GalleryBlock { type: 'gallery-block'; /** Middle of the slab. */ at: At; rot?: 0 | 90 | 180 | 270 | -90; y?: number; /** Along the galleries, default 38, and through the slab, default 10.8, both over its walls. */ w?: number; d?: number; /** Side by side, default 6, and one over the other, default 2. */ flats?: number; rows?: number; /** Height of the stores below, default 2.7, and from floor to floor above, default 3.22. */ ground?: number; storey?: number; /** Of the panels, the galleries and the stores. */ color?: string; gallery?: string; base?: string; /** One color a door, along the lowest gallery first. */ doors?: string[]; /** The end with the stairs, seen from the galleries; default left. */ tower?: 'left' | 'right' | 'none'; balconies?: boolean; /** Number of its first door. */ first?: number }

/** A roof over a bench where people wait for the bus. It opens south at rot 0. Its timetable shows no names. */
export interface BusShelter { type: 'bus-shelter'; at: At; rot?: number; y?: number; /** Default 3.4 and 1.6. */ w?: number; d?: number; /** Clear height at its back, default 2.3. */ h?: number; /** `brick` with a warm wall behind the bench, or `steel` and glass. */ style?: 'brick' | 'steel'; color?: string; roof?: string; bench?: boolean; /** The stop's flag on a post beside it. */ sign?: boolean; /** A lamp under its roof that burns at night. */ lamp?: boolean }
/** A round cast box for letters: the thing of that name in `furniture/things`, which stands indoors as well. Its slot looks south at rot 0. */
export interface PillarBox { type: 'pillar-box'; at: At; rot?: number; y?: number; /** Default 1.32. */ h?: number; color?: string; /** Degrees its door stands open, with today's letters behind it. */ open?: number; /** Two lines on its plate. */ text?: string }
/** A gilded cock on a rod over the ridge, with the four letters under it. It finds the height of the roof by itself. */
export interface Weathercock { type: 'weathercock'; at: At; /** Where its beak points, 0 east; default 25. */ rot?: number; y?: number; /** From the ridge to its comb, default 1.5. */ h?: number; color?: string; letters?: boolean; /** `hen`: a plump one without a tail. */ bird?: 'cock' | 'hen'; /** The color of the side that looks west, where weather has made it another one. */ west?: string }
export interface Flagpole { type: 'flagpole'; at: At; /** Where the wind blows to, 0 east; default 20. */ rot?: number; y?: number; /** Default 8. */ h?: number; color?: string; /** One color, or stripes from top to bottom; none leaves the pole bare. Do not draw a country's. */ flag?: string | string[]; /** Length of the flag. */ w?: number; /** 0 hangs, 1 flies. */ wind?: number }

/** A flock on a piece of grass around `at`, scattered over `w` by `d`. Most graze toward `rot`, 0 east. */
export interface Sheep { type: 'sheep'; at: At; rot?: number; y?: number; /** Default 14 by 5. */ w?: number; d?: number; /** How many, default 7. */ n?: number; color?: string; /** Of their faces and legs. */ face?: string }
/** An old flat-bottomed sailing barge with leeboards, on the lot's water or a large pond. Its bow points east at rot 0. */
export interface Sailboat { type: 'sailboat'; at: At; rot?: number; /** Its length, default 11. */ l?: number; /** Tip of its mast over the water, default 1.15 times its length. */ h?: number; color?: string; sail?: string; trim?: string; /** Degrees its boom is let out, default 28. */ reach?: number }
/** A prize pumpkin on straw, a cloth over its sunny side and its vines around it. */
export interface Pumpkin { type: 'pumpkin'; at: At; rot?: number; y?: number; /** Default 1.1 wide and two thirds of that high. */ w?: number; h?: number; color?: string; /** A color, or none. */ cloth?: string; /** How far its vines reach, 0 for none. */ vines?: number; straw?: boolean }
/** Sunflowers in a row that look toward `rot`, 0 south. */
export interface Sunflowers { type: 'sunflowers'; from: At; to: At; rot?: number; y?: number; /** Default 2.1. */ h?: number; /** Metres between them, default 0.5. */ apart?: number }

/** Whatever stands in a garden, or before a wall, and is one of the parts here. */
/** A boat as one owns it. Its bow points east at `rot` 0. In the water it needs no `lies`; on land it lies on baulks on the `bank`, `over` with its bottom up, or on its `trailer`. A slope tilts it. */
export interface Boat { type: 'boat'; at: At; rot?: number; y?: number; /** A `rowing` boat of lapped planks (the default) or a `flat` work boat with an open floor. */ kind?: 'rowing' | 'flat'; /** Default 3.8, or 5 for a flat one. */ l?: number; /** Default 1.36, or 1.8. */ w?: number; lies?: 'water' | 'bank' | 'over' | 'trailer'; color?: string; /** Of the seats. */ seats?: string; /** Of its planks inside; default grey in a flat one, and the color of the outside in a rowing boat. */ inside?: string; oars?: boolean; /** A boathook lies in it; a flat one has it anyway. */ hook?: boolean; /** Over the bow of a flat one, with a wire and a weight; default true. */ winch?: boolean; /** The color of a square of canvas nailed over a hole in its side. */ patch?: string; /** A tin to bail it out. */ bailer?: boolean }
/** Boats in a line along a quay, from one point of its edge to another, each on two ropes to rings in the stones. They lie on the side where the water is. */
export interface Moored { type: 'moored'; from: At; to: At; /** Default a lighter, a skiff and a tug, which need 28 m. `lighter` 13.5, `tug` 9, `smack` 8.2, `launch` 6.6, `skiff` 3.7 m. */ hulls?: ('lighter' | 'tug' | 'smack' | 'launch' | 'skiff')[]; /** Of each hull in turn. */ colors?: string[]; /** Top of the quay. */ y?: number; ropes?: boolean }
/** A small ferry with a ramp at both ends; it goes along `rot`, east and west at 0. */
export interface Ferry { type: 'ferry'; at: At; rot?: number; /** Default 15. */ l?: number; /** Default 4.8. */ w?: number; color?: string; /** Of the house for whoever steers. */ house?: string; /** Of its stripes, roof and flag. */ trim?: string; /** It has landed: the ramp at its bow is down. */ open?: boolean }
/** Where a ferry lands: a raft between piles, `to` its middle, and a bridge down to it from the bank at `from`. */
export interface LandingStage { type: 'landing-stage'; from: At; to: At; y?: number; /** Along the water, default 7. */ w?: number; /** Default 3.2. */ d?: number; color?: string; /** A shelter of glass with a bench, on rafts of 6 m and more. */ shelter?: boolean; /** Of the board with its name. */ board?: string; tyres?: boolean }
/** The two leaves of a lock. The higher water is north of it at `rot` 0. */
export interface LockGate { type: 'lock-gate'; at: At; rot?: number; /** Of the way through, 2.4 to 26; default 5.2. Up to 8 m each leaf has a beam to push. */ w?: number; /** Over the water; as high as the bank when left out. */ h?: number; y?: number; /** Degrees they stand open, 0 to 70. */ ajar?: number; color?: string; /** Of the ends of its beams. */ beam?: string; /** Metres of masonry to both sides, that narrow a canal to the way through; default 1, 0 for none. */ walls?: number }
/** A gate between two posts of its own, for a gap in a wall, a hedge or a fence. `rot` 0 looks south; it opens away from there. */
export interface Gate { type: 'gate'; at: At; rot?: number; y?: number; /** `boarded` planks (the default), `picket` pales, `iron` bars, `farm` five bars of oak, or of tube where `color` is no wood. */ kind?: 'boarded' | 'picket' | 'iron' | 'farm'; /** Default 1, a farm gate 3.3. */ w?: number; /** Default 1.5 boarded, 1.12 farm, otherwise 1.05. */ h?: number; /** Degrees it stands open, 0 to 100; default shut. */ ajar?: number; /** Seen from the front; default left. */ hinge?: 'left' | 'right'; /** Two leaves that meet in the middle. */ double?: boolean; color?: string; posts?: 'wood' | 'stone' | 'brick' | 'iron' | 'none'; postColor?: string }
/** Two steps through a fence or over a low wall, and a tall post to hold on to. One crosses it along z at `rot` 0. */
export interface Stile { type: 'stile'; at: At; rot?: number; y?: number; w?: number; /** Of the fence it goes over, default 1.05. */ h?: number; color?: string; /** Two rails between its posts; not where a wall goes on. */ rails?: boolean }
/** Posts in a row against wheels. One point makes a single one. */
export interface Bollards { type: 'bollards'; path: At[]; y?: number; kind?: 'iron' | 'steel' | 'timber' | 'stone'; /** Default 1.5. */ apart?: number; /** Default 0.95, of timber 0.75, of stone 0.7. */ h?: number; color?: string; /** A pale band under the head, on metal ones. */ band?: boolean; chain?: boolean }
/** Railings of wrought iron on a stone kerb, with gates of the same iron at places along the line. */
export interface Railings { type: 'railings'; path: At[]; y?: number; /** Default 1.1. */ h?: number; color?: string; gates?: { at: number; /** Default 1. */ w?: number; ajar?: number }[]; kerb?: boolean }
/** A low wall between fields that goes with the ground: `stone` laid dry (the default), `flint`, or `earth`. */
export interface FieldWall { type: 'field-wall'; path: At[]; y?: number; material?: 'stone' | 'flint' | 'earth'; /** Default 1, of earth 0.55. */ h?: number; /** Default 0.5, of earth 0.42. */ t?: number; color?: string; /** On top: stones on `edge` (the default), `flat` slabs, or `round` as earth is. */ cope?: 'edge' | 'flat' | 'round'; /** Ways through, metres along it: put a `gate` or a `stile` there, or nothing. */ gaps?: { at: number; w: number }[]; /** 0 to 1, default 0.3, none on earth. */ moss?: number; /** Places where long stones stick out as steps on both sides. */ steps?: number[]; /** A few stones lie at its foot. */ fallen?: boolean }
/** Rows of a kitchen garden in the open ground, front row last. They run along the part's own x. */
export interface CropRows { type: 'crop-rows'; at: At; rot?: number; y?: number; /** Length of a row, default 4. */ w?: number; crops: ('beans' | 'tomatoes' | 'leeks' | 'lettuce' | 'dahlias' | 'herbs' | 'hollyhocks')[]; /** 0 full grown to 1 just planted. */ young?: number; /** Height of a box of boards they stand in, close together: on paving, on a roof, in a bus shelter. */ box?: number }
/** Hens, ducks or geese at large around `at`: some peck, some look, some sit in the dust. They keep off what is built. */
export interface Birds { type: 'birds'; at: At; rot?: number; y?: number; /** Default 5 by 4. */ w?: number; d?: number; /** How many, default 6, up to 30. */ n?: number; kind?: 'hen' | 'duck' | 'goose'; /** The first one is a cock. */ cock?: boolean }
/** A road over the water on pylons and cables, for the far part of a view: nobody walks on it. `from` and `to` lie on the banks. */
export interface HighBridge { type: 'high-bridge'; from: At; to: At; /** Of the road over the water, default 11. */ h?: number; /** Of its pylons, default 27. */ tall?: number; w?: number; /** Where they stand, 0 to 1, one or two. */ pylons?: readonly number[]; /** Metres from pier to pier outside them, default 21. */ piers?: number; color?: string; cable?: string }
/** Pegs with a cord drawn tight between them: where somebody means to build or to dig. */
export interface StringLine { type: 'string-line'; path: readonly At[]; /** Default true. */ closed?: boolean; h?: number; color?: string; pegs?: string }
/** Steel that stands out of a flat roof or a slab, because a column was meant to go on there. `y` is the top of that roof. */
export interface StarterBars { type: 'starter-bars'; at: At; y?: number; /** Default 4. */ n?: number; /** Default 1.1. */ h?: number; w?: number; color?: string }

export type SitePart = HighBridge | StringLine | StarterBars | Pitch | Floodlight | Scoreboard | Stilts | RakingPosts | RiverBank | GardenWall | Glasshouse | Espalier | Pleached | Topiary | Orchard | TerraceBeds | Canopy | Arcade | Footbridge | SittingSteps | RainTank | RainChain | LoadingDock | Jetty | BoatHouse | DockCrane | QuayEdge | Area | SteppedLane | CornerEntrance | GalleryBlock | BusShelter | PillarBox | Weathercock | Flagpole | Sheep | Sailboat | Pumpkin | Sunflowers | Boat | Moored | Ferry | LandingStage | LockGate | Gate | Stile | Bollards | Railings | FieldWall | Birds | CropRows;
/** On a flat roof, in place of a roof window: a box of glass that stands up into the light. `cap` is a thin roof over glazed sides, `glass` a hipped roof of panes. */
export interface Lantern { /** Height of its glazed sides, default 0.6. */ h?: number; roof?: 'cap' | 'glass'; color?: string; /** Fixed blades before its glass that keep the high sun out. */ blades?: string }
/** What a dormer may say beyond its place, width and style. With a height of its own it is as large as a room needs, up to the whole length of a slope. */
export interface LargeDormer { /** From the roof at its foot to its top: 0.9 to 1.4 for an eyebrow, up to 3 else. */ h?: number; /** Of its boards, front and sides. */ color?: string; /** Height of its window, which is as wide as the front lets it; default 1.35. */ glass?: number }
/** Panels in the plane of a slope, as many as fit or as `rows` and `columns` say; on a flat roof they stand in rows, tilted south. */
export interface Solar { side?: 'N' | 'E' | 'S' | 'W'; rows?: number; columns?: number; /** Laid with their long side along the eave. */ lying?: boolean }
/** The white hood of an old drying kiln on the tip of a pyramid roof, turned from the wind. */
export interface Cowl { h?: number; color?: string; /** Degrees its mouth is turned, 0 opens south. */ rot?: number }
/** Where along its ridge something stands: metres from the ridge's middle, to the east or the south. */
interface OnRidge { at?: number }
/** A gilded or plain ball on a rod. */
export interface RidgeBall extends OnRidge { kind: 'ball'; /** Its top over the ridge, default 0.7. */ h?: number; color?: string }
/** A box with louvres over the ridge that lets warm air out, or an empty bell turret: `w` along the ridge, `d` across it, `h` from the ridge to its eaves. */
export interface RidgeVentilator extends OnRidge { kind: 'ventilator'; w?: number; d?: number; h?: number; color?: string; top?: 'gable' | 'pyramid'; /** Degrees, default 40. */ pitch?: number; /** With a ball on its top. */ ball?: string; /** `[hour, minute]`: a dial on each of its faces in place of louvres, the clock of a dock, a stable, a school. */ clock?: readonly [number, number] }
/** An open floor over the ridge with a rail all round, on posts and beams of its own. */
export interface RidgePlatform extends OnRidge { kind: 'platform'; w?: number; d?: number; /** Its boards over the ridge, default 0.3. */ y?: number; /** Height of the rail, default 1.1. */ rail?: number; color?: string; /** Of its posts and rail. */ frame?: string; /** The side its ladder comes up from the eave; none where one comes up through the hatch. */ ladder?: 'N' | 'E' | 'S' | 'W' }
/** A roofer's ladder that hooks over the ridge. */
export interface RoofLadder { kind: 'ladder'; side: 'N' | 'E' | 'S' | 'W'; /** Along the eave, in the coordinates of the plan. */ at: number; /** Metres down from the ridge; default all the way to the eave. */ long?: number; color?: string }
/** Slates that a slope has lost: `patches` holes of one to a dozen slates, and a field stripped to its battens, `w` wide around `at` along the eave, from the share `from` of the slope up to `to`. */
export interface MissingSlates { side: 'N' | 'E' | 'S' | 'W'; patches?: number; field?: { at: number; w: number; from?: number; to?: number } }
export type RoofTop = RidgeBall | RidgeVentilator | RidgePlatform | RoofLadder;

type WallSide = 'N' | 'E' | 'S' | 'W';
/** A place on the outside of a storey's wall: its middle along the wall, its width, and its foot over the floor. `edge` picks one of several walls on a side by its line. */
interface OnWall { level: string; side: WallSide; at: number; edge?: number; w: number; y?: number; h: number }
/** Timber, metal or brick before a wall and its windows: it shades them, and hides who sits behind. */
export interface Screen extends OnWall {
  type: 'screen';
  /** battens stand upright, slats lie, louvres are tilted blades, brick leaves out every other half brick. */
  style?: 'battens' | 'slats' | 'louvres' | 'brick'; color?: string;
  /** Metres between the wall and its back, default 0.05. */ gap?: number;
  /** Its parts slide on rails that run over the whole width: how wide each is, and where their middles stand now, from the middle of the screen to the right as seen from outside. */
  sliding?: { w: number; at: number[] };
}
/** A box that stands out around a window, or around several and the wall between them, which it then makes one. */
export interface WindowFrame extends OnWall { type: 'window-frame'; /** Metres it stands out, default 0.3. */ depth?: number; color?: string; material?: 'metal' | 'timber' | 'stone'; /** What covers the wall between its windows. */ panel?: string }
/** A steel beam out of a gable with a trolley, a chain and a hook. */
export interface HoistBeam { type: 'hoist'; level: string; side: WallSide; at: number; edge?: number; /** Its height over the floor. */ y: number; out?: number; color?: string }
/** A stove that stands free before a wall, with a pipe up through every storey and the roof. `at` is its middle, and it looks the way of `rot`. */
export interface Stove { type: 'stove'; level: string; at: [x: number, z: number]; rot?: number; style?: 'round' | 'box' | 'tiled'; color?: string; /** The plate it stands on. */ plate?: 'slate' | 'steel' | 'tile' | 'glass'; /** Of a tiled one: how high it reaches, and the length of the warm bench on its left. */ h?: number; bench?: number }
/** A line along a wall that something is built against: before an outside wall it stands in the room, along a partition on the left as one goes from `from` to `to`. */
interface Along { level: string; from: [x: number, z: number]; to: [x: number, z: number]; h?: number; d?: number; color?: string }
/** Doors from wall to wall and from the floor to the ceiling, with a nook to sit or put things down in where asked. */
export interface Cupboards extends Along { type: 'cupboards'; doors?: 'flat' | 'framed' | 'reeded'; /** Width of a door, default about 0.55. */ door?: number; nook?: { /** Metres from its left end as one looks at it. */ at: number; w: number; /** A cushioned seat, or a shelf at hip height. */ kind?: 'seat' | 'shelf'; color?: string } }
/** A bed built into a wall, behind a front with an opening, over drawers. */
export interface BoxBed extends Along { type: 'box-bed'; /** Fabric of its cover and curtain. */ fabric?: string; curtain?: boolean; head?: 'left' | 'right' }
/** Broad steps to sit on inside a room, beside a stair between a floor and a higher one. */
export interface IndoorSteps extends Omit<SittingSteps, 'type'> { type: 'indoor-steps'; level: string }
/** A lift: a shaft between storeys that are open there (list the shaft in their `voids`), a door on each and its cabin at the lowest. */
export interface Lift { type: 'lift'; level: string; /** The highest storey it goes to. */ to: string; at: [x: number, z: number]; /** The way its doors look, 0 south. */ rot?: number; w?: number; d?: number; shaft?: 'glass' | 'plaster'; color?: string }
/** Trusses in a room open to its gable roof: a tie from wall to wall at its plates, held up from the ridge. */
export interface Trusses { type: 'trusses'; level: string; /** A point of the room. */ at: [x: number, z: number]; /** How many, evenly along the ridge; default one for every 2.4 m. */ count?: number; /** Or their places along the ridge, so that they stand on the piers between windows. */ along?: number[]; /** `king` has a post and two struts of timber, `tie` a steel rod and a hanger, `collar` a beam high up between the rafters that leaves the gable free. */ style?: 'king' | 'tie' | 'collar'; color?: string }
/** Piers of brick or stone before a tall wall, one at each place in `at`, that step back under sloping stones as they rise and take the push of the roof. */
export interface Buttresses { type: 'buttresses'; level: string; side: WallSide; edge?: number; /** Their middles along the wall. */ at: number[]; /** Default 0.56. */ w?: number; /** How far they stand out from the wall at the foot, default 0.8. */ out?: number;
  /** Where the last slope meets the wall, over the floor; default a little under the top of the wall. */ h?: number; /** 1 to 3, default 2. */ stages?: number; /** Default that of the wall. */ material?: 'brick' | 'stone' | 'render'; color?: string; /** Color of the sloping stones. */ cap?: string }
/** A number painted on a wall, as large as a person if need be. */
export interface WallNumber { type: 'wall-number'; level: string; side: WallSide; at: number; edge?: number; /** Up to three figures. */ value: number | string; /** Their height, default 1. */ size?: number; /** Of their middle over the floor, default 1.5. */ y?: number; color?: string }
/** A line of painted capitals on a wall, for the name of a works or a shop. */
export interface WallText { type: 'wall-text'; level: string; side: WallSide; at: number; edge?: number; text: string; /** Height of a capital, default 0.4. */ size?: number; /** Of their middle over the floor, default 3. */ y?: number; /** A color near that of the wall looks old. */ color?: string }
export interface FieldFill { material: 'boards' | 'enamel' | 'concrete' | 'render'; color?: string }
/** Posts and beams over a wall, with something else in each field between them. */
export interface FramedWall { type: 'framed-wall'; level: string; side: WallSide; edge?: number; from: number; to: number; /** How many fields side by side, or where the posts between them stand. */ columns: number | number[]; /** Heights of beams over the floor, besides the lowest and the highest. */ rows?: number[]; /** Default up to the top of the wall. */ h?: number; material?: 'concrete' | 'steel' | 'timber'; color?: string; /** Width of posts and beams, and how far they stand out. */ w?: number; out?: number; /** One letter a field from the left as one sees it, the highest row first; a point leaves the wall as it is. */ fields?: string[]; fills?: Record<string, FieldFill> }
/** Colored panels around a balcony whose own rail is `none`. */
export interface PanelRail { type: 'panel-rail'; level: string; side: WallSide; edge?: number; from: number; to: number; /** Of the balcony, default 1.2. */ depth?: number; h?: number; /** In turn from the left. */ colors?: string[]; material?: 'enamel' | 'glass' | 'corrugated'; frame?: string }

/** The window of a room that is kept cool for flowers: a second pane behind the first, wet at its foot. */
export interface ColdWindow { type: 'cold-window'; level: string; side: WallSide; /** A place on a window or glass wall that the level lists. */ at: number; edge?: number; /** How far up the mist reaches, as a share of the window; default 0.6. */ mist?: number; /** A strip of light along its head. */ light?: boolean }

/** A limb of an old tree that goes right through a storey, in by one wall and out by another. The tree itself is a `tree` of the garden. */
export interface TreeLimb { type: 'tree-limb'; level: string; /** The middle of the trunk it grows from. */ at: At; /** Where it ends. */ to: At; /** Its height over the floor where it leaves the trunk, default 1.35, and how much higher it ends, 0.5. */ y?: number; rise?: number; /** Half its thickness at the trunk, default 0.2. */ r?: number; /** Leafy boughs at its far end, default 3. */ boughs?: number; color?: string; /** Color of the felt around it in the walls. */ felt?: string }

/** What a pulled-down part of the house left on the wall that is now outside: plaster and wallpaper of its rooms, hearths, the line of its stair, the filled pockets of its floors. */
export interface LostRooms { type: 'lost-rooms'; /** The lowest of the storeys that went on here. */ level: string; side: WallSide; edge?: number; /** From where to where along the wall; the whole of it when left out. */ from?: number; to?: number; /** Colors of the wallpapers, storey by storey from below, each from the lower coordinate to the higher one. */ papers?: string[][]; /** Middles of the hearths; one that has a storey above it has another there. */ hearths?: number[]; /** Where a stair went up from the lowest storey to the next: from its foot to its head. */ stair?: At; plaster?: string }

/**
 * The other houses of a terrace: the largest volume of the home over and over, wall to wall, with its roof, its windows and its doors. `left` and `right` say how many, as seen from
 * its street. Each stands `climb` metres higher than the one to its left, and where two roofs meet, the wall between them rises over both.
 */
export interface Row { type: 'row'; left?: number; right?: number; climb?: number; /** How far the walls between them rise over the higher roof, default 0.22; 0 for none. */ upstand?: number; party?: 'brick' | 'stone' | 'stucco'; partyColor?: string; /** Colors of their doors and walls from left to right, the home's left out. */ doors?: string[]; walls?: string[]; /** Two houses share a chimney: every second one has the home's. */ pairs?: true; /** How wide their dormers are at most, where the home had its own made wider. */ dormer?: number }

export type HousePart = Row | LostRooms | TreeLimb | Buttresses | ColdWindow | WallNumber | WallText | FramedWall | PanelRail | Screen | WindowFrame | HoistBeam | Stove | Cupboards | BoxBed | IndoorSteps | Lift | Trusses;

/** Checks a part's fields where it is written, and hands it on as an entry of `site`. */
export const part = <P extends SitePart>(p: P): SiteItem => p as unknown as SiteItem;

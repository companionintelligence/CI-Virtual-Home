/** What the pieces of the registry are to those who use them. */
export const IS = {
  sofa: /^(sofa|loveseat|tuxedo-sofa|mid-century-sofa|slipcover-sofa|chesterfield-sofa|l-sectional|sectional|modular-sectional|sofa-bed|ferry-bench)$/,
  armchair: /^(club-chair|lounge-chair|barrel-chair|slipper-chair|wingback-armchair|mission-armchair|rattan-armchair|rocking-chair|chaise-lounge)$/,
  low: /^(coffee-table|round-coffee-table|trunk-coffee-table|nesting-tables|side-table|drum-table|c-table|ottoman)$/,
  coffee: /^(coffee-table|round-coffee-table|trunk-coffee-table)$/,
  dining: /^(octagonal-table|trestle-table|farmhouse-table|glass-dining-table|oval-dining-table|round-dining-table|pedestal-dining-table|bistro-table|folding-table|dining-table|dining-set|conference-table|tennis-table|ramp-table)$/,
  chair: /^(bentwood-chair|ladderback-chair|shell-chair|dining-chair|windsor-chair|conference-chair|cushioned-bench|bench|work-bench-seat)$/,
  stool: /^(bar-stool|wood-stool|saddle-stool)$/,
  bed: /^(upholstered-bed|headboard-bed|sleigh-bed|four-poster-bed|canopy-bed|platform-bed|single-bed|bunk-bed|loft-bed|toddler-bed|house-bed|crib|crate-cot|care-bed|wall-bed|wall-bed-open|sofa-bed-open)$/,
  crib: /^(crib|crate-cot|toddler-bed)$/, small: /^(single-bed|bunk-bed|loft-bed|house-bed)$/,
  desk: /^(writing-desk|standing-desk|office-desk|core-desk|kids-desk|drawer-bench|workbench)$/, desks: /^(writing-desk|standing-desk|office-desk|core-desk|kids-desk)$/,
  hanging: /^(armoire|wardrobe)$/, drawers: /^(dresser|lowboy-dresser|chest-of-drawers|tall-cabinet|chest)$/,
  coats: /^(coat-rack|wall-hooks|coat-hooks|on-hooks|armoire|wardrobe|lockers)$/,
  toilet: /^toilet$/, wash: /^(shower-cubicle|tray-shower|level-shower|walk-in-shower|bathtub|clawfoot-tub|soaking-tub)$/, basin: /^(pedestal-sink|vanity-sink|double-vanity)$/,
  counter: /^(counter-run|corner-run|sink-run|kitchen-island|breakfast-bar|dishwasher|spoon-cupboard)$/, sink: /^sink-run$/, cooker: /^range$/, fridge: /^(fridge|lab-fridge)$/,
  laundry: /^(washing-machine|dryer)$/, screen: /^(tv-stand|wall-tv|media-credenza|projection-screen|wall-screen)$/, fire: /^fireplace$/,
  tall: /^(pantry-shelves|armoire|wardrobe|tall-cabinet|pantry|bookshelf|open-shelving|ladder-shelf|fridge|steel-shelving|rack-shelf|server-cabinet|phone-booth|lockers|bunk-bed|broom-cupboard|wall-bed)$/,
  /** For somebody small. */ childish: /^(rocking-horse|play-tent|ridge-tent|toy-box|kids-table|house-bed|play-rug|play-kitchen|building-blocks|floor-toy|play-house|slide|trampoline|scooter|child-bicycle)$/, nursery: /^(crib|changing-table|nursery-glider|toddler-bed)$/,
  /** What tells of somebody: a craft, a game, an instrument, work that goes on. */
  personal: /^(metronome|brass-scales|stamps|ink-set|field-glasses|plumb-bob|plumb-line|pin-cushion|hand-lens|date-stamp|coin-tray|old-radio|rope-coils|rope-heap|climbing-harness|on-nail|notice-board|pigeonholes|child-drawings|certificates|bread-peel|crust-drum|enlarger|dark-trays|tenor-horn|violin-line|clamp-rail|glue-cup|school-model|gutter-wall|paper-moon|paper-kitchen|driver-seat|toy-cows|sewing-machine|treadle-machine|child-bicycle|scooter|aquarium|cat-tree|dog-basket|tool-board|easel|skateboard|exercise-bike|weight-bench|yoga-mat|pet-bed|workbench|potting-bench|guitar-stand|drum-kit|grand-piano|upright-piano|telescope|chess-set|record-player|bicycle|cargo-bike|sketch|open-book|notebook|photo-prints|photo-album|record-sleeves|disc-cases|camera|game-controller|headphones|small-model|floor-model|scale-model|drawing-spread|small-toy|toy-vehicle|floor-toy|wheelbarrow|watering-can|seedling-tray|soil-trays|museum-piece|board-easel|leaning-print|floor-papers|tool-wall|platen-press|plotter|drying-rack|test-rig|table-saw|flower-buckets|bouquet|ribbon-rack|plinth|mural|pinup-wall|wine-rack|wood-samples|material-samples|garden-gear|floor-gear|workshop-gear|poster|picture-stand|crayon-set|savings|letter|tortoise-door|record-wall|bat-on-nail|portable-typewriter|page-line|book-tower|lever-pushchair|volumes|zinc-labels)$/,
  outdoorSeat: /^(patio-set|garden-bench|bench|outdoor-table|outdoor-sofa|picnic-table|umbrella-table|sun-lounger|lounger-set|loungers|hammock|hottub)$/,
  plant: /^(rubber-plant|bird-of-paradise|zz-plant|peace-lily|indoor-palm|fiddle-leaf|snake-plant|monstera|calathea|ponytail-palm|tall-cactus|olive-tree-pot|plant-stand|pampas-vase)$/,
  lamp: /lamp|sconce|light|chandelier|lantern/,
} as const;

/** How many sleep in a bed, by its kind and width. */
export function sleeps(type: string, w: number): number {
  if (!IS.bed.test(type) || IS.crib.test(type)) return 0;
  return type === 'bunk-bed' ? 2 : w >= 1.35 ? 2 : 1;
}
/** Places at a table: 0.6 m along its edge for each, both ends counted from 0.8 m of width. */
export function placesAt(type: string, w: number, d: number): number {
  if (/round|octagonal|pedestal|bistro/.test(type)) return Math.max(2, Math.floor(Math.PI * w / 0.65));
  const long = Math.max(w, d), short = Math.min(w, d);
  return Math.floor(long / 0.6) * 2 + (short >= 0.8 ? 2 : 0);
}

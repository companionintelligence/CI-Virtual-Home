import type { Node } from 'three/webgpu';
import { abs, dFdx, dFdy, float, floor, fract, length, min, mix, mx_noise_float, select, smoothstep, vec2, vec3 } from 'three/tsl';
import { drawn, type F, type V3 } from './landNodes';

/** What a face of a far house is, as the last number of its paint. */
export const FACE = { roof: 0, blank: 0.2, barn: 0.35, church: 0.5, gable: 0.65, house: 0.8, block: 1 } as const;
/** Windows for which every wall has a stretch of its own in the plane where they are counted, the middle of the wall in the middle of it, and how many such stretches a house has: four walls and what is left. */
export const STRETCH = 32, STRETCHES = 5;

/** Half the width and the height of a window, as shares of the bay and the storey it stands in. */
const WINDOWS = { gable: [0.13, 0.17], house: [0.18, 0.245], block: [0.31, 0.27] } as const;
/** Glass by day, frames and sills, the stone at the foot of a wall, boards of a barn that are gone gray; and what doors and shutters are painted in. */
const GLASS = [0.022, 0.028, 0.034] as const, FRAMES = [0.6, 0.58, 0.53] as const, PLINTH = [0.27, 0.255, 0.225] as const, GRAY = [0.3, 0.28, 0.25] as const;
const PAINTED = [[0.052, 0.085, 0.052], [0.105, 0.057, 0.034], [0.085, 0.12, 0.15], [0.135, 0.036, 0.028]] as const;
/** Share of the houses that have shutters, of the bays on the ground that have a door, of the blocks that have balconies, and of the windows with a curtain; what is seen of one, and from which share of half a window on it hangs. */
const SHUTTERED = 0.55, DOORS = 0.2, BALCONIES = 0.5, CURTAINED = 0.6, CURTAIN = [0.17, 0.165, 0.155] as const, DRAWN = 0.52;
/** Metres of a course of tiles up the roof, as height, and of a tile along it; how much of the light is lost where one lies over the next; how much roofs and walls are stained. */
const TILES = { high: 0.21, wide: 0.29, edge: 0.3, mottled: 0.3 } as const, STAINS = 0.12;

/** What a far house shows in this pixel: its color, how much of that is glass, and a number of its own for each window. */
export interface Facade { color: V3; glass: F; who: F; roof: F }

/**
 * The walls and roofs of a house that is seen from afar. `on` counts bays and storeys on walls, and pairs of metres along and metres up on roofs. Whatever is finer than a pixel is there
 * as its share of it.
 */
export function facade(on: Node<'vec2'>, paint: Node<'vec4'>): Facade {
  const what = paint.w, is = (kind: keyof typeof FACE): Node<'bool'> => abs(what.sub(FACE[kind])).lessThan(0.05) as unknown as Node<'bool'>, share = (yes: Node): F => select(yes as Node<'bool'>, float(1), float(0)) as unknown as F;
  const blur = vec2(length(vec2(dFdx(on.x), dFdy(on.x))), length(vec2(dFdx(on.y), dFdy(on.y)))).mul(0.55).add(0.002).toVar(), house = floor(on.x.div(STRETCH * STRETCHES)).toVar(), own = (n: number): F => drawn(house.mul(13).add(n)) as unknown as F;
  /** The share of the pixel within `half` of a middle that is `off` away. */
  const covers = (off: Node, half: Node | number, soft: Node): F => { const h = float(half as number), s = soft as F; return min(h.add(s).sub(off as F).div(s.mul(2)), min(h.div(s), 1)).max(0) as unknown as F; };
  const across = (off: Node, half: Node | number): F => covers(off, half, blur.x), high = (off: Node, half: Node | number): F => covers(off, half, blur.y);
  const roof = share(is('roof')).toVar(), block = share(is('block')).toVar(), barn = share(is('barn')).toVar(), cell = floor(on).toVar(), x = fract(on.x).sub(0.5).toVar(), y = fract(on.y).sub(0.5).toVar(), bay = cell.x.sub(house.mul(STRETCH * STRETCHES)).mod(STRETCH).toVar(), who = drawn(cell.x.mul(31).add(cell.y.mul(173))).toVar();
  const grain = mx_noise_float(vec3(on.x.mul(mix(float(0.9), float(1.1), roof)), on.y.mul(mix(float(0.7), float(1.4), roof)), house.mul(3.1))).toVar();

  // Walls: a stone foot, plaster that is stained, and windows with their frames, sills and shutters.
  const size = (k: 0 | 1): F => select(is('block'), float(WINDOWS.block[k]), select(is('gable'), float(WINDOWS.gable[k]), float(WINDOWS.house[k]))).toVar() as unknown as F, w = size(0), h = size(1);
  const middle = abs(bay.sub(STRETCH / 2)).lessThan(0.5), ground = abs(cell.y).lessThan(0.5), glazed = share(is('house').or(is('block')).or(is('church')).or(is('gable').and(middle).and(ground))).mul(share(cell.y.greaterThan(-0.5))).toVar(), enters = share(is('house').and(ground).and(drawn(cell.x.mul(53).add(7)).lessThan(DOORS))).toVar();
  const opened = glazed.mul(enters.oneMinus()).toVar(), side = abs(x).toVar(), frame = across(side, w.add(0.028)).mul(high(abs(y), h.add(0.024))).mul(opened).toVar(), pane = across(side, w).mul(high(abs(y), h)).mul(opened).toVar(), bars = across(side, 0.014).max(high(abs(y.sub(h.mul(0.34))), 0.011)).mul(pane).mul(block.oneMinus()), glass = pane.sub(bars).max(0).toVar();
  const sill = across(side, w.add(0.045)).mul(high(abs(y.add(h).add(0.034)), 0.012)).mul(opened), under = across(side, w.add(0.04)).mul(high(abs(y.add(h).add(0.068)), 0.02)).mul(opened), painted = mix(mix(vec3(...PAINTED[0]), vec3(...PAINTED[1]), share(own(2).greaterThan(0.3))), mix(vec3(...PAINTED[2]), vec3(...PAINTED[3]), share(own(2).greaterThan(0.8))), share(own(2).greaterThan(0.58))).toVar();
  const boards = across(abs(side.sub(w.mul(1.5)).sub(0.03)), w.mul(0.47)).mul(high(abs(y), h.add(0.015))).mul(opened).mul(share(is('house').and(own(3).lessThan(SHUTTERED)))), door = across(side, 0.17).mul(high(abs(y.add(0.12)), 0.38)).mul(enters);
  const plinth = high(abs(on.y.add(0.42)), 0.58).mul(share(is('house'))), balcony = across(side, 0.46).mul(high(abs(y.add(0.27)), 0.16)).mul(block).mul(share(cell.y.greaterThan(0.5).and(own(4).lessThan(BALCONIES)).and(cell.x.mod(2).lessThan(0.5)))), slab = high(float(0.5).sub(abs(y)), 0.035).mul(block);
  const plaster = mix(paint.rgb.mul(grain.mul(STAINS).add(1)), vec3(...PLINTH), plinth.mul(0.8)).mul(under.mul(-0.4).sub(slab.mul(0.16)).add(1)).toVar();
  let wall = mix(mix(mix(plaster, painted, boards), painted.mul(0.8), door), vec3(...FRAMES), frame.sub(pane).max(0).add(bars).max(sill).min(1)) as unknown as V3;
  // What hangs behind a window: on both sides of it, or half drawn over it.
  const curtain = share(who.lessThan(CURTAINED)).mul(mix(across(w.sub(side), w.mul(1 - DRAWN)), high(h.sub(y), h.mul(who.mul(1.4))), share(who.lessThan(CURTAINED * 0.35))));
  wall = mix(mix(wall, mix(vec3(...GLASS), vec3(...CURTAIN), curtain), glass), paint.rgb.mul(1.12), balcony) as unknown as V3;
  // Barns: boards side by side, and a gate in the middle.
  const plank = fract(on.x.mul(18)), gate = across(side, 0.31).mul(high(abs(on.y.sub(0.36)), 0.38)).mul(share(middle)), wood = mix(paint.rgb, vec3(...GRAY), own(5).mul(0.55)).mul(grain.mul(0.3).add(1)).mul(covers(abs(plank.sub(0.5)), 0.44, blur.x.mul(18)).mul(0.3).add(0.74)).mul(gate.mul(-0.62).add(1));
  // Roofs: courses of tiles, each a little other than the next, with moss and weather over them.
  const column = on.x.mul(2 / TILES.wide), row = on.y.div(TILES.high), one = drawn(floor(column).add(floor(row).mul(311))).sub(0.5).mul(smoothstep(0.9, 0.3, blur.y.div(TILES.high))), lap = high(abs(fract(row).sub(0.12)).mul(TILES.high), 0.12 * TILES.high), tiled = paint.rgb.mul(grain.mul(TILES.mottled).add(one.mul(0.3)).add(1)).mul(lap.mul(-TILES.edge).add(1.04));
  return { color: mix(mix(wall, wood, barn), tiled, roof).toVar() as unknown as V3, glass: glass.mul(barn.oneMinus()).mul(roof.oneMinus()).mul(balcony.oneMinus()).toVar() as unknown as F, who: who as unknown as F, roof: roof as unknown as F };
}

import { InterpolationSamplingMode, InterpolationSamplingType, MeshPhysicalNodeMaterial, type Node } from 'three/webgpu';
import { Fn, If, attribute, cameraPosition, cameraViewMatrix, cross, dot, exp, float, floor, fract, hash, int, max, min, mix, normalWorldGeometry, normalize, positionWorld, reflect, select, sin, smoothstep, struct, uv, varying, vec2, vec3, vec4 } from 'three/tsl';
import { nits } from '../../core/photometry';
import { BEHIND, LIT_TOGETHER, SHOP, TRIM } from '../../scene/house/site/windows';
import { dusk as nightfall } from '../../scene/living/weather';
import { openShade } from '../toneMapping';

type F = Node<'float'>; type I = Node<'int'>; type Yes = Node<'bool'>; type V2 = Node<'vec2'>; type V3 = Node<'vec3'>; type V4 = Node<'vec4'>;

/** Metres from the face of the wall to the sash of a flat window, from the sash to its glass, and on to the curtains. */
const RECESS = 0.075, REBATE = 0.03, DRAPE = 0.09;
/** Share of the light that the four faces of a double pane mirror head on. */
const MIRRORED = 0.11, INDEX = (1 + Math.sqrt(MIRRORED)) / (1 - Math.sqrt(MIRRORED));

/** What shops sell, as the colors of most of it, of the rest, and of a few pieces between: books, bread, pottery, pot plants and clothes. And how wide a piece is, and how far apart the shelves are, in metres. */
const GOODS = [
  { colors: [[0.34, 0.07, 0.05], [0.05, 0.12, 0.23], [0.68, 0.57, 0.38]], wide: 0.052, gap: 0.33 }, { colors: [[0.44, 0.2, 0.06], [0.68, 0.43, 0.18], [0.8, 0.74, 0.62]], wide: 0.2, gap: 0.3 }, { colors: [[0.7, 0.66, 0.58], [0.1, 0.27, 0.29], [0.6, 0.21, 0.09]], wide: 0.17, gap: 0.38 },
  { colors: [[0.5, 0.25, 0.14], [0.7, 0.67, 0.6], [0.07, 0.2, 0.06]], wide: 0.24, gap: 0.42 }, { colors: [[0.08, 0.12, 0.2], [0.64, 0.58, 0.48], [0.45, 0.1, 0.13]], wide: 0.3, gap: 0.36 },
] as const;
/** Depths of the rows of lamps in a shop, how far apart they hang and how far under its ceiling; of its tables, and of what is shown right behind the glass. */
const HUNG_AT = 1.15, HUNG_APART = 1.75, HUNG_LOW = 0.66, TABLES = 2.1, SHOWN = 0.42;

const Look = struct({ color: 'vec3', glow: 'vec3', rough: 'float', shine: 'float', normal: 'vec3' }, 'WindowLook');
const flat = <T>(node: Node<T>): Node<T> => varying(node).setInterpolation(InterpolationSamplingType.FLAT, InterpolationSamplingMode.EITHER) as unknown as Node<T>;

/**
 * The windows of the houses around a home, all of them in one draw: joinery with depth, glass that mirrors the sky over a line of roofs, curtains or blinds, and a room
 * behind them. Everything is worked out from where one stands and from a number of each window's own, so no two are alike and none needs a texture.
 * By night `lamps` lights some of the rooms, each in its own color.
 */
export function windowMaterial(lamps: F, living = false): MeshPhysicalNodeMaterial {
  const material = new MeshPhysicalNodeMaterial({ ior: INDEX, metalness: 0 });
  const code = int(uv().x.div(2).floor()) as unknown as I & { bitAnd(n: number): I; shiftRight(n: number): I & { bitAnd(n: number): I } }, measure = int(uv().y.div(2).floor()) as unknown as typeof code;
  const wide = float(measure.bitAnd(1023)).div(100), high = float(measure.shiftRight(10).bitAnd(1023)).div(100), seed = code.bitAnd(1023) as unknown as I & { mul(n: number): I & { add(n: number): I } };
  const place = varying(vec4(uv().x.sub(uv().x.div(2).floor().mul(2)).mul(wide), uv().y.sub(uv().y.div(2).floor().mul(2)).mul(high), wide, high)) as unknown as V4;
  const kind = flat(vec4(float(code.shiftRight(10).bitAnd(15)), float(code.shiftRight(14).bitAnd(3)), float(code.shiftRight(16).bitAnd(1)), float(code.shiftRight(17).bitAnd(7))) as unknown as V4);
  const rolls = (of: { mul(n: number): I & { add(n: number): I } }, from: number): V4 => flat(vec4(...[0, 1, 2, 3].map((k) => hash(of.mul(8).add(from + k))) as [F, F, F, F]) as unknown as V4);
  // The lamps of an office floor burn together, those of a home room by room. The windows of a shop look into one room.
  const what = code.shiftRight(17).bitAnd(7), group = int(float(seed).div(LIT_TOGETHER).floor()).add(4096), shared = (yes: Yes): typeof seed => select(yes, group, seed) as unknown as typeof seed;
  const dice = rolls(shared(what.equal(BEHIND.shop) as unknown as Yes), 0), more = rolls(shared(what.equal(BEHIND.shop).or(what.equal(BEHIND.office)) as unknown as Yes), 4), bay = flat(float(seed.bitAnd(LIT_TOGETHER - 1)) as unknown as F), stored = attribute<'vec4'>('paint', 'vec4'), paint = varying(stored.rgb.mul(stored.rgb).mul(4)) as unknown as V3;

  const look = Fn(() => {
    const n = normalize(normalWorldGeometry).toVar(), eye = normalize(cameraPosition.sub(positionWorld)).toVar(), level = n.y.abs().greaterThan(0.9);
    const across = select(level, vec3(1, 0, 0), normalize(cross(vec3(0, 1, 0), n))).toVar(), up = cross(n, across).toVar();
    /** Metres that something a metre behind the face seems to be shifted by. */
    const slant = vec2(dot(eye, across), dot(eye, up)).div(dot(eye, n).max(0.12)).negate().toVar() as unknown as V2;
    const step = vec2(place.x.dFdx().abs().add(place.x.dFdy().abs()), place.y.dFdx().abs().add(place.y.dFdy().abs())).max(1e-4).toVar() as unknown as V2;
    const isFlat = kind.z, isOffice = kind.w.equal(BEHIND.office), isShop = kind.w.equal(BEHIND.shop), isRoof = kind.w.equal(BEHIND.roof), isCar = kind.w.equal(BEHIND.car);
    const size = vec2(place.z, place.w).sub(isFlat.mul(2 * TRIM)).toVar() as unknown as V2, face = place.xy.sub(isFlat.mul(TRIM)).toVar() as unknown as V2;
    /** How much of a pixel lies past an edge that is `metres` away. */
    const past = (metres: F, across: F): F => metres.div(across).add(0.5).clamp(0, 1) as unknown as F;
    const within = (p: V2, by: F | number): F => past(p.x.min(size.x.sub(p.x)).sub(by) as unknown as F, step.x as unknown as F).mul(past(p.y.min(size.y.sub(p.y)).sub(by) as unknown as F, step.y as unknown as F)) as unknown as F;
    const seal = select(isCar, float(0.014), float(0.045));
    const bar = (metres: F, half: number, across: F): F => past(float(half).sub(metres) as unknown as F, across).mul(float(2 * half).div(across).min(1)) as unknown as F;
    const pitch = size.x.div(select(isShop, float(1), kind.x)).toVar(), rail = size.y.mul(select(kind.y.greaterThan(2.5), float(0.74), float(0.5))).toVar();
    /** Share of a pixel that the joinery covers. */
    const joinery = (p: V2): F => within(p, seal as unknown as F).mul(bar(fract(p.x.div(pitch).sub(0.5)).sub(0.5).abs().mul(pitch) as unknown as F, 0.024, step.x as unknown as F).oneMinus()).mul(bar(p.y.sub(rail).abs() as unknown as F, 0.022, step.y as unknown as F).mul(select(kind.y.greaterThan(1.5), float(1), float(0))).oneMinus()).oneMinus() as unknown as F;

    const opening = mix(float(1), within(face, 0), isFlat).toVar(), sash = face.add(slant.mul(isFlat.mul(RECESS))).toVar() as unknown as V2, reveal = mix(float(1), within(sash, 0), isFlat).toVar();
    const front = joinery(sash).toVar(), pane = sash.add(slant.mul(REBATE)).toVar() as unknown as V2, side = joinery(pane).sub(front).max(0).toVar();
    const wood = max(front, side).toVar(), solid = float(1).sub(opening.mul(reveal).mul(wood.oneMinus())).toVar();
    // The sides of the opening and of the bars get less of the sky, the sill most.
    const sill = select(sash.y.lessThan(0), float(0.85), select(sash.y.greaterThan(size.y), float(0.34), float(0.58)));
    const shade = mix(float(1), mix(sill, mix(float(0.92), float(0.6), side.div(wood.max(1e-3))), reveal), opening).toVar();

    // Lamps of a room: whether they burn, how bright and in what color.
    const burns = select(isCar, float(-1), select(isShop, float(0.9), select(isOffice, float(0.62), float(0.54)))), lit = smoothstep(burns, burns.sub(0.02), more.x).mul(select(isShop, more.y.mul(0.4).add(0.6), more.y.mul(more.y).mul(0.75).add(0.25))).max(select(isOffice, more.w.mul(0.05).add(0.025), float(0))).mul(select(kind.w.equal(BEHIND.near), float(0.35), float(1))).mul(lamps).mul(living ? nightfall(dice.w as unknown as F, more.w as unknown as F, select(isShop, float(1), float(0)) as unknown as F) : 1).toVar();
    const homely = mix(vec3(1, 0.52, 0.22), vec3(1, 0.76, 0.5), more.z), tone = select(isOffice, mix(vec3(1, 0.8, 0.58), vec3(0.93, 0.97, 1), more.z), select(isShop, mix(vec3(1, 0.66, 0.36), vec3(1, 0.84, 0.64), more.z), select(more.w.greaterThan(0.94), vec3(0.3, 0.52, 1), homely))).toVar() as unknown as V3;
    const day = openShade.x.div(Math.PI).toVar();

    // What lies behind the pane is a box that the line of sight ends in: a floor, a ceiling, three walls, and things standing or hanging on the way there.
    const away = dot(cameraPosition.sub(positionWorld), n).max(0.5).toVar(), grain = step.x.max(step.y).toVar();
    /** Metres that a pixel covers `z` metres behind the glass. */
    const blur = (z: F | number): F => grain.mul(float(z as F).div(away).add(1)) as unknown as F;
    const share = (yes: unknown): F => select(yes as Yes, float(1), float(0)) as unknown as F, thin = (metres: F, half: number, across: F): F => past(float(half).sub(metres.abs()) as unknown as F, across).mul(float(2 * half).div(across).min(1)) as unknown as F;
    const indoors = vec3(0).toVar() as unknown as V3 & { assign(v: unknown): void; addAssign(v: unknown): void };
    /** Where the line of sight through `from` meets the box: how far in, and the place there. */
    const enter = (from: V2, left: F, right: F, low: F, top: F, deep: F): { far: F; hit: V2; onBack: Yes; onLevel: Yes; corner: F } => {
      const side = select(slant.x.greaterThan(0), right.sub(from.x), from.x.sub(left)).div(slant.x.abs().max(1e-4)).toVar(), level = select(slant.y.greaterThan(0), top.sub(from.y), from.y.sub(low)).div(slant.y.abs().max(1e-4)).toVar();
      const far = min(min(side, level), deep).max(0).toVar(), hit = from.add(slant.mul(far)).toVar(), onBack = far.greaterThanEqual(deep.sub(1e-3)), onLevel = level.lessThan(side).and(level.lessThan(deep));
      // It is darker toward the edges where two of its sides meet.
      const ex = min(hit.x.sub(left), right.sub(hit.x)), ey = min(hit.y.sub(low), top.sub(hit.y)), ez = deep.sub(far), edge = select(onBack, min(ex, ey), select(onLevel, min(ex, ez), min(ey, ez)));
      return { far, hit, onBack, onLevel, corner: edge.max(0).div(edge.max(0).add(0.22)).mul(0.55).add(0.5) } as unknown as { far: F; hit: V2; onBack: Yes; onLevel: Yes; corner: F };
    };
    type Three = readonly [V3, V3, V3];
    const dye = (r: F, [a, c, d]: Three): V3 => mix(mix(a, c, fract(r.mul(7))), d, share(fract(r.mul(41)).greaterThan(0.74))) as unknown as V3;
    /** Goods in rows on boards `gap` apart, `q` metres along a wall and over the floor. */
    const stock = (q: V2, over: F, wide: F, gap: F, colors: Three): V3 => {
      const row = floor(q.y.div(gap)).toVar(), y = q.y.sub(row.mul(gap)).toVar(), along = q.x.div(wide).add(row.mul(0.37)).toVar(), cell = floor(along).toVar(), u = along.sub(cell).sub(0.5).mul(2).toVar(), r = hash(int(cell.add(row.mul(61)).add(floor(dice.z.mul(700))).add(4000))).toVar();
      const there = past(gap.mul(fract(r.mul(23)).mul(0.34).add(0.44)).sub(y) as unknown as F, over).mul(past(u.abs().oneMinus().sub(0.08).mul(wide).mul(0.5) as unknown as F, over)).mul(share(r.greaterThan(0.09)));
      const seen = mix(mix(colors[0], colors[1], 0.5).mul(0.55), mix(vec3(0.07, 0.05, 0.04), dye(r as unknown as F, colors).mul(u.mul(u).mul(-0.5).add(1)), there), smoothstep(1, 0.35, over.div(wide)));
      return mix(seen.mul(smoothstep(0, 0.2, gap.sub(y)).mul(0.65).add(0.35)), vec3(0.5, 0.35, 0.2), thin(y.sub(0.012) as unknown as F, 0.012, over)) as unknown as V3;
    };
    /** Single things of a trade side by side on a top, `q` metres along it and over it, up to `tall`: books set upright, loaves, vases and boxes, pot plants, or busts with clothes on. Color, and how much of a pixel they cover. */
    const things = (q: V2, over: F, wide: F, tall: F, salt: number, colors: Three, trade: F, busts: Yes): V4 => {
      const cell = floor(q.x.div(wide)).toVar(), r = hash(int(cell.add(floor(dice.w.mul(700))).add(9000 + salt))).toVar(), u = q.x.div(wide).sub(cell).sub(0.5).sub(fract(r.mul(59)).sub(0.5).mul(0.2)).mul(wide).toVar(), loaves = trade.equal(1), plants = trade.equal(3), sort = select(trade.equal(0), float(0.5), select(loaves, float(0.9), fract(r.mul(113)))).toVar();
      const h = tall.mul(select(busts, float(1), select(loaves, float(0.34), fract(r.mul(17)).mul(0.5).add(0.5)))).toVar(), v = q.y.div(h).toVar(), leafy = plants.and(v.greaterThan(0.34)), crown = v.sub(0.67).div(0.33), torso = v.sub(0.42).div(0.58).toVar();
      const bust = select(torso.lessThan(0), select(v.lessThan(0.03), float(0.62), float(0.07)), select(torso.greaterThan(0.86), float(0.26), torso.mul(7.2).sub(0.4).cos().mul(0.2).add(0.78)));
      const shape = select(sort.lessThan(0.34), sin(v.mul(3.6).add(0.5)).mul(0.45).add(0.55), select(sort.lessThan(0.56), float(0.9), select(sort.lessThan(0.76), v.mul(-0.68).add(1), v.mul(2).sub(1).pow2().oneMinus().max(0).sqrt())));
      const potted = select(leafy, crown.mul(crown).oneMinus().max(0).sqrt().mul(1.15).mul(sin(v.mul(46).add(r.mul(90))).mul(sin(u.mul(80))).mul(0.22).add(0.9)), v.mul(0.5).add(0.5));
      const half = wide.mul(fract(r.mul(31)).mul(0.14).add(0.2)).mul(select(busts, bust, select(plants, potted, shape))).max(0.004).toVar(), round = u.div(half).clamp(-1, 1);
      const leaves = mix(vec3(0.05, 0.14, 0.04), vec3(0.2, 0.36, 0.1), sin(u.mul(95).add(sin(v.mul(23)).mul(2.6))).mul(sin(v.mul(34).add(sin(u.mul(61)).mul(2.2)))).mul(0.5).add(0.5)), own = select(busts.and(torso.greaterThan(0)), dye(r as unknown as F, colors).mul(select(torso.sub(0.3).abs().lessThan(0.035).or(u.abs().lessThan(0.006)).or(torso.greaterThan(0.72).and(u.abs().lessThan(torso.sub(0.72).mul(0.32)))), float(0.42), float(1))), select(leafy, mix(leaves, vec3(0.62, 0.16, 0.14), share(sin(u.mul(110)).mul(sin(v.mul(52).add(r.mul(30)))).greaterThan(0.6)).mul(share(sort.greaterThan(0.5)))), select(plants, mix(vec3(0.5, 0.25, 0.14), vec3(0.72, 0.69, 0.62), sort), mix(dye(r as unknown as F, colors), vec3(0.82, 0.76, 0.62), share(trade.equal(0)).mul(share(v.sub(0.68).abs().lessThan(0.07)))))));
      // A little card with the price stands before each.
      const card = thin(u.sub(half.mul(0.4)) as unknown as F, 0.035, over).mul(thin(q.y.sub(0.03) as unknown as F, 0.026, over));
      const cover = past(half.sub(u.abs()) as unknown as F, over).mul(past(min(q.y, h.sub(q.y)) as unknown as F, over)).mul(share(r.greaterThan(0.12)));
      return vec4(mix(own.mul(round.mul(round).mul(select(trade.equal(0), float(-0.12), float(-0.55))).add(1)).mul(v.mul(0.3).add(0.75)), vec3(0.85, 0.83, 0.78), card), max(cover, card)) as unknown as V4;
    };

    If(isShop as unknown as Yes, () => {
      const [first, ...rest] = GOODS, trade = floor(dice.x.mul(GOODS.length)).toVar(), of = <T,>(get: (goods: (typeof GOODS)[number]) => T): T => rest.reduce<unknown>((sum, goods, i) => select(trade.equal(i + 1), get(goods) as F, sum as F), get(first)) as T;
      const colors = [0, 1, 2].map((k) => (of((goods) => vec3(...goods.colors[k]!) as unknown) as V3 & { toVar(): V3 }).toVar()) as unknown as Three, wide = of((goods) => float(goods.wide) as unknown as F), gap = of((goods) => float(goods.gap) as unknown as F), clothes = trade.equal(4) as unknown as Yes;
      const span = size.x.add(SHOP.post), right = kind.x.mul(span).sub(SHOP.post).toVar() as unknown as F, top = size.y.add(SHOP.sill + 0.4).toVar() as unknown as F, deep = mix(float(4.6), float(7.5), dice.y).toVar() as unknown as F, start = vec2(pane.x.add(bay.mul(span)), pane.y.add(SHOP.sill)).toVar() as unknown as V2;
      const at = (z: F | number): V2 => start.add(slant.mul(z as F)) as unknown as V2, { far, hit, onBack, onLevel, corner } = enter(start, float(0) as unknown as F, right, float(0) as unknown as F, top, deep);
      const painted = mix(mix(vec3(0.72, 0.66, 0.55), vec3(0.2, 0.29, 0.26), smoothstep(0.4, 0.42, dice.w)), vec3(0.62, 0.36, 0.25), smoothstep(0.75, 0.77, dice.w)), wood = mix(vec3(0.42, 0.25, 0.13), vec3(0.62, 0.47, 0.31), dice.z).toVar();
      // Boards or tiles on the floor, shelves along the walls, a door at the back.
      const tiles = thin(fract(hit.x.div(0.45)).sub(0.5).mul(0.45) as unknown as F, 0.004, blur(far)).max(thin(fract(far.div(0.45)).sub(0.5).mul(0.45) as unknown as F, 0.004, blur(far))), floors = mix(mix(wood.mul(0.62), vec3(0.46, 0.43, 0.38), share(dice.w.greaterThan(0.5))), vec3(0.16, 0.12, 0.09), tiles.mul(0.7));
      const doorAt = hit.x.sub(right.mul(dice.z.mul(0.6).add(0.2))).abs().toVar(), doorway = onBack.and(doorAt.lessThan(0.46)).and(hit.y.lessThan(2.1)), shelved = onLevel.not().and(hit.y.greaterThan(0.1)).and(hit.y.lessThan(2.3)).and(select(onBack, doorAt.greaterThan(0.62), far.greaterThan(1)));
      const body = select(onLevel, select(slant.y.greaterThan(0), vec3(0.74, 0.72, 0.67), floors), select(doorway, select(doorAt.greaterThan(0.4).or(hit.y.greaterThan(2.04)), vec3(0.74, 0.71, 0.64), wood.mul(select(doorAt.lessThan(0.27).and(fract(hit.y.div(0.98)).sub(0.5).abs().lessThan(0.39)), float(0.34), float(0.5)))), painted)).toVar() as unknown as V3 & { assign(v: unknown): void };
      If(shelved as unknown as Yes, () => { body.assign(stock(vec2(select(onBack, hit.x, far.add(3.3)), hit.y.sub(0.1)) as unknown as V2, blur(far), wide, gap, colors)); });
      body.assign(body.mul(corner));
      const place3 = vec3(hit, far).toVar() as unknown as V3 & { assign(v: unknown): void }, shining = float(0).toVar() as unknown as F & { assign(v: unknown): void }, hangs = top.sub(HUNG_LOW).toVar(), second = deep.mul(0.64).toVar();
      /** One row of lamps on cords: globes of opal glass, or metal shades. */
      const row = (z: F): void => {
        const l = at(z).toVar(), cx = fract(l.x.div(HUNG_APART).add(0.5)).sub(0.5).mul(HUNG_APART).toVar(), cy = l.y.sub(hangs).toVar(), over = blur(z), before = share(z.lessThan(far)), globes = share(dice.z.lessThan(0.5));
        const ball = past(float(0.125).sub(vec2(cx, cy).length()) as unknown as F, over), shade = past(vec2(cx.div(0.2), cy.sub(0.02).div(0.19)).length().oneMinus().mul(0.19) as unknown as F, over).mul(share(cy.greaterThan(0.02))), mouth = past(vec2(cx.div(0.19), cy.sub(0.01).div(0.045)).length().oneMinus().mul(0.045) as unknown as F, over), cord = thin(cx as unknown as F, 0.006, over).mul(share(cy.greaterThan(0)));
        const dark = max(cord, shade.mul(globes.oneMinus())).mul(before), light = mix(mouth, ball, globes).mul(before);
        body.assign(mix(body, vec3(0.05, 0.05, 0.05), dark)); shining.assign(max(shining.mul(dark.oneMinus()), light));
      };
      row(second as unknown as F);
      // Tables with more of it stand in the middle.
      const m = at(TABLES).toVar(), tx = fract(m.x.div(2.4).add(dice.w)).sub(0.5).mul(2.4).abs().toVar(), stands = share(float(TABLES).lessThan(far)).mul(past(float(0.74).sub(tx) as unknown as F, blur(TABLES))).toVar(), over = blur(TABLES), table = past(float(0.82).sub(m.y) as unknown as F, over).mul(stands), laid = things(vec2(m.x, m.y.sub(0.82)) as unknown as V2, over, float(0.27) as unknown as F, float(0.36) as unknown as F, 0, colors, trade as unknown as F, float(0).greaterThan(1) as unknown as Yes).toVar(), onTable = laid.w.mul(stands).mul(share(m.y.greaterThan(0.82))).toVar(), solidAt = max(table, onTable).toVar();
      body.assign(mix(body, mix(laid.rgb, wood.mul(select(m.y.greaterThan(0.75), float(1.25), select(m.y.lessThan(0.12), float(0.2), float(0.62)))), table), solidAt)); place3.assign(mix(place3, vec3(m, TABLES), solidAt)); shining.assign(shining.mul(solidAt.oneMinus()));
      row(float(HUNG_AT) as unknown as F);
      // Right behind the glass the best pieces stand on a low stage.
      const stage = float(SHOP.sill + 0.13), top3 = stage.sub(start.y).div(slant.y.min(-1e-3)), onStage = share(slant.y.lessThan(0).and(top3.greaterThan(0.05)).and(top3.lessThan(0.9))), front = share(start.y.add(slant.y.mul(0.05)).lessThan(stage)), g = at(SHOWN).toVar();
      const shown = things(vec2(g.x, g.y.sub(stage)) as unknown as V2, blur(SHOWN), select(clothes, float(0.86), float(0.44)) as unknown as F, select(clothes, float(1.2), mix(float(0.42), float(0.66), dice.y)) as unknown as F, 300, colors, trade as unknown as F, clothes).toVar(), cover = shown.w.mul(share(g.y.greaterThan(stage))).toVar();
      body.assign(mix(body, mix(wood.mul(1.15), wood.mul(0.5), front), max(onStage, front))); body.assign(mix(body, shown.rgb, cover)); place3.assign(mix(place3, vec3(g, SHOWN), max(cover, max(onStage, front)))); shining.assign(shining.mul(max(cover, max(onStage, front)).oneMinus()));
      // Each lamp makes a pool of light around it; daylight reaches in through the whole front.
      const dx = fract(place3.x.div(HUNG_APART).add(0.5)).sub(0.5).mul(HUNG_APART), dy = place3.y.sub(hangs), dz = min(place3.z.sub(HUNG_AT).abs(), place3.z.sub(second).abs()), pool = float(1.25).div(vec3(dx, dy, dz).lengthSq().mul(1.2).add(1)).add(0.24).toVar();
      indoors.assign(body.mul(day.mul(exp(place3.z.mul(-0.34)).mul(0.5).add(exp(place3.z.mul(-1.7)).mul(0.6)).add(0.05)).add(tone.mul(pool).mul(lit.mul(nits(112)).add(day.mul(0.1))))).add(tone.mul(shining).mul(lit.mul(nits(420)).add(day.mul(0.55)))));
    }).ElseIf(isCar as unknown as Yes, () => {
      // A car is dark inside: one looks past the seats at the street through the windows of its other side.
      const beyond = pane.add(slant.mul(1.3)).toVar() as unknown as V2, seats = pane.add(slant.mul(0.42)).toVar() as unknown as V2, place1 = fract(seats.x.div(0.92).add(0.5)).sub(0.5).abs().mul(0.92), rest = smoothstep(0.27, 0.24, place1).mul(smoothstep(0.1, 0.06, seats.y)).max(smoothstep(0.15, 0.12, place1).mul(smoothstep(0.31, 0.27, seats.y)));
      const across2 = smoothstep(0.0, 0.03, beyond.y).mul(smoothstep(0.02, -0.01, beyond.y.sub(size.y))).mul(smoothstep(-0.25, -0.2, beyond.x)).mul(smoothstep(0.25, 0.2, beyond.x.sub(size.x)));
      indoors.assign(mix(vec3(0.05), vec3(0.3, 0.33, 0.33), across2).mul(rest.mul(0.86).oneMinus()).mul(day));
    }).Else(() => {
      const deep = select(isOffice, float(6), mix(float(2.8), float(4.6), dice.y)).toVar() as unknown as F, left = dice.z.mul(1.6).add(0.25).negate().toVar() as unknown as F, right = size.x.add(dice.w.mul(1.6)).add(0.25).toVar() as unknown as F, low = float(-0.8) as unknown as F, top = size.y.add(0.45).toVar() as unknown as F;
      const at = (z: F | number): V2 => pane.add(slant.mul(z as F)) as unknown as V2, { far, hit, onBack, onLevel, corner } = enter(pane, left, right, low, top, deep), over = blur(far).toVar() as unknown as F, up = hit.y.add(0.8).toVar() as unknown as F;
      const walls = mix(mix(mix(vec3(0.74, 0.69, 0.6), vec3(0.45, 0.52, 0.5), smoothstep(0.55, 0.57, dice.w)), vec3(0.6, 0.38, 0.28), smoothstep(0.86, 0.88, dice.z)), vec3(0.3, 0.38, 0.46), smoothstep(0.84, 0.86, dice.w)), boards = mix(vec3(0.36, 0.22, 0.12), vec3(0.3, 0.29, 0.28), select(isOffice, float(1), dice.x.mul(0.4)));
      const body = select(onLevel, select(slant.y.greaterThan(0), vec3(0.8, 0.79, 0.76), boards), walls).toVar() as unknown as V3 & { assign(v: unknown): void }, place3 = vec3(hit, far).toVar() as unknown as V3 & { assign(v: unknown): void }, shining = float(0).toVar() as unknown as F & { assign(v: unknown): void };
      // Lamplight falls off from where it hangs; an office has rows of it in the ceiling.
      const lampAt = vec3(size.x.mul(dice.y.mul(0.6).add(0.2)), size.y.sub(0.3), dice.z.mul(1.3).add(1)).toVar();
      If(isOffice as unknown as Yes, () => {
        const before = at(1.5).toVar(), cell = floor(before.x.div(0.95).add(dice.y.mul(9))).toVar(), sort = hash(int(cell.add(dice.x.mul(400)))).toVar(), thing = past(sort.mul(0.5).add(0.45 - 0.8).sub(before.y) as unknown as F, blur(1.5)).mul(share(far.greaterThan(1.5))).mul(share(sort.greaterThan(0.25))).toVar();
        body.assign(mix(body, mix(vec3(0.42, 0.42, 0.4), vec3(0.1, 0.11, 0.13), smoothstep(0.55, 0.6, sort)), thing)); place3.assign(mix(place3, vec3(before, 1.5), thing));
        shining.assign(share(onLevel.and(slant.y.greaterThan(0))).mul(smoothstep(0.32, 0.28, fract(far.div(1.7)).sub(0.5).abs().mul(1.7))).mul(smoothstep(0.62, 0.58, fract(hit.x.div(2.2)).sub(0.5).abs().mul(2.2))));
      }).Else(() => {
        // On the walls a skirting and a cornice; at the back a bookcase or a door in its frame, and pictures beside it.
        const along = select(onBack, hit.x.sub(left), far).toVar() as unknown as F, wide = right.sub(left), tallAt = wide.mul(dice.x.mul(0.5).add(0.25)), beside = along.sub(tallAt).abs().toVar(), books = dice.y.greaterThan(0.42), onWall = share(onLevel.not()).toVar(), here = share(onBack);
        const trim = vec3(0.8, 0.78, 0.73), door = mix(trim, select(beside.lessThan(0.28).and(fract(up.div(1.02)).sub(0.5).abs().lessThan(0.38)), vec3(0.62, 0.58, 0.5), vec3(0.72, 0.68, 0.6)), share(beside.lessThan(0.4)));
        body.assign(mix(body, trim, onWall.mul(max(share(up.lessThan(0.13)), share(top.sub(hit.y).lessThan(0.09))))));
        body.assign(mix(body, door, here.mul(share(books.not())).mul(past(float(0.5).sub(beside) as unknown as F, over)).mul(past(float(2.12).sub(up) as unknown as F, over))));
        If(onBack.and(books).and(beside.lessThan(0.66)).and(up.lessThan(2.12)) as unknown as Yes, () => { body.assign(mix(stock(vec2(along, up) as unknown as V2, over, float(0.055) as unknown as F, float(0.35) as unknown as F, GOODS[0].colors.map((c) => vec3(...c)) as unknown as Three), mix(vec3(0.3, 0.18, 0.1), trim, share(dice.z.greaterThan(0.5))), share(beside.greaterThan(0.62).or(up.greaterThan(2.08))))); });
        const frames = fract(along.div(1.05).add(dice.z)).sub(0.5).mul(1.05).toVar(), which = hash(int(floor(along.div(1.05).add(dice.z)).add(dice.w.mul(300)).add(share(onBack).mul(90)).add(500))).toVar(), px = frames.abs().sub(which.mul(0.12).add(0.2)).toVar(), py = up.sub(1.62).abs().sub(fract(which.mul(9)).mul(0.13).add(0.22)).toVar(), hung3 = onWall.mul(share(which.greaterThan(0.35))).mul(share(onBack.not().or(beside.greaterThan(1.05)))).mul(past(max(px, py).negate() as unknown as F, over));
        const image = mix(mix(vec3(0.2, 0.32, 0.38), vec3(0.62, 0.4, 0.2), fract(which.mul(5))), mix(vec3(0.75, 0.68, 0.55), vec3(0.16, 0.22, 0.16), fract(which.mul(13))), share(up.sub(1.58).add(sin(along.mul(9)).mul(0.05)).greaterThan(0)));
        body.assign(mix(body, select(max(px, py).greaterThan(-0.025), mix(vec3(0.09, 0.07, 0.05), vec3(0.6, 0.45, 0.25), fract(which.mul(3))), select(max(px, py).greaterThan(-0.085), vec3(0.82, 0.8, 0.75), image)), hung3));
        body.assign(body.mul(corner));
        // A sofa with cushions stands between the window and the back wall, and a lamp or a tall plant at its end.
        const sofa = at(1.6).toVar(), sx = sofa.x.sub(size.x.mul(0.5)).sub(dice.z.sub(0.5).mul(1.6)).toVar(), sy = sofa.y.add(0.8).toVar(), near16 = blur(1.6), free = share(far.greaterThan(1.6)).toVar(), seat = past(float(0.98).sub(sx.abs()) as unknown as F, near16).mul(past(select(sx.abs().greaterThan(0.8), float(0.64), float(0.86).sub(sx.abs().sub(0.68).max(0).mul(0.5))).sub(sy) as unknown as F, near16)).mul(free).toVar(), cushion = past(float(0.2).sub(max(sx.abs().sub(0.42).abs(), sy.sub(0.72).abs())) as unknown as F, near16).mul(free);
        const cloth2 = mix(mix(vec3(0.24, 0.31, 0.34), vec3(0.5, 0.42, 0.32), share(dice.w.greaterThan(0.4))), vec3(0.42, 0.18, 0.12), share(dice.x.greaterThan(0.7)));
        body.assign(mix(body, cloth2.mul(sy.mul(0.5).add(0.55)), seat)); body.assign(mix(body, mix(vec3(0.72, 0.62, 0.42), vec3(0.7, 0.67, 0.6), dice.y), cushion)); place3.assign(mix(place3, vec3(sofa, 1.6), max(seat, cushion)));
        // The lamp under the ceiling hangs on a cord, and its shade glows.
        const bulb = at(lampAt.z).sub(lampAt.xy).toVar(), hangsFree = share(lampAt.z.lessThan(far)).mul(select(more.w.greaterThan(0.94), float(0), float(1))).mul(max(seat, cushion).oneMinus()), nearLamp = blur(lampAt.z), drum = past(min(float(0.21).sub(bulb.x.abs()).sub(bulb.y.mul(more.w.mul(0.5))), float(0.13).sub(bulb.y.abs())) as unknown as F, nearLamp).mul(hangsFree).toVar(), cord = thin(bulb.x as unknown as F, 0.007, nearLamp).mul(share(bulb.y.greaterThan(0.12))).mul(hangsFree);
        body.assign(mix(body, vec3(0.07, 0.06, 0.05), cord)); body.assign(mix(body, vec3(0.8, 0.76, 0.68), drum)); shining.assign(drum.mul(bulb.y.mul(-1.6).add(0.8)));
        // Pot plants on some of the sills.
        const sill3 = at(0.14).toVar(), pot = sill3.x.sub(size.x.mul(dice.w.mul(0.6).add(0.2))).toVar(), leaf = sill3.y.sub(0.27).toVar(), round3 = vec2(pot, leaf).length(), leaves = past(float(0.17).add(sin(pot.atan(leaf).mul(9).add(dice.x.mul(20))).mul(0.055)).sub(round3) as unknown as F, blur(0.14)), clay = past(min(float(0.075).add(sill3.y.mul(0.12)).sub(pot.abs()), float(0.14).sub(sill3.y)) as unknown as F, blur(0.14)), grown = share(dice.z.greaterThan(0.3).and(dice.z.lessThan(0.62)));
        body.assign(mix(body, mix(vec3(0.07, 0.17, 0.05), vec3(0.17, 0.3, 0.1), sin(pot.mul(70)).mul(sin(leaf.mul(60))).mul(0.5).add(0.5)), leaves.mul(grown))); body.assign(mix(body, mix(vec3(0.55, 0.27, 0.16), vec3(0.75, 0.72, 0.66), dice.y), clay.mul(grown))); const planted = max(leaves, clay).mul(grown); place3.assign(mix(place3, vec3(sill3, 0.14), planted)); shining.assign(shining.mul(planted.oneMinus()));
      });
      const reach = place3.sub(lampAt).toVar(), spread = float(1.6).div(dot(reach, reach).mul(1.1).add(0.8)).add(0.17), even = float(0.75).add(place3.z.mul(-0.05));
      indoors.assign(body.mul(day.mul(exp(place3.z.mul(-0.5)).mul(0.34).add(0.035)).add(tone.mul(lit).mul(select(isOffice, even.mul(nits(98)), spread.mul(nits(70)))))).add(tone.mul(lit).mul(nits(240)).mul(shining)));
    });

    // Curtains drawn aside, a roller blind, a net over all of it, or nothing.
    const cloth = pane.add(slant.mul(DRAPE)).toVar() as unknown as V2, drawn = size.x.mul(dice.y.mul(0.17).add(0.1)), aside = past(drawn.sub(cloth.x.min(size.x.sub(cloth.x))) as unknown as F, step.x as unknown as F), pulled = past(cloth.y.sub(size.y.mul(dice.y.mul(0.62).add(0.3))) as unknown as F, step.y as unknown as F);
    const hung = select(isShop.or(isRoof).or(isCar), float(0), select(isOffice, select(dice.x.lessThan(0.4), pulled, float(0)), select(dice.x.lessThan(0.4), aside, select(dice.x.lessThan(0.62), pulled, select(dice.x.lessThan(0.76), float(0.62), float(0)))))).toVar();
    const folds = sin(cloth.x.mul(52).add(sin(cloth.x.mul(8.7).add(dice.z.mul(30))).mul(1.8))).mul(0.5).add(0.5), pleat = mix(float(1), folds.mul(0.42).add(0.66), smoothstep(0.05, 0.015, step.x).mul(select(dice.x.lessThan(0.4).or(dice.x.greaterThan(0.62)), float(1), float(0.12)))).toVar();
    const dyed = mix(mix(vec3(0.78, 0.75, 0.69), vec3(0.55, 0.5, 0.42), smoothstep(0.45, 0.5, dice.w)), mix(vec3(0.25, 0.33, 0.4), vec3(0.6, 0.36, 0.2), smoothstep(0.86, 0.88, dice.w)), smoothstep(0.7, 0.72, dice.w)).mul(pleat);
    // The head of the opening keeps the sky off the top of whatever hangs there.
    const under = smoothstep(-0.02, 0.22, size.y.sub(pane.y)).mul(0.55).add(0.45);

    // Every pane hangs a little out of true, and is drawn in a little at its edges.
    const column = floor(pane.x.div(pitch)), tilt = vec2(hash(int(column.add(dice.x.mul(900)))), hash(int(column.add(dice.z.mul(900)).add(select(pane.y.greaterThan(rail), float(37), float(0)))))).sub(0.5).mul(0.05), bow = vec2(pane.x.div(size.x), pane.y.div(size.y)).sub(0.5).mul(0.03);
    const mirror = normalize(n.add(across.mul(tilt.x.add(bow.x))).add(up.mul(tilt.y.add(bow.y)))).toVar(), out = reflect(eye.negate(), mirror).toVar();
    // Over the street stand other houses and trees: the sky shows above their line only.
    const way = out.x.atan(out.z).mul(5).toVar(), house = floor(way), line = hash(int(house.add(64))).mul(0.34).add(0.12).add(sin(way.mul(9)).mul(sin(way.mul(23))).mul(0.035)), rise = out.y.div(out.xz.length().max(1e-3)), sky = select(isRoof, float(1), smoothstep(line.sub(0.015), line.add(0.015), rise)).toVar();
    const bounce = dot(eye, mirror).clamp(0, 1).oneMinus().pow(5).mul(1 - MIRRORED).add(MIRRORED).toVar(), facade = mix(vec3(0.3, 0.27, 0.23), vec3(0.16, 0.19, 0.15), hash(int(house.add(200)))).mul(smoothstep(-0.9, 0.1, rise).mul(0.6).add(0.75)).mul(mix(vec3(1), vec3(1.3, 1.75, 2.6), lamps));
    const glass = solid.oneMinus().toVar(), through = bounce.oneMinus().toVar();
    // Whoever looks down into a window sees the evening in it all the same.
    const dusk = vec3(0.5, 0.72, 1.1).mul(day).mul(lamps).mul(0.16);
    const glow = indoors.mul(hung.oneMinus()).add(dyed.mul(hung).mul(tone).mul(lit).mul(nits(42))).mul(through).mul(under).add(facade.mul(day).mul(2.1).mul(bounce).mul(sky.oneMinus())).add(dusk).mul(glass);
    return Look({
      color: paint.mul(shade).mul(solid).add(dyed.mul(hung).mul(through).mul(under).mul(0.62).mul(glass)),
      glow: glow.add(paint.mul(tone).mul(lit).mul(nits(9)).mul(opening).mul(solid).mul(max(reveal.oneMinus().mul(0.4), side))),
      rough: mix(float(0.04), float(0.55), solid), shine: mix(sky, float(0.36), solid),
      normal: normalize(mix(cameraViewMatrix.mul(vec4(mirror, 0)).xyz, cameraViewMatrix.mul(vec4(n, 0)).xyz, solid)),
    } as never);
  })() as unknown as { get(name: string): Node };
  material.colorNode = look.get('color') as V3;
  material.emissiveNode = look.get('glow') as V3;
  material.roughnessNode = look.get('rough') as F;
  material.specularIntensityNode = look.get('shine') as F;
  material.normalNode = look.get('normal') as V3;
  return material;
}

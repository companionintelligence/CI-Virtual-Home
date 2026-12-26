import type { Vec2 } from '../../geometry/MeshBuilder';
import { roofsOf, within } from '../../house/roofs/model';
import { naturalGround, type Pad } from '../../landscape/land';
import { groundOf, inRing, site, siteOf } from './lot';
import { holds, OUTWARD, sum, type Link, type Place } from './place';
import { m, percent, type Rule } from './rule';

/** Corners of a pad in order. */
const ringOf = (p: Pad): readonly Vec2[] => p.poly ?? (p.rect ? [[p.rect.x, p.rect.z], [p.rect.x + p.rect.w, p.rect.z], [p.rect.x + p.rect.w, p.rect.z + p.rect.d], [p.rect.x, p.rect.z + p.rect.d]] : []);
/** The level places that the design asks for; those made for paths and drives, and for the houses next door, come from the planner. */
const terracesOf = (place: Place): readonly Pad[] => (place.ground.kind === 'lot' ? (place.ground.land?.pads ?? []).filter((p) => !p.graded && !p.apart) : []);
/** Height of the ground, a terrace, a deck or a step at a point, seen from a floor above it. */
function stepOut(place: Place, l: Link): number {
  const [ox, oz] = OUTWARD[l.out!], floor = l.rooms[0].floor, ground = groundOf(place);
  const roofs = place.house ? roofsOf(place.house).filter((r) => r.type === 'flat') : [], half = Math.max(0, l.w / 2 - 0.3);
  return Math.max(...[0.45, 0.75].flatMap((out) => [-half, 0, half].map((u) => [l.at[0] + ox * out + (ox === 0 ? u : 0), l.at[1] + oz * out + (oz === 0 ? u : 0)] as Vec2)).map((at) => { const roof = roofs.filter((r) => within(r.over, at[0], at[1])).map((r) => r.top(at[0], at[1])).filter((y) => y < floor + 0.4); return Math.max(ground(...at), ...roof, ...place.plan.walkable.filter((w) => holds(w.rect, at)).flatMap((w) => { const y = w.rise ? Math.max(w.y, w.rise.y1) : w.y; return y <= floor + 0.12 ? [y] : w.rise && Math.min(w.y, w.rise.y1) < floor ? [floor] : []; })); }));
}

export const LAND: readonly Rule[] = [
  {
    id: 'flat-lot', heading: 'land', why: 'A place without a rise or a fall could be anywhere.', hint: 'Give lot.land heights: a fall of 0.5 to 3 m decides where one arrives, where the terrace lies and where the water runs.',
    look(place, say) {
      const { ground, office } = place;
      if (ground.kind !== 'lot') return;
      const y = groundOf(place), all: number[] = [];
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) all.push(y(ground.w * (i / 8 - 0.5), ground.d * (j / 8 - 0.5)));
      const fall = Math.max(...all) - Math.min(...all), city = ground.context === 'city' || place.flat || ground.cover === 'urban';
      if (fall < 0.35) say(city && !office ? 'taste' : 'should', 'Lot', `level from edge to edge (${ground.w} x ${ground.d} m, ${m(fall)} of fall)`, { heavy: city && !office ? 2.6 : place.prospect ? 1.2 : 1.4 });
    },
  },
  {
    id: 'walls-too-high', heading: 'land', why: 'A garden wall over 1.2 m needs an engineer, a railing, and takes the light.', hint: 'Two walls with a planted step between them, or let the house itself hold the hill.',
    look(place, say) {
      const { ground } = place;
      if (ground.kind !== 'lot' || !ground.land) return;
      const wild = naturalGround(ground), y = groundOf(place);
      terracesOf(place).forEach((pad, i) => {
        if (!pad.wall) return;
        const ring = ringOf(pad), [cx, cz] = [sum(ring.map((p) => p[0])) / ring.length, sum(ring.map((p) => p[1])) / ring.length], high = Math.max(0, ...ring.flatMap((p, k) => [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => { const q = ring[(k + 1) % ring.length]!, x = p[0] + (q[0] - p[0]) * t, z = p[1] + (q[1] - p[1]) * t, dx = q[1] - p[1], dz = p[0] - q[0], run = Math.hypot(dx, dz) || 1, sign = (x - cx) * dx + (z - cz) * dz > 0 ? 1 : -1, ox = x + dx / run * sign * 0.7, oz = z + dz / run * sign * 0.7; return holds(place.bounds, [ox, oz], 0.4) ? 0 : Math.abs(y(ox, oz) - pad.y); })));
        if (high > 1.3) say('should', `Terrace ${i + 1}`, `its wall holds ${m(high)} of ground`, { at: [cx, cz], heavy: high > 2.2 ? 1.5 : 1 });
        else if (Math.abs(wild(cx, cz) - pad.y) < 0.12 && high < 0.2) say('taste', `Terrace ${i + 1}`, 'a wall that holds nothing', { at: [cx, cz] });
      });
    },
  },
  {
    id: 'unused-terrace', heading: 'land', why: 'Each level place costs a wall and a stair; it should be for something.', hint: 'Give it a use: arriving, eating, playing, growing, swimming. Or let the ground fall as it was.',
    look(place, say) {
      const { ground } = place;
      if (ground.kind !== 'lot') return;
      const things = [...place.outside.map((t) => t.at), ...site(place).filter((s) => s.type !== 'planting').flatMap((s) => (s.at ? [[s.at[0]!, s.at[1]!] as Vec2] : [...s.path ?? [], ...s.poly ?? []].map((p): Vec2 => [p[0]!, p[1]!])))], b = place.bounds;
      terracesOf(place).forEach((pad, i) => { const ring = ringOf(pad); if (ring.length < 3) return; const home = [[0.2, 0.2], [0.5, 0.5], [0.8, 0.8]].some(([u, v]) => inRing(ring, [b.x + b.w * u!, b.z + b.d * v!])); if (!home && !things.some((t) => inRing(ring, t))) say('should', `Terrace ${i + 1}`, 'a level place on which nothing stands and to which no path leads', { at: [sum(ring.map((p) => p[0])) / ring.length, sum(ring.map((p) => p[1])) / ring.length] }); });
    },
  },
  {
    id: 'door-in-air', heading: 'land', why: 'Somebody opens it and falls.', hint: 'A terrace, a balcony or steps before it, or a window in its place.',
    look(place, say) {
      if (!place.house) return;
      for (const l of place.links) if (l.out && !l.rooms[0].foreign) { const drop = l.rooms[0].floor - stepOut(place, l); if (drop > 0.55) say('must', l.rooms[0].name, `its door to the outside ends ${m(drop)} above the ground`, { at: l.at }); else if (drop < -0.35) say('must', l.rooms[0].name, `the ground lies ${m(-drop)} above the sill of its door`, { at: l.at }); }
    },
  },
  {
    id: 'to-the-water', heading: 'land', why: 'Water that one only sees is a picture; one wants to go down to it.', hint: 'A path of 1 m with a seat, a landing stage or steps at its end.', only: 'home',
    look(place, say) {
      const { house, ground, prospect } = place, cuts = ground.kind === 'lot' ? ground.cuts.filter((c) => c.water) : [];
      if (!house || prospect !== 'water' || cuts.length === 0) return;
      const near = (p: Vec2): boolean => cuts.some((c) => inRing(c.outline, p) || c.outline.some((q, i) => { const n = c.outline[(i + 1) % c.outline.length]!, t = Math.min(1, Math.max(0, ((p[0] - q[0]) * (n[0] - q[0]) + (p[1] - q[1]) * (n[1] - q[1])) / ((n[0] - q[0]) ** 2 + (n[1] - q[1]) ** 2 || 1))); return Math.hypot(q[0] + (n[0] - q[0]) * t - p[0], q[1] + (n[1] - q[1]) * t - p[1]) < 3.5; }));
      const reach = site(place).filter((s) => ['path', 'steps', 'stair', 'deck', 'patio', 'terrace', 'bench', 'loungers', 'lounger-set', 'jetty'].includes(s.type)).some((s) => { const w = s.w ?? 2, d = s.d ?? 2; return s.at ? [[0, 0], [-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].some(([u, v]) => near([s.at![0]! + u!, s.at![1]! + v!])) : [...s.path ?? [], ...s.poly ?? [], ...(s.type === 'jetty' ? [s.from, s.to].filter((p) => p !== undefined) as number[][] : [])].some((p) => near([p[0]!, p[1]!])); });
      if (!reach) say('should', 'Shore', 'no path, steps or seat lead to the water');
    },
  },
  {
    id: 'lot-places', heading: 'land', why: 'A lot is a floor plan without a roof: each part of it should be for something.', hint: 'Name two or three places and give each its ground: a court to arrive in, a table in the evening sun, beds, water, a slope for children.',
    look(place, say) {
      if (!place.house) return;
      const all = site(place), of = (what: RegExp): boolean => all.some((s) => what.test(s.type)) || place.outside.some((t) => what.test(t.type));
      const found = [['water', place.waters.length > 0 || of(/fountain|rill|bird-bath|hottub|pond|pool/)], ['a table', of(/table|patio-set/)], ['a seat', of(/bench|lounger|hammock|outdoor-sofa|swing|seat|chair|patio-set|picnic/)], ['beds to grow in', of(/garden-beds|vegetable-bed|greenhouse|raised|herb|crop-rows|terrace-beds/)], ['a fire', of(/fire|bbq|grill/)], ['a place to play', of(/monkeybars|swing-set|sandbox|turf|trampoline|slide/)], ['shade', of(/pergola|gazebo|umbrella/)]].filter(([, has]) => has).map(([name]) => name as string);
      if (found.length < 3) say('should', 'Lot', found.length === 0 ? 'nothing to do or to stay for on all the lot' : `outside there is only ${found.join(' and ')}`, { heavy: found.length < 2 ? 1.4 : 1 });
    },
  },
  {
    id: 'lot-share', heading: 'land', why: 'A house and its lot are drawn to each other.', hint: 'Between a tenth and a third of the lot is usual outside a city.', only: 'home',
    look(place, say) {
      const { ground } = place;
      if (ground.kind !== 'lot' || place.flat) return;
      const share = place.bounds.w * place.bounds.d / (ground.w * ground.d), city = ground.context === 'city';
      if (share > 0.55 && !city) say('should', 'Lot', `the house covers ${percent(share)} of the lot`); else if (share < 0.07) say('taste', 'Lot', `the house covers ${percent(share)} of the lot, and the rest is lawn`);
      const lawn = siteOf(place, 'planting', 'shrub', 'flowers', 'hedge', 'tree', 'grove', 'garden-beds', 'bed').length;
      if (lawn < 3 && !city) say('should', 'Garden', `${lawn === 0 ? 'no' : lawn} beds, hedges or trees: lawn up to the walls`);
    },
  },
];

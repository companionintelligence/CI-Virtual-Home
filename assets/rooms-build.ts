// The rooms loop — every room item of one storey placed, turned, tagged and themed, and the tall ones recorded
// as routing solids (anchors.solids) for the shot planner.
//
// Composed rooms (plan S3): a room with a `program` (and not `lock`ed) gets the composer's furniture set
// (assets/room-composer.ts composeHouse — THREE-free, seeded, cached per spec) after its authored items, which are
// kept exactly as pins. A room without a program takes the loop exactly as before. Under `defaults: 2`, authored
// wall-mounted items set inside their wall move out to its face and surface items authored at the desk default sit
// on whatever they stand on (snapWallMount / stackOnSurface).
// anchors.compose records every composed room for <id>.plan.json (assets/plan-export/compose.ts).
//
// Seam module (plan S0): moved verbatim out of house-builder.ts. Owner: S3 (compose).
import { fitCasters, settleThrow } from './props/page-upholstery.js';
import { PROPS } from './props/index.js';
import { DEG, hex, mix } from './build-context.js';
import { HERO_SET } from './item-map.js';
import { heroFrame } from './hero-frame.js';
import { showcase } from './showcase.js';
import { composeHouse, snapWallMount, stackOnSurface, SRC } from './room-composer.js';
import { isComposed } from './room-programs.js';
import { analyzeRoom } from './room-geo.js';
import { sunkRooms } from './arch-plan.js';
import { createRugStack, isRug } from './rug-surfaces.js';
import { defaultsAtLeast } from './spec/index.js';
import { DRESS_SRC, isDress, dressOff, dressOptIn, dressHouse } from './room-dress.js';

/** the offset of a composed item's room floor over the storey's (see buildRooms) */
const ON_FLOOR = Symbol('onFloor');

// Seat the writing desk's small goods before fixtures sample the lamp's world position.
// The Core occupies the right third. Leave its whole column free for a top-down reveal.
function dressHeroDesk(it, hero) {
  if (it.type !== 'upper-cabinets' && it.type !== 'desk-lamp' && it.type !== 'book-stack') return it;
  const { at: [x, z], side, fwd, rot, surface } = hero;
  const dx = it.at[0] - x, dz = it.at[1] - z;
  const u = dx * side[0] + dz * side[1], v = dx * fwd[0] + dz * fwd[1];
  // Shallow wall storage over the monitor leaves a clear overhead view of the Core.
  if (surface === 'desk' && it.type === 'upper-cabinets' && Math.abs(u) < 0.05 && v < -0.3 && v > -0.5 &&
      Math.cos((it.rot || 0) * DEG - rot + Math.PI) > 0.999) {
    return { ...it, d: Math.min(it.d ?? 0.35, -v - 0.16) };
  }
  const lamp = it.type === 'desk-lamp';
  if (surface !== 'writing-desk' || (!lamp && it.type !== 'book-stack')) return it;
  const { footprint: [w, d], height } = PROPS.get('writing-desk');
  if (it.y == null || Math.abs(it.y - height) > 0.005 || Math.abs(u) > w / 2 || Math.abs(v) > d / 2) return it;
  // The knuckle reaches 162 mm behind the lamp origin. Turn the shade toward the books
  // and keep both the knuckle and the entire 180 mm base inside the back edge.
  const across = lamp ? -w / 2 + 0.18 : -0.10;
  const depth = lamp ? -0.055 : -0.10;
  const at = [x + across * side[0] + depth * fwd[0], z + across * side[1] + depth * fwd[1]];
  return { ...it, at, rot: lamp ? (rot - Math.PI) / DEG + 18 : it.rot };
}

export function createRoomsBuild(bctx, { ITEMS, DESK_TOP, ON_SURFACE, kitb }) {
  const { THREE, AssetFactory, std, box, group } = bctx;

  // The registry props' build context for one house: its role colours and a per-instance seeded stream, counted
  // across the whole build (every storey), so the Nth registry prop of a house always draws the same stream.
  function propContextFor(kit) {
    let propIndex = 0;
    // A dress item (plan 5.6) draws from a stream keyed by the item alone (`dk`: its room, slot and ordinal) and never advances `propIndex`:
    // every other registry prop's stream is counted on propIndex, so one more dress item anywhere must not shift the Nth prop after it.
    const propCtx = (it, H) => ({ THREE, std, box, group, mix, hex, colors: kit.colors, rng: kit.itemRng(it.artStyle ? `art:${it.artStyle}@${it.at}` : it.src === DRESS_SRC || it.src === 'art-mounted@1' ? `dress:${it.dk ?? `${it.type}@${it.at}`}` : `${it.type}:${propIndex++}`), H });   // added/remounted prints never reseed existing furniture
    return propCtx;
  }

  // One storey's rooms (run after its structure, before its fixtures).
  function buildRooms({ spec, lv, y, H, palette, kit, anchors, put, propCtx }) {
    // rooms + items
    // The hero desk set (desk, chair, monitor, device, speakers) is placed by the hero block below from
    // hero.at/rot; 25 of the 30 specs ALSO list it as room items at the same spot. Skip those, as
    // generate_house_iso.py's draw_rooms does, or the two sets stack back-to-back and the item copy's
    // monitor back sits in front of the real screen.
    // 25 specs also list the desk set as room items at hero.at; whatever surface the hero uses, those are
    // the hero set's copy, not extra furniture (a shelf hero with a room-item desk under it is two heroes)
    const heroHere = spec.hero && spec.hero.level === lv.id;
    const stage = heroHere && showcase.some(home => home.id === spec.id) ? heroFrame(spec.hero) : null;
    // The page's own plant builders (the registry marks its plants foliage itself): a splayed leaf's box
    // covers far more than the leaf, so the scene QA's box tests would call every plant near a wall a clash.
    const PAGE_FOLIAGE = new Set(['fiddle-leaf', 'monstera', 'bonsai', 'bamboo', 'cactus-group']);
    const tidy = defaultsAtLeast(spec, 2);
    const sunk = new Set(sunkRooms(spec, lv));
    const placeRug = createRugStack(THREE);
    const noDress = dressOff();   // ?dress=0: the exact BEFORE of a dressed house (every dress item left out, baked or live)
    for (const room of lv.rooms || []) {
      let items = room.items || [];
      // a composed piece stands on the room's own floor: a raised platform or a sunken pit (rooms[].floorOffset, S2) moves it with the floor —
      // the composer lays a room out in the storey's frame. (Authored items carry their own y.) Carried on the item as a symbol so the
      // tidy pass's copies keep it.
      const floorOff = typeof room.floorOffset === 'number' && (room.floorOffset > 0 || sunk.has(room)) ? room.floorOffset : 0;
      if (isComposed(room)) {
        const res = composeHouse(spec).get(room);
        if (res) {
          items = [...items, ...res.items.map(it => (floorOff ? { ...it, [ON_FLOOR]: floorOff } : it))];
          (anchors.compose ||= []).push({ level: lv.id, room: room.no ?? room.name, name: room.name, program: res.program, style: res.style, items: res.items });
        }
      }
      // the dress phase (plan 5.6): a room that opts in with an explicit `dress.level` and carries no baked dress item of its own is dressed live
      if (noDress) items = items.filter(it => !isDress(it));
      else if (dressOptIn(room) && !items.some(isDress)) {
        const d = dressHouse(spec).get(room);
        if (d && d.items.length) items = [...items, ...d.items.map(it => (floorOff ? { ...it, [ON_FLOOR]: floorOff } : it))];
      }
      // dress items build last in their room, baked or live, whatever order the spec lists them in: the build order is what object and material ids (and so
      // ties in the render sort) follow, and a baked room must build exactly what the live phase builds
      if (!noDress && items.some(isDress)) items = [...items.filter(it => !isDress(it)), ...items.filter(isDress)];
      if (tidy) {
        const geo = analyzeRoom(spec, lv, room);
        items = items.map(it => { if (it.src === SRC || it.src === DRESS_SRC) return it; const a = snapWallMount(it, geo) || it; return stackOnSurface(a, items) || a; });
      }
      const beds = [], throws = [];
      for (const item of items) {
        const it = stage ? dressHeroDesk(item, stage) : item;
        if (heroHere && HERO_SET.has(it.type) && Math.hypot(it.at[0] - spec.hero.at[0], it.at[1] - spec.hero.at[1]) < 1.3) continue;
        const prop = PROPS.get(it.type);
        const fn = ITEMS[it.type] || (prop && (p => prop.create(p, propCtx(it, H)))); if (!fn) continue;
        const yy = y + (it[ON_FLOOR] || 0) + ((ON_SURFACE.has(it.type) || (prop && prop.surface)) ? (it.y ?? DESK_TOP) : (it.y ?? (prop && prop.mountY) ?? 0));   // mountY: a wall-mounted prop's default height
        const o = put(() => fn(it, { H, y, palette }), it.at[0], it.at[1], yy, null, 'item');
        o.rotation.y = (it.rot || 0) * DEG;   // core-shelf: rot is the wall heading, the plank extends the other way
        if (it.type === 'task-chair') fitCasters(THREE, o);
        if (it.type.endsWith('-bed')) beds.push(o);
        if (it.type === 'throw-blanket') throws.push(o);
        if (isRug(it.type)) placeRug(o, it.type);
        o.userData.room = room.name;
        o.userData.itemType = it.type;
        o.userData.onSurface = ON_SURFACE.has(it.type) || !!(prop && prop.surface);
        o.userData.mounted = !!(prop && prop.mountY !== undefined);   // art, sconces, upper cabinets: they live IN the wall plane by design, whatever y they mount at
        o.userData.foliage = !!(prop && prop.foliage) || PAGE_FOLIAGE.has(it.type);
        if (it.src === DRESS_SRC) o.userData.dress = true;   // the shot planner and the QA gates skip small dress items as camera obstacles
        kitb.themeItem(kit, o, it);   // props take the house's role colours; the Core and explicitly coloured items keep theirs (kit-build.ts)
        // anything the door-to-core eye (1.45 m up) could meet is a routing obstacle on this storey — a desk
        // ornament sitting at DESK_TOP + its own height clears 1.1 m easily without blocking anything at floor
        // or eye level, so this reads o.userData.onSurface (registry surface: true included) rather than
        // re-testing the legacy ON_SURFACE set alone, which every registry prop fails by construction.
        o.updateMatrixWorld(true);
        const bb = new THREE.Box3().setFromObject(o);
        if (bb.max.y > y + 1.1 && !o.userData.onSurface) (anchors.solids[lv.id] ||= []).push({ minX: bb.min.x, maxX: bb.max.x, minZ: bb.min.z, maxZ: bb.max.z, top: bb.max.y, type: it.type });
        if (o.userData.coreShelf) {
          const a = o.userData.coreShelf.core.userData.core.anchors(), back = a.back, floor = y + 0.01, topY = yy + o.userData.coreShelf.h;
          put(() => AssetFactory.createCable([a.inlet, a.inlet.clone().add(back.clone().multiplyScalar(0.05)), new THREE.Vector3(a.inlet.x + back.x * 0.08, topY - 0.15, a.inlet.z + back.z * 0.08), new THREE.Vector3(a.inlet.x + back.x * 0.06, floor + 0.2, a.inlet.z + back.z * 0.06), new THREE.Vector3(a.inlet.x + back.x * 0.1, floor, a.inlet.z + back.z * 0.1)], 'power'), 0, 0, 0, 'Shelf Power Cord');
        }
      }
      for (const loose of throws) settleThrow(THREE, loose, beds);
    }
  }

  return { propContextFor, buildRooms };
}

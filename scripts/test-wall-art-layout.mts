// @check-house node-test
// @check-house quick
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { aabb, analyzeRoom, itemObb, overlap } from '../assets/room-geo.js';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { openingFrames } from '../assets/arch-plan.ts';
import { createStairBuilder, houseStairs } from '../assets/stairs.ts';
import { createBuildContext } from '../assets/build-context.ts';
import { cafeCurtain } from '../assets/props/windows.ts';
import { planHomeArt, ART_SOURCE, ART_TYPES, artIssues, ART_TOP, artVertical } from './wall-art-layout.mts';
const fixture = () => ({ id: 'art-layout-fixture', defaults: 2, palette: { wall: '#dddddd', trim: '#ffffff', accent: '#b75e3c' }, levels: [{ id: 'l1', y: 0, height: 2.7,
  footprint: [{ x: -2.5, z: -2.5, w: 5, d: 5 }], openings: [{ side: 'N', at: 0, type: 'window', w: 1.5, h: 1.2, sill: .9 }],
  rooms: [{ name: 'Living Room', bounds: { x: -2.5, z: -2.5, w: 5, d: 5 }, items: [
    { type: 'wall-art', at: [-1.65, -2.417], rot: 0, y: .65, w: .55, h: .5, motif: 'botanical' },
    { type: 'writing-desk', at: [0, 1.3], w: 1.2 },
  ] }], partitions: [] }] });
test('art is raised and backed by a real wall, avoiding the window and furniture', () => {
  const input = fixture(), untouched = structuredClone(input), result = planHomeArt(input);
  assert.deepEqual(input, untouched, 'the source must not be mutated during planning');
  assert.deepEqual(result.report.unresolved, []);
  const lv = result.spec.levels[0], room = lv.rooms[0], art = room.items[0];
  assert(Math.abs(artVertical(art)[1] - ART_TOP) < .002);
  assert.deepEqual(room.items.find(i => i.type === 'writing-desk'), untouched.levels[0].rooms[0].items[1]);
  for (const it of room.items.filter(i => ART_TYPES.has(i.type))) assert.deepEqual(artIssues(result.spec, lv, room, it, room.items), []);
});
test('3–10 new prints are distinct within a home and layout refresh is idempotent', () => {
  const first = planHomeArt(fixture()), second = planHomeArt(first.spec);
  assert(first.report.added.length >= 3 && first.report.added.length <= 10);
  assert.equal(new Set(first.report.added.map(i => i.artStyle)).size, first.report.added.length);
  assert.deepEqual(second.spec, first.spec);
  assert.equal(second.spec.levels[0].rooms[0].items.filter(i => i.src === ART_SOURCE).length, first.report.added.length);
});
test('an artwork reviewed from a dress bake retains its seed without remaining disposable dress output', () => {
  const input = fixture(); Object.assign(input.levels[0].rooms[0].items[0], { src: 'dress@1', dk: 'l1.01:art:0' });
  const { spec, report } = planHomeArt(input); assert.deepEqual(report.unresolved, []);
  const art = spec.levels[0].rooms[0].items[0]; assert.equal(art.src, 'art-mounted@1'); assert.equal(art.dk, 'l1.01:art:0');
});

test('edgeZ selects the actual opening wall without leaking onto another same-side edge', () => {
  const spec = fixture(), lv = spec.levels[0], room = lv.rooms[0];
  lv.footprint.unshift({ x: -8, z: -2.5, w: 3, d: 5 });
  const win = { side: 'W', at: 0, type: 'window', w: 1, h: 1.2, sill: .9, edgeZ: -2.5 };
  lv.openings = [win];
  const art = { type: 'wall-art', at: [-2.412, 0], rot: 90, y: 1.5, w: .5, h: .5 };
  assert.deepEqual(artIssues(spec, lv, room, art, [art], analyzeRoom(spec, lv, room)), ['window or glazing overlap']);
  const otherRoom = { ...room, bounds: lv.footprint[0] }, otherArt = { ...art, at: [-7.912, 0] };
  assert.deepEqual(artIssues(spec, lv, otherRoom, otherArt, [otherArt]), [], 'ignore the phantom window in the old room analysis');
  win.edgeZ = -8;
  assert.deepEqual(artIssues(spec, lv, room, art, [art]), [], 'a window on the other W edge cannot block this wall');
});

test('window casing, stool/apron and declared surround need clearance in both axes', () => {
  const spec = fixture(), lv = spec.levels[0], room = lv.rooms[0];
  const check = (x: number, y: number) => {
    const art = { type: 'wall-art', at: [x, -2.412], rot: 0, y, w: .4, h: .2 };
    return artIssues(spec, lv, room, art, [art]);
  };
  assert.deepEqual(check(1.05, 1.5), ['window or glazing overlap'], 'bare glazing clears but trim does not');
  assert.deepEqual(check(1.13, 1.5), []);
  assert.deepEqual(check(0, 2.3), ['window or glazing overlap'], 'include the casing above the opening');
  assert.deepEqual(check(0, 2.35), []);
  assert.deepEqual(check(0, .68), ['window or glazing overlap'], 'include the apron below the sill');
  assert.deepEqual(check(0, .62), []);
  Object.assign(lv.openings[0], { surround: { kind: 'casing', w: .2 } });
  assert.deepEqual(check(1.2, 1.5), ['window or glazing overlap'], 'surround and projecting sill exceed native trim');
  assert.deepEqual(check(1.26, 1.5), []);
  Object.assign(lv.openings[0], { surround: { kind: 'stone' } });
  assert.deepEqual(check(1.19, 1.5), ['window or glazing overlap'], 'honour the default stone surround width');
  assert.deepEqual(check(1.22, 1.5), []);
});

test('full curtain envelope includes finials and stand-off, but not the opposite wall face', () => {
  const spec = fixture(), lv = spec.levels[0], room = lv.rooms[0]; lv.openings = [];
  const art = { type: 'wall-art', at: [.8, -2.412], y: 1.5, w: .4, h: .4 };
  const curtain = { type: 'curtains', at: [0, -2.25], rot: 0, w: 1, h: 2.4 };
  assert.equal(overlap(itemObb(art)!, itemObb(curtain)!), 0, 'thin plan boxes miss this cover');
  const check = () => artIssues(spec, lv, room, art, [art, curtain]);
  assert.deepEqual(check(), ['curtain envelope overlap (curtains)']);
  art.at[0] = .83;
  assert.deepEqual(check(), [], 'clear the finials by over 70 mm');
  art.at[0] = .8; curtain.h = .9;
  assert.deepEqual(check(), [], 'a short curtain remains below the frame');
  curtain.h = 2.4; curtain.at[1] = -2.57; curtain.rot = 180;
  assert.deepEqual(check(), [], 'curtain hangs beyond the other wall face');
});

test('curtain envelope can reach art around a perpendicular wall corner', () => {
  const spec = fixture(), lv = spec.levels[0], room = lv.rooms[0]; lv.openings = [];
  const art = { type: 'wall-art', at: [-2.02, -2.412], y: 1.5, w: .4, h: .4 };
  const curtain = { type: 'curtains', at: [-2.412, -2.15], rot: 90, w: 1.1 };
  assert.equal(overlap(itemObb(art)!, itemObb(curtain)!), 0, 'the corner gap still needs its 70 mm clearance');
  assert.deepEqual(artIssues(spec, lv, room, art, [art, curtain]), ['curtain envelope overlap (curtains)']);
  art.at[0] = -1.9;
  assert.deepEqual(artIssues(spec, lv, room, art, [art, curtain]), []);
});

test('cafe curtain envelope follows explicit rod height and lift rather than the default catalogue span', () => {
  const spec = fixture(), lv = spec.levels[0], room = lv.rooms[0]; lv.openings = [];
  const art = { type: 'wall-art', at: [0, -2.412], y: 1.55, w: .4, h: .3 };
  const curtain = { type: 'cafe-curtain', at: [0, -2.328], w: 1, h: .8, y: .4 };
  assert.deepEqual(artVertical(curtain).map(n => Math.round(n * 1000) / 1000), [.885, 1.219]);
  assert.deepEqual(artIssues(spec, lv, room, art, [art, curtain]), [], 'actual short curtain clears the art above it');
  curtain.y = .7;
  assert.deepEqual(artIssues(spec, lv, room, art, [art, curtain]), ['curtain envelope overlap (cafe-curtain)']);
});

test('partition leaf side follows native +90 degree rotation, including reversed endpoints and inward swing',()=>{
 for(const reversed of [false,true])for(const inward of [false,true]){
  const spec=fixture(),lv=spec.levels[0];lv.openings=[];
  const west={name:'West',bounds:{x:-2.5,z:-2.5,w:2.5,d:5},items:[]},east={name:'East',bounds:{x:0,z:-2.5,w:2.5,d:5},items:[]};lv.rooms=[west,east] as any;
  lv.partitions=[{from:[0,reversed?2.5:-2.5],to:[0,reversed?-2.5:2.5],door:2.5,doorW:.9,doorStyle:'panel',doorSwing:inward?'in':'out'}] as any;
  const a={type:'wall-art',at:[-.078,1.15],rot:270,y:1.5,w:.4,h:.4},b={...a,at:[.078,1.15],rot:90};
  assert.deepEqual(artIssues(spec,lv,west,a,[a]),inward?['door leaf sweep']:[]);
  assert.deepEqual(artIssues(spec,lv,east,b,[b]),inward?[]:['door leaf sweep']);
  assert.deepEqual(artIssues(spec,lv,east,{...b,at:[.078,-1.15]},[]),[],'do not mirror an extra leaf beyond the latch-side jamb');
 }
});

for (const id of ['lakecabin', 'mesamariposa']) test(`${id}: reviewed source art clears the canonical checker`, () => {
  const spec = JSON.parse(fs.readFileSync(new URL(`../content/houses/${id}.json`, import.meta.url), 'utf8'));
  const before = JSON.stringify(spec); let checked = 0;
  for (const lv of spec.levels) for (const room of lv.rooms) for (const [index, art] of (room.items || []).entries()) {
    if (!ART_TYPES.has(art.type)) continue;
    checked++;
    assert.deepEqual(artIssues(spec, lv, room, art, lv.rooms.flatMap(r => r.items || [])), [], `${lv.id}/${room.name}/${index}`);
  }
  assert(checked > 0, 'the fixture must contain art');
  assert.equal(JSON.stringify(spec), before, 'checking must not move or reorder items');
});

test('Lake kitchen has three matching curtains with rods at the actual window heads and separated finials', () => {
  const spec = JSON.parse(fs.readFileSync(new URL('../content/houses/lakecabin.json', import.meta.url), 'utf8'));
  const lv = spec.levels[0], kitchen = lv.rooms.find(r => r.name === 'Kitchen');
  const windows = openingFrames(lv, undefined, spec).filter(f => f.side === 'N' && f.kind === 'window' && f.sill === 1.5);
  const curtains = kitchen.items.filter(it => it.type === 'cafe-curtain');
  assert.equal(windows.length, 3); assert.equal(curtains.length, 3);
  assert.equal(new Set(curtains.map(it => it.dk)).size, 3, 'unique stable dressing identities');
  const ctx = { ...createBuildContext({ THREE }), colors: { metal: 0x555555, fabric2: 0xdbccb8 } };
  const boxes: any[] = [];
  for (const win of windows) {
    const it = curtains.find(c => Math.abs(c.at[0] - win.op.at) < .001); assert(it, 'one centred curtain per window');
    assert.equal(it.color, curtains[0].color); assert.equal(it.h, curtains[0].h); assert.equal(it.w, curtains[0].w);
    assert(Math.abs(it.y + it.h - win.top) < 1e-6, 'rod centre at openingFrames top');
    const g = cafeCurtain(it, ctx); g.position.set(it.at[0], lv.y + it.y, it.at[1]); g.rotation.y = (it.rot || 0) * Math.PI / 180;
    g.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(g); boxes.push(box);
    assert(Math.abs(box.max.y - (lv.y + win.top + .019)) < 1e-6, 'built finial top includes the rod radius');
    // The finite cloth shell extends ~0.08 mm below its nominal hem.
    assert(Math.abs(box.min.y - (lv.y + artVertical(it)[0])) < .0002, 'built hem follows explicit h/y within cloth thickness');
    assert(box.min.x > win.edge.a[0] && box.max.x < win.edge.b[0], 'full curtain has real wall backing');
  }
  boxes.sort((a, b) => a.min.x - b.min.x);
  for (let i = 1; i < boxes.length; i++) assert(boxes[i].min.x - boxes[i - 1].max.x >= .025 - 1e-6, 'full rods/finials stay separated');
});

test('Lake art clears complete built stair flights, landing, stringers, rails and newels in world space', () => {
  const spec = JSON.parse(fs.readFileSync(new URL('../content/houses/lakecabin.json', import.meta.url), 'utf8'));
  const stairs = houseStairs(spec); assert.equal(stairs.length, 1);
  const { plan, st } = stairs[0];
  assert.equal(plan.rise, 2.8); assert.equal(plan.flights.length, 2);
  assert(Math.abs(plan.y + plan.landings[0].y - 1.8) < 1e-6, 'turn landing is at world Y=1.8');
  const stair = createStairBuilder({ THREE, ProceduralArchitecture: {} }).build(plan, st);
  stair.position.set(st.at[0], plan.y, st.at[1]); stair.rotation.y = (st.rot || 0) * Math.PI / 180; stair.updateMatrixWorld(true);
  const meshes: any[] = []; stair.traverse(m => { if (m.isMesh) meshes.push(m); });
  assert.equal(meshes.filter(m => m.geometry.type === 'CylinderGeometry').length, 4, 'all four inclined handrails are included');
  assert.equal(meshes.filter(m => m.geometry.parameters?.height === 1).length, 8, 'all eight end newels are included');
  assert(Math.abs(new THREE.Box3().setFromObject(stair).max.y - 4.2) < 1e-6, 'upper newels extend past the upper floor');
  const parts = meshes.map(m => new THREE.Box3().setFromObject(m));
  const frameBox = (lv, it) => {
    const b = aabb(itemObb(it)!), [lo, hi] = artVertical(it);
    return new THREE.Box3(new THREE.Vector3(b.x0, lv.y + lo, b.z0), new THREE.Vector3(b.x1, lv.y + hi, b.z1));
  };
  const gap = (a, b) => Math.hypot(...['x', 'y', 'z'].map(k => Math.max(0, a.min[k] - b.max[k], b.min[k] - a.max[k])));
  let checked = 0;
  for (const lv of spec.levels) for (const room of lv.rooms) for (const it of room.items) {
    if (!ART_TYPES.has(it.type)) continue;
    checked++; const frame = frameBox(lv, it).expandByScalar(.005);
    for (const part of parts) assert(gap(frame, part.clone().expandByScalar(.005)) >= .1 - 1e-6,
      `${lv.id}/${room.name}/${it.artStyle || it.motif || it.type}: stair clearance including 5 mm allowances`);
  }
  assert.equal(checked, 14);
  // Positive collision controls use the old source poses and the same full geometry.
  const lv = spec.levels[0], hall = lv.rooms.find(r => r.name === 'Stair Hall');
  for (const old of [{ ...hall.items[0], y: 1.479 }, { ...hall.items[2], at: [2.922, .615], y: 1.549 }])
    assert(parts.some(part => frameBox(lv, old).intersectsBox(part)), 'old pose must expose the landing/newel conflict');
});

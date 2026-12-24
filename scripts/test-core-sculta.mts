// @check-house quick
// Geometric and behavioral contracts for the generated solids in the real Core.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { CORE_SCULTA_SOURCE_SHA } from '../assets/core-sculta-data.ts';
import { coreLidPose, coreScultaGeometry } from '../assets/core-sculta.ts';
import { refineCores, corePowerParts } from '../assets/core-enclosure.ts';

const page = fs.readFileSync(new URL('../room-creator.html', import.meta.url), 'utf8');
const start = page.indexOf('      createCompanionCore('), end = page.indexOf('      // A cable:', start);
const factory = vm.runInNewContext(`({${page.slice(start,end)}})`, { THREE, AssetFactory: {
  _coreMeshMaterial: () => new THREE.MeshStandardMaterial({ color: 0xf3f3f1 }), _coreMeshDepth: () => new THREE.MeshDepthMaterial(),
  _coreFinTexture: () => null, _coreGlowTexture: () => null,
} });
const near = (a: number, b: number, message = '') => assert(Math.abs(a-b)<1e-7, `${message}: ${a} != ${b}`);
function make(finish: string, pose: string) {
  const root = factory.createCompanionCore({ finish, pose }), scene = new THREE.Scene(); scene.add(root); scene.updateMatrixWorld(true);
  const state = root.userData.core, anchors = state.anchors(), transform = root.getObjectByName('chassis').matrix.clone();
  const identities = { core: state, anchors: state.anchors, box: state.box, spin: state.spin, tick: state.tick };
  refineCores({ __THREE: THREE, __houseDebug: () => ({ scene, renderer: { capabilities: { getMaxAnisotropy: () => 4 } } }) }, root);
  return { root, scene, state, anchors, transform, identities };
}

test('generated geometry is pinned to the authored Sculta source', () => {
  const bytes = fs.readFileSync(new URL('../assets/models/core-sculta/enclosure.sculta', import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), CORE_SCULTA_SOURCE_SHA);
});

for (const name of ['front','lid'] as const) test(`${name}: closed, finite, manifold and within the mobile geometry budget`, () => {
  const g = coreScultaGeometry(THREE,name), p = g.attributes.position, normals = g.attributes.normal, index = g.index!;
  const vertices = new Map<string,number>(), ids: number[] = [], edges = new Map<string,number>();
  for (let i=0;i<p.count;i++) {
    const xyz = [p.getX(i),p.getY(i),p.getZ(i)]; assert(xyz.every(Number.isFinite));
    near(Math.hypot(normals.getX(i),normals.getY(i),normals.getZ(i)),1,'unit normal');
    const key=xyz.map(n=>Math.round(n*1e7)).join(',');if(!vertices.has(key))vertices.set(key,vertices.size);ids.push(vertices.get(key)!);
  }
  for(let i=0;i<index.count;i+=3){const ids3=[ids[index.getX(i)],ids[index.getX(i+1)],ids[index.getX(i+2)]];assert.equal(new Set(ids3).size,3);
    for(let j=0;j<3;j++){const a=ids3[j],b=ids3[(j+1)%3],key=a<b?`${a}:${b}`:`${b}:${a}`;edges.set(key,(edges.get(key)||0)+1);}}
  assert([...edges.values()].every(n=>n===2),'every welded triangle edge has exactly two incident faces');
  const genus=(2-(vertices.size-edges.size+index.count/3))/2;assert.equal(genus,name==='front'?5:3);
  assert(index.count/3<1000,'each solid stays under 1,000 triangles');
  const b=g.boundingBox!;near(b.max.x-b.min.x,.232);near(b.max.y-b.min.y,.09);
  near(b.max.z-b.min.z,name==='front'?.00175:.205);
});

test('front plate has physical USB, audio and power openings with surrounding solid metal', () => {
  const mesh=new THREE.Mesh(coreScultaGeometry(THREE,'front'),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));mesh.updateMatrixWorld(true);
  const hits=(x:number,y:number)=>new THREE.Raycaster(new THREE.Vector3(x,y,.01),new THREE.Vector3(0,0,-1),0,.02).intersectObject(mesh).length;
  const row=.09*.78-.045;
  for(const x of [.232*.045,.232*.125,.232*.205,.232*.255,.232*.36])assert.equal(hits(x,row),0,'clear through-port');
  assert(hits(0,0)>0);assert(hits(.075,row)>0,'metal web between audio and power');
});

test('lid first releases the rear lip, then slides away from the button, then lifts clear', () => {
  assert.deepEqual(coreLidPose(0),{open:0,y:0,z:0});assert.deepEqual(coreLidPose(NaN),coreLidPose(0));assert.deepEqual(coreLidPose(-1),coreLidPose(0));
  near(coreLidPose(.08).y,.0015);near(coreLidPose(.08).z,0);near(coreLidPose(.35).z,-.04);near(coreLidPose(.35).y,.0015);
  near(coreLidPose(1).y,.125);near(coreLidPose(1).z,-.09);assert.deepEqual(coreLidPose(2),coreLidPose(1));
});

for(const finish of ['chalk','charcoal'])for(const pose of ['prone','upright'])test(`${finish}/${pose}: existing bounds, anchors, controls and interiors survive random-access lid poses`,()=>{
  const h=make(finish,pose),body=h.root.getObjectByName('chassis'),lid=h.root.getObjectByName('service lid');
  const identities=h.identities;assert.equal(h.state,identities.core);for(const k of ['anchors','box','spin','tick'])assert.equal(h.state[k],identities[k]);
  assert.deepEqual(body.matrix.toArray(),h.transform.toArray());
  for(const k of ['inlet','io','back'])h.state.anchors()[k].toArray().forEach((v,i)=>near(v,h.anchors[k].toArray()[i]));
  const expected=pose==='prone'?[.2338,.094000002,.2076]:[.090750002,.2338,.2076];
  const closed=h.state.box().getSize(new THREE.Vector3()).toArray();closed.forEach((v,i)=>near(v,expected[i]));
  const inner:any[]=[];h.root.traverse(o=>{if(o.isMesh&&o.visible&&o.userData.coreSurface==='interior')inner.push({o,g:o.geometry,m:o.material,matrix:o.matrix.clone()});});assert.equal(inner.length,48);
  const parts=corePowerParts(h.root),materials=[parts.button,parts.ring,parts.bezel].map(o=>o.material),closedLid=lid.matrix.clone();
  const fields=lid.children.filter(o=>o.geometry?.userData.coreVentLayout);assert.equal(fields.length,3);
  for(const face of fields){const {width,height}=face.geometry.userData.coreVentLayout,p=face.geometry.attributes.position,uv=face.geometry.attributes.uv;
    for(let i=0;i<p.count;i++){near(uv.getX(i),p.getX(i)/width+.5);near(uv.getY(i),p.getY(i)/height+.5);}}
  for(const v of [1,.35,.08,.7,0,1,0]){h.state.setOpen(v);h.state.setPower(.5,true);h.scene.updateMatrixWorld(true);near(h.state.open,v);
    assert.deepEqual([parts.button,parts.ring,parts.bezel].map(o=>o.material),materials);near(parts.bezel.material.emissiveIntensity,1.6);
    for(const i of inner){assert.equal(i.o.geometry,i.g);assert.equal(i.o.material,i.m);assert.deepEqual(i.o.matrix.toArray(),i.matrix.toArray());assert.equal(i.o.castShadow,false);assert.equal(i.o.receiveShadow,false);}}
  assert.deepEqual(lid.matrix.toArray(),closedLid.toArray());h.state.box().getSize(new THREE.Vector3()).toArray().forEach((v,i)=>near(v,closed[i]));
  h.state.setPower(1);h.state.spin(.4);h.state.tick(.1);assert(h.root.getObjectByName('fan rotor').rotation.y>.4);
});

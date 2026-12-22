// CPU source checks; no website asset emission or renderer.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import {compactModelGeometry,nativeFaceSearch,weldHomeModel} from '../assets/home-model-geometry.ts';
import {mergeVertices} from '../assets/vendor/three/utils/BufferGeometryUtils.js';
function fixture(){
 const g=new THREE.BoxGeometry(1,.1,.5),n=g.attributes.normal;
 g.setAttribute('surfaceTangent',new THREE.Float32BufferAttribute(Array.from({length:n.count},()=>[.70710677,.70710677,0,1]).flat(),4));
 g.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:n.count},()=>[.684,.811,.957]).flat(),3));
 g.setAttribute('surfaceUv',new THREE.Float32BufferAttribute(Array.from({length:n.count},(_,i)=>[i*.002,i*.003]).flat(),2));
 const m=new THREE.MeshStandardMaterial();m.userData.worldUV={period:[1,1]};return{g,m};
}
test('compact storage preserves positions, topology, UV0 and source geometry',()=>{
 const {g,m}=fixture(),before=g.clone(),r=compactModelGeometry(THREE,g,m,{copy:true});
 assert.notEqual(r.geometry,g);assert(r.stats.bytesAfter<r.stats.bytesBefore);
 for(const name of ['position','uv'])assert.deepEqual(r.geometry.attributes[name].array,before.attributes[name].array);
 assert.deepEqual(r.geometry.index.array,before.index.array);
 for(const name of Object.keys(g.attributes))assert.deepEqual(g.attributes[name].array,before.attributes[name].array);
 assert.equal(r.geometry.attributes.normal.normalized,true);assert.equal(r.geometry.attributes.color.normalized,true);
 assert(r.stats.normalError<=1/65534);assert(r.stats.tangentError<=1/65534);assert(r.stats.colourError<=1/510);
});
test('physical surface UVs are packed only inside the half-texel error bound',()=>{
 const {g,m}=fixture(),uv=g.attributes.surfaceUv;uv.setXY(0,1.0007,-.12131);
 const r=compactModelGeometry(THREE,g,m);assert(r.geometry.attributes.surfaceUv.isFloat16BufferAttribute);
 assert(r.stats.surfaceUvError.every((e:number)=>e<=1/128*.5));
 const large=fixture();large.m.userData.worldUV.period=[.00001,.00001];large.g.attributes.surfaceUv.setXY(0,123.4567,-12.34567);
 const original=large.g.attributes.surfaceUv;const b=compactModelGeometry(THREE,large.g,large.m);
 assert.equal(b.geometry.attributes.surfaceUv,original,'keep float UVs when half precision would misalign relief');
});
test('post-batch compaction is idempotent and preserves vertex shade values within half an 8-bit step',()=>{
 const {g,m}=fixture(),first=compactModelGeometry(THREE,g,m),second=compactModelGeometry(THREE,first.geometry,m);
 assert.equal(second.stats.bytesAfter,first.stats.bytesAfter);
 for(let i=0;i<g.attributes.color.count;i++)assert(Math.abs(g.attributes.color.getX(i)-.684)<=1/510);
 assert.deepEqual(second.stats.attributes,[]);
});
test('unbounded vertex colors and invalid direction inputs retain their original representation',()=>{
 const {g,m}=fixture();g.attributes.color.setX(0,2);g.attributes.normal.setY(0,NaN);
 const colour=g.attributes.color,normal=g.attributes.normal;compactModelGeometry(THREE,g,m);
 assert.equal(g.attributes.color,colour);assert.equal(g.attributes.normal,normal);
});
test('Node/browser model welding exactly matches the pinned Three tuple welder',()=>{
 for(const source of [new THREE.BoxGeometry(1,.1,.5).toNonIndexed(),new THREE.CylinderGeometry(.3,.4,.6,24).toNonIndexed()]){
  const p=source.attributes.position;source.setAttribute('surfaceUv',new THREE.Float32BufferAttribute(Array.from({length:p.count},(_,i)=>[p.getX(i)*3.7,p.getZ(i)*2.3]).flat(),2));
  const expected=mergeVertices(source,1e-7),actual=weldHomeModel(THREE,source,1e-7);
  assert.deepEqual(actual.index.array,expected.index.array);
  for(const name of Object.keys(source.attributes))assert.deepEqual(actual.attributes[name].array,expected.attributes[name].array);
 }
});
test('face acceleration returns exactly the exhaustive material/normal-aware choice, including ties',()=>{
 const materials=[{},{}],faces:any[]=[];
 for(let i=0;i<160;i++){
  const x=(i%10)*.13,y=Math.floor(i/10)*.07,z=Math.sin(i*1.7)*.1;
  const tri=new THREE.Triangle(new THREE.Vector3(x,y,z),new THREE.Vector3(x+.08,y+.01,z+.03),new THREE.Vector3(x+.01,y+.06,z+.02));
  faces.push({tri,normal:tri.getNormal(new THREE.Vector3()),material:materials[i%2],attrs:{color:[]}});
 }
 faces.push({...faces[0]});const search=nativeFaceSearch(faces),closest=new THREE.Vector3();
 for(let i=0;i<800;i++){
  const point=new THREE.Vector3(Math.sin(i*2.31)*1.5+.5,Math.cos(i*.731)*1.2+.4,Math.sin(i*.53)*.5),direction=new THREE.Vector3(Math.sin(i),Math.cos(i),.2).normalize().multiplyScalar(i%3===0?1.00001:i%3===1?.99999:1);
  for(const material of [undefined,...materials]){
   let expected:any,score=Infinity;
   for(const face of faces){if(material&&face.material!==material)continue;face.tri.closestPointToPoint(point,closest);const d=point.distanceToSquared(closest)+.0001*(1-direction.dot(face.normal));if(d<score){score=d;expected=face;}}
   assert.equal(search(point,direction,closest,material),expected);
  }
 }
 assert.equal(search(faces[0].tri.a,faces[0].normal,closest),faces[0],'first source face wins an exact tie');
});

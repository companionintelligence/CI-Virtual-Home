#!/usr/bin/env -S node --experimental-strip-types
// @check-house quick
// @check-house node-test
// Pure CPU geometry tests. No build, scene traversal, browser or GPU.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from '../assets/vendor/three/three.module.min.js';
import { bevelCylinder } from '../assets/surface-bevel-cylinder.ts';

const close=(a:number,b:number,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<=tolerance,`${a} != ${b} (tol ${tolerance})`);
const target=(g=new THREE.CylinderGeometry(.35,.35,.6,16))=>new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x765432}));
const bounds=(g,matrix=new THREE.Matrix4())=>{
  const result=new THREE.Box3(),p=new THREE.Vector3();
  for(let i=0;i<g.attributes.position.count;i++)result.expandByPoint(p.fromBufferAttribute(g.attributes.position,i).applyMatrix4(matrix));
  return result;
};
const snapshot=g=>({
  json:JSON.stringify(g.toJSON()),index:g.index,attrs:{...g.attributes},userData:g.userData,
  boundingBox:g.boundingBox,boundingSphere:g.boundingSphere,
  arrays:Object.fromEntries(Object.entries(g.attributes).map(([k,a]:[string,any])=>[k,Array.from(a.array??a.data.array)])),
  indexArray:Array.from(g.index?.array??[]),
});
const unchanged=(g,old)=>{
  assert.equal(JSON.stringify(g.toJSON()),old.json);assert.equal(g.index,old.index);assert.equal(g.userData,old.userData);
  assert.deepEqual(g.attributes,old.attrs);assert.equal(g.boundingBox,old.boundingBox);assert.equal(g.boundingSphere,old.boundingSphere);
  for(const [k,a] of Object.entries(g.attributes) as [string,any][])assert.deepEqual(Array.from(a.array??a.data.array),old.arrays[k]);
  assert.deepEqual(Array.from(g.index?.array??[]),old.indexArray);
};
function worldMatrix(mesh){
  const nodes:any[]=[];for(let n=mesh;n;n=n.parent)nodes.unshift(n);
  const m=new THREE.Matrix4(),local=new THREE.Matrix4();
  for(const n of nodes){
    if(n.matrixWorldAutoUpdate===false)m.copy(n.matrixWorld);
    else m.multiply(n.matrixAutoUpdate?local.compose(n.position,n.quaternion,n.scale):n.matrix);
  }
  return m;
}
function safety(g,source,report,matrix=new THREE.Matrix4(),open=false){
  assert.equal(report.changed,true,report.reason);assert.equal(report.containedInSource,open?undefined:true);
  const p=g.attributes.position,n=g.attributes.normal,tag=g.userData.surfaceBevel;
  assert.equal(tag.shape,'cylinder-rims');assert.equal(tag.segments,2);assert.equal(tag.containedInSource,open?undefined:true);
  if(open){assert.equal(tag.verifiedInsideOuterEnvelope,true);assert.equal(tag.preservesOpenEnds,true);assert.equal(report.verifiedInsideOuterEnvelope,true);assert.equal(report.preservesOpenEnds,true);}
  assert.equal(tag.radiusSpace,'world');close(tag.radiusWorld,report.radiusWorld,1e-12);
  assert.ok(report.outwardExpansionMax<=1e-6);assert.ok(report.outwardBoundsExpansionMax<=1e-6);
  assert.ok(report.inwardShrinkMax<=(report.inwardShrinkBudgetWorld??report.radiusWorld)+1e-6);
  assert.ok(report.inwardCutLimitWorld<=2*report.radiusWorld);assert.ok(report.inwardShrinkMax<=report.inwardCutLimitWorld+1e-6);
  assert.equal(tag.boundsDelta,report.boundsDelta);assert.equal(tag.boundsDeltaWorld,report.boundsDeltaWorld);
  assert.ok(report.cornerRadiusWorldMin>=.75*report.radiusWorld);
  assert.ok(report.cornerRadiusWorldMax<=1.5*report.radiusWorld);
  assert.equal(tag.radiusApproximation,'polygon-corner-mitre');
  assert.equal(g.index.count/3,report.trianglesAfter);
  assert.equal(report.trianglesAfter-report.trianglesBefore,report.trianglesAdded);
  const radial=tag.cylinderFrame.radialSegments;
  assert.ok(report.trianglesAdded<=(open?24:8)*radial+8);
  assert.ok(p.count<=source.attributes.position.count+(open?14:4)*(radial+1));
  assert.ok(Number.isFinite(g.boundingSphere.radius));
  for(const a of Object.values(g.attributes) as any[]){assert.equal(a.count,p.count);assert.ok(Array.from(a.array).every(Number.isFinite));}
  for(let i=0;i<n.count;i++)close(Math.hypot(n.getX(i),n.getY(i),n.getZ(i)),1,2e-6);
  // Independent volume proof using ACTUAL source triangles transformed to world
  // space, rather than the module's tag/constructor planes or helper functions.
  const old=source.attributes.position,centre=new THREE.Vector3();
  for(let i=0;i<old.count;i++)centre.add(new THREE.Vector3().fromBufferAttribute(old,i).applyMatrix4(matrix));centre.divideScalar(old.count);
  const planes:any[]=[];
  for(let i=0;i<source.index.count;i+=3){
    const [a,b,c]=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(old,source.index.getX(i+j)).applyMatrix4(matrix));
    const normal=b.clone().sub(a).cross(c.clone().sub(a));if(normal.length()<1e-20)continue;normal.normalize();
    if(normal.dot(centre.clone().sub(a))>0)normal.negate();
    planes.push({normal,constant:normal.dot(a)});
  }
  let independentOutward=0;
  for(let i=0;i<p.count;i++){
    const v=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(matrix);
    for(const plane of planes)independentOutward=Math.max(independentOutward,plane.normal.dot(v)-plane.constant);
  }
  assert.ok(independentOutward<=1e-6,`source volume expansion ${independentOutward}`);
  const a=bounds(source,matrix),b=bounds(g,matrix),aLocal=bounds(source),bLocal=bounds(g);
  let delta=0,deltaLocal=0,shrink=0;
  for(const side of ['min','max'])for(let c=0;c<3;c++){
    const old=a[side].getComponent(c),next=b[side].getComponent(c),diff=next-old;
    delta=Math.max(delta,Math.abs(diff));shrink=Math.max(shrink,diff*(side==='min'?1:-1));
    deltaLocal=Math.max(deltaLocal,Math.abs(aLocal[side].getComponent(c)-bLocal[side].getComponent(c)));
    assert.ok(diff*(side==='min'?-1:1)<=1e-6);
  }
  close(delta,report.boundsDeltaWorld,2e-7);close(deltaLocal,report.boundsDelta,1e-12);close(shrink,report.inwardShrinkMax,2e-7);
  const normalMatrix=new THREE.Matrix3().getNormalMatrix(matrix),reflection=Math.sign(matrix.determinant());
  for(let i=0;i<g.index.count;i+=3){
    const ids=[0,1,2].map(j=>g.index.getX(i+j));
    const [a,b,c]=ids.map(id=>new THREE.Vector3().fromBufferAttribute(p,id).applyMatrix4(matrix));
    const geometric=b.clone().sub(a).cross(c.clone().sub(a));
    assert.ok(geometric.length()>1e-20,`collapsed triangle ${i/3}`);
    const average=new THREE.Vector3();for(const id of ids)average.add(new THREE.Vector3().fromBufferAttribute(n,id).applyMatrix3(normalMatrix).normalize());
    assert.ok(geometric.normalize().dot(average.normalize())*reflection>.3,`inverted or badly faceted triangle ${i/3}`);
  }
  // Every vertex belongs to exactly one mapping range. UV0 and physical UVs
  // need no guess based on rounded normals to distinguish flat caps from sides.
  const covered=new Uint8Array(p.count);
  for(const range of tag.cylinderRings){
    assert.ok(['side','top','bottom','start','end'].includes(range.region));
    for(let i=range.vertexStart;i<range.vertexStart+range.vertexCount;i++){assert.equal(covered[i],0);covered[i]=1;}
    if(range.region==='side')assert.equal(range.vertexCount,radial+1);
  }
  assert.ok(covered.every(v=>v===1));
  for(const face of tag.faces){
    assert.ok(face.vertexCount>0);close(Math.hypot(...face.normal),1,1e-9);
    for(let i=face.vertexStart;i<face.vertexStart+face.vertexCount;i++){
      close(n.getX(i),face.normal[0]);close(n.getY(i),face.normal[1]);close(n.getZ(i),face.normal[2]);
    }
  }
}
function closed(g){
  const p=g.attributes.position,size=bounds(g).getSize(new THREE.Vector3()).length(),eps=Math.max(1e-12,size*1e-8),weld=new Map<string,number>(),vertices:number[]=[],edges=new Map<string,number>();
  for(let i=0;i<p.count;i++){
    const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v/eps)).join(',');
    if(!weld.has(key))weld.set(key,weld.size);vertices.push(weld.get(key)!);
  }
  for(let i=0;i<g.index.count;i+=3){
    const ids=[0,1,2].map(j=>vertices[g.index.getX(i+j)]);assert.equal(new Set(ids).size,3,'collapsed welded triangle');
    for(let j=0;j<3;j++){const a=ids[j],b=ids[(j+1)%3],key=a<b?`${a},${b}`:`${b},${a}`;edges.set(key,(edges.get(key)??0)+1);}
  }
  for(const count of edges.values())assert.equal(count,2,'output has an open/nonmanifold edge');
}

test('closed 8–24 segment cylinders keep dimensions, flat caps and bounded two-segment topology',()=>{
  for(const radial of [8,10,12,16,24]){
    const source=new THREE.CylinderGeometry(.35,.35,.6,radial),m=target(source),before=snapshot(source),paint=m.material;
    const report=bevelCylinder(THREE,m,{worldRadius:.003});safety(m.geometry,source,report);
    assert.equal(report.trianglesAdded,8*radial);assert.equal(report.radiusWorld,.003);assert.equal(report.boundsDelta,0);
    assert.equal(m.material,paint);unchanged(source,before);
    const tag=m.geometry.userData.surfaceBevel,frame=tag.cylinderFrame;
    for(const range of tag.cylinderRings.filter(r=>r.kind==='cap-centres'))for(let i=range.vertexStart;i<range.vertexStart+range.vertexCount;i++){
      const q=new THREE.Vector3().fromBufferAttribute(m.geometry.attributes.position,i);
      close(q.x,frame.origin[0],1e-8);close(q.z,frame.origin[2],1e-8);
      close(Math.abs(q.y),.3,2e-8);
    }
  }
});

test('retains arbitrary theta seam and subdivided side rows without cap spikes',()=>{
  const source=new THREE.CylinderGeometry(.22,.22,.5,17,4,false,.731),m=target(source);
  const report=bevelCylinder(THREE,m,{worldRadius:.0025});safety(m.geometry,source,report);
  const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,tag=m.geometry.userData.surfaceBevel;
  for(const ring of tag.cylinderRings.filter(r=>r.kind==='side-ring'||r.kind==='cap-rim')){
    const first=ring.vertexStart,last=first+ring.vertexCount-1;
    close(p.getX(first),p.getX(last),1e-9);close(p.getY(first),p.getY(last),1e-9);close(p.getZ(first),p.getZ(last),1e-9);
    assert.ok(new THREE.Vector3().fromBufferAttribute(n,first).dot(new THREE.Vector3().fromBufferAttribute(n,last))>1-1e-7);
  }
  for(const ring of tag.cylinderRings.filter(r=>r.kind==='side-ring'&&!r.rim)){
    const y=p.getY(ring.vertexStart);assert.ok([.125,0,-.125].some(expected=>Math.abs(y-expected)<1e-6));
  }
});

test('side UV0 and additional UV fields retain original tiling/rotation/mirror instead of being regenerated',()=>{
  const source=new THREE.CylinderGeometry(.25,.25,.6,12,3,false,.23),legacy=source.attributes.uv.clone();
  const uv=source.attributes.uv,uv1=legacy.clone(),uv2=new THREE.Uint16BufferAttribute(new Uint16Array(legacy.count*2),2,true);
  for(let i=0;i<uv.count;i++){
    const u=legacy.getX(i),v=legacy.getY(i);
    uv.setXY(i,2*u+.3*v-.2,-.7*u+3*v+.4);uv1.setXY(i,-3*u+.8*v+7,4*u-2*v-5);uv2.setXY(i,u,v);
  }
  source.setAttribute('uv1',uv1);source.setAttribute('uv2',uv2);
  const m=target(source),report=bevelCylinder(THREE,m,{worldRadius:.003});safety(m.geometry,source,report);
  assert.deepEqual(report.uvChannels,['uv','uv1','uv2']);assert.equal(m.geometry.attributes.uv2.normalized,true);
  assert.ok(m.geometry.attributes.uv2.array instanceof Uint16Array);
  const tag=m.geometry.userData.surfaceBevel,output=m.geometry.attributes;
  for(const ring of tag.cylinderRings){
    for(let j=0;j<ring.vertexCount;j++){
      const id=ring.vertexStart+j;let u,v;
      if(ring.kind==='side-ring'){u=j/12;v=ring.parameterV;}
      else if(ring.kind==='cap-centres'){u=.5;v=.5;}
      else{
        const p=new THREE.Vector3().fromBufferAttribute(output.position,id),q=tag.cylinderFrame.inverse.map(row=>row.reduce((sum,x,c)=>sum+x*(p.getComponent(c)-tag.cylinderFrame.origin[c]),0));
        u=.5+q[2]/.5;v=.5+(ring.region==='top'?1:-1)*q[0]/.5;
      }
      close(output.uv.getX(id),2*u+.3*v-.2,3e-6);close(output.uv.getY(id),-.7*u+3*v+.4,3e-6);
      close(output.uv1.getX(id),-3*u+.8*v+7,3e-6);close(output.uv1.getY(id),4*u-2*v-5,3e-6);
      close(output.uv2.getX(id),u,3e-5);close(output.uv2.getY(id),v,3e-5);
    }
  }
});

test('preserves interleaved channels, normalized colours and valid tangents',()=>{
  const source=new THREE.CylinderGeometry(.16,.16,.7,16),count=source.attributes.position.count,data=new Float32Array(count*4),colour=new THREE.Uint8BufferAttribute(new Uint8Array(count*3),3,true),tangent=new THREE.Float32BufferAttribute(new Float32Array(count*4),4);
  for(let i=0;i<count;i++){
    data.set([-99,source.attributes.uv.getY(i),-source.attributes.uv.getX(i),99],i*4);colour.setXYZ(i,.2,.6,.8);tangent.setXYZW(i,1,0,0,-1);
  }
  const interleaved=new THREE.InterleavedBuffer(data,4);
  source.setAttribute('uv3',new THREE.InterleavedBufferAttribute(interleaved,2,1));source.setAttribute('color',colour);source.setAttribute('tangent',tangent);
  const m=target(source),old=snapshot(source),report=bevelCylinder(THREE,m,{worldRadius:.003});safety(m.geometry,source,report);
  assert.deepEqual(Object.keys(m.geometry.attributes).sort(),Object.keys(source.attributes).sort());
  const a=m.geometry.attributes;
  for(let i=0;i<a.position.count;i++){
    close(a.uv3.getX(i),a.uv.getY(i));close(a.uv3.getY(i),-a.uv.getX(i));
    close(a.color.getX(i),colour.getX(0),1/255);close(a.color.getY(i),colour.getY(0),1/255);close(a.color.getZ(i),colour.getZ(0),1/255);
    const t=new THREE.Vector3().fromBufferAttribute(a.tangent,i),n=new THREE.Vector3().fromBufferAttribute(a.normal,i);
    close(t.length(),1,2e-6);close(t.dot(n),0,2e-6);assert.equal(a.tangent.getW(i),-1);
  }
  unchanged(source,old);
});

test('preserves zero, one, and reordered authored material groups without changing materials',()=>{
  for(const mode of ['none','one','reordered']){
    const source=new THREE.CylinderGeometry(.3,.3,.2,12),original=source.groups.map(g=>({...g}));source.clearGroups();
    if(mode==='one')source.addGroup(0,source.index.count,4);
    if(mode==='reordered')for(const [j,i] of [2,0,1].entries())source.addGroup(original[i].start,original[i].count,[3,1,3][j]);
    const m=target(source),paints=Array.from({length:5},()=>new THREE.MeshStandardMaterial());m.material=paints;
    const report=bevelCylinder(THREE,m,{worldRadius:.0025});safety(m.geometry,source,report);
    assert.equal(m.material,paints);assert.equal(m.geometry.groups.length,source.groups.length);
    assert.deepEqual(m.geometry.groups.map(g=>g.materialIndex),source.groups.map(g=>g.materialIndex));
    if(m.geometry.groups.length){
      const covered=new Uint8Array(m.geometry.index.count);
      for(const group of m.geometry.groups)for(let i=group.start;i<group.start+group.count;i++){assert.equal(covered[i],0);covered[i]=1;}
      assert.ok(covered.every(v=>v===1));
    }
  }
});

test('supports tapered legs and both cone orientations with measured inward shrink',()=>{
  for(const source of [new THREE.CylinderGeometry(.028,.016,.7,10),new THREE.CylinderGeometry(.016,.028,.7,12),new THREE.ConeGeometry(.1,.5,12),new THREE.CylinderGeometry(.1,0,.5,12)]){
    const m=target(source),before=snapshot(source),report=bevelCylinder(THREE,m,{worldRadius:.003});safety(m.geometry,source,report);
    assert.ok(report.boundsDelta>0,'tapered shape must report actual inward shrink');assert.ok(report.inwardShrinkMax>0);closed(m.geometry);unchanged(source,before);
  }
});

test('cap/side plane sections have the effective WORLD radius under radial/axial scale and reflection',()=>{
  for(const rt of [.03,.02]){
    const source=new THREE.CylinderGeometry(rt,.03,.7,16),m=target(source),parent=new THREE.Group();parent.rotation.set(.3,-.4,.2);parent.scale.set(-1,1,1);parent.add(m);m.scale.set(.7,1.8,.7);
    const report=bevelCylinder(THREE,m,{worldRadius:.0025}),matrix=worldMatrix(m);safety(m.geometry,source,report,matrix);closed(m.geometry);
    const rings=m.geometry.userData.surfaceBevel.cylinderRings.filter(r=>r.region==='side'&&r.rim==='top');
    const points=rings.map(r=>new THREE.Vector3().fromBufferAttribute(m.geometry.attributes.position,r.vertexStart).add(new THREE.Vector3().fromBufferAttribute(m.geometry.attributes.position,r.vertexStart+1)).multiplyScalar(.5).applyMatrix4(matrix));
    const [a,b,c]=points,ab=a.clone().sub(b),ac=a.clone().sub(c),bc=b.clone().sub(c),radius=ab.length()*ac.length()*bc.length()/(2*ab.clone().cross(ac).length());
    close(radius,report.radiusWorld,2e-7);
  }
});

test('caps share exact float32 rim positions and matching normals with side fillets',()=>{
  const source=new THREE.CylinderGeometry(.03,.02,.7,16).rotateX(.4).rotateZ(.3).translate(.4,.2,-.1),m=target(source);
  const report=bevelCylinder(THREE,m,{worldRadius:.002});safety(m.geometry,source,report);closed(m.geometry);
  const tag=m.geometry.userData.surfaceBevel,p=m.geometry.attributes.position,n=m.geometry.attributes.normal;
  for(const cap of tag.cylinderRings.filter(r=>r.kind==='cap-rim')){
    const candidates=tag.cylinderRings.filter(r=>r.kind==='side-ring'&&r.rim===cap.region),side=cap.region==='top'?candidates[0]:candidates.at(-1);
    for(let j=0;j<cap.vertexCount;j++)for(let axis=0;axis<3;axis++){
      assert.equal(p.getComponent(cap.vertexStart+j,axis),p.getComponent(side.vertexStart+j,axis));
      close(n.getComponent(cap.vertexStart+j,axis),n.getComponent(side.vertexStart+j,axis),1e-7);
    }
  }
});

test('thin knobs/disks and tiny straight rods clamp to physical height and cap clearance',()=>{
  for(const [r,h] of [[.04,.002],[.008,.02],[.0004,.00008],[.2,.0001]]){
    const source=new THREE.CylinderGeometry(r,r,h,16),m=target(source),report=bevelCylinder(THREE,m,{worldRadius:.006});safety(m.geometry,source,report);
    assert.ok(report.radiusWorld<=h/4+1e-12);assert.ok(report.radiusWorld<=r*Math.cos(Math.PI/16)/4+1e-12);
    assert.equal(report.boundsDelta,0);
  }
});

test('full ancestor rotation/nonuniform scale/shear/reflection are included without mutating transform caches',()=>{
  const source=new THREE.CylinderGeometry(.035,.025,.65,12),m=target(source),parent=new THREE.Group(),root=new THREE.Group();
  root.position.set(2,3,-1);root.rotation.set(.4,-.5,.3);root.scale.set(-1.2,.9,.8);
  parent.rotation.set(.1,.2,.15);parent.scale.set(1,.8,1.1);m.rotation.set(-.05,.1,.03);m.position.set(.1,.2,-.3);
  root.add(parent);parent.add(m);
  const snapshotNodes=[root,parent,m].map(n=>({matrix:n.matrix.clone(),matrixWorld:n.matrixWorld.clone(),needs:n.matrixWorldNeedsUpdate,position:n.position.clone(),quaternion:n.quaternion.clone(),scale:n.scale.clone()}));
  const old=snapshot(source),matrix=worldMatrix(m),report=bevelCylinder(THREE,m,{worldRadius:.0025});safety(m.geometry,source,report,matrix);unchanged(source,old);
  for(const [i,n] of [root,parent,m].entries()){
    assert.deepEqual(n.matrix,snapshotNodes[i].matrix);assert.deepEqual(n.matrixWorld,snapshotNodes[i].matrixWorld);assert.equal(n.matrixWorldNeedsUpdate,snapshotNodes[i].needs);
    assert.deepEqual(n.position,snapshotNodes[i].position);assert.deepEqual(n.quaternion.toArray(),snapshotNodes[i].quaternion.toArray());assert.deepEqual(n.scale,snapshotNodes[i].scale);
  }
  assert.ok(m.geometry.userData.surfaceBevel.worldMetric.some((v,i)=>[1,2,4].includes(i)&&Math.abs(v)>1e-4),'ancestor shear was discarded');
});

test('manual affine matrices and authoritative matrixWorld are respected',()=>{
  for(const authoritative of [false,true]){
    const source=new THREE.CylinderGeometry(.07,.05,.5,16),m=target(source),parent=new THREE.Group();parent.add(m);
    const affine=new THREE.Matrix4().set(1.1,.06,.02,.2, .01,.8,.03,.4, .05,.02,-.9,.1, 0,0,0,1);
    if(authoritative){m.matrixWorldAutoUpdate=false;m.matrixWorld.copy(affine);parent.scale.set(3,4,5);}
    else{parent.matrixAutoUpdate=false;parent.matrix.copy(affine);}
    const report=bevelCylinder(THREE,m,{worldRadius:.002});safety(m.geometry,source,report,worldMatrix(m));
  }
});

test('radial nonuniform scale reports measured corner radii rather than a counterfeit circular radius',()=>{
  const source=new THREE.CylinderGeometry(.03,.03,.7,8),m=target(source);m.scale.set(2,.6,.7);
  const report=bevelCylinder(THREE,m,{worldRadius:.004});safety(m.geometry,source,report,worldMatrix(m));
  assert.equal(report.radiusWorld,.004);assert.ok(report.cornerRadiusWorldMax-report.cornerRadiusWorldMin>.001);
  assert.ok(report.cornerRadiusWorldMax>1.2*report.radiusWorld);
});

test('recognizes and retains baked rotate/translate/nonuniform scale including baked reflection',()=>{
  for(const reflected of [false,true]){
    const source=new THREE.CylinderGeometry(.03,.03,.7,8).scale(reflected?-1:2,.6,reflected?1.2:.7).rotateX(.2).rotateY(.4).rotateZ(.3).translate(.7,.5,-.8),m=target(source),old=snapshot(source);
    const report=bevelCylinder(THREE,m,{worldRadius:.003});safety(m.geometry,source,report);
    assert.ok(report.boundsDelta>0);assert.ok(report.boundsDelta<report.radiusWorld);
    const frame=m.geometry.userData.surfaceBevel.cylinderFrame;close(frame.origin[0],.7,1e-7);close(frame.origin[1],.5,1e-7);close(frame.origin[2],-.8,1e-7);unchanged(source,old);
  }
});

test('baked tapered/cone legs retain their source convex volume',()=>{
  for(const source of [new THREE.CylinderGeometry(.026,.018,.6,14),new THREE.ConeGeometry(.08,.5,12)]){
    source.rotateZ(.18).rotateY(-.2).translate(.14,.3,-.25);const m=target(source);m.scale.set(-1,.8,1.1);
    const report=bevelCylinder(THREE,m,{worldRadius:.0025});safety(m.geometry,source,report,worldMatrix(m));
    assert.ok(report.boundsDelta>0);
  }
});

test('independent meshes reuse replacement by source and complete metric, not world orientation/translation',()=>{
  const source=new THREE.CylinderGeometry(.04,.04,.7,12),a=target(source),b=target(source),c=target(source),d=target(source);
  a.scale.set(-1.2,.8,1.1);b.scale.copy(a.scale);b.rotation.set(.4,-.6,.9);b.position.set(4,2,-8);c.scale.set(1.2,.8,1.1);d.scale.set(1.2,.7,1.1);
  const first=bevelCylinder(THREE,a,{worldRadius:.002}),second=bevelCylinder(THREE,b,{worldRadius:.002});
  assert.equal(first.cacheHit,false);assert.equal(second.cacheHit,true);assert.equal(a.geometry,b.geometry);
  assert.equal(bevelCylinder(THREE,c,{worldRadius:.002}).cacheHit,true);assert.equal(a.geometry,c.geometry);
  assert.equal(bevelCylinder(THREE,d,{worldRadius:.002}).cacheHit,false);assert.notEqual(a.geometry,d.geometry);
  const prior=a.geometry;assert.equal(bevelCylinder(THREE,a,{worldRadius:.003}).reason,'already-beveled');assert.equal(a.geometry,prior);
});

test('equal column lengths with different shear do not share a fake scale-only cache key',()=>{
  const source=new THREE.CylinderGeometry(.06,.06,.6,16),a=target(source),b=target(source);
  a.matrixAutoUpdate=false;b.matrixAutoUpdate=false;
  a.matrix.set(1,.1,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1);
  b.matrix.set(1,-.1,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1);
  const one=bevelCylinder(THREE,a,{worldRadius:.003}),two=bevelCylinder(THREE,b,{worldRadius:.003});
  assert.equal(one.changed,true,one.reason);assert.equal(two.changed,true,two.reason);assert.equal(two.cacheHit,false);assert.notEqual(a.geometry,b.geometry);
});

test('static source attribute/group/parameter edits invalidate replacements even without needsUpdate',()=>{
  const source=new THREE.CylinderGeometry(.08,.08,.5,12),a=target(source);assert.equal(bevelCylinder(THREE,a,{worldRadius:.002}).changed,true);
  source.attributes.uv.setX(0,.125);const b=target(source);const modified=bevelCylinder(THREE,b,{worldRadius:.002});assert.equal(modified.changed,true,modified.reason);assert.equal(modified.cacheHit,false);assert.notEqual(a.geometry,b.geometry);
  source.groups[0].materialIndex=4;const c=target(source);assert.equal(bevelCylinder(THREE,c,{worldRadius:.002}).cacheHit,false);assert.equal(c.geometry.groups[0].materialIndex,4);
  source.parameters.height=.8;const d=target(source),old=snapshot(source),scaled=bevelCylinder(THREE,d,{worldRadius:.002});
  // A stale constructor height is still a valid affine cylinder: recover the
  // scale instead of silently rebuilding at the edited height.
  assert.equal(scaled.changed,true,scaled.reason);assert.equal(scaled.cacheHit,false);assert.notEqual(c.geometry,d.geometry);safety(d.geometry,source,scaled);unchanged(source,old);
  source.parameters.radiusTop=.12;const e=target(source),edited=snapshot(source);
  assert.equal(bevelCylinder(THREE,e,{worldRadius:.002}).reason,'cylinder-parameter-shape-mismatch');assert.equal(e.geometry,source);unchanged(source,edited);
});

test('cache is bounded and equivalent clamped radii share one replacement',()=>{
  const source=new THREE.CylinderGeometry(.1,.1,.5,12),initial=target(source);bevelCylinder(THREE,initial,{worldRadius:.0001});
  for(let i=1;i<20;i++){const m=target(source);assert.equal(bevelCylinder(THREE,m,{worldRadius:.0001+i*.00005}).changed,true);}
  const evicted=target(source);assert.equal(bevelCylinder(THREE,evicted,{worldRadius:.0001}).cacheHit,false);
  const thin=new THREE.CylinderGeometry(.1,.1,.001,12),a=target(thin),b=target(thin);
  const first=bevelCylinder(THREE,a,{worldRadius:.1}),second=bevelCylinder(THREE,b,{worldRadius:1});assert.equal(first.changed,true);assert.equal(second.cacheHit,true);assert.equal(a.geometry,b.geometry);
});

test('normals are added when absent, without inventing missing UV channels',()=>{
  const source=new THREE.CylinderGeometry(.04,.04,.3,12);source.deleteAttribute('normal');source.deleteAttribute('uv');const m=target(source);
  const report=bevelCylinder(THREE,m,{worldRadius:.002});safety(m.geometry,source,report);assert.deepEqual(report.uvChannels,[]);assert.deepEqual(Object.keys(m.geometry.attributes).sort(),['normal','position']);
});

test('invalid radii, dynamic/partial/open/deformed inputs skip without corrupt mutation',()=>{
  const cases:[string,(m:any)=>void,any?][]=[
    ['invalid-world-radius',()=>{},0],['invalid-world-radius',()=>{},-1],['invalid-world-radius',()=>{},NaN],['invalid-world-radius',()=>{},Infinity],
    ['missing-cylinder-side',m=>{const a=Array.from(m.geometry.index.array);m.geometry.setIndex(a.slice(3));m.geometry.clearGroups();}],
    ['unsupported-reflex-cylinder',m=>{m.geometry=new THREE.CylinderGeometry(.1,.1,.5,12,1,false,0,Math.PI*1.5);}],
    ['partial-draw-range',m=>m.geometry.setDrawRange(3,9)],
    ['dynamic-geometry',m=>m.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage)],
    ['unsupported-subdivided-cone',m=>{m.geometry=new THREE.ConeGeometry(.1,.5,12,2);}],
    ['cylinder-parameter-shape-mismatch',m=>m.geometry.attributes.position.setX(2,m.geometry.attributes.position.getX(2)+.01)],
    ['cylinder-parameter-normal-mismatch',m=>m.geometry.attributes.normal.setXYZ(1,0,-1,0)],
    ['cylinder-parameter-topology-mismatch',m=>{m.geometry.index.setX(1,5);}],
    ['invalid-world-transform',m=>m.scale.set(1,0,1)],
    ['invalid-world-transform',m=>{m.matrixAutoUpdate=false;m.matrix.elements[3]=.01;}],
    ['morph-targets',m=>{m.geometry.morphAttributes.position=[m.geometry.attributes.position.clone()];}],
    ['overlapping-groups',m=>m.geometry.addGroup(0,3,0)],
    ['incomplete-groups',m=>{m.geometry.clearGroups();m.geometry.addGroup(0,3,0);}],
    ['split-side-cell-groups',m=>{const total=m.geometry.index.count;m.geometry.clearGroups();m.geometry.addGroup(0,3,0);m.geometry.addGroup(3,total-3,1);}],
    ['rim-angle-variation-limit',m=>{const p=new THREE.Group();p.scale.set(2,.6,.7);p.add(m);m.rotation.set(.2,.4,.3);}],
  ];
  for(const [expected,setup,radius] of cases){
    const m=target(),paint=m.material;setup(m);const source=m.geometry,before=snapshot(source),matrix=m.matrix.clone(),matrixWorld=m.matrixWorld.clone();
    const report=bevelCylinder(THREE,m,{worldRadius:radius??.003});
    assert.equal(report.changed,false,expected);assert.equal(report.reason,expected);assert.equal(report.trianglesAdded,0);assert.equal(report.trianglesBefore,report.trianglesAfter);
    assert.equal(m.geometry,source);assert.equal(m.material,paint);assert.deepEqual(m.matrix,matrix);assert.deepEqual(m.matrixWorld,matrixWorld);unchanged(source,before);
  }
});

test('extreme precision/approximation budgets never assign a failed replacement',()=>{
  for(const [source,configure] of [
    [new THREE.CylinderGeometry(.04,.04,.5,12),m=>{m.scale.set(20,1,.05);}],
    [new THREE.CylinderGeometry(.00001,.00001,.00003,12).translate(100,100,100),()=>{}],
    [new THREE.CylinderGeometry(.1,.1,.5,256),()=>{}],
  ] as [any,(m:any)=>void][]){
    const m=target(source);configure(m);const before=snapshot(source),report=bevelCylinder(THREE,m,{worldRadius:.003});
    assert.equal(report.changed,false,report.reason);assert.equal(m.geometry,source);unchanged(source,before);
  }
});

test('openEnded lamps retain two open mouths and gain only a thin inward rounded wall',()=>{
  for(const radial of [8,12,24]){
    const g=new THREE.CylinderGeometry(.12,.16,.25,radial,1,true),envelope=new THREE.CylinderGeometry(.12,.16,.25,radial),m=target(g),before=snapshot(g);
    const report=bevelCylinder(THREE,m,{worldRadius:.004});safety(m.geometry,envelope,report,new THREE.Matrix4(),true);closed(m.geometry);unchanged(g,before);
    const tag=m.geometry.userData.surfaceBevel,p=m.geometry.attributes.position;
    assert.deepEqual(tag.openEnds,{top:true,bottom:true});assert.ok(tag.wallThicknessWorld>=.0015&&tag.wallThicknessWorld<=.003);close(tag.wallThicknessWorld,2*report.radiusWorld,1e-12);
    assert.equal(tag.faces.length,0);assert.ok(tag.cylinderRings.every(r=>r.region==='side'));
    for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i),p.getZ(i))>.10,'solid disk/centre was invented');
    assert.equal(new THREE.Raycaster(new THREE.Vector3(0,1,0),new THREE.Vector3(0,-1,0)).intersectObject(m).length,0,'a cap fills an open mouth');
    assert.equal(m.geometry.groups.length,g.groups.length);assert.deepEqual(m.geometry.groups.map(g=>g.materialIndex),g.groups.map(g=>g.materialIndex));
    const uv=m.geometry.attributes.uv;
    for(const ring of tag.cylinderRings)for(let j=0;j<ring.vertexCount;j++){close(uv.getX(ring.vertexStart+j),j/radial);close(uv.getY(ring.vertexStart+j),ring.parameterV);}
  }
});

test('all four shell-chair leg shears retain the removed top and the authored foot',()=>{
  for(const x of [-1,1])for(const z of [-1,1]){
    const g=new THREE.CylinderGeometry(.016,.012,.425,8),envelope=g.clone(),[side,,foot]=g.groups,indices=g.index.array;
    g.setIndex([...indices.slice(0,side.count),...indices.slice(foot.start)]);g.clearGroups();
    const baked=new THREE.Matrix4().makeShear(0,0,-x*.12,-z*.12,0,0);g.applyMatrix4(baked);envelope.applyMatrix4(baked);
    const m=target(g),before=snapshot(g),report=bevelCylinder(THREE,m,{worldRadius:.003});safety(m.geometry,envelope,report,new THREE.Matrix4(),true);closed(m.geometry);unchanged(g,before);
    assert.deepEqual(m.geometry.userData.surfaceBevel.openEnds,{top:true,bottom:false});assert.equal(m.geometry.groups.length,0);
    assert.equal(report.trianglesBefore,24);assert.equal(report.trianglesAdded,report.trianglesAfter-24);
    const p=m.geometry.attributes.position,ray=new THREE.Raycaster(new THREE.Vector3(0,1,0).applyMatrix4(baked),new THREE.Vector3(0,-1,0).transformDirection(baked)),hits=ray.intersectObject(m),inverse=baked.clone().invert();
    assert.ok(hits.length>0,'existing closed foot was lost');assert.ok(hits.every(hit=>hit.point.clone().applyMatrix4(inverse).y<0),'removed top was refilled');
    for(const face of m.geometry.userData.surfaceBevel.faces)assert.ok(face.normal[1]*p.getY(face.vertexStart)<=0 || p.getY(face.vertexStart)<0);
  }
});

test('removed bottom cap and both removed caps are inferred from index layout without mutation',()=>{
  for(const remove of ['bottom','both']){
    const g=new THREE.CylinderGeometry(.08,.1,.4,12),envelope=g.clone(),[side,top]=g.groups,a=g.index.array;
    g.setIndex(Array.from(a.slice(0,remove==='both'?side.count:top.start+top.count)));g.clearGroups();
    const m=target(g),before=snapshot(g),report=bevelCylinder(THREE,m,{worldRadius:.0025});safety(m.geometry,envelope,report,new THREE.Matrix4(),true);closed(m.geometry);unchanged(g,before);
    assert.deepEqual(m.geometry.userData.surfaceBevel.openEnds,{top:remove==='both',bottom:true});
  }
});

test('open wall physical thickness, envelope, caches and mouths survive baked and ancestor affine transforms',()=>{
  const g=new THREE.CylinderGeometry(.1,.14,.45,16,1,true),envelope=new THREE.CylinderGeometry(.1,.14,.45,16),baked=new THREE.Matrix4().compose(new THREE.Vector3(.2,.3,-.1),new THREE.Quaternion().setFromEuler(new THREE.Euler(.2,.4,.1)),new THREE.Vector3(-1,.8,1.1));
  g.applyMatrix4(baked);envelope.applyMatrix4(baked);const m=target(g),parent=new THREE.Group();parent.scale.set(1.1,.9,1.05);parent.add(m);m.rotation.set(.05,.08,.03);
  const before=snapshot(g),report=bevelCylinder(THREE,m,{worldRadius:.004});safety(m.geometry,envelope,report,worldMatrix(m),true);closed(m.geometry);unchanged(g,before);
  assert.ok(report.wallThicknessWorld<=.003);const duplicate=target(g);parent.add(duplicate);duplicate.rotation.copy(m.rotation);
  assert.equal(bevelCylinder(THREE,duplicate,{worldRadius:.004}).cacheHit,true);assert.equal(duplicate.geometry,m.geometry);
});

test('partial cap surgery does not silently heal the missing triangles',()=>{
  const g=new THREE.CylinderGeometry(.1,.1,.4,12),a=Array.from(g.index.array);a.splice(g.groups[1].start,3);g.setIndex(a);g.clearGroups();
  const m=target(g),before=snapshot(g),report=bevelCylinder(THREE,m,{worldRadius:.003});assert.equal(report.changed,false);assert.equal(report.reason,'partially-removed-cap');assert.equal(m.geometry,g);unchanged(g,before);
});

test('actual console/drum/octagonal/lamp/coat-rack tapers reduce the TRUE radius within the original displacement budget',()=>{
  let trimsBeyondRadius=0;
  for(const [rt,rb,h,n] of [[.11,.07,.05,24],[.2,.22,.03,28],[.18,.16,.015,16],[.07,.09,.03,16],[.07,.13,.08,12]]){
    const source=new THREE.CylinderGeometry(rt,rb,h,n),m=target(source),before=snapshot(source);m.rotation.y=Math.PI/2;m.scale.x=-1;
    const report=bevelCylinder(THREE,m,{worldRadius:.006});safety(m.geometry,source,report,worldMatrix(m));closed(m.geometry);unchanged(source,before);
    assert.ok(report.radiusWorld<report.inwardShrinkBudgetWorld);assert.ok(report.inwardShrinkBudgetWorld<=report.requestedRadiusWorld);
    assert.ok(report.maxDisplacementWorld<=report.inwardShrinkBudgetWorld+1e-6);
    assert.ok(report.inwardShrinkMax<=report.inwardShrinkBudgetWorld+1e-6);
    if(report.inwardShrinkMax>report.radiusWorld)trimsBeyondRadius++;
    assert.equal(report.radiusWorld,m.geometry.userData.surfaceBevel.radiusWorld);
    assert.equal(report.inwardShrinkBudgetWorld,m.geometry.userData.surfaceBevel.inwardShrinkBudgetWorld);
  }
  assert.ok(trimsBeyondRadius>=2,'fixtures must distinguish actual radius from allowed displacement');
});

test('actual partial chair shell preserves its open centre, convex envelope, UV seam, and baked rake',()=>{
  const source=new THREE.CylinderGeometry(.26,.23,.33,20,1,true,Math.PI*.62,Math.PI*.76);
  source.applyMatrix4(new THREE.Matrix4().makeShear(0,0,0,-.08,0,0));const m=target(source),old=snapshot(source),report=bevelCylinder(THREE,m,{worldRadius:.004});
  assert.equal(report.changed,true,report.reason);unchanged(source,old);closed(m.geometry);
  const tag=m.geometry.userData.surfaceBevel,p=m.geometry.attributes.position;
  assert.equal(tag.containedInSource,undefined);assert.equal(tag.verifiedInsideOuterEnvelope,true);assert.equal(tag.preservesOpenEnds,true);assert.equal(tag.angularBoundary,'chord');assert.equal(tag.angularCutsClosed,true);
  assert.equal(tag.bevelComplete,false);assert.equal(tag.cutBevelsComplete,false);assert.equal(tag.remainingSharpCutEnds,2);assert.equal(tag.remainingSharpLongitudinalJoins,4);
  close(tag.cylinderFrame.thetaLength,Math.PI*.76,1e-12);assert.deepEqual(tag.openEnds,{top:true,bottom:true});
  assert.equal(tag.cylinderRings.filter(r=>r.kind==='cut-edge').length,2);
  assert.equal(tag.cylinderRings.filter(r=>r.kind==='cap-centres').length,0);
  const oldBounds=bounds(source),newBounds=bounds(m.geometry);
  for(const side of ['min','max'])for(let c=0;c<3;c++)assert.ok((newBounds[side].getComponent(c)-oldBounds[side].getComponent(c))*(side==='min'?-1:1)<=1e-6);
  // Independent convex-hull proof: every supporting plane through a source
  // vertex triple must contain all output vertices. This does NOT trust the
  // module's fitted frame, normals, sourcePlanes, or containment tag.
  const points=Array.from({length:source.attributes.position.count},(_,i)=>new THREE.Vector3().fromBufferAttribute(source.attributes.position,i));
  let supporting=0;
  for(let a=0;a<points.length;a++)for(let b=a+1;b<points.length;b++)for(let c=b+1;c<points.length;c++){
    const normal=points[b].clone().sub(points[a]).cross(points[c].clone().sub(points[a]));if(normal.length()<1e-9)continue;normal.normalize();
    const d=normal.dot(points[a]),dist=points.map(p=>normal.dot(p)-d),min=Math.min(...dist),max=Math.max(...dist);if(min < -1e-7&&max > 1e-7)continue;
    const sign=max<=1e-7?1:-1;supporting++;
    for(let i=0;i<p.count;i++)assert.ok(sign*(normal.dot(new THREE.Vector3().fromBufferAttribute(p,i))-d)<=1e-6,'wall left the actual source hull');
  }
  assert.ok(supporting>4);
  // No triangle may bridge the large chair opening via the cylinder axis.
  for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i),p.getZ(i))>.15);
  for(const ring of tag.cylinderRings.filter(r=>r.kind==='side-ring'))for(let j=0;j<ring.vertexCount;j++){
    close(m.geometry.attributes.uv.getX(ring.vertexStart+j),j/20);close(m.geometry.attributes.uv.getY(ring.vertexStart+j),ring.parameterV);
  }
});

test('all 15 partial inventory configurations remain watertight without outward expansion',()=>{
  const fixtures:any[]=[];
  for(let i=0;i<9;i++)fixtures.push({args:[.26,.23,.33,20,1,true,Math.PI*.62,Math.PI*.76],chair:true,yaw:i*Math.PI/2});
  for(const height of [1.34,1.94])for(const sign of [-1,1])fixtures.push({args:[.07,.07,height,16,1,false,0,Math.PI],roll:true,sign});
  fixtures.push({args:[.5,.5,.03,32,1,false,-Math.PI/2,Math.PI]},{args:[.3,.3,.015,24,1,false,-Math.PI/2,Math.PI]});
  assert.equal(fixtures.length,15);
  for(const fixture of fixtures){
    const source=new THREE.CylinderGeometry(...fixture.args);if(fixture.chair)source.applyMatrix4(new THREE.Matrix4().makeShear(0,0,0,-.08,0,0));const m=target(source);
    if(fixture.chair)m.rotation.y=fixture.yaw;if(fixture.roll){m.rotation.z=Math.PI/2;m.rotation.x=fixture.sign>0?0:Math.PI;}
    const old=snapshot(source),before=bounds(source,worldMatrix(m)),report=bevelCylinder(THREE,m,{worldRadius:.003});assert.equal(report.changed,true,`${fixture.args}: ${report.reason}`);closed(m.geometry);unchanged(source,old);
    const after=bounds(m.geometry,worldMatrix(m));for(const side of ['min','max'])for(let c=0;c<3;c++)assert.ok((after[side].getComponent(c)-before[side].getComponent(c))*(side==='min'?-1:1)<=1e-6);
    assert.equal(report.containedInSource,undefined);assert.equal(report.verifiedInsideOuterEnvelope,true);assert.ok(report.outwardExpansionMax<=1e-6);assert.ok(report.inwardShrinkMax<=report.inwardShrinkBudgetWorld+1e-6);
    assert.equal(m.geometry.userData.surfaceBevel.cylinderRings.filter(r=>r.kind==='cut-edge').length,2);
    assert.equal(m.geometry.userData.surfaceBevel.bevelComplete,false);assert.equal(m.geometry.userData.surfaceBevel.angularCutFinish,'planar');
    assert.equal(m.geometry.userData.surfaceBevel.remainingSharpLongitudinalJoins,4);
  }
});

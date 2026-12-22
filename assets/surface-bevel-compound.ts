// Round closed convex sub-parts inside a merged furniture mesh. The source's
// triangle/attribute islands remain separate: a chair's gaps are never filled
// by a hull of the complete chair. Authored soft surfaces are retained.
import { bevelGridSweep } from './surface-bevel-sweep.js';
import { bevelStrutChain } from './surface-bevel-tube.js';
import { bevelLathe } from './surface-bevel-lathe.js';
import { bevelTray } from './surface-bevel-tray.js';
const cache = new WeakMap<object, Map<string, any>>();
const dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub = (a, b) => a.map((x,i)=>x-b[i]);
const add = (a, b) => a.map((x,i)=>x+b[i]);
const mul = (a, k) => a.map(x=>x*k);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a => {const n=Math.hypot(...a);return n>1e-20?mul(a,1/n):[0,0,0];};
const read = (a,i) => Array.from({length:a.itemSize},(_,k)=>a.getComponent(i,k));
const count = g => (g.index?.count??g.attributes.position.count)/3;
const edgeKey=(a,b)=>a<b?`${a},${b}`:`${b},${a}`;

function matrixOf(THREE,mesh){
 const chain=[];for(let o=mesh;o;o=o.parent)chain.push(o);
 const m=new THREE.Matrix4(),t=new THREE.Matrix4();
 for(const o of chain.reverse())if(o.matrixWorldAutoUpdate===false)m.copy(o.matrixWorld);else m.multiply(o.matrixAutoUpdate?t.compose(o.position,o.quaternion,o.scale):o.matrix);
 return m;
}
function intersections(a,b,c){
 const bc=cross(b.n,c.n),d=dot(a.n,bc);if(Math.abs(d)<1e-9)return null;
 return mul(add(add(mul(bc,a.d),mul(cross(c.n,a.n),b.d)),mul(cross(a.n,b.n),c.d)),1/d);
}

// Boundary hull in an outward-facing plane. Collinear triangulation vertices
// are discarded; material/UV interpolation still uses the original triangles.
function hull(points, ids, normal){
 const axis=unit(Math.abs(normal[1])<.9?cross([0,1,0],normal):cross([1,0,0],normal)),other=cross(normal,axis);
 // A trig-generated diameter can differ from its fan centre by ~1e-17.
 // Quantize sorting coordinates only, so near-collinear ties cannot remove an
 // actual extreme in favour of the centre. Emitted coordinates stay original.
 const origin=points[ids[0]],relative=[...new Set<number>(ids)].map(id=>({id,x:dot(sub(points[id],origin),axis),y:dot(sub(points[id],origin),other)})),extent=Math.max(...relative.map(q=>Math.max(Math.abs(q.x),Math.abs(q.y))),1e-6),quantum=extent*1e-11;
 const project=v=>Math.round(v/quantum)*quantum;
 const list=relative.map(q=>({...q,x:project(q.x),y:project(q.y)})).sort((a,b)=>a.x-b.x||a.y-b.y);
 const turn=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x),lower=[],upper=[],turnTolerance=extent*extent*1e-9;
 for(const q of list){while(lower.length>=2&&turn(lower.at(-2),lower.at(-1),q)<=turnTolerance)lower.pop();lower.push(q);}
 for(const q of [...list].reverse()){while(upper.length>=2&&turn(upper.at(-2),upper.at(-1),q)<=turnTolerance)upper.pop();upper.push(q);}
 return lower.slice(0,-1).concat(upper.slice(0,-1)).map(q=>q.id);
}

function components(THREE,g,world){
 const p=g.attributes.position,points:any[]=[],weld=new Map(),ids=[];
 // Source seams are bit-identical; the tiny grid only absorbs Float32 copies.
 const v=new THREE.Vector3();const size=new THREE.Box3().setFromBufferAttribute(p).getSize(v).length(),eps=Math.max(1e-8,size*1e-7);
 for(let i=0;i<p.count;i++){
  const local=read(p,i),key=local.map(x=>Math.round(x/eps)).join(',');
  if(!weld.has(key)){weld.set(key,points.length);points.push(v.fromArray(local).applyMatrix4(world).toArray());}
  ids.push(weld.get(key));
 }
 const triangles=[],edges=new Map(),orientation=world.determinant()<0?-1:1;
 for(let i=0;i<count(g);i++){
  const original=[0,1,2].map(k=>g.index?g.index.getX(i*3+k):i*3+k),verts=original.map(j=>ids[j]);
  const a=points[verts[0]],normal=mul(unit(cross(sub(points[verts[1]],a),sub(points[verts[2]],a))),orientation);
  const triangle={id:i,original,verts,n:normal,d:dot(normal,a),material:g.groups.find(r=>i*3>=r.start&&i*3<r.start+r.count)?.materialIndex??0};triangles.push(triangle);
  for(let j=0;j<3;j++){const key=edgeKey(verts[j],verts[(j+1)%3]);if(!edges.has(key))edges.set(key,[]);edges.get(key).push(i);}
 }
 const descriptors=g.userData.surfacePrimitives;
 let parts;
 if(descriptors?.length){
  const covered=new Set();parts=[];
  for(const d of descriptors){const start=d.indexStart/3,end=(d.indexStart+d.indexCount)/3;if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>triangles.length)continue;const ts=[];for(let i=start;i<end;i++){if(covered.has(i))continue;covered.add(i);ts.push(triangles[i]);}if(ts.length)parts.push({triangles:ts,descriptor:d});}
  const leftover=triangles.filter(t=>!covered.has(t.id));if(leftover.length)parts.push({triangles:leftover,descriptor:null});
 }else{
  const seen=new Set();parts=[];
  for(const t of triangles){if(seen.has(t.id))continue;const queue=[t.id],ts=[];seen.add(t.id);while(queue.length){const q=triangles[queue.pop()];ts.push(q);for(let j=0;j<3;j++){const across=edges.get(edgeKey(q.verts[j],q.verts[(j+1)%3]));if(across.length!==2)continue;for(const id of across)if(!seen.has(id)){seen.add(id);queue.push(id);}}}parts.push({triangles:ts,descriptor:null});}
 }
 return {points,parts,eps:Math.max(1e-7,size*3e-6)};
}

function convex(points,ts,eps){
 const used=[...new Set<number>(ts.flatMap(t=>t.verts))],edges=new Map(),faces=[];
 const center=mul(used.map(id=>points[id]).reduce(add,[0,0,0]),1/used.length);let windingRepairs=0;
 // Some legacy merged struts have inward-facing end fans. Their closed
 // convex envelope is unambiguous; repair those fans before building fillets.
 ts=ts.map(t=>{if(dot(t.n,center)<=t.d+eps*.01)return t;windingRepairs++;return{...t,n:mul(t.n,-1),d:-t.d};});
 for(const t of ts){
  for(let j=0;j<3;j++){const key=edgeKey(t.verts[j],t.verts[(j+1)%3]);edges.set(key,(edges.get(key)||0)+1);}
  let f=faces.find(f=>f.material===t.material&&dot(f.n,t.n)>1-1e-4&&t.verts.every(id=>Math.abs(dot(f.n,points[id])-f.d)<=eps));
  if(!f){f={n:t.n,d:t.d,material:t.material,triangles:[],loop:[]};faces.push(f);}f.triangles.push(t);
 }
 if([...edges.values()].some(n=>n!==2))return{skip:'open-or-nonmanifold-component'};
 if(faces.length<4||faces.length>96)return{skip:'component-face-budget'};
 // An intersection of these source planes proves that rounding can only cut
 // inward. Concave frames are not replaced by a convex hull.
 if(used.some(id=>faces.some(f=>dot(f.n,points[id])-f.d>eps)))return{skip:'nonconvex-component'};
 for(const f of faces){f.loop=hull(points,f.triangles.flatMap(t=>t.verts),f.n);if(f.loop.length<3)return{skip:'invalid-component-face'};}
 const faceEdges=new Map(),incident=new Map();
 for(let fi=0;fi<faces.length;fi++){const f=faces[fi];for(let j=0;j<f.loop.length;j++){const a=f.loop[j],b=f.loop[(j+1)%f.loop.length],key=edgeKey(a,b);if(!faceEdges.has(key))faceEdges.set(key,{a,b,faces:[]});faceEdges.get(key).faces.push(fi);if(!incident.has(a))incident.set(a,[]);incident.get(a).push(fi);}}
 if([...faceEdges.values()].some(e=>e.faces.length!==2))return{skip:'inconsistent-component-hull',detail:[...faceEdges.values()].filter(e=>e.faces.length!==2).map(e=>({a:points[e.a],b:points[e.b],faces:e.faces.map(i=>({n:faces[i].n,material:faces[i].material}))}))};
 const clearance=Math.min(...ts.map(f=>f.d-dot(f.n,center)));
 if(!(clearance>eps))return{skip:'degenerate-component'};
 return{faces,faceEdges,incident,center,clearance,sourcePlanes:ts,windingRepairs};
}

function barycentric(p,a,b,c){
 const v0=sub(b,a),v1=sub(c,a),v2=sub(p,a),d00=dot(v0,v0),d01=dot(v0,v1),d11=dot(v1,v1),d20=dot(v2,v0),d21=dot(v2,v1),den=d00*d11-d01*d01;
 if(Math.abs(den)<1e-24)return null;const v=(d11*d20-d01*d21)/den,w=(d00*d21-d01*d20)/den;return[1-v-w,v,w];
}
function sampleFace(face,point,points,g,normalMatrix,THREE){
 let best=null,score=Infinity;
 for(const t of face.triangles){const w=barycentric(point,points[t.verts[0]],points[t.verts[1]],points[t.verts[2]]);if(!w)continue;const cost=w.reduce((s,x)=>s+Math.max(0,-x),0);if(cost<score){best={t,w};score=cost;}if(cost<1e-7)break;}
 if(!best)throw new Error('Cannot sample a degenerate source face');
 const t=best.t,w=best.w.map(x=>Math.max(0,Math.min(1,x))),total=w.reduce((a,b)=>a+b,0);for(let i=0;i<3;i++)w[i]/=total;
 const attributes={};for(const [name,a]of Object.entries<any>(g.attributes)){if(name==='position'||name==='surfaceUv'||name==='surfaceTangent')continue;attributes[name]=Array.from({length:a.itemSize},(_,k)=>t.original.reduce((s,id,j)=>s+a.getComponent(id,k)*w[j],0));}
 let n=attributes['normal']?new THREE.Vector3().fromArray(attributes['normal']).applyMatrix3(normalMatrix).normalize().toArray():face.n;
 if(face.flatShading||dot(n,face.n)<.25)n=face.n;
 return{attributes,normal:n,material:t.material};
}

export function bevelCompound(THREE:any,mesh:any,{worldRadius=.003}:any={}){
 const source=mesh?.geometry,before=source?count(source):0;
 const skip=(reason,extra={})=>({changed:false,reason,trianglesBefore:before,trianglesAfter:before,trianglesAdded:0,radius:0,cacheHit:false,...extra});
 if(!mesh?.isMesh||!source?.attributes.position)return skip('not-mesh');
 if(mesh.isSkinnedMesh||mesh.isInstancedMesh||mesh.isBatchedMesh)return skip('dynamic-mesh');
 if(!['BufferGeometry','BoxGeometry','IcosahedronGeometry'].includes(source.type))return skip('not-compound-geometry');
 if(source.drawRange.start!==0||source.drawRange.count<(source.index?.count??source.attributes.position.count))return skip('partial-draw-range');
 if(source.attributes.position.count>12000||before>12000)return skip('compound-budget');
 if(Object.keys(source.morphAttributes||{}).length)return skip('morph-targets');
 if(Object.keys(source.attributes).some(k=>!['position','normal','color'].includes(k)&&!/^uv\d*$/.test(k)))return skip('unsupported-attributes');
 if(!Number.isFinite(worldRadius)||worldRadius<=0)return skip('invalid-world-radius');
 const world=matrixOf(THREE,mesh),inverse=world.clone().invert(),normalMatrix=new THREE.Matrix3().getNormalMatrix(world),normalInverse=new THREE.Matrix3().setFromMatrix4(world).transpose();
 if(Math.abs(world.determinant())<1e-12||!world.elements.every(Number.isFinite))return skip('invalid-world-transform');
 const e=world.elements,metric=[dot(e.slice(0,3),e.slice(0,3)),dot(e.slice(0,3),e.slice(4,7)),dot(e.slice(0,3),e.slice(8,11)),dot(e.slice(4,7),e.slice(4,7)),dot(e.slice(4,7),e.slice(8,11)),dot(e.slice(8,11),e.slice(8,11))];
 const stamp=[source.index?.version,...Object.entries<any>(source.attributes).flatMap(([name,a])=>[name,a.version,a.count]),JSON.stringify(source.groups),JSON.stringify(source.userData.surfacePrimitives),source.drawRange.start,source.drawRange.count].join(':');
 const key=metric.map(v=>v.toPrecision(10)).join(',')+'|'+worldRadius+'|'+stamp;
 let entries=cache.get(source);if(entries?.has(key)){const result=entries.get(key);if(result.geometry)mesh.geometry=result.geometry;return{...result.report,cacheHit:true};}
 const {points,parts,eps}=components(THREE,source,world),positions=[],normals=[],attributes={},indices=[],groups=[],projections=[],partResults=[],physicalUvRanges=[];
 for(const [name,a]of Object.entries<any>(source.attributes))if(!['position','normal'].includes(name))attributes[name]=[];
 let changed=0,rounded=0,remaining=0,minRadius=Infinity,maxRadius=0,inwardCutLimitWorld=0,usedEnvelope=false;
 const vector=new THREE.Vector3(),negative=world.determinant()<0,retained=new Map(),patchVertices=new Map();
 function emit(point,n,values,face){
  const p=vector.fromArray(point).applyMatrix4(inverse).toArray(),normal=vector.fromArray(n).applyMatrix3(normalInverse).normalize().toArray();
  let verts=patchVertices.get(face);if(!verts){verts=new Map();patchVertices.set(face,verts);}
  const value=name=>values[name]||Array(source.attributes[name]?.itemSize??2).fill(0);
  const key=[...p,...normal,...Object.keys(attributes).flatMap(value)].map(v=>v.toFixed(7)).join(',');if(verts.has(key))return verts.get(key);
  const id=positions.length/3;positions.push(...p);normals.push(...normal);for(const name of Object.keys(attributes))attributes[name].push(...value(name));verts.set(key,id);return id;
 }
 function tri(a,b,c,material){if(negative)[b,c]=[c,b];indices.push(a,b,c);const last=groups.at(-1);if(last&&last.materialIndex===material)last.count+=3;else groups.push({start:indices.length-3,count:3,materialIndex:material});}
 function patch(face,verts,ns){const vertexStart=positions.length/3,indexStart=indices.length,values=verts.map(p=>sampleFace(face,p,points,source,normalMatrix,THREE));const ids=verts.map((p,i)=>emit(p,ns[i],values[i].attributes,face));
  // All patches are convex fans. Orient by the intended averaged normal.
  for(let i=1;i<ids.length-1;i++){let b=i,c=i+1;const geometric=cross(sub(verts[b],verts[0]),sub(verts[c],verts[0]));if(Math.hypot(...geometric)<1e-16)continue;if(dot(geometric,ns[0])<0)[b,c]=[c,b];tri(ids[0],ids[b],ids[c],values[0].material);}
  const localNormal=vector.fromArray(face.n).applyMatrix3(normalInverse).normalize().toArray();projections.push({vertexStart,vertexCount:positions.length/3-vertexStart,indexStart,indexCount:indices.length-indexStart,normal:localNormal,axis:localNormal.reduce((a,b,i)=>Math.abs(b)>Math.abs(localNormal[a])?i:a,0),sign:1});
 }
 function retain(ts){for(const t of ts){const mapped=[];for(const id of t.original){if(!retained.has(id)){retained.set(id,positions.length/3);positions.push(...read(source.attributes.position,id));normals.push(...(source.attributes.normal?read(source.attributes.normal,id):vector.fromArray(t.n).applyMatrix3(normalInverse).normalize().toArray()));for(const name of Object.keys(attributes)){const a=source.attributes[name];attributes[name].push(...(a?read(a,id):[0,0]));}}mapped.push(retained.get(id));}indices.push(...mapped);const last=groups.at(-1);if(last&&last.materialIndex===t.material)last.count+=3;else groups.push({start:indices.length-3,count:3,materialIndex:t.material});}}
 function appendGeometry(g,material){
  const base=positions.length/3,indexStart=indices.length,uv=g.attributes.surfaceUv;
  if(uv&&!attributes['surfaceUv'])attributes['surfaceUv']=Array(base*2).fill(0);
  for(let i=0;i<g.attributes.position.count;i++){
   positions.push(...read(g.attributes.position,i));normals.push(...read(g.attributes.normal,i));
   for(const name of Object.keys(attributes)){const a=g.attributes[name],size=a?.itemSize??(name==='surfaceUv'?2:source.attributes[name].itemSize);attributes[name].push(...(a?read(a,i):Array(size).fill(0)));}
  }
  for(let i=0;i<(g.index?.count??g.attributes.position.count);i++)indices.push(base+(g.index?g.index.getX(i):i));
  const last=groups.at(-1);if(last&&last.materialIndex===material)last.count+=indices.length-indexStart;else groups.push({start:indexStart,count:indices.length-indexStart,materialIndex:material});
  for(const f of g.userData.surfaceBevel?.faces||[])projections.push({...f,vertexStart:base+f.vertexStart,indexStart:indexStart+(f.indexStart||0)});
  if(uv)physicalUvRanges.push({vertexStart:base,vertexCount:g.attributes.position.count});
 }
 const sweep:any=bevelGridSweep(THREE,source,source.userData.surfacePrimitives||[],world,{worldRadius}),consumed=new Set();
 if(sweep.changed){
  const first=parts.find(p=>sweep.consumed.includes(p.descriptor));appendGeometry(sweep.geometry,first?.triangles[0].material??0);
  for(const d of sweep.consumed)consumed.add(d);usedEnvelope=true;changed++;minRadius=Math.min(minRadius,sweep.report.radiusWorldMin);maxRadius=Math.max(maxRadius,sweep.report.radiusWorld);
  partResults.push({kind:'profile-sweep',status:'beveled',radiusWorld:sweep.report.radiusWorld,verifiedInsideAuthoredEnvelope:true,sourceParts:sweep.consumed.length});
  inwardCutLimitWorld=Math.max(inwardCutLimitWorld,sweep.report.inwardShrinkMax);
 }
 const chain=bevelStrutChain(THREE,source,(source.userData.surfacePrimitives||[]).filter(d=>d.kind==='strut'),world,{worldRadius});
 if(chain.changed){
  const selected=parts.filter(p=>chain.consumedIndexRanges.some(r=>r.indexStart===p.descriptor?.indexStart&&r.indexCount===p.descriptor?.indexCount));
  appendGeometry(chain.geometry,selected[0]?.triangles[0].material??0);for(const p of selected)consumed.add(p.descriptor);
  usedEnvelope=true;changed+=chain.chains;minRadius=Math.min(minRadius,chain.radiusWorld);maxRadius=Math.max(maxRadius,chain.radiusWorld);
  partResults.push({kind:'strut-chain',status:'beveled',radiusWorld:chain.radiusWorld,verifiedInsideChainBounds:true,sourceParts:selected.length,chains:chain.chains});
  inwardCutLimitWorld=Math.max(inwardCutLimitWorld,chain.inwardShrinkMax);
 }
 for(const part of parts){
  const descriptor=part.descriptor;
  if(consumed.has(descriptor))continue;
  if(descriptor?.authoredRound===true){
   retain(part.triangles);rounded++;partResults.push({kind:descriptor.kind,status:'authored-rounded'});continue;
  }
  if(descriptor?.kind==='lathe'&&descriptor.params?.profile){
   const lathe=bevelLathe(THREE,source,descriptor,world,{worldRadius});
   if(lathe.changed){appendGeometry(lathe.geometry,part.triangles[0].material);changed++;minRadius=Math.min(minRadius,lathe.report.radiusWorldMin);maxRadius=Math.max(maxRadius,lathe.report.radiusWorld);inwardCutLimitWorld=Math.max(inwardCutLimitWorld,lathe.report.inwardShrinkMax);usedEnvelope ||=!!lathe.report.sourceWasOpen;const pending=lathe.report.remainingSharpProfileRows?.length||0;remaining+=pending;partResults.push({kind:'lathe-profile',status:pending?'remaining':'beveled',radiusWorld:lathe.report.radiusWorld,sourceContainmentSamples:lathe.report.sourceContainmentSamples,...(pending?{reason:'sharp-profile-rows',rows:lathe.report.remainingSharpProfileRows}:{})});continue;}
   // A sampled soft profile without a hard join already has a curved finish.
   if(lathe.report.reason==='no-convex-sharp-lathe-corners'){
    retain(part.triangles);rounded++;partResults.push({kind:'lathe',status:'authored-rounded',reason:lathe.report.reason});continue;
   }
  }
  if(descriptor?.kind==='tray-shell'){
   const tray=bevelTray(THREE,source,descriptor,world,{worldRadius});
   if(tray.changed){appendGeometry(tray.geometry,part.triangles[0].material);changed++;minRadius=Math.min(minRadius,tray.report.radiusWorldMin);maxRadius=Math.max(maxRadius,tray.report.radiusWorld);inwardCutLimitWorld=Math.max(inwardCutLimitWorld,tray.report.inwardShrinkMax);partResults.push({kind:'tray-shell',status:'beveled',radiusWorld:tray.report.radiusWorld,sourceContainmentSamples:tray.report.sourceContainmentSamples});continue;}
  }
  const extent=part.triangles.flatMap(t=>t.verts).map(id=>points[id]);
  const span=Math.max(...[0,1,2].map(k=>Math.max(...extent.map(p=>p[k]))-Math.min(...extent.map(p=>p[k]))));
  const shape:any=convex(points,part.triangles,Math.max(eps,span*1e-4));
  if(shape.skip){retain(part.triangles);remaining++;partResults.push({kind:descriptor?.kind||'component',status:'remaining',reason:shape.skip,triangles:part.triangles.length,...(shape.detail?{detail:shape.detail}:{})});continue;}
  const {faces,faceEdges,incident,center,clearance,sourcePlanes}=shape,radius=Math.min(worldRadius,clearance*.45),core=new Map(),contact=new Map();let valid=radius>eps*2;
  if(descriptor?.kind==='box')for(const face of faces)face.flatShading=true;
  for(const [id,faceIds]of incident){const planes=faceIds.map(i=>({...faces[i],d:faces[i].d-radius})),candidates=[];
   for(let a=0;a<planes.length;a++)for(let b=a+1;b<planes.length;b++)for(let c=b+1;c<planes.length;c++){const p=intersections(planes[a],planes[b],planes[c]);if(p)candidates.push(p);}
   if(!candidates.length){valid=false;break;}candidates.sort((a,b)=>Math.hypot(...sub(a,points[id]))-Math.hypot(...sub(b,points[id])));
   // Baked face triangles can differ by a few micrometres after quantisation.
   // Recognise their common patch, then move strictly inside EVERY original
   // triangle plane, rather than expanding or replacing it with a loose hull.
   let p=candidates[0],fraction=0;for(const plane of sourcePlanes){const violation=dot(plane.n,p)-plane.d+radius;if(violation>0){const available=dot(plane.n,sub(p,center));if(available<=0){valid=false;break;}fraction=Math.max(fraction,violation/available);}}
   if(!valid||fraction>=1){valid=false;break;}if(fraction>0)p=add(p,mul(sub(center,p),Math.min(1,fraction+1e-8)));core.set(id,p);
   for(const fi of faceIds){const c=add(p,mul(faces[fi].n,radius)),sample=sampleFace(faces[fi],c,points,source,normalMatrix,THREE);contact.set(`${id},${fi}`,sample.normal);}
  }
  if(!valid){retain(part.triangles);remaining++;partResults.push({kind:descriptor?.kind||'component',status:'remaining',reason:'inset-intersection',triangles:part.triangles.length});continue;}
  const at=(id,n)=>add(core.get(id),mul(n,radius)),normal=(id,fi)=>contact.get(`${id},${fi}`);
  // Verify every generated direction against every original plane before any
  // data are committed. This bounds all faces/strips/corner triangles as well.
  const tests=[];
  for(let fi=0;fi<faces.length;fi++)for(const id of faces[fi].loop)tests.push(at(id,faces[fi].n));
  for(const edge of faceEdges.values()){const n=unit(add(faces[edge.faces[0]].n,faces[edge.faces[1]].n));tests.push(at(edge.a,n),at(edge.b,n));}
  for(const [id,fs]of incident)tests.push(at(id,unit(fs.map(fi=>faces[fi].n).reduce(add,[0,0,0]))));
  if(tests.some(p=>sourcePlanes.some(f=>dot(f.n,p)>f.d+1e-8))){retain(part.triangles);remaining++;partResults.push({kind:descriptor?.kind||'component',status:'remaining',reason:'containment-verification'});continue;}
  // Acute intersections remove more of an extremum than their fillet radius.
  // Bound that cut from the actual nearest emitted point to EACH source corner.
  let cornerCut=0;for(const id of incident.keys())cornerCut=Math.max(cornerCut,Math.min(...tests.map(p=>Math.hypot(...sub(p,points[id])))));
  if(cornerCut>radius*2+1e-6){retain(part.triangles);remaining++;partResults.push({kind:descriptor?.kind||'component',status:'remaining',reason:'acute-corner-cut-limit'});continue;}
  inwardCutLimitWorld=Math.max(inwardCutLimitWorld,cornerCut);
  for(let fi=0;fi<faces.length;fi++){const f=faces[fi];patch(f,f.loop.map(id=>at(id,f.n)),f.loop.map(id=>normal(id,fi)));}
  for(const edge of faceEdges.values()){
   const [fa,fb]=edge.faces,nmid=unit(add(faces[fa].n,faces[fb].n)),na=normal(edge.a,fa),nb=normal(edge.a,fb),ma=unit(add(na,nb)),mb=unit(add(normal(edge.b,fa),normal(edge.b,fb)));
   patch(faces[fa],[at(edge.a,faces[fa].n),at(edge.b,faces[fa].n),at(edge.b,nmid),at(edge.a,nmid)],[na,normal(edge.b,fa),mb,ma]);
   patch(faces[fb],[at(edge.a,nmid),at(edge.b,nmid),at(edge.b,faces[fb].n),at(edge.a,faces[fb].n)],[ma,mb,normal(edge.b,fb),nb]);
  }
  for(const [id,fs]of incident){const centerN=unit(fs.map(fi=>faces[fi].n).reduce(add,[0,0,0])),shadeN=unit(fs.map(fi=>normal(id,fi)).reduce(add,[0,0,0]));
   for(const fi of fs){const f=faces[fi],i=f.loop.indexOf(id),prev=f.loop[(i-1+f.loop.length)%f.loop.length],next=f.loop[(i+1)%f.loop.length],a=faceEdges.get(edgeKey(prev,id)).faces.find(j=>j!==fi),b=faceEdges.get(edgeKey(id,next)).faces.find(j=>j!==fi);
    const nA=unit(add(f.n,faces[a].n)),nB=unit(add(f.n,faces[b].n));patch(f,[at(id,f.n),at(id,nB),at(id,centerN),at(id,nA)],[normal(id,fi),unit(add(normal(id,fi),normal(id,b))),shadeN,unit(add(normal(id,fi),normal(id,a)))]);
   }
  }
  changed++;minRadius=Math.min(minRadius,radius);maxRadius=Math.max(maxRadius,radius);partResults.push({kind:descriptor?.kind||'convex-component',status:'beveled',radiusWorld:radius,sourceTriangles:part.triangles.length,planes:faces.length});
 }
 if(!changed)return skip(remaining?'unsupported-compound-parts':'authored-rounded-geometry',{authoredRoundedParts:rounded,remainingParts:remaining,parts:partResults});
 if(indices.length/3>Math.max(before*12,4000)||positions.length/3>48000)return skip('compound-output-budget');
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));for(const name of Object.keys(attributes))geometry.setAttribute(name,new THREE.Float32BufferAttribute(attributes[name],source.attributes[name]?.itemSize??2));geometry.setIndex(indices);if(source.groups.length||Array.isArray(mesh.material))for(const group of groups)geometry.addGroup(group.start,group.count,group.materialIndex);
 geometry.computeBoundingBox();geometry.computeBoundingSphere();const sourceBox=new THREE.Box3().setFromBufferAttribute(source.attributes.position);
 let outward=0,inward=0,delta=0;for(const k of ['x','y','z']){outward=Math.max(outward,sourceBox.min[k]-geometry.boundingBox.min[k],geometry.boundingBox.max[k]-sourceBox.max[k]);inward=Math.max(inward,geometry.boundingBox.min[k]-sourceBox.min[k],sourceBox.max[k]-geometry.boundingBox.max[k]);delta=Math.max(delta,Math.abs(sourceBox.min[k]-geometry.boundingBox.min[k]),Math.abs(sourceBox.max[k]-geometry.boundingBox.max[k]));}
 if(outward>1e-6||!geometry.attributes.position.array.every(Number.isFinite)||!geometry.attributes.normal.array.every(Number.isFinite))return skip('compound-output-safety');
 const tag={version:1,shape:'compound',segments:2,radius:maxRadius,radiusWorld:maxRadius,radiusWorldMin:minRadius,radiusSpace:'world',worldMetric:metric,...(usedEnvelope?{verifiedInsideAuthoredEnvelope:true}:{containedInSource:true}),trianglesBefore:before,trianglesAfter:indices.length/3,faces:projections,physicalUvRanges,parts:partResults,complete:remaining===0};
 geometry.userData={...source.userData,surfaceBevel:tag};
 const oldWorld=new THREE.Box3(),newWorld=new THREE.Box3();for(let i=0;i<source.attributes.position.count;i++)oldWorld.expandByPoint(vector.fromBufferAttribute(source.attributes.position,i).applyMatrix4(world));for(let i=0;i<geometry.attributes.position.count;i++)newWorld.expandByPoint(vector.fromBufferAttribute(geometry.attributes.position,i).applyMatrix4(world));
 let outwardWorld=0,inwardWorld=0;for(const k of ['x','y','z']){outwardWorld=Math.max(outwardWorld,oldWorld.min[k]-newWorld.min[k],newWorld.max[k]-oldWorld.max[k]);inwardWorld=Math.max(inwardWorld,newWorld.min[k]-oldWorld.min[k],oldWorld.max[k]-newWorld.max[k]);}
 if(outwardWorld>1e-6||inwardWorld>inwardCutLimitWorld+1e-6||inwardCutLimitWorld>maxRadius*2+1e-6)return skip('compound-world-envelope-limit',{outwardWorld,inwardWorld,maxRadius,inwardCutLimitWorld,parts:partResults});
 Object.assign(tag,{outwardExpansionMax:outwardWorld,inwardShrinkMax:inwardWorld,inwardCutLimitWorld});
 const report={changed:true,trianglesBefore:before,trianglesAfter:indices.length/3,trianglesAdded:indices.length/3-before,radius:maxRadius,radiusWorld:maxRadius,radiusWorldMin:minRadius,radiusSpace:'world',shape:'compound',segments:2,boundsDelta:delta,outwardExpansionMax:outwardWorld,inwardShrinkMax:inwardWorld,inwardCutLimitWorld,...(usedEnvelope?{verifiedInsideAuthoredEnvelope:true}:{containedInSource:true}),beveledParts:changed,authoredRoundedParts:rounded,remainingParts:remaining,parts:partResults,cacheHit:false};
 if(!entries){entries=new Map();cache.set(source,entries);}if(entries.size>=16)entries.delete(entries.keys().next().value);entries.set(key,{geometry,report});mesh.geometry=geometry;return report;
}

// Finish the exposed cut edges of partial cylinders, as well as their rims.
// A closed half-cylinder is a convex solid; an open chair shell is a hollow
// annular sweep. Neither operation takes a hull across a chair opening.
import { bevelCylinder } from './surface-bevel-cylinder.js';
import { bevelCompound } from './surface-bevel-compound.js';
import { bevelGridSweep } from './surface-bevel-sweep.js';

const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const triangles=g=>(g.index?.count??g.attributes.position.count)/3;
function worldMatrix(T,mesh){const chain=[];for(let o=mesh;o;o=o.parent)chain.push(o);const w=new T.Matrix4(),m=new T.Matrix4();for(const o of chain.reverse())if(o.matrixWorldAutoUpdate===false)w.copy(o.matrixWorld);else w.multiply(o.matrixAutoUpdate?m.compose(o.position,o.quaternion,o.scale):o.matrix);return w;}
function tempMesh(T,mesh,geometry,world){const m=new T.Mesh(geometry,mesh.material);m.matrixWorldAutoUpdate=false;m.matrixAutoUpdate=false;m.matrixWorld.copy(world);return m;}
function measure(T,source,g,world){const v=new T.Vector3(),a=new T.Box3(),b=new T.Box3();for(let i=0;i<source.attributes.position.count;i++)a.expandByPoint(v.fromBufferAttribute(source.attributes.position,i).applyMatrix4(world));for(let i=0;i<g.attributes.position.count;i++)b.expandByPoint(v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(world));let inward=0,outward=0;for(const k of ['x','y','z']){inward=Math.max(inward,b.min[k]-a.min[k],a.max[k]-b.max[k]);outward=Math.max(outward,a.min[k]-b.min[k],b.max[k]-a.max[k]);}return{inward,outward};}

export function bevelPartialCylinder(T:any,mesh:any,{worldRadius=.0025}:any={}){
 const source=mesh?.geometry,p=source?.parameters,before=source?triangles(source):0;
 const skip=reason=>({changed:false,reason,trianglesBefore:before,trianglesAfter:before,trianglesAdded:0,radius:0,cacheHit:false});
 if(!Number.isFinite(worldRadius)||worldRadius<=0)return skip('invalid-world-radius');
 if(source?.type!=='CylinderGeometry'||!p||p.thetaLength>=Math.PI*2-1e-7||p.thetaLength>Math.PI+1e-7||!source.index)return skip('not-supported-partial-cylinder');
 if(mesh.isSkinnedMesh||mesh.isInstancedMesh||mesh.isBatchedMesh||Object.values<any>(source.morphAttributes||{}).some(a=>a.length))return skip('dynamic-partial-cylinder');
 const world=worldMatrix(T,mesh);
 let geometry,report;
 if(!p.openEnded){
  // Close only the missing planar diameter/chord face of an otherwise capped
  // half-cylinder. The original fan midpoints remain on the boundary loop.
  const pos=source.attributes.position,points=[],weld=new Map(),ids=[],edges=new Map();
  for(let i=0;i<pos.count;i++){const q=[pos.getX(i),pos.getY(i),pos.getZ(i)],k=q.map(x=>x.toFixed(7)).join(',');if(!weld.has(k)){weld.set(k,points.length);points.push(q);}ids.push(weld.get(k));}
  for(let i=0;i<source.index.count;i+=3){const vs=[0,1,2].map(j=>ids[source.index.getX(i+j)]);for(let j=0;j<3;j++){const a=vs[j],b=vs[(j+1)%3],k=a<b?`${a},${b}`:`${b},${a}`;if(!edges.has(k))edges.set(k,{a,b,n:0});edges.get(k).n++;}}
  const boundary=[...edges.values()].filter(e=>e.n===1),neighbors=new Map();
  for(const{a,b}of boundary)for(const[x,y]of[[a,b],[b,a]]){if(!neighbors.has(x))neighbors.set(x,[]);neighbors.get(x).push(y);}
  if(boundary.length<4||[...neighbors.values()].some(ns=>ns.length!==2))return skip('partial-cut-not-one-loop');
  const loop=[],start=boundary[0].a;let previous=-1,current=start;
  do{loop.push(current);const next=neighbors.get(current).find(x=>x!==previous);previous=current;current=next;if(loop.length>boundary.length)return skip('partial-cut-loop');}while(current!==start);
  if(loop.length!==boundary.length)return skip('partial-disjoint-cut');
  const V=new T.Vector3(),center=loop.reduce((v,id)=>v.add(new T.Vector3().fromArray(points[id])),new T.Vector3()).multiplyScalar(1/loop.length),normal=new T.Vector3();
  for(let j=0;j<loop.length;j++)normal.add(new T.Vector3().fromArray(points[loop[j]]).sub(center).cross(new T.Vector3().fromArray(points[loop[(j+1)%loop.length]]).sub(center)));
  normal.normalize();if(!normal.lengthSq()||loop.some(id=>Math.abs(V.fromArray(points[id]).sub(center).dot(normal))>1e-6))return skip('partial-cut-not-planar');
  const body=points.reduce((v,q)=>v.add(new T.Vector3().fromArray(q)),new T.Vector3()).multiplyScalar(1/points.length);if(normal.dot(center.clone().sub(body))<0)normal.negate();
  const g=new T.BufferGeometry(),attrs={},index=Array.from(source.index.array),base=pos.count;
  for(const[name,a]of Object.entries<any>(source.attributes))attrs[name]=Array.from(a.array);
  const original=id=>ids.findIndex(x=>x===id);
  for(const[qIndex,q]of [center.toArray(),...loop.map(id=>points[id])].entries())for(const[name,a]of Object.entries<any>(source.attributes)){
   const id=original(loop[Math.max(0,qIndex-1)]);
   attrs[name].push(...(name==='position'?q:name==='normal'?normal.toArray():Array.from({length:a.itemSize},(_,k)=>a.getComponent(Math.max(0,id),k))));
  }
  for(let j=0;j<loop.length;j++){let a=base+1+j,b=base+1+(j+1)%loop.length;const geometric=new T.Vector3().fromArray(points[loop[j]]).sub(center).cross(new T.Vector3().fromArray(points[loop[(j+1)%loop.length]]).sub(center));if(geometric.dot(normal)<0)[a,b]=[b,a];index.push(base,a,b);}
  for(const[name,a]of Object.entries<any>(source.attributes))g.setAttribute(name,new T.Float32BufferAttribute(attrs[name],a.itemSize));g.setIndex(index);
  for(const group of source.groups)g.addGroup(group.start,group.count,group.materialIndex);if(source.groups.length)g.addGroup(source.index.count,index.length-source.index.count,0);
  const m=tempMesh(T,mesh,g,world),r=bevelCompound(T,m,{worldRadius});if(!r.changed||r.remainingParts)return {...skip('partial-convex-fillet-'+(r.reason||'incomplete')),parts:r.parts};
  geometry=m.geometry;report=r;
 }else{
  // The cylinder helper verifies the baked affine frame and source planes.
  const probe=tempMesh(T,mesh,source,world),rim=bevelCylinder(T,probe,{worldRadius});if(!rim.changed)return skip('partial-frame-'+rim.reason);
  const t=probe.geometry.userData.surfaceBevel,f=t.cylinderFrame,frame=new T.Matrix4().makeBasis(...f.columns.map(c=>new T.Vector3().fromArray(c)));frame.setPosition(new T.Vector3().fromArray(f.origin));
  const full=world.clone().multiply(frame),scale=new T.Vector3().setFromMatrixScale(full),maxScale=Math.max(Math.abs(scale.x),Math.abs(scale.y),Math.abs(scale.z));
  const width=Math.min(.003/maxScale,Math.min(f.radiusTop,f.radiusBottom)*.1),profile=[[f.radiusBottom,-f.height/2],[f.radiusTop,f.height/2],[f.radiusTop-width,f.height/2],[f.radiusBottom-width,-f.height/2]],n=f.radialSegments;
  if(profile.some(q=>q[0]<=0))return skip('partial-shell-wall-limit');
  const g=new T.BufferGeometry(),positions=[],uv=[],colors=[],index=[],descriptors=[];
  for(let row=0;row<profile.length;row++)for(let j=0;j<=n;j++){const[r,y]=profile[row],a=f.thetaStart+p.thetaLength*j/n,t=(y/f.height)+.5,original=source.attributes.uv;positions.push(r*Math.sin(a),y,r*Math.cos(a));uv.push(original?original.getX(j)*t+original.getX(n+1+j)*(1-t):j/n,original?original.getY(j)*t+original.getY(n+1+j)*(1-t):t);if(source.attributes.color){const c=source.attributes.color,id=j;colors.push(c.getX(id),c.getY(id),c.getZ(id));}}
  for(let row=0;row<profile.length;row++){const next=(row+1)%profile.length,first=index.length;for(let j=0;j<n;j++){const a=row*(n+1)+j,b=a+1,c=next*(n+1)+j,d=c+1;index.push(a,b,d,a,d,c);}descriptors.push({source:'grid',kind:'sheet',mapping:{type:'grid',nu:n,nv:1,vertexIds:[...Array.from({length:n+1},(_,j)=>row*(n+1)+j),...Array.from({length:n+1},(_,j)=>next*(n+1)+j)]},indexStart:first,indexCount:index.length-first});}
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(colors.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(index);g.computeVertexNormals();
  const cutPlane=t.angularBoundary==='chord'?t.sourcePlanes.at(-1):null;
  const r:any=bevelGridSweep(T,g,descriptors,full,{worldRadius:Math.min(worldRadius,.0005),cutPlane});if(!r.changed)return skip('partial-shell-'+r.reason);
  // Verify every point against the original outer side/cap/cut half-spaces.
  const v=new T.Vector3();let violation=0;for(let i=0;i<r.geometry.attributes.position.count;i++){v.fromBufferAttribute(r.geometry.attributes.position,i);for(const plane of t.sourcePlanes)violation=Math.max(violation,(dot(plane.normal,v.toArray())-plane.constant)/(plane.worldDistanceFactor||1));}
  if(violation>1e-6)return {...skip('partial-shell-source-envelope'),violation};
  geometry=r.geometry;geometry.applyMatrix4(frame);if(frame.determinant()<0)for(let i=0;i<geometry.index.count;i+=3){const b=geometry.index.getX(i+1);geometry.index.setX(i+1,geometry.index.getX(i+2));geometry.index.setX(i+2,b);}
  if(source.groups.length||Array.isArray(mesh.material)){geometry.clearGroups();geometry.addGroup(0,geometry.index.count,source.groups[0]?.materialIndex??0);}
  report={...r.report,inwardCutLimitWorld:r.report.radiusWorld*2};
 }
 const delta=measure(T,source,geometry,world),limit=report.inwardCutLimitWorld??report.radiusWorld*2;
 if(delta.outward>1e-6||delta.inward>limit+1e-6)return skip('partial-cut-world-envelope');
 const localBefore=new T.Box3().setFromBufferAttribute(source.attributes.position),localAfter=new T.Box3().setFromBufferAttribute(geometry.attributes.position);
 let boundsDelta=0;for(const k of ['x','y','z'])boundsDelta=Math.max(boundsDelta,Math.abs(localBefore.min[k]-localAfter.min[k]),Math.abs(localBefore.max[k]-localAfter.max[k]));
 const tag=geometry.userData.surfaceBevel;
 const e=world.elements,a=[e[0],e[1],e[2]],b=[e[4],e[5],e[6]],c=[e[8],e[9],e[10]],metric=[dot(a,a),dot(a,b),dot(a,c),dot(b,b),dot(b,c),dot(c,c)];
 Object.assign(tag,{shape:'compound',radiusSpace:'world',worldMetric:metric,trianglesBefore:before,trianglesAfter:triangles(geometry),complete:true,bevelComplete:true,cutBevelsComplete:true,angularCutFinish:'two-segment-fillet',verifiedInsideOuterEnvelope:true,outwardExpansionMax:delta.outward,inwardShrinkMax:delta.inward,inwardCutLimitWorld:limit,boundsDelta,boundsDeltaWorld:Math.max(delta.inward,delta.outward)});delete tag.containedInSource;
 const result={...report,changed:true,trianglesBefore:before,trianglesAfter:triangles(geometry),trianglesAdded:triangles(geometry)-before,shape:'compound',verifiedInsideOuterEnvelope:true,outwardExpansionMax:delta.outward,inwardShrinkMax:delta.inward,inwardCutLimitWorld:limit,boundsDelta,boundsDeltaWorld:Math.max(delta.inward,delta.outward),remainingParts:0,cacheHit:false};delete result.containedInSource;
 mesh.geometry=geometry;return result;
}

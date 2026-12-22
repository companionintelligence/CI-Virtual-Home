// A rounded end/profile for an authored partial circular furniture wall. Keep
// the source angular chords and opening: never hull an entire concave chair.
const EPS=2e-6;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const cross2=(a,b)=>a[0]*b[1]-a[1]*b[0];
const subtract=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const norm2=a=>{const d=Math.hypot(...a);return a.map(x=>x/d);};
function roundedProfile(points,radius){
 const area=points.reduce((s,p,i)=>s+cross2(p,points[(i+1)%points.length]),0),sign=Math.sign(area),result=[];
 for(let i=0;i<points.length;i++){
  const p=points[i],before=points[(i+points.length-1)%points.length],after=points[(i+1)%points.length],a=norm2(subtract(p,before)),b=norm2(subtract(after,p)),turn=Math.atan2(cross2(a,b),a[0]*b[0]+a[1]*b[1]);
  if(turn*sign<Math.PI/4){result.push(p);continue;}
  const distance=Math.min(radius*Math.tan(Math.abs(turn)/2),Math.hypot(...subtract(p,before))*.24,Math.hypot(...subtract(after,p))*.24),r=distance/Math.tan(Math.abs(turn)/2);
  const start=[p[0]-a[0]*distance,p[1]-a[1]*distance],center=[start[0]-a[1]*r*sign,start[1]+a[0]*r*sign],angle=Math.atan2(start[1]-center[1],start[0]-center[0]);
  for(let k=0;k<=2;k++)result.push([center[0]+r*Math.cos(angle+turn*k/2),center[1]+r*Math.sin(angle+turn*k/2)]);
 }
 return result;
}

export function bevelGridSweep(THREE:any,source:any,descriptors:any[],world:any,{worldRadius=.003,cutPlane=null}:any={}){
 const skip=reason=>({changed:false,reason});
 const grids=descriptors.filter(d=>d.source==='grid'&&d.mapping?.type==='grid'&&d.mapping.nu>=6&&d.mapping.nv>=1);
 if(grids.length<2)return skip('no-circular-grid-sweep');
 const N=grids[0].mapping.nu;if(grids.some(d=>d.mapping.nu!==N)||N>64)return skip('incompatible-sweep-grids');
 const p=source.attributes.position,rows=new Map(),v=new THREE.Vector3();
 let cx=0,cz=0,directions;
 function circle(ids){
  const ps=[ids[0],ids[Math.floor(N/2)],ids[N]].map(id=>v.fromBufferAttribute(p,id).clone()),a=ps[0],b=ps[1],c=ps[2];
  if(Math.max(...ps.map(q=>Math.abs(q.y-a.y)))>EPS)return null;
  const ux=b.x-a.x,uz=b.z-a.z,vx=c.x-a.x,vz=c.z-a.z,d=2*(ux*vz-uz*vx);if(Math.abs(d)<1e-10)return null;
  const x=a.x+((ux*ux+uz*uz)*vz-(vx*vx+vz*vz)*uz)/d,z=a.z+((vx*vx+vz*vz)*ux-(ux*ux+uz*uz)*vx)/d,r=Math.hypot(a.x-x,a.z-z);
  for(const id of ids){const q=v.fromBufferAttribute(p,id);if(Math.abs(q.y-a.y)>EPS||Math.abs(Math.hypot(q.x-x,q.z-z)-r)>EPS)return null;}
  return{x,z,r,y:a.y};
 }
 const links=[];
 for(const grid of grids){const {vertexIds,nu,nv}=grid.mapping,keys=[];
  for(let j=0;j<=nv;j++){
   const ids=vertexIds.slice(j*(nu+1),(j+1)*(nu+1)),fit=circle(ids);if(!fit)return skip('noncircular-sweep-grid');
   if(!directions){cx=fit.x;cz=fit.z;directions=ids.map(id=>{const q=v.fromBufferAttribute(p,id);return[(q.x-cx)/fit.r,(q.z-cz)/fit.r];});}
   if(Math.abs(fit.x-cx)>EPS||Math.abs(fit.z-cz)>EPS)return skip('different-sweep-axes');
   const key=`${fit.r.toFixed(6)},${fit.y.toFixed(6)}`;if(!rows.has(key))rows.set(key,{ids,point:[fit.r,fit.y]});keys.push(key);
  }
  for(let j=0;j<keys.length-1;j++)links.push([keys[j],keys[j+1]]);
 }
 const neighbors=new Map();for(const[a,b]of links){if(a===b)continue;for(const[x,y]of[[a,b],[b,a]]){if(!neighbors.has(x))neighbors.set(x,[]);if(!neighbors.get(x).includes(y))neighbors.get(x).push(y);}}
 const ends=[...neighbors].filter(([k,ns])=>ns.length===1).map(([k])=>k);if(ends.length===2){neighbors.get(ends[0]).push(ends[1]);neighbors.get(ends[1]).push(ends[0]);}
 if([...neighbors.values()].some(ns=>ns.length!==2))return skip('not-a-simple-sweep-profile');
 const ordered=[],start=neighbors.keys().next().value;let key=start,previous=null;
 do{ordered.push(rows.get(key));const next=neighbors.get(key).find(k=>k!==previous);previous=key;key=next;if(ordered.length>neighbors.size+1)return skip('invalid-sweep-loop');}while(key!==start);
 if(ordered.length!==neighbors.size)return skip('disjoint-sweep-profiles');
 const profile=ordered.map(r=>r.point),rMean=profile.reduce((s,q)=>s+q[0],0)/profile.length;
 let angle=0;for(let j=0;j<N;j++)angle+=Math.atan2(cross2(directions[j],directions[j+1]),directions[j][0]*directions[j+1][0]+directions[j][1]*directions[j+1][1]);
 if(Math.abs(angle)<.2||Math.abs(angle)>Math.PI*1.95)return skip('unsupported-sweep-angle');
 const e=world.elements,scales=[Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10])],off=Math.max(Math.abs(e[0]*e[4]+e[1]*e[5]+e[2]*e[6]),Math.abs(e[0]*e[8]+e[1]*e[9]+e[2]*e[10]),Math.abs(e[4]*e[8]+e[5]*e[9]+e[6]*e[10]));
 const scaleBound=off<1e-8?Math.max(...scales):Math.hypot(...scales),length=Math.abs(angle)*rMean;
 const width=Math.max(...profile.map(q=>q[0]))-Math.min(...profile.map(q=>q[0])),radius=Math.min(worldRadius/scaleBound,width*.16,length*.04);
 if(!(radius>1e-6))return skip('sweep-radius-limit');
 const shape=new THREE.Shape(),rounded=roundedProfile(profile,radius);shape.moveTo(...rounded[0]);for(const q of rounded.slice(1))shape.lineTo(...q);shape.closePath();
 const g=new THREE.ExtrudeGeometry(shape,{depth:length-2*radius,steps:N,bevelEnabled:true,bevelThickness:radius,bevelSize:radius,bevelOffset:-radius,bevelSegments:2,curveSegments:1});
 const pos=g.attributes.position,normal=g.attributes.normal,uv=new Float32Array(pos.count*2),extra={};
 for(const[name,a]of Object.entries<any>(source.attributes))if(!['position','normal','surfaceUv','surfaceTangent'].includes(name))extra[name]=new Float32Array(pos.count*a.itemSize);
 const endGrid=d=>d.source==='grid'&&d.mapping?.type==='grid'&&d.mapping.vertexIds.every(id=>{
  const q=v.fromBufferAttribute(p,id),x=q.x-cx,z=q.z-cz,r=Math.hypot(x,z);
  return profile.some(a=>Math.abs(a[0]-r)<EPS&&Math.abs(a[1]-q.y)<EPS)&&[directions[0],directions[N]].some(a=>Math.abs(x*a[1]-z*a[0])<EPS&&x*a[0]+z*a[1]>0);
 });
 const oldBox=new THREE.Box3(),consumed=descriptors.filter(d=>grids.includes(d)||endGrid(d));for(const d of consumed)for(let i=d.indexStart;i<d.indexStart+d.indexCount;i++)oldBox.expandByPoint(v.fromBufferAttribute(p,source.index.getX(i)));
 const n3=new THREE.Matrix3(),jacobian=new THREE.Matrix3();let flip=false;
 let arcMetres=0;for(let j=0;j<N;j++){const q=new THREE.Vector3((directions[j+1][0]-directions[j][0])*rMean,0,(directions[j+1][1]-directions[j][1])*rMean);arcMetres+=q.applyMatrix3(new THREE.Matrix3().setFromMatrix4(world)).length();}
 function original(point,phase){let best=null,cost=Infinity;
  for(let k=0;k<profile.length;k++){const a=profile[k],b=profile[(k+1)%profile.length],dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((point[0]-a[0])*dx+(point[1]-a[1])*dy)/(dx*dx+dy*dy),0,1),d=(point[0]-a[0]-t*dx)**2+(point[1]-a[1]-t*dy)**2;if(d<cost){cost=d;best={k,t};}}
  const j=Math.min(N-1,Math.floor(phase*N)),t=phase*N-j,a=ordered[best.k].ids,b=ordered[(best.k+1)%profile.length].ids;
  const ids=[a[j],a[j+1],b[j],b[j+1]],weights=[(1-best.t)*(1-t),(1-best.t)*t,best.t*(1-t),best.t*t];return{ids,weights};
 }
 function bend(r,y,phase){
  let first=0,last=1;
  if(cutPlane){
   const values=directions.map(d=>r*(cutPlane.normal[0]*d[0]+cutPlane.normal[2]*d[1])+cutPlane.normal[1]*y-cutPlane.constant);
   if(values[0]>0){let j=0;while(j<N&&values[j+1]>0)j++;if(j===N)return null;first=(j+values[j]/(values[j]-values[j+1]))/N;}
   if(values[N]>0){let j=N;while(j>0&&values[j-1]>0)j--;if(j===0)return null;last=(j-1+values[j-1]/(values[j-1]-values[j]))/N;}
  }
  const along=first+(last-first)*phase,j=Math.min(N-1,Math.max(0,Math.floor(along*N))),t=along*N-j;
  return[cx+r*(directions[j][0]*(1-t)+directions[j+1][0]*t),y,cz+r*(directions[j][1]*(1-t)+directions[j+1][1]*t)];
 }
 for(let i=0;i<pos.count;i++){
  const r=pos.getX(i),y=pos.getY(i),along=clamp(pos.getZ(i)+radius,0,length),phase=along/length,j=Math.min(N-1,Math.floor(phase*N)),t=phase*N-j;
  const direction=[directions[j][0]*(1-t)+directions[j+1][0]*t,directions[j][1]*(1-t)+directions[j+1][1]*t],tangent=[(directions[j+1][0]-directions[j][0])*N/length,(directions[j+1][1]-directions[j][1])*N/length];
  const oldN=[normal.getX(i),normal.getY(i),normal.getZ(i)];jacobian.set(direction[0],0,r*tangent[0],0,1,0,direction[1],0,r*tangent[1]);
  const mapped=cutPlane?bend(r,y,phase):null;
  if(cutPlane){
   if(!mapped)return skip('empty-chord-sweep-section');
   const h=1e-6,ds=1e-5,dr0=bend(r-h,y,phase),dr1=bend(r+h,y,phase),dy0=bend(r,y-h,phase),dy1=bend(r,y+h,phase),s0=Math.max(0,phase-ds),s1=Math.min(1,phase+ds),dz0=bend(r,y,s0),dz1=bend(r,y,s1);
   if(!dr0||!dr1||!dy0||!dy1||!dz0||!dz1)return skip('invalid-chord-sweep-jacobian');
   const dr=dr0.map((x,k)=>(dr1[k]-x)/(2*h)),dy=dy0.map((x,k)=>(dy1[k]-x)/(2*h)),dz=dz0.map((x,k)=>(dz1[k]-x)/((s1-s0)*length));jacobian.set(dr[0],dy[0],dz[0],dr[1],dy[1],dz[1],dr[2],dy[2],dz[2]);
  }
  if(i===0)flip=jacobian.determinant()<0;
  n3.copy(jacobian).invert().transpose();v.fromArray(oldN).applyMatrix3(n3).normalize();normal.setXYZ(i,v.x,v.y,v.z);
  pos.setXYZ(i,clamp(mapped?.[0]??cx+r*direction[0],oldBox.min.x,oldBox.max.x),clamp(mapped?.[1]??y,oldBox.min.y,oldBox.max.y),clamp(mapped?.[2]??cz+r*direction[1],oldBox.min.z,oldBox.max.z));
  const cap=Math.abs(oldN[2]);uv[i*2]=phase*arcMetres*(1-cap)+r*Math.max(scales[0],scales[2])*cap;uv[i*2+1]=y*scales[1];
  const sample=original([r,y],phase);for(const[name,a]of Object.entries<any>(source.attributes))if(extra[name])for(let c=0;c<a.itemSize;c++)extra[name][i*a.itemSize+c]=sample.ids.reduce((s,id,k)=>s+a.getComponent(id,c)*sample.weights[k],0);
 }
 g.deleteAttribute('uv');for(const[name,a]of Object.entries<any>(source.attributes))if(extra[name])g.setAttribute(name,new THREE.BufferAttribute(extra[name],a.itemSize));g.setAttribute('surfaceUv',new THREE.BufferAttribute(uv,2));
 const index=Array.from({length:pos.count},(_,i)=>i);if(flip)for(let i=0;i<index.length;i+=3)[index[i+1],index[i+2]]=[index[i+2],index[i+1]];g.setIndex(index);g.clearGroups();g.computeBoundingBox();g.computeBoundingSphere();
 if(!pos.array.every(Number.isFinite)||!normal.array.every(Number.isFinite))return skip('sweep-output-nonfinite');
 const report={changed:true,shape:'profile-sweep',radiusWorld:radius*scaleBound,radiusWorldMin:radius*Math.min(...scales),radiusApproximation:'swept-profile',verifiedInsideAuthoredEnvelope:true,outwardExpansionMax:0,inwardShrinkMax:radius*scaleBound,segments:2,sourceRanges:consumed.map(d=>[d.indexStart,d.indexCount]),trianglesAfter:g.index.count/3};
 g.userData.surfaceBevel={version:1,...report,mapping:{kind:'sweep',physicalAttribute:'surfaceUv'},faces:[]};
 return{changed:true,geometry:g,consumed,report};
}

/** Bounded, static cylinder/frustum rim fillets. No scene traversal or GPU work.
 * The source polygon's side/cap planes are the containment authority. Physical
 * cross-sections are built in the full ancestor metric, not decomposed scales.
 * See bevelCylinder's contract below for the measured polygon-corner approximation.
 */
import type { BevelReport, BevelFaceProjection } from './surface-bevel.js';

type V3 = [number, number, number];
type Rows = [V3, V3, V3];
type Region = 'side' | 'top' | 'bottom' | 'start' | 'end';
export type CylinderRing = {
  vertexStart: number; vertexCount: number; region: Region;
  kind: 'side-ring' | 'cap-rim' | 'cap-centres' | 'cut-edge';
  /** Original side UV parameter: 0 at the bottom, 1 at the top. */
  parameterV?: number;
  thetaStart?: number; thetaStep?: number;
  rim?: 'top' | 'bottom';
  inner?: boolean;
};
export type CylinderBevelTag = {
  version: 1; shape: 'cylinder-rims'; radius: number; radiusWorld: number;
  radiusSpace: 'world'; worldMetric: number[]; segments: 2;
  trianglesBefore: number; trianglesAfter: number; containedInSource: true;
  faces: BevelFaceProjection[]; cylinderRings: CylinderRing[];
  /** Canonical cylinder -> original geometry-local coordinates; never UV0. */
  cylinderFrame: {
    origin: V3; columns: Rows; inverse: Rows;
    radiusTop: number; radiusBottom: number; height: number;
    radialSegments: number; heightSegments: number; thetaStart: number; thetaLength:number;
  };
  /** The radius above is the cap/side PLANE-section radius, clamped physically.
   * Polygon corners are mitred between adjacent plane sections, not falsely
   * described as isotropic circles. These are measured three-point circumradii
   * in WORLD metres at every emitted angular corner, including shear/scale. */
  cornerRadiusWorldMin: number; cornerRadiusWorldMax: number;
  radiusApproximation: 'polygon-corner-mitre';
  outwardExpansionMax: number; inwardShrinkMax: number;
  boundsDelta: number; boundsDeltaWorld: number; containmentToleranceWorld: number;
  inwardShrinkBudgetWorld:number;
  inwardCutLimitWorld:number;
  maxDisplacementWorld:number;
  sourcePlanes: { normal: V3; constant: number; worldDistanceFactor:number }[];
};
export type CylinderBevelReport = Omit<BevelReport, 'shape'> & {
  shape?: 'cylinder-rims'; outwardExpansionMax?: number;
  inwardShrinkMax?: number; boundsDeltaWorld?: number;
  outwardBoundsExpansionMax?: number; inwardShrinkLocalMax?: number;
  cornerRadiusWorldMin?: number; cornerRadiusWorldMax?: number;
  localRadiusBound?: number; maxDisplacementWorld?: number;
  containedInSource?: true; containmentToleranceWorld?: number;
  verifiedInsideOuterEnvelope?: true; preservesOpenEnds?: true;
  wallThicknessWorld?: number;
  inwardShrinkBudgetWorld?:number; requestedRadiusWorld?:number;
  inwardCutLimitWorld?:number;
  outerFilletMaxDisplacementWorld?:number;
};
export type CylinderShellBevelTag = Omit<CylinderBevelTag,'containedInSource'> & {
  verifiedInsideOuterEnvelope:true; preservesOpenEnds:true;
  wallThicknessWorld:number; openEnds:{top:boolean;bottom:boolean};
  angularBoundary?:'chord'|'radial'; angularCutsClosed?:true;
  angularCutFinish?:'planar'; outerFilletMaxDisplacementWorld:number;
  bevelComplete?:false; cutBevelsComplete?:false;
  remainingSharpCutEnds?:number; remainingSharpLongitudinalJoins?:number;
};

type Params = { rt: number; rb: number; h: number; n: number; hs: number; start: number; angle:number };
type Frame = { origin: V3; columns: Rows; inverse: Rows; determinant: number };
type Source = { params: Params; reference: any; frame: Frame; groups: number[]; stamp: unknown[]; topology?:{map:number[];top:boolean;bottom:boolean}; chord?:boolean; shrinkBudgetWorld?:number };
type Replacement = { geometry: any; report: CylinderBevelReport };
const cache = new WeakMap<object, { source: Source; replacements: Map<string, Replacement> }>();
const outputs = new WeakMap<object, CylinderBevelTag|CylinderShellBevelTag>();
const MAX_REPLACEMENTS = 16, MAX_RADIAL = 128, MAX_HEIGHT = 32, MAX_CELLS = 2048;
const TAU = Math.PI * 2, MID = 1 - Math.SQRT1_2;
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: number[], b: number[]): V3 => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const sub = (a: number[], b: number[]): V3 => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const length = (a: number[]) => Math.hypot(...a);
const unit = (a: number[]): V3 => a.map(v => v / length(a)) as V3;
const mul = (rows: Rows, p: number[]): V3 => rows.map(row => dot(row, p)) as V3;
const tmul = (rows: Rows, p: number[]): V3 => [0,1,2].map(i => rows.reduce((v,row,j) => v + row[i]*p[j],0)) as V3;
const cmul = (columns: Rows, p: number[]): V3 => tmul(columns,p);
const read = (a, i: number, c: number): number => a.getComponent ? a.getComponent(i,c) : c === 0 ? a.getX(i) : c === 1 ? a.getY(i) : c === 2 ? a.getZ(i) : a.getW(i);
const point = (a, i: number): V3 => [read(a,i,0), read(a,i,1), read(a,i,2)];
const triangles = g => (g?.index?.count ?? g?.attributes?.position?.count ?? 0) / 3;

function invert(columns: Rows): Rows | undefined {
  const [a,b,c] = columns, d = dot(a,cross(b,c));
  if (!Number.isFinite(d) || Math.abs(d) <= length(a)*length(b)*length(c)*1e-10) return;
  return [cross(b,c),cross(c,a),cross(a,b)].map(row => row.map(v => v/d)) as Rows;
}
function paramsOf(g): Params | string {
  if (!['CylinderGeometry','ConeGeometry'].includes(g?.type)) return 'unsupported-cylinder-geometry';
  const p = g.parameters;
  if (!p) return 'missing-cylinder-parameters';
  const rt = g.type === 'ConeGeometry' ? 0 : p.radiusTop, rb = g.type === 'ConeGeometry' ? p.radius : p.radiusBottom;
  if (![rt,rb,p.height,p.radialSegments,p.heightSegments,p.thetaStart,p.thetaLength].every(Number.isFinite) ||
      rt < 0 || rb < 0 || Math.max(rt,rb) <= 0 || p.height <= 0) return 'invalid-cylinder-parameters';
  if (p.openEnded !== false && p.openEnded !== true) return 'invalid-cylinder-parameters';
  if(p.thetaLength<=0||p.thetaLength>TAU+1e-10)return 'invalid-cylinder-angle';
  if(p.thetaLength>Math.PI+1e-10&&p.thetaLength<TAU-1e-10)return 'unsupported-reflex-cylinder';
  const n = Math.floor(p.radialSegments), hs = Math.floor(p.heightSegments);
  if (n < 3 || n > MAX_RADIAL || hs < 1 || hs > MAX_HEIGHT || n*hs > MAX_CELLS) return 'cylinder-topology-budget';
  // This project's pinned CylinderGeometry omits half the side triangles for
  // cones with heightSegments>1. Do not pretend that open source is a solid.
  if ((rt === 0 || rb === 0) && hs !== 1) return 'unsupported-subdivided-cone';
  return {rt,rb,h:p.height,n,hs,start:p.thetaStart,angle:Math.abs(p.thetaLength-TAU)<1e-10?TAU:p.thetaLength};
}

/** Infer ONLY complete cap removal; never heal arbitrary missing side triangles.
 * The constructor vertex layout is retained by chairLegs' index-only surgery. */
function topologyOf(g,reference,p:Params):{map:number[];top:boolean;bottom:boolean}|string{
  const sideCount=reference.groups[0].count/3,byKey=new Map<string,number>();
  for(let i=0;i<reference.index.count;i+=3)byKey.set([0,1,2].map(j=>reference.index.getX(i+j)).sort((a,b)=>a-b).join(','),i/3);
  const used=new Set<number>(),map:number[]=[];
  for(let i=0;i<g.index.count;i+=3){
    const id=byKey.get([0,1,2].map(j=>g.index.getX(i+j)).sort((a,b)=>a-b).join(','));
    if(id===undefined||used.has(id))return 'cylinder-parameter-topology-mismatch';used.add(id);map.push(id);
  }
  for(let i=0;i<sideCount;i++)if(!used.has(i))return 'missing-cylinder-side';
  let cursor=sideCount;const caps:boolean[]=[];
  for(const radius of [p.rt,p.rb]){
    if(radius===0){caps.push(false);continue;}
    const count=Array.from({length:p.n},(_,i)=>used.has(cursor+i)).filter(Boolean).length;
    if(count!==0&&count!==p.n)return 'partially-removed-cap';caps.push(count===p.n);cursor+=p.n;
  }
  return {map,top:caps[0],bottom:caps[1]};
}
function preflight(THREE, mesh, g): string | undefined {
  if (!mesh?.isMesh) return 'not-mesh';
  if (mesh.isInstancedMesh || mesh.isBatchedMesh || g?.isInstancedBufferGeometry) return 'instanced-geometry';
  if (mesh.isSkinnedMesh) return 'skinned-mesh';
  if (mesh.morphTargetInfluences?.length || Object.values(g?.morphAttributes ?? {}).some((v:any) => v.length)) return 'morph-targets';
  if (!g?.isBufferGeometry || !g.attributes?.position || !g.index) return 'unsupported-cylinder-topology';
  if (g.drawRange.start !== 0 || g.drawRange.count < g.index.count) return 'partial-draw-range';
  if (g.index.itemSize !== 1 || g.index.usage !== THREE.StaticDrawUsage) return 'dynamic-geometry';
  for (const [name,a] of Object.entries(g.attributes) as [string,any][]) {
    if (['skinIndex','skinWeight'].includes(name)) return 'skinning-attributes';
    if ((!a.isBufferAttribute && !a.isInterleavedBufferAttribute) || a.isGLBufferAttribute ||
        a.isFloat16BufferAttribute || a.itemSize < 1 || a.itemSize > 4 || a.count !== g.attributes.position.count) return 'unsupported-attributes';
    if (a.isInstancedBufferAttribute || a.data?.isInstancedInterleavedBuffer) return 'instanced-attributes';
    if ((a.usage ?? a.data?.usage) !== THREE.StaticDrawUsage) return 'dynamic-geometry';
    if (['position','normal'].includes(name) && a.itemSize !== 3 || name === 'tangent' && a.itemSize !== 4) return 'unsupported-attributes';
    for (let i=0;i<a.count;i++) for (let c=0;c<a.itemSize;c++) if (!Number.isFinite(read(a,i,c))) return 'non-finite-attributes';
  }
}
function stampOf(g): unknown[] {
  const s: unknown[] = [g.type,JSON.stringify(g.parameters),g.drawRange.start,g.drawRange.count,g.index,g.index.version,g.groups.length];
  for (const group of g.groups) s.push(group.start,group.count,group.materialIndex);
  for (let i=0;i<g.index.count;i++) s.push(g.index.getX(i));
  for (const name of Object.keys(g.attributes).sort()) {
    const a = g.attributes[name];
    s.push(name,a,a.version ?? a.data?.version,a.normalized,a.itemSize,a.count,a.gpuType);
    for (let i=0;i<a.count;i++) for (let c=0;c<a.itemSize;c++) s.push(read(a,i,c));
  }
  return s;
}

/** Least-squares affine recovery against ALL source vertices (including cap
 * duplicates), with dimension-normalized coordinates. Never reset a baked
 * rotate/translate/scale from stale constructor parameters. Every vertex and
 * every original triangle must subsequently agree with the recovered solid. */
function recoverFrame(g, reference, p: Params, triangleMap?:number[]): Frame | string {
  const src=g.attributes.position, ref=reference.attributes.position;
  if (src.count !== ref.count || (!triangleMap && g.index.count !== reference.index.count)) return 'cylinder-parameter-topology-mismatch';
  for (let i=0;i<g.index.count;i+=3) {
    const a=[0,1,2].map(j=>g.index.getX(i+j)), b=[0,1,2].map(j=>reference.index.getX((triangleMap?triangleMap[i/3]*3:i)+j));
    if (a.some(v=>!Number.isInteger(v) || v<0 || v>=src.count) || a[0]!==b[0] || !((a[1]===b[1] && a[2]===b[2]) || (a[1]===b[2] && a[2]===b[1]))) return 'cylinder-parameter-topology-mismatch';
  }
  const scale=[Math.max(p.rt,p.rb),p.h,Math.max(p.rt,p.rb)], gram=Array.from({length:4},()=>Array(4).fill(0)), rhs=Array.from({length:4},()=>[0,0,0]);
  for (let i=0;i<src.count;i++) {
    const q=[...point(ref,i).map((v,c)=>v/scale[c]),1];
    for (let a=0;a<4;a++) {
      for (let b=0;b<4;b++) gram[a][b]+=q[a]*q[b];
      for (let c=0;c<3;c++) rhs[a][c]+=q[a]*read(src,i,c);
    }
  }
  const a=gram.map((row,i)=>[...row,...rhs[i]]);
  for (let c=0;c<4;c++) {
    let pivot=c; for (let r=c+1;r<4;r++) if (Math.abs(a[r][c])>Math.abs(a[pivot][c])) pivot=r;
    [a[c],a[pivot]]=[a[pivot],a[c]];
    const d=a[c][c]; if (!Number.isFinite(d) || Math.abs(d)<1e-10) return 'degenerate-cylinder';
    for (let k=c;k<7;k++) a[c][k]/=d;
    for (let r=0;r<4;r++) if(r!==c) {const d=a[r][c];for(let k=c;k<7;k++)a[r][k]-=d*a[c][k];}
  }
  const columns=a.slice(0,3).map((row,i)=>row.slice(4).map(v=>v/scale[i])) as Rows, origin=a[3].slice(4) as V3, inverse=invert(columns);
  if(!inverse) return 'degenerate-cylinder';
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<src.count;i++)for(let c=0;c<3;c++){min[c]=Math.min(min[c],read(src,i,c));max[c]=Math.max(max[c],read(src,i,c));}
  const tolerance=min.map((v,c)=>Math.max((max[c]-v)*2e-6,Math.max(Math.abs(v),Math.abs(max[c]))*2e-7,1e-10));
  for(let i=0;i<src.count;i++){
    const expected=cmul(columns,point(ref,i)).map((v,c)=>v+origin[c]);
    if(expected.some((v,c)=>!Number.isFinite(v)||Math.abs(v-read(src,i,c))>tolerance[c])) return 'cylinder-parameter-shape-mismatch';
    if(g.attributes.normal){
      const expectedNormal=unit(tmul(inverse,point(reference.attributes.normal,i))), actual=unit(point(g.attributes.normal,i));
      if(actual.some(v=>!Number.isFinite(v))||dot(actual,expectedNormal)<1-2e-5) return 'cylinder-parameter-normal-mismatch';
    }
  }
  return {columns,origin,inverse,determinant:dot(columns[0],cross(columns[1],columns[2]))};
}

function readGroups(g): number[] | string {
  const result=Array(g.index.count/3).fill(-1);
  for(let i=0;i<g.groups.length;i++){
    const {start,count,materialIndex}=g.groups[i];
    if(!Number.isInteger(start)||!Number.isInteger(count)||start<0||count<=0||start%3||count%3||start+count>g.index.count||!Number.isInteger(materialIndex)||materialIndex<0) return 'unsupported-groups';
    for(let t=start/3;t<(start+count)/3;t++){if(result[t]!==-1)return 'overlapping-groups';result[t]=i;}
  }
  if(g.groups.length&&result.some(v=>v===-1))return 'incomplete-groups';
  return result;
}
function ancestorMetric(THREE, mesh) {
  const chain:any[]=[], world=new THREE.Matrix4(), local=new THREE.Matrix4();
  for(let n=mesh;n;n=n.parent){if(chain.includes(n))return;chain.push(n);}
  for(const n of chain.reverse()){
    if(n.matrixWorldAutoUpdate===false)world.copy(n.matrixWorld);
    else world.multiply(n.matrixAutoUpdate?local.compose(n.position,n.quaternion,n.scale):n.matrix);
  }
  const e=world.elements;
  if(e.some(v=>!Number.isFinite(v))||e[3]!==0||e[7]!==0||e[11]!==0||e[15]!==1)return;
  const rows:Rows=[[e[0],e[4],e[8]],[e[1],e[5],e[9]],[e[2],e[6],e[10]]], columns:Rows=[[e[0],e[1],e[2]],[e[4],e[5],e[6]],[e[8],e[9],e[10]]];
  const inverse=invert(columns);if(!inverse)return;
  const g=[dot(columns[0],columns[0]),dot(columns[0],columns[1]),dot(columns[0],columns[2]),dot(columns[1],columns[1]),dot(columns[1],columns[2]),dot(columns[2],columns[2])];
  const magnitude=Math.max(g[0],g[3],g[5]);
  const metric=g.map((v,i)=>[1,2,4].includes(i)&&Math.abs(v)<magnitude*1e-12?0:Number(v.toPrecision(12)));
  return {rows,inverse,metric};
}
function constructionMetric(frame: Frame, world: ReturnType<typeof ancestorMetric>) {
  if(!world)return;
  const b=frame.columns.map(column=>mul(world.rows,column)) as Rows;
  const xx=dot(b[0],b[0]),xy=dot(b[0],b[1]),xz=dot(b[0],b[2]),yy=dot(b[1],b[1]),yz=dot(b[1],b[2]),zz=dot(b[2],b[2]);
  const a=Math.sqrt(xx),d=Math.sqrt(yy-xy*xy/xx),f=(yz-xy*xz/xx)/d,h=Math.sqrt(zz-xz*xz/xx-f*f);
  const rows:Rows=[[a,xy/a,xz/a],[0,d,f],[0,0,h]], inverse=invert([0,1,2].map(i=>rows.map(row=>row[i])) as Rows);
  if(!inverse||rows.flat().some(v=>!Number.isFinite(v)))return;
  return {rows,inverse};
}
type Plane={normal:V3;constant:number;factor:number;work:V3};
function plane(normal:V3,constant:number,metric):Plane{
  const work=tmul(metric.inverse,normal),factor=length(work);
  return {normal,constant,factor,work:work.map(v=>v/factor) as V3};
}
function boundaries(p:Params,metric,chord=false):Plane[]{
  if(p.angle===TAU)return [];
  if(chord){const theta=p.start+p.angle/2,c=Math.cos(p.angle/2),slope=(p.rt-p.rb)/p.h;const cut=plane([-Math.sin(theta),c*slope,-Math.cos(theta)],-c*(p.rt+p.rb)/2,metric);return [cut,cut];}
  return [plane([-Math.cos(p.start),0,Math.sin(p.start)],0,metric),plane([Math.cos(p.start+p.angle),0,-Math.sin(p.start+p.angle)],0,metric)];
}
function pairAt(j:number,n:number,sides:Plane[],cuts:Plane[],offsets:number[]){
  if(cuts.length&&j===0)return {a:cuts[0],b:sides[0],da:0,db:offsets[0],left:0,right:0};
  if(cuts.length&&j===n)return {a:sides[n-1],b:cuts[1],da:offsets[n-1],db:0,left:n-1,right:n-1};
  const i=j%n,prev=(i+n-1)%n;return {a:sides[prev],b:sides[i],da:offsets[prev],db:offsets[i],left:prev,right:i};
}
function centreAt(s:Source,y:number,r:number):V3{
  if(!s.chord)return [0,y,0];
  const theta=s.params.start+s.params.angle/2,d=r*(1+Math.cos(s.params.angle/2))/2;return [d*Math.sin(theta),y,d*Math.cos(theta)];
}
type Rim={region:'top'|'bottom';sign:number;cap:Plane;cos:number[];tangent:number[];depth:number};

function createReplacement(THREE,g,s:Source,world,metric,radius:number): Replacement | string {
  const {rt,rb,h,n,hs,start,angle}=s.params, half=Math.cos(angle/(2*n)), slope=(rt-rb)/h, avg=(rt+rb)/2;
  const sides=Array.from({length:n},(_,i)=>plane([Math.sin(start+(i+.5)*angle/n),-half*slope,Math.cos(start+(i+.5)*angle/n)],half*avg,metric)),cuts=boundaries(s.params,metric,s.chord);
  const top=plane([0,1,0],h/2,metric),bottom=plane([0,-1,0],h/2,metric),all=[...sides,top,bottom,...cuts];
  const rims:Rim[]=[];
  for(const [region,cap,r,sign] of [['top',top,rt,1],['bottom',bottom,rb,-1]] as const){
    if(r===0)continue;
    const cos=sides.map(side=>Math.max(-1,Math.min(1,dot(side.work,cap.work)))),tangent=cos.map(c=>radius*(1-c)),depth=Math.max(...tangent);
    if(Math.min(...tangent)<=0||depth/Math.min(...tangent)>2.5)return 'rim-angle-variation-limit';
    rims.push({region,sign,cap,cos,tangent,depth});
  }
  const rows:{y:number;rim?:Rim;t?:number}[]=[];
  const tr=rims.find(r=>r.region==='top'),br=rims.find(r=>r.region==='bottom');
  // With a steep FULL frustum, sample the actual circle's radial support point
  // (cap distance r) instead of an arbitrary height fraction. This preserves
  // more silhouette with the same genuine radius/two segments and source planes.
  // Partial construction is frozen; its cut finish is owned by the caller.
  const midpoint=(rim:Rim)=>angle===TAU&&rim.depth>radius*1.2?radius:rim.depth*MID;
  if(tr)for(const t of [0,midpoint(tr),tr.depth])rows.push({y:h/2-t*top.factor,rim:tr,t});
  else rows.push({y:h/2});
  for(let j=1;j<hs;j++)rows.push({y:h/2-h*j/hs});
  if(br)for(const t of [br.depth,midpoint(br),0])rows.push({y:-h/2+t*bottom.factor,rim:br,t});
  else rows.push({y:-h/2});
  for(let j=1;j<rows.length;j++)if(!(rows[j-1].y>rows[j].y))return 'rim-overlap';
  const pos:number[]=[],norm:number[]=[],values:Record<string,number[]>={},rings:CylinderRing[]=[],faces:BevelFaceProjection[]=[];
  const attributes=Object.keys(g.attributes).filter(name=>!['position','normal'].includes(name));
  for(const name of attributes)values[name]=[];
  type Tri={ids:number[];group:number;region:Region};const records:Tri[]=[];
  let displacedVertices=0,maxDisplacement=0,maxDisplacementWorld=0;
  const addVertex=(q:V3,normal:V3,ids:number[],weights:number[],original:V3)=>{
    const local=cmul(s.frame.columns,q).map((v,c)=>v+s.frame.origin[c]) as V3;
    const localNormal=unit(tmul(s.frame.inverse,tmul(metric.rows,normal)));
    pos.push(...local);norm.push(...localNormal);
    const move=sub(q,original),d=length(cmul(s.frame.columns,move));
    if(d>1e-12)displacedVertices++;maxDisplacement=Math.max(maxDisplacement,d);maxDisplacementWorld=Math.max(maxDisplacementWorld,length(mul(metric.rows,move)));
    for(const name of attributes){
      const a=g.attributes[name];const sampled=Array.from({length:a.itemSize},(_,c)=>ids.reduce((v,id,j)=>v+read(a,id,c)*weights[j],0));
      // Tangents must follow the new normal; preserve handedness and channel.
      if(name==='tangent'){
        let t=sampled.slice(0,3),project=dot(t,localNormal);t=t.map((v,c)=>v-project*localNormal[c]);
        if(length(t)<1e-12)t=cross(localNormal,Math.abs(localNormal[0])<.9?[1,0,0]:[0,0,1]);
        sampled.splice(0,3,...unit(t));sampled[3]=sampled[3]<0?-1:1;
      }
      values[name].push(...sampled);
    }
  };
  const originalPoint=(y:number,j:number):V3=>{const r=avg+slope*y,theta=start+(angle===TAU?j%n:j)*angle/n;return [r*Math.sin(theta),y,r*Math.cos(theta)];};
  const sideWeights=(y:number,j:number)=>{
    const v=Math.max(0,Math.min(hs,(h/2-y)/h*hs)),lo=Math.min(hs-1,Math.floor(v)),f=v-lo;
    return {ids:[lo*(n+1)+j,(lo+1)*(n+1)+j],weights:[1-f,f]};
  };
  const cornerPoints=new Map<string,number[][]>();
  for(let row=0;row<rows.length;row++){
    const {y,rim,t}=rows[row],base=pos.length/3;
    rings.push({vertexStart:base,vertexCount:n+1,region:'side',kind:'side-ring',parameterV:(y+h/2)/h,thetaStart:start,thetaStep:angle/n,...(rim?{rim:rim.region}:{})});
    const offsets=sides.map((_,i)=>!rim||t!>=rim.tangent[i]?0:radius*(1-rim.cos[i]*(1-t!/radius)-Math.sqrt(Math.max(0,1-rim.cos[i]**2))*Math.sqrt(Math.max(0,2*t!/radius-(t!/radius)**2))));
    const normals=sides.map((side,i)=>{
      if(!rim||t!>=rim.tangent[i])return side.work;
      const a=1-t!/radius,b=Math.sqrt(Math.max(0,1-a*a)),v=unit(side.work.map((x,c)=>x-rim.cos[i]*rim.cap.work[c]));
      return rim.cap.work.map((x,c)=>a*x+b*v[c]) as V3;
    });
    for(let j=0;j<=n;j++){
      const {a,b,da:oa,db:ob,left:prev,right:i}=pairAt(j,n,sides,cuts,offsets);
      const da=a.constant-oa*a.factor-a.normal[1]*y,db=b.constant-ob*b.factor-b.normal[1]*y;
      const det=a.normal[0]*b.normal[2]-b.normal[0]*a.normal[2];
      const q:V3=[(da*b.normal[2]-db*a.normal[2])/det,y,(a.normal[0]*db-b.normal[0]*da)/det];
      if(!rim){const original=originalPoint(y,j);q[0]=original[0];q[2]=original[2];}
      let normal=unit(normals[prev].map((v,c)=>v+normals[i][c]));
      // Retain the authored smooth cylinder normal at the body tangent, so no
      // seam is introduced by anisotropic normal-matrix weighting.
      if(!rim||t!>=rim.depth-1e-12){const theta=start+(angle===TAU?j%n:j)*angle/n;normal=unit(tmul(metric.inverse,[Math.sin(theta),-slope,Math.cos(theta)]));}
      const sw=sideWeights(y,j);addVertex(q,normal,sw.ids,sw.weights,originalPoint(y,j));
      if(rim){const key=rim.region;if(!cornerPoints.has(key))cornerPoints.set(key,Array.from({length:n},()=>[]));if(j<n)cornerPoints.get(key)![j].push(base+j);}
    }
  }
  // Full side-cell material assignments are retained. A group boundary through
  // the old diagonal cannot be retained by a new quad subdivision: explicit skip.
  const cellTriangles=rt>0&&rb>0?2:1;
  for(let j=0;j<n;j++)for(let y=0;y<hs;y++)if(cellTriangles===2&&s.groups[(j*hs+y)*2]!==s.groups[(j*hs+y)*2+1])return 'split-side-cell-groups';
  for(let row=0;row<rows.length-1;row++)for(let j=0;j<n;j++){
    const a=row*(n+1)+j,b=a+n+1,c=b+1,d=a+1,mid=(rows[row].y+rows[row+1].y)/2;
    const band=Math.min(hs-1,Math.max(0,Math.floor((h/2-mid)/h*hs))),group=s.groups[(j*hs+band)*cellTriangles];
    const upperRadius=avg+slope*rows[row].y,lowerRadius=avg+slope*rows[row+1].y;
    if(upperRadius>Math.max(rt,rb)*1e-12)records.push({ids:[a,b,d],group,region:'side'});
    if(lowerRadius>Math.max(rt,rb)*1e-12)records.push({ids:[b,c,d],group,region:'side'});
  }
  let capBase=(hs+1)*(n+1),capTriangleBase=n*hs*cellTriangles;
  for(const [region,r,sign,row] of [['top',rt,1,0],['bottom',rb,-1,rows.length-1]] as const){
    if(r===0)continue;
    const cap=region==='top'?top:bottom,capStart=pos.length/3;
    const capSample=(q:V3)=>{
      let best:{ids:number[];weights:number[];min:number}|undefined;
      for(let j=0;j<n;j++){
        const a=originalPoint(sign*h/2,j),b=originalPoint(sign*h/2,j+1),det=a[0]*b[2]-a[2]*b[0];
        const wa=(q[0]*b[2]-q[2]*b[0])/det,wb=(a[0]*q[2]-a[2]*q[0])/det,wc=1-wa-wb,min=Math.min(wa,wb,wc);
        if(!best||min>best.min)best={ids:[capBase+j,capBase+n+j,capBase+n+j+1],weights:[wc,wa,wb],min};
      }
      return best!;
    };
    const centre=centreAt(s,sign*h/2,r);
    for(let j=0;j<n;j++)addVertex(centre,cap.work,[capBase+j],[1],centre);
    const edgeStart=pos.length/3;
    for(let j=0;j<=n;j++){
      const local=pos.slice((row*(n+1)+j)*3,(row*(n+1)+j)*3+3),q=mul(s.frame.inverse,sub(local,s.frame.origin)),sample=capSample(q);
      if(sample.min < -1e-6)return 'cap-sampling-outside-source';
      addVertex(q,cap.work,sample.ids,sample.weights,originalPoint(sign*h/2,j));
    }
    rings.push({vertexStart:capStart,vertexCount:n,region,kind:'cap-centres'},{vertexStart:edgeStart,vertexCount:n+1,region,kind:'cap-rim',thetaStart:start,thetaStep:angle/n});
    const normal=unit(tmul(s.frame.inverse,[0,sign,0])),axis=[0,1,2].reduce((a,b)=>Math.abs(normal[b])>Math.abs(normal[a])?b:a) as 0|1|2;
    faces.push({vertexStart:capStart,vertexCount:2*n+1,indexStart:0,indexCount:0,normal,axis,sign:Math.sign(normal[axis])});
    for(let j=0;j<n;j++)records.push({ids:sign>0?[edgeStart+j,edgeStart+j+1,capStart+j]:[edgeStart+j+1,edgeStart+j,capStart+j],group:s.groups[capTriangleBase+j],region});
    capBase+=2*n+1;capTriangleBase+=n;
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
  for(const name of attributes){
    const original=g.attributes[name],array=original.array??original.data.array;
    const a=new THREE.BufferAttribute(new array.constructor(values[name].length),original.itemSize,original.normalized);
    a.name=original.name;a.gpuType=original.gpuType;
    for(let i=0;i<a.count;i++)for(let c=0;c<a.itemSize;c++)a.setComponent(i,c,values[name][i*a.itemSize+c]);
    geometry.setAttribute(name,a);
  }
  const indices:number[]=[],ordered=g.groups.length?records.slice().sort((a,b)=>a.group-b.group):records;
  for(let group=0;group<(g.groups.length||1);group++){
    const first=indices.length;
    for(const t of ordered)if(!g.groups.length||t.group===group){
      const ids=s.frame.determinant<0?[t.ids[0],t.ids[2],t.ids[1]]:t.ids;indices.push(...ids);
    }
    if(g.groups.length)geometry.addGroup(first,indices.length-first,g.groups[group].materialIndex);
  }
  for(let f=0;f<faces.length;f++){
    const region=rims[f].region,ids=ordered.flatMap((t,i)=>t.region===region?[i*3]:[]);
    // Cap indices may be split by authored material groups; vertex ranges are
    // authoritative for projection. Index range encloses all of this cap.
    faces[f].indexStart=Math.min(...ids);faces[f].indexCount=Math.max(...ids)+3-faces[f].indexStart;
  }
  geometry.setIndex(indices);geometry.computeBoundingBox();geometry.computeBoundingSphere();geometry.name=g.name;
  if(indices.length/3>triangles(g)+8*n || pos.length/3>g.attributes.position.count+4*(n+1))return 'output-topology-budget';
  // Check the ACTUAL float32 output, not just ideal double-precision samples.
  const p=geometry.attributes.position,normal=geometry.attributes.normal;
  let outwardExpansionMax=0;
  for(let i=0;i<p.count;i++){
    const q=mul(s.frame.inverse,sub(point(p,i),s.frame.origin));
    for(const plane of all)outwardExpansionMax=Math.max(outwardExpansionMax,(dot(plane.normal,q)-plane.constant)/plane.factor);
  }
  const containmentToleranceWorld=1e-6;
  if(!Number.isFinite(outwardExpansionMax)||outwardExpansionMax>containmentToleranceWorld)return 'source-containment-limit';
  let cornerRadiusWorldMin=Infinity,cornerRadiusWorldMax=0;
  for(const corners of cornerPoints.values())for(const ids of corners){
    const [a,b,c]=ids.map(id=>mul(metric.rows,mul(s.frame.inverse,sub(point(p,id),s.frame.origin)))),ab=sub(a,b),ac=sub(a,c),bc=sub(b,c),area=length(cross(ab,ac));
    const measured=length(ab)*length(ac)*length(bc)/(2*area);
    if(!Number.isFinite(measured))return 'rim-radius-precision-limit';
    cornerRadiusWorldMin=Math.min(cornerRadiusWorldMin,measured);cornerRadiusWorldMax=Math.max(cornerRadiusWorldMax,measured);
  }
  // No counterfeit constant radius under an arbitrary ellipse/shear. The
  // maximum allowed measured corner approximation is explicit and testable.
  if(cornerRadiusWorldMin<radius*.75 || cornerRadiusWorldMax>radius*1.5)return 'rim-radius-approximation-limit';
  const extremes=(a,rows?:Rows)=>{
    const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
    for(let i=0;i<a.count;i++){
      const q=rows?mul(rows,sub(point(a,i),s.frame.origin)):point(a,i);
      for(let c=0;c<3;c++){min[c]=Math.min(min[c],q[c]);max[c]=Math.max(max[c],q[c]);}
    }
    return {min,max};
  };
  const old=extremes(g.attributes.position),next=extremes(p),oldWorld=extremes(g.attributes.position,world.rows),nextWorld=extremes(p,world.rows);
  const delta=(a,b)=>Math.max(...a.min.map((v,c)=>Math.abs(v-b.min[c])),...a.max.map((v,c)=>Math.abs(v-b.max[c])));
  const shrink=(a,b)=>Math.max(0,...a.min.map((v,c)=>b.min[c]-v),...a.max.map((v,c)=>v-b.max[c]));
  const outwardBoundsExpansionMax=shrink(nextWorld,oldWorld),inwardShrinkMax=shrink(oldWorld,nextWorld),boundsDelta=delta(old,next),boundsDeltaWorld=delta(oldWorld,nextWorld);
  const inwardShrinkBudgetWorld=s.shrinkBudgetWorld??radius;
  const inwardCutLimitWorld=Math.min(inwardShrinkBudgetWorld,2*radius);
  if(outwardBoundsExpansionMax>containmentToleranceWorld || inwardShrinkMax>inwardCutLimitWorld+containmentToleranceWorld)return 'inward-shrink-limit';
  // In local coordinates use the dual norm, never compare a WORLD radius with
  // an unscaled local AABB. This bound is conservative under full shear.
  const localRadiusBound=radius*Math.max(...world.inverse.map(length));
  const localDisplacementBudget=inwardShrinkBudgetWorld*Math.max(...world.inverse.map(length));
  if(shrink(next,old)>Math.max(localRadiusBound*1e-5,1e-6)||shrink(old,next)>localDisplacementBudget+Math.max(localRadiusBound*1e-5,1e-6))return 'local-bounds-limit';
  const toWork=(v:V3)=>mul(metric.rows,mul(s.frame.inverse,sub(v,s.frame.origin)));
  const normalWork=(v:V3)=>unit(tmul(metric.inverse,mul(s.frame.columns,v)));
  for(let i=0;i<indices.length;i+=3){
    const ids=indices.slice(i,i+3),a=toWork(point(p,ids[0])),b=toWork(point(p,ids[1])),c=toWork(point(p,ids[2]));
    const face=cross(sub(b,a),sub(c,a)),averaged=unit(ids.reduce((sum,id)=>{const n=normalWork(point(normal,id));return sum.map((v,c)=>v+n[c]);},[0,0,0]));
    // Construction coordinates undo baked reflections; indices were flipped
    // once for local outward winding. Apply that sign to this quality check.
    if(!(length(face)>0)||dot(unit(face),averaged)*Math.sign(s.frame.determinant)<.35)return 'rim-winding-or-quality-limit';
  }
  if(!Number.isFinite(geometry.boundingSphere.radius)||Object.values(geometry.attributes).some((a:any)=>!Array.from(a.array).every(Number.isFinite)))return 'precision-limit';
  const before=triangles(g),after=indices.length/3;
  const tag:CylinderBevelTag={version:1,shape:'cylinder-rims',radius,radiusWorld:radius,radiusSpace:'world',worldMetric:[...world.metric],segments:2,trianglesBefore:before,trianglesAfter:after,containedInSource:true,
    faces,cylinderRings:rings,cylinderFrame:{origin:[...s.frame.origin],columns:s.frame.columns.map(v=>[...v]) as Rows,inverse:s.frame.inverse.map(v=>[...v]) as Rows,radiusTop:rt,radiusBottom:rb,height:h,radialSegments:n,heightSegments:hs,thetaStart:start,thetaLength:angle},
    cornerRadiusWorldMin,cornerRadiusWorldMax,radiusApproximation:'polygon-corner-mitre',outwardExpansionMax,inwardShrinkMax,boundsDelta,boundsDeltaWorld,containmentToleranceWorld,inwardShrinkBudgetWorld,inwardCutLimitWorld,maxDisplacementWorld,
    sourcePlanes:all.map(p=>({normal:[...p.normal],constant:p.constant,worldDistanceFactor:p.factor}))};
  geometry.userData={...g.userData,surfaceBevel:tag};
  return {geometry,report:{changed:true,trianglesAdded:after-before,trianglesBefore:before,trianglesAfter:after,radius,radiusWorld:radius,radiusSpace:'world',shape:'cylinder-rims',segments:2,cacheHit:false,boundsDelta,boundsDeltaWorld,
    outwardExpansionMax,inwardShrinkMax,outwardBoundsExpansionMax,inwardShrinkLocalMax:shrink(old,next),cornerRadiusWorldMin,cornerRadiusWorldMax,localRadiusBound,containedInSource:true,containmentToleranceWorld,inwardShrinkBudgetWorld,inwardCutLimitWorld,
    displacedVertices,maxDisplacement,maxDisplacementWorld,uvChannels:attributes.filter(name=>/^uv\d*$/.test(name))}};
}

/** An open mouth is a thin inward shell, NOT a newly invented disk. The two
 * quarter-circle fillets meet at their shared cap-normal ring, forming an open
 * rounded annular lip. An existing cap stays present and gains an inward floor.
 * All offsets below are physical side-plane distances in the full world metric. */
function createOpenReplacement(THREE,g,s:Source,world,metric,radius:number):Replacement|string{
  const {rt,rb,h,n,hs,start,angle}=s.params,topology=s.topology!,half=Math.cos(angle/(2*n)),slope=(rt-rb)/h,avg=(rt+rb)/2,width=2*radius;
  if(rt===0||rb===0)return 'unsupported-open-apex';
  const reference=new THREE.CylinderGeometry(rt,rb,h,n,hs,false,start,angle),virtual=new THREE.BufferGeometry(),fullCount=reference.attributes.position.count,sideVertices=(hs+1)*(n+1);
  // Make a private complete reference for the existing outer-rim constructor.
  // Synthetic open cap attributes are discarded with those cap triangles below.
  for(const [name,a] of Object.entries(g.attributes) as [string,any][]){
    const out=new THREE.Float32BufferAttribute(new Float32Array(fullCount*a.itemSize),a.itemSize);
    for(let i=0;i<fullCount;i++){
      if(i<a.count){for(let c=0;c<a.itemSize;c++)out.setComponent(i,c,read(a,i,c));continue;}
      if(name==='position'){
        const cap=i<sideVertices+2*n+1?0:1,local=i-sideVertices-cap*(2*n+1),q=s.chord&&local<n?centreAt(s,cap===0?h/2:-h/2,cap===0?rt:rb):point(reference.attributes.position,i);
        const p=cmul(s.frame.columns,q).map((v,c)=>v+s.frame.origin[c]);out.setXYZ(i,...p);
      }else if(name==='normal')out.setXYZ(i,...unit(tmul(s.frame.inverse,point(reference.attributes.normal,i))));
      else{
        const cap=i<sideVertices+2*n+1?0:1,local=i-sideVertices-cap*(2*n+1),j=local<n?0:local-n,old=cap*(hs*(n+1))+j;
        for(let c=0;c<a.itemSize;c++)out.setComponent(i,c,read(a,old,c));
      }
    }
    virtual.setAttribute(name,out);
  }
  if(!virtual.attributes.normal){const a=new THREE.Float32BufferAttribute(new Float32Array(fullCount*3),3);for(let i=0;i<fullCount;i++)a.setXYZ(i,...unit(tmul(s.frame.inverse,point(reference.attributes.normal,i))));virtual.setAttribute('normal',a);}
  virtual.setIndex(reference.index.clone());for(const group of reference.groups)virtual.addGroup(group.start,group.count,group.materialIndex);
  const virtualSource:Source={...s,reference,groups:readGroups(virtual) as number[]};
  const outer=createReplacement(THREE,virtual,virtualSource,world,metric,radius);if(typeof outer==='string')return outer;
  const base=outer.geometry,baseTag=base.userData.surfaceBevel;
  const attributes=Object.keys(base.attributes),data:Record<string,number[]>={};
  for(const name of attributes)data[name]=Array.from({length:base.attributes[name].count*base.attributes[name].itemSize},(_,i)=>read(base.attributes[name],Math.floor(i/base.attributes[name].itemSize),i%base.attributes[name].itemSize));
  const rings:any[]=baseTag.cylinderRings.filter(r=>r.region==='side'||topology[r.region]).map(r=>({...r}));
  const faces:any[]=baseTag.faces.filter(f=>{const normal=f.normal,q=mul(s.frame.columns,normal);return dot(q,[0,1,0])>0?topology.top:topology.bottom;}).map(f=>({...f,indexStart:0,indexCount:0}));
  const sourceGroup=(region:'side'|'top'|'bottom')=>{
    const counts=[n*hs*2,n,n],offset=region==='side'?0:region==='top'?counts[0]:counts[0]+counts[1],count=region==='side'?counts[0]:n;
    const groups=new Set<number>();for(let i=0;i<topology.map.length;i++)if(topology.map[i]>=offset&&topology.map[i]<offset+count)groups.add(s.groups[i]);
    if(groups.size>1)return -2;return groups.size?[...groups][0]:sourceGroup('side');
  };
  const regionGroups={side:sourceGroup('side'),top:sourceGroup('top'),bottom:sourceGroup('bottom')};
  if(Object.values(regionGroups).some(v=>v===-2))return 'unsupported-shell-split-groups';
  const records:{ids:number[];group:number}[]=[];
  for(const group of base.groups){
    const region=['side','top','bottom'][group.materialIndex] as 'side'|'top'|'bottom';
    if(region!=='side'&&!topology[region])continue;
    for(let i=group.start;i<group.start+group.count;i+=3)records.push({ids:[0,1,2].map(j=>base.index.getX(i+j)),group:regionGroups[region]});
  }
  const sides=Array.from({length:n},(_,i)=>plane([Math.sin(start+(i+.5)*angle/n),-half*slope,Math.cos(start+(i+.5)*angle/n)],half*avg,metric)),cuts=boundaries(s.params,metric,s.chord);
  const caps=[plane([0,1,0],h/2,metric),plane([0,-1,0],h/2,metric)],all=[...sides,...caps,...cuts];
  const profile:{y:number;end?:number;t?:number;depth?:number;cos?:number[]}[]=[];
  for(let end=0;end<2;end++){
    const cap=caps[end],sign=end===0?1:-1,open=end===0?!topology.top:!topology.bottom;
    if(open){
      const cos=sides.map(side=>Math.max(-1,Math.min(1,dot(side.work,cap.work)))),depth=radius*Math.max(...cos.map(c=>1+c));
      for(const t of (end===0?[0,depth*MID,depth]:[depth,depth*MID,0]))profile.push({y:sign*(h/2-t*cap.factor),end,t,depth,cos});
    }else profile.push({y:sign*(h/2-width*cap.factor)});
    if(end===0)for(let row=1;row<hs;row++){const y=h/2-h*row/hs;if(y<profile.at(-1)!.y&&y>-h/2+width*caps[1].factor)profile.push({y});}
  }
  for(let i=1;i<profile.length;i++)if(!(profile[i-1].y>profile[i].y))return 'inner-wall-overlap';
  const normalLocal=(normal:V3)=>unit(tmul(s.frame.inverse,tmul(metric.rows,normal)));
  const append=(q:V3,normal:V3,j:number,y:number)=>{
    const id=data.position.length/3,local=cmul(s.frame.columns,q).map((v,c)=>v+s.frame.origin[c]);data.position.push(...local);data.normal.push(...normalLocal(normal));
    const v=Math.max(0,Math.min(hs,(h/2-y)/h*hs)),lo=Math.min(hs-1,Math.floor(v)),f=v-lo;
    for(const name of attributes){
      if(name==='position'||name==='normal')continue;const a=g.attributes[name],item=a.itemSize;
      for(let c=0;c<item;c++)data[name].push((1-f)*read(a,lo*(n+1)+j,c)+f*read(a,(lo+1)*(n+1)+j,c));
    }
    return id;
  };
  const innerBases:number[]=[];
  for(const row of profile){
    const base=data.position.length/3,cap=row.end===undefined?undefined:caps[row.end];innerBases.push(base);
    rings.push({vertexStart:base,vertexCount:n+1,region:'side',kind:'side-ring',parameterV:(row.y+h/2)/h,thetaStart:start,thetaStep:angle/n,inner:true,...(cap?{rim:row.end===0?'top':'bottom'}:{})});
    const offset=sides.map((_,i)=>!cap||row.t!>=radius*(1+row.cos![i])?width:radius*(1-row.cos![i]*(1-row.t!/radius)+Math.sqrt(Math.max(0,1-row.cos![i]**2))*Math.sqrt(Math.max(0,2*row.t!/radius-(row.t!/radius)**2))));
    const norms=sides.map((side,i)=>{
      if(!cap||row.t!>=radius*(1+row.cos![i]))return side.work.map(v=>-v) as V3;
      const a=1-row.t!/radius,b=Math.sqrt(Math.max(0,1-a*a)),v=unit(side.work.map((x,c)=>x-row.cos![i]*cap.work[c]));return cap.work.map((x,c)=>a*x-b*v[c]) as V3;
    });
    for(let j=0;j<=n;j++){
      const {a,b,da:oa,db:ob,left:prev,right:i}=pairAt(j,n,sides,cuts,offset),da=a.constant-oa*a.factor-a.normal[1]*row.y,db=b.constant-ob*b.factor-b.normal[1]*row.y,det=a.normal[0]*b.normal[2]-b.normal[0]*a.normal[2];
      const q:V3=[(da*b.normal[2]-db*a.normal[2])/det,row.y,(a.normal[0]*db-b.normal[0]*da)/det];
      let normal=unit(norms[prev].map((v,c)=>v+norms[i][c]));
      if(!cap||row.t!>=row.depth!-1e-12){const theta=start+(angle===TAU?j%n:j)*angle/n;normal=unit(tmul(metric.inverse,[-Math.sin(theta),slope,-Math.cos(theta)]));}
      append(q,normal,j,row.y);
    }
  }
  for(let row=0;row<profile.length-1;row++)for(let j=0;j<n;j++){
    const a=innerBases[row]+j,b=innerBases[row+1]+j,c=b+1,d=a+1;
    const flip=(ids:number[])=>s.frame.determinant<0?[ids[0],ids[2],ids[1]]:ids;
    records.push({ids:flip([a,d,b]),group:regionGroups.side},{ids:flip([b,d,c]),group:regionGroups.side});
  }
  // Retain an authored closed foot/end; its inner floor is offset inward, not
  // a cap over an open mouth. Open ends have ONLY the annular lip above.
  for(let end=0;end<2;end++)if(end===0?topology.top:topology.bottom){
    const row=end===0?0:profile.length-1,base=innerBases[row],sign=end===0?-1:1,normal=caps[end].work.map(v=>-v) as V3;
    const centre=append([0,profile[row].y,0],normal,0,end===0?h/2:-h/2),edge=data.position.length/3;
    for(let j=0;j<=n;j++){const local=data.position.slice((base+j)*3,(base+j)*3+3),q=mul(s.frame.inverse,sub(local,s.frame.origin));append(q,normal,j,end===0?h/2:-h/2);}
    const localNormal=normalLocal(normal),axis=[0,1,2].reduce((a,b)=>Math.abs(localNormal[b])>Math.abs(localNormal[a])?b:a) as 0|1|2;
    faces.push({vertexStart:centre,vertexCount:n+2,indexStart:0,indexCount:0,normal:localNormal,axis,sign:Math.sign(localNormal[axis])});
    rings.push({vertexStart:centre,vertexCount:1,region:end===0?'top':'bottom',kind:'cap-centres',inner:true},{vertexStart:edge,vertexCount:n+1,region:end===0?'top':'bottom',kind:'cap-rim',inner:true});
    for(let j=0;j<n;j++){let ids=sign>0?[edge+j,edge+j+1,centre]:[edge+j+1,edge+j,centre];if(s.frame.determinant<0)ids=[ids[0],ids[2],ids[1]];records.push({ids,group:end===0?regionGroups.top:regionGroups.bottom});}
  }
  if(angle!==TAU){
    const outerRings=baseTag.cylinderRings.filter(r=>r.region==='side');
    for(let end=0;end<2;end++){
      const j=end===0?0:n,cut=cuts[end],normal=normalLocal(cut.work),path:number[]=outerRings.map(r=>r.vertexStart+j);
      const axis=(y:number)=>append([0,y,0],cut.work,j,y);
      if(topology.bottom)path.push(axis(-h/2),axis(profile.at(-1)!.y));
      for(let row=innerBases.length-1;row>=0;row--)path.push(innerBases[row]+j);
      if(topology.top)path.push(axis(profile[0].y),axis(h/2));
      const local=(id:number)=>data.position.slice(id*3,id*3+3).map(Math.fround) as V3;
      const unique:number[]=[];
      for(const id of path)if(!unique.length||length(sub(local(id),local(unique.at(-1)!)))>1e-8)unique.push(id);
      if(unique.length>1&&length(sub(local(unique[0]),local(unique.at(-1)!)))<=1e-8)unique.pop();
      const direction=s.chord?[Math.cos(start+angle/2),0,-Math.sin(start+angle/2)]:[Math.sin(start+end*angle),0,Math.cos(start+end*angle)];
      const points=unique.map(id=>mul(s.frame.inverse,sub(local(id),s.frame.origin))),contour=points.map(p=>new THREE.Vector2(dot(p,direction),p[1]));
      const triangles=THREE.ShapeUtils.triangulateShape(contour,[]),vertexStart=data.position.length/3;
      for(const id of unique)for(const name of attributes){const item=base.attributes[name].itemSize;data[name].push(...(name==='normal'?normal:data[name].slice(id*item,id*item+item)));}
      for(const triangle of triangles){
        let ids=triangle.map(i=>vertexStart+i);const [a,b,c]=triangle.map(i=>points[i]);
        if(dot(cross(sub(b,a),sub(c,a)),cut.normal)<0)ids=[ids[0],ids[2],ids[1]];
        if(s.frame.determinant<0)ids=[ids[0],ids[2],ids[1]];records.push({ids,group:regionGroups.side});
      }
      const axisIndex=[0,1,2].reduce((a,b)=>Math.abs(normal[b])>Math.abs(normal[a])?b:a) as 0|1|2;
      faces.push({vertexStart,vertexCount:unique.length,indexStart:0,indexCount:0,normal,axis:axisIndex,sign:Math.sign(normal[axisIndex])});
      rings.push({vertexStart,vertexCount:unique.length,region:end===0?'start':'end',kind:'cut-edge'});
    }
  }
  // Compact away synthetic cap vertices; removed mouths must not keep ghost
  // cap ranges in either the draw topology or review/physical-UV metadata.
  const used=new Set(records.flatMap(r=>r.ids)),mapping=new Map<number,number>(),geometry=new THREE.BufferGeometry();
  let next=0;for(let i=0;i<data.position.length/3;i++)if(used.has(i))mapping.set(i,next++);
  for(const name of attributes){
    const original=g.attributes[name],item=base.attributes[name].itemSize,array=original?.array??original?.data?.array??new Float32Array();
    const a=new THREE.BufferAttribute(new array.constructor(next*item),item,original?.normalized??false);a.gpuType=original?.gpuType??a.gpuType;a.name=original?.name??'';
    for(const [old,id] of mapping)for(let c=0;c<item;c++)a.setComponent(id,c,data[name][old*item+c]);geometry.setAttribute(name,a);
  }
  const indices:number[]=[];
  for(let group=0;group<(g.groups.length||1);group++){
    const start=indices.length;for(const record of records)if(!g.groups.length||record.group===group)indices.push(...record.ids.map(id=>mapping.get(id)!));
    if(g.groups.length)geometry.addGroup(start,indices.length-start,g.groups[group].materialIndex);
  }
  geometry.setIndex(indices);geometry.computeBoundingBox();geometry.computeBoundingSphere();geometry.name=g.name;
  if(indices.length/3>triangles(g)+24*n+128)return 'open-output-topology-budget';
  const p=geometry.attributes.position,normals=geometry.attributes.normal;let outwardExpansionMax=0;
  for(let i=0;i<p.count;i++){
    const q=mul(s.frame.inverse,sub(point(p,i),s.frame.origin));for(const plane of all)outwardExpansionMax=Math.max(outwardExpansionMax,(dot(plane.normal,q)-plane.constant)/plane.factor);
  }
  if(!Number.isFinite(outwardExpansionMax)||outwardExpansionMax>1e-6)return 'open-outer-envelope-limit';
  const extremes=(a,worldSpace:boolean)=>{const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<a.count;i++){const q=worldSpace?mul(world.rows,sub(point(a,i),s.frame.origin)):point(a,i);for(let c=0;c<3;c++){min[c]=Math.min(min[c],q[c]);max[c]=Math.max(max[c],q[c]);}}return{min,max};};
  const old=extremes(g.attributes.position,false),out=extremes(p,false),oldWorld=extremes(g.attributes.position,true),outWorld=extremes(p,true);
  const delta=(a,b)=>Math.max(...a.min.map((v,c)=>Math.abs(v-b.min[c])),...a.max.map((v,c)=>Math.abs(v-b.max[c]))),shrink=(a,b)=>Math.max(0,...a.min.map((v,c)=>b.min[c]-v),...a.max.map((v,c)=>v-b.max[c]));
  const inwardShrinkMax=shrink(oldWorld,outWorld),outwardBoundsExpansionMax=shrink(outWorld,oldWorld),boundsDelta=delta(old,out),boundsDeltaWorld=delta(oldWorld,outWorld);
  const inwardCutLimitWorld=Math.min(s.shrinkBudgetWorld??radius,2*radius);
  if(outwardBoundsExpansionMax>1e-6||inwardShrinkMax>inwardCutLimitWorld+1e-6)return 'open-bounds-limit';
  const toWork=(p:V3)=>mul(metric.rows,mul(s.frame.inverse,sub(p,s.frame.origin))),normalWork=(n:V3)=>unit(tmul(metric.inverse,mul(s.frame.columns,n)));
  for(let i=0;i<indices.length;i+=3){const ids=indices.slice(i,i+3),[a,b,c]=ids.map(id=>toWork(point(p,id))),face=cross(sub(b,a),sub(c,a)),average=unit(ids.reduce((sum,id)=>sum.map((v,c)=>v+normalWork(point(normals,id))[c]),[0,0,0]));if(!(length(face)>0)||!(dot(unit(face),average)*Math.sign(s.frame.determinant)>=.3))return 'open-winding-limit';}
  if(!Number.isFinite(geometry.boundingSphere.radius)||Object.values(geometry.attributes).some((a:any)=>!Array.from(a.array).every(Number.isFinite)))return 'open-precision-limit';
  let cornerRadiusWorldMin=outer.report.cornerRadiusWorldMin!,cornerRadiusWorldMax=outer.report.cornerRadiusWorldMax!;
  for(let end=0;end<2;end++)if(end===0?!topology.top:!topology.bottom){
    const rows=end===0?[0,1,2]:[profile.length-3,profile.length-2,profile.length-1];
    for(let j=0;j<n;j++){
      const [a,b,c]=rows.map(row=>toWork(point(p,mapping.get(innerBases[row]+j)!))),ab=sub(a,b),ac=sub(a,c),bc=sub(b,c),measured=length(ab)*length(ac)*length(bc)/(2*length(cross(ab,ac)));
      if(!Number.isFinite(measured))return 'open-radius-precision-limit';cornerRadiusWorldMin=Math.min(cornerRadiusWorldMin,measured);cornerRadiusWorldMax=Math.max(cornerRadiusWorldMax,measured);
    }
  }
  if(cornerRadiusWorldMin<radius*.75||cornerRadiusWorldMax>radius*1.5)return 'open-radius-approximation-limit';
  const remap=(ranges:any[])=>ranges.filter(r=>mapping.has(r.vertexStart)).map(r=>({...r,vertexStart:mapping.get(r.vertexStart)}));
  const projectionFaces=remap(faces);
  for(const face of projectionFaces){
    const ranges:{start:number;count:number}[]=[];
    for(let i=0;i<indices.length;i+=3)if(indices.slice(i,i+3).every(id=>id>=face.vertexStart&&id<face.vertexStart+face.vertexCount)){
      const last=ranges.at(-1);if(last&&last.start+last.count===i)last.count+=3;else ranges.push({start:i,count:3});
    }
    face.indexRanges=ranges;face.indexStart=ranges[0]?.start??0;face.indexCount=ranges.length===1?ranges[0].count:0;
  }
  const tag:any={...baseTag,faces:projectionFaces,cylinderRings:remap(rings),trianglesBefore:triangles(g),trianglesAfter:indices.length/3,verifiedInsideOuterEnvelope:true,preservesOpenEnds:true,openEnds:{top:!topology.top,bottom:!topology.bottom},wallThicknessWorld:width,outwardExpansionMax,inwardShrinkMax,inwardCutLimitWorld,boundsDelta,boundsDeltaWorld,cornerRadiusWorldMin,cornerRadiusWorldMax,outerFilletMaxDisplacementWorld:outer.report.maxDisplacementWorld,...(angle!==TAU?{angularBoundary:s.chord?'chord':'radial',angularCutsClosed:true,angularCutFinish:'planar',bevelComplete:false,cutBevelsComplete:false,remainingSharpCutEnds:2,remainingSharpLongitudinalJoins:4}:{})};
  delete tag.containedInSource;geometry.userData={...g.userData,surfaceBevel:tag};
  const report:any={...outer.report,trianglesBefore:triangles(g),trianglesAfter:indices.length/3,trianglesAdded:indices.length/3-triangles(g),verifiedInsideOuterEnvelope:true,preservesOpenEnds:true,wallThicknessWorld:width,outwardExpansionMax,inwardShrinkMax,inwardCutLimitWorld,outwardBoundsExpansionMax,boundsDelta,boundsDeltaWorld,inwardShrinkLocalMax:shrink(old,out),cornerRadiusWorldMin,cornerRadiusWorldMax,outerFilletMaxDisplacementWorld:outer.report.maxDisplacementWorld};delete report.containedInSource;
  return{geometry,report};
}

/** Round cap rims of one verified CylinderGeometry/ConeGeometry.
 * Assigns ONLY mesh.geometry on success; skip never mutates meshes, ancestors,
 * sources, materials, bounds caches or attributes. Source geometries stay alive.
 *
 * Two fillet segments, original radial tessellation/UV seam, <=8*N additional
 * triangles and <=4*(N+1) additional vertices. Caps remain flat centre fans (no
 * centre displacement or spikes). All static numeric attribute channels survive;
 * UV/colour values are sampled from the original side grid / cap triangle field.
 * Material group slots/order survive. A split side-cell diagonal is a safe skip.
 *
 * A recovered and verified affine frame preserves baked rotate/translate/scale.
 * Full ancestor rotation, reflection, nonuniform scale and shear enter the world
 * metric. The cap/each polygon side-plane section has radius radiusWorld, capped
 * by physical height/cap clearance. Adjacent plane sections meet in mitred angular
 * corners: exact circular radius is NOT claimed there or on an elliptical rim.
 * Measured corner circumradii must be 0.75–1.5 times the effective radius; extreme
 * shears/angles skip instead. Reports include the actual radius interval.
 *
 * Straight-cylinder canonical radius/height are retained; rotated vertex AABBs
 * may shrink. Frustums/cones may shrink inward. Every float32 output vertex is
 * checked against every source plane; outward expansion is bounded to numerical
 * tolerance 1e-6 WORLD metres. Actual world AABB shrink must be <=
 * inwardCutLimitWorld=min(inwardShrinkBudgetWorld,2*radiusWorld), plus that
 * tolerance. On tapered shapes, the actual
 * circular radius is reduced using the measured cap-edge displacement factor.
 * The budget is the requested radius after height/clearance caps, NOT a disguised
 * effective radius. radiusWorld stays the true circle radius. Local bounds use
 * the ancestor inverse-metric dual norm. maxDisplacementWorld measures outer
 * fillet movement; new wall vertices are described by wallThicknessWorld.
 * All actual bounds deltas and containment errors are reported, never fitted away.
 *
 * Call before batching. Reapply from the original after changing scale. Caches
 * use source data contents and the complete world metric, max 16/source.
 * Full-circle openEnded cylinders and complete index-only cap removal are also
 * supported: each open mouth gets a thin INWARD wall and an open annular lip,
 * with two segments per quarter circle. Wall thickness is twice the clamped
 * radius (<=3 mm); thin parts get smaller walls. Existing caps retain an outer
 * cap and gain an inner floor. This output uses verifiedInsideOuterEnvelope and
 * preservesOpenEnds, NEVER containedInSource for a zero-thickness source shell.
 * Open/partial output is bounded to source+24*N+128 triangles. Partial arcs up
 * to PI retain their angular void, with thin planar end walls. They expose
 * angularBoundary (chord for uncapped shells; radial for retained sector caps),
 * angularCutsClosed and angularCutFinish:'planar'. The vertical cut-edge corners
 * remain planar; top/bottom fillets use two segments per quarter circle.
 * Partial tags explicitly set bevelComplete/cutBevelsComplete false and report
 * two remaining sharp cut-end outlines/four longitudinal joins per mesh. Lip/cap
 * corner transitions along those outlines also need a later corner-patch pass;
 * this module does NOT label the partial pieces completely beveled.
 * The chord plane bounds partial shells inside their actual convex hull; walls
 * cannot expand the source AABB or bridge/fill the curved chair-back opening.
 * cylinderFrame.thetaLength and ring.thetaStep describe the actual arc; start/end
 * cut-edge ranges and faces give stable planar physical-UV projections.
 * Reflex arcs between PI and TAU, side holes, partial cap surgery and open
 * zero-radius apexes remain unchanged skips, never solid reconstructions.
 */
export function bevelCylinder(THREE,mesh,options: {worldRadius:number}={worldRadius:NaN}): CylinderBevelReport {
  const worldRadius=options?.worldRadius,g=mesh?.geometry,before=triangles(g);
  const skip=(reason:string):CylinderBevelReport=>({changed:false,trianglesAdded:0,trianglesBefore:before,trianglesAfter:before,radius:0,cacheHit:false,reason});
  if(!Number.isFinite(worldRadius)||worldRadius<=0)return skip('invalid-world-radius');
  if(g&&outputs.has(g)){
    const tag=outputs.get(g)!;return {...skip('already-beveled'),radius:tag.radiusWorld,radiusWorld:tag.radiusWorld,radiusSpace:'world',shape:'cylinder-rims'};
  }
  const reason=preflight(THREE,mesh,g);if(reason)return skip(reason);
  const params=paramsOf(g);if(typeof params==='string')return skip(params);
  const stamp=stampOf(g);let entry=cache.get(g);
  if(!entry||entry.source.stamp.length!==stamp.length||stamp.some((v,i)=>v!==entry!.source.stamp[i])){
    const reference=new THREE.CylinderGeometry(params.rt,params.rb,params.h,params.n,params.hs,g.parameters.openEnded,params.start,params.angle),topology=topologyOf(g,reference,params);
    if(typeof topology==='string')return skip(topology);
    const frame=recoverFrame(g,reference,params,topology.map);
    if(typeof frame==='string')return skip(frame);
    const groups=readGroups(g);if(typeof groups==='string')return skip(groups);
    entry={source:{params,reference,frame,groups,stamp,topology,chord:params.angle!==TAU&&!topology.top&&!topology.bottom},replacements:new Map()};cache.set(g,entry);
  }
  const world=ancestorMetric(THREE,mesh),metric=constructionMetric(entry.source.frame,world);
  if(!world||!metric)return skip('invalid-world-transform');
  const {rt,rb,h,n,hs,start,angle}=params,half=Math.cos(angle/(2*n)),slope=(rt-rb)/h,avg=(rt+rb)/2;
  const side=Array.from({length:n},(_,i)=>plane([Math.sin(start+(i+.5)*angle/n),-half*slope,Math.cos(start+(i+.5)*angle/n)],half*avg,metric)),caps=[plane([0,1,0],h/2,metric),plane([0,-1,0],h/2,metric)];
  const topology=entry.source.topology!,open=angle!==TAU||(rt>0&&!topology.top)||(rb>0&&!topology.bottom);
  let radius=open?Math.min(worldRadius,.0015):worldRadius;
  for(let end=0;end<2;end++){
    const r=end===0?rt:rb;if(r===0)continue;
    const cap=caps[end],maxTerm=Math.max(...side.map(s=>1-dot(s.work,cap.work)));
    radius=Math.min(radius,h/cap.factor/(4*hs*maxTerm));
    // Positive cap-centre clearance prevents inverted fans and central spikes.
    for(const s of side){const clearance=(s.constant-s.normal[1]*(end===0?h/2:-h/2))/s.factor,term=1-dot(s.work,cap.work);radius=Math.min(radius,clearance/(4*term));}
  }
  // On a steep frustum, a genuine circular fillet can move the cap-edge corner
  // farther than its radius. Keep the original physical displacement budget,
  // but REDUCE the actual circular radius by a measured world-metric factor.
  // The cap-edge displacement is linear in radius. No expanded planes, fitted
  // extents, disguised radii, or relaxed outward/precision tolerances are used.
  const inwardShrinkBudgetWorld=radius;
  if(rt!==rb){
    const cuts=boundaries(params,metric,entry.source.chord);let factor=1;
    for(let end=0;end<2;end++){
      if((end===0?rt:rb)===0)continue;
      const offsets=side.map(s=>1-dot(s.work,caps[end].work));
      for(let j=0;j<(angle===TAU?n:n+1);j++){
        const {a,b,da,db}=pairAt(j,n,side,cuts,offsets),d=a.normal[0]*b.normal[2]-b.normal[0]*a.normal[2];
        const aa=-da*a.factor,bb=-db*b.factor,delta:V3=[(aa*b.normal[2]-bb*a.normal[2])/d,0,(a.normal[0]*bb-b.normal[0]*aa)/d];
        factor=Math.max(factor,length(mul(metric.rows,delta)));
      }
    }
    radius/=factor;
  }
  if(!Number.isFinite(radius)||radius<=0)return skip('radius-clearance-limit');
  const key=`${world.metric.join(',')}:${radius.toPrecision(14)}`;
  let replacement=entry.replacements.get(key);const hit=Boolean(replacement);
  if(!replacement){
    const source={...entry.source,shrinkBudgetWorld:inwardShrinkBudgetWorld};
    const result=open?createOpenReplacement(THREE,g,source,world,metric,radius):createReplacement(THREE,g,source,world,metric,radius);if(typeof result==='string')return skip(result);
    replacement=result;
    if(entry.replacements.size>=MAX_REPLACEMENTS)entry.replacements.delete(entry.replacements.keys().next().value!);
    entry.replacements.set(key,replacement);outputs.set(replacement.geometry,replacement.geometry.userData.surfaceBevel);
  }
  mesh.geometry=replacement.geometry;
  return {...replacement.report,requestedRadiusWorld:worldRadius,cacheHit:hit,uvChannels:[...replacement.report.uvChannels!]};
}

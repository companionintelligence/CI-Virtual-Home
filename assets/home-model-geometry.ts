// Offline/once-per-model storage preparation. Materials, positions, topology and
// shader hooks stay untouched; normalized integer attributes decode in WebGL2.
/** Constrained adaptation of three r169 BufferGeometryUtils.mergeVertices
 * (MIT, three.js authors; assets/vendor/three/LICENSE). Passing THREE keeps
 * the shared Node/browser adapter free of a browser-only bare `three` import.
 * Only our static Float32 tuples enter here; unsupported inputs fail closed. */
export function weldHomeModel(THREE:any,geometry:any,tolerance=1e-7){
  if(Object.keys(geometry.morphAttributes||{}).length)throw new Error('Model welding does not support morph attributes');
  const names=Object.keys(geometry.attributes),source=geometry.attributes;
  for(const name of names)if(source[name].normalized||source[name].isInterleavedBufferAttribute||source[name].itemSize>4||!(source[name].array instanceof Float32Array))throw new Error('Unsupported model attribute tuple');
  const scale=Math.pow(10,Math.log10(1/Math.max(tolerance,Number.EPSILON))),add=tolerance*.5*scale;
  const tuples=new Map<string,number>(),values=Object.fromEntries(names.map(name=>[name,[] as number[]])),indices:number[]=[];
  const count=geometry.index?.count??source.position.count;
  for(let i=0;i<count;i++){
    const v=geometry.index?geometry.index.getX(i):i;let key='';
    for(const name of names)for(let k=0;k<source[name].itemSize;k++)key+=(~~(source[name].getComponent(v,k)*scale+add))+',';
    let id=tuples.get(key);
    if(id===undefined){id=tuples.size;tuples.set(key,id);for(const name of names)for(let k=0;k<source[name].itemSize;k++)values[name].push(source[name].getComponent(v,k));}
    indices.push(id);
  }
  const result=geometry.clone();for(const name of names)result.setAttribute(name,new THREE.Float32BufferAttribute(values[name],source[name].itemSize));result.setIndex(indices);return result;
}
/** Exact nearest native face search. Its AABB lower bound skips distant faces;
 * stable source-index ties reproduce the original exhaustive lookup exactly. */
export function nativeFaceSearch(faces:any[]) {
  const ids=new Map(faces.map((face,i)=>[face,i]));
  const box=(rows:any[])=>{
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
    for(const row of rows)for(const p of [row.tri.a,row.tri.b,row.tri.c])for(let k=0;k<3;k++){const v=p.getComponent(k);lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);}
    return {lo,hi};
  };
  const make=(rows:any[]):any=>{
    const bounds=box(rows);if(rows.length<=8)return {...bounds,rows};
    const extent=bounds.hi.map((v,k)=>v-bounds.lo[k]),axis=extent.indexOf(Math.max(...extent));
    const centre=(f:any)=>(f.tri.a.getComponent(axis)+f.tri.b.getComponent(axis)+f.tri.c.getComponent(axis))/3;
    const sorted=[...rows].sort((a,b)=>centre(a)-centre(b)||ids.get(a)!-ids.get(b)!);const mid=Math.floor(sorted.length/2);
    return {...bounds,left:make(sorted.slice(0,mid)),right:make(sorted.slice(mid))};
  };
  const whole=make(faces),colourTrees=new Map<any,any>();
  const lower=(node:any,p:any)=>{let d=0;for(let k=0;k<3;k++){const v=p.getComponent(k),a=Math.max(0,node.lo[k]-v,v-node.hi[k]);d+=a*a;}return d;};
  return (point:any,direction:any,closest:any,colourMaterial?:any)=>{
    let tree=whole;
    if(colourMaterial){if(!colourTrees.has(colourMaterial))colourTrees.set(colourMaterial,make(faces.filter(f=>f.material===colourMaterial&&f.attrs.color)));tree=colourTrees.get(colourMaterial);}
    let best:any,score=Infinity;const minimumPenalty=.0001*(1-direction.length());
    const visit=(node:any,bound=lower(node,point))=>{
      // Unit face normals make the direction penalty nonnegative. Allow a
      // rounding guard so the bound never discards a numerical near-tie.
      if(bound+minimumPenalty>score+1e-12)return;
      if(node.rows){for(const face of node.rows){face.tri.closestPointToPoint(point,closest);const d=point.distanceToSquared(closest)+.0001*(1-direction.dot(face.normal));if(d<score||d===score&&ids.get(face)!<ids.get(best)!){score=d;best=face;}}return;}
      const a=lower(node.left,point),b=lower(node.right,point);if(a<=b){visit(node.left,a);visit(node.right,b);}else{visit(node.right,b);visit(node.left,a);}
    };
    visit(tree);return best;
  };
}
export function compactModelGeometry(THREE:any, source:any, material:any, options:any = {}) {
  const geometry=options.copy?source.clone():source;
  const bytes=(g:any)=>Object.values<any>(g.attributes).reduce((n,a)=>n+(a.array?.byteLength||0),g.index?.array.byteLength||0);
  const stats:any={bytesBefore:bytes(source),bytesAfter:0,normalError:0,tangentError:0,colourError:0,surfaceUvError:[0,0],attributes:[]};
  const normalized=(name,ArrayType,maximum,lo,hi,errorKey)=>{
    const old=geometry.attributes[name];if(!old||old.isInterleavedBufferAttribute)return;
    if(old.array instanceof ArrayType&&old.normalized)return;
    const values=new ArrayType(old.count*old.itemSize);let error=0;
    for(let i=0;i<old.count;i++)for(let k=0;k<old.itemSize;k++){
      const v=old.getComponent(i,k);if(!Number.isFinite(v)||v<lo-1e-6||v>hi+1e-6)return;
      const q=Math.round(Math.max(lo,Math.min(hi,v))*maximum);values[i*old.itemSize+k]=q;error=Math.max(error,Math.abs(v-q/maximum));
    }
    geometry.setAttribute(name,new THREE.BufferAttribute(values,old.itemSize,true));stats[errorKey]=error;stats.attributes.push(name);
  };
  normalized('normal',Int16Array,32767,-1,1,'normalError');
  normalized('surfaceTangent',Int16Array,32767,-1,1,'tangentError');
  normalized('color',Uint8Array,255,0,1,'colourError');
  const uv=geometry.attributes.surfaceUv;
  if(uv&&!uv.isFloat16BufferAttribute&&THREE.Float16BufferAttribute&&THREE.DataUtils?.toHalfFloat){
    const detail=options.detailState,period=material.userData?.worldUV?.period||material.userData?.surfaceNoise?.period;
    const texture=material.normalMap||material.map||detail?.set?.normalMap;
    const res=Math.max(128,texture?.image?.width||0,texture?.image?.height||0);
    if(period?.length===2){
      const packed=new Uint16Array(uv.count*2),errors=[0,0],ranges=[0,0];let acceptable=true;
      for(let i=0;i<uv.count;i++)for(let k=0;k<2;k++){
        const value=uv.getComponent(i,k);let bits=THREE.DataUtils.toHalfFloat(value),decoded=THREE.DataUtils.fromHalfFloat(bits),error=Math.abs(value-decoded);
        // Three's encoder may truncate. Choose the closest representable half
        // rather than accepting a one-sided full-ULP error at a range boundary.
        for(const neighbour of [bits-1,bits+1])if(neighbour>=0&&neighbour<=65535){const n=THREE.DataUtils.fromHalfFloat(neighbour),e=Math.abs(value-n);if(Number.isFinite(n)&&e<error){bits=neighbour;decoded=n;error=e;}}
        if(!Number.isFinite(decoded)||error>period[k]/res*.5)acceptable=false;
        packed[i*2+k]=bits;errors[k]=Math.max(errors[k],error);
        ranges[k]=Math.max(ranges[k],Math.abs(value));
      }
      stats.surfaceUvCandidateError=errors;stats.surfaceUvRange=ranges;stats.surfaceUvLimits=period.map(p=>p/res*.5);
      if(acceptable){geometry.setAttribute('surfaceUv',new THREE.Float16BufferAttribute(packed,2));stats.surfaceUvError=errors;stats.attributes.push('surfaceUv');}
    }
  }
  stats.bytesAfter=bytes(geometry);
  return {geometry,stats};
}

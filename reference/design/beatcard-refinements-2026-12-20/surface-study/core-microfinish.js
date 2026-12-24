// A cached, seamless coating layer. The Core's geometry, hole mask and shadow
// policy are independent of this material-only treatment.
export const DEFAULT_FINISH=Object.freeze({seed:1729,resolution:256,tileSizeMm:12,grainSizeMm:.35,heightMicrons:18,normalStrength:.3,roughnessVariation:.045});
const pixelCache=new Map();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

export function finishParameters(input={}){
 const p={...DEFAULT_FINISH,...input};
 for(const k of Object.keys(DEFAULT_FINISH))if(!Number.isFinite(Number(p[k])))throw new TypeError(`Invalid coating parameter: ${k}`);
 p.seed=Math.trunc(Number(p.seed))>>>0;p.resolution=Number(p.resolution);
 if(![128,256,512].includes(p.resolution))throw new RangeError('Coating resolution must be 128, 256 or 512.');
 p.tileSizeMm=clamp(Number(p.tileSizeMm),4,40);p.grainSizeMm=clamp(Number(p.grainSizeMm),.12,3);
 p.heightMicrons=clamp(Number(p.heightMicrons),0,60);p.normalStrength=clamp(Number(p.normalStrength),0,1);
 p.roughnessVariation=clamp(Number(p.roughnessVariation),0,.15);return p;
}

function random(seed){let n=seed>>>0;return()=>{n+=0x6D2B79F5;let t=Math.imul(n^(n>>>15),1|n);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296;};}
function lattice(seed,n){
 const rand=random(seed),values=Float32Array.from({length:n*n},()=>rand()*2-1);
 return(u,v)=>{const x=u*n,y=v*n,ix=Math.floor(x),iy=Math.floor(y),a=((ix%n)+n)%n,b=((iy%n)+n)%n;
  let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  const x1=(a+1)%n,y1=(b+1)%n,p=values[b*n+a]*(1-fx)+values[b*n+x1]*fx,q=values[y1*n+a]*(1-fx)+values[y1*n+x1]*fx;return p*(1-fy)+q*fy;};
}

export function finishPixels(input={},baseRoughness=.7){
 const p=finishParameters(input),key=JSON.stringify({...p,normalStrength:0,baseRoughness});
 if(pixelCache.has(key))return {...pixelCache.get(key),cacheHit:true,generationMs:0};
 const start=performance.now(),n=p.resolution,cycles=clamp(Math.round(p.tileSizeMm/p.grainSizeMm),2,Math.floor(n/4));
 const a=lattice(p.seed,cycles),b=lattice(p.seed^0x5A17,cycles*2),rough=lattice(p.seed^0x1138,cycles),macro=lattice(p.seed^0x5137,5);
 const heights=new Float32Array(n*n),normal=new Uint8Array(n*n*4),roughness=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n,v=(y+.5)/n,i=y*n+x,j=i*4;
  heights[i]=(a(u,v)*.8+b(u,v)*.2)*p.heightMicrons*1e-6;
  const r=clamp(baseRoughness+(rough(u,v)*.85+macro(u,v)*.15)*p.roughnessVariation,.05,1);
  roughness[j]=255;roughness[j+1]=Math.round(r*255);roughness[j+2]=255;roughness[j+3]=255;
 }
 const step=p.tileSizeMm/1000/n;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,j=i*4,dx=(heights[y*n+(x+1)%n]-heights[y*n+(x-1+n)%n])/(2*step),dy=(heights[((y+1)%n)*n+x]-heights[((y-1+n)%n)*n+x])/(2*step),l=Math.hypot(dx,dy,1);
  normal[j]=Math.round((-.5*dx/l+.5)*255);normal[j+1]=Math.round((-.5*dy/l+.5)*255);normal[j+2]=Math.round((.5/l+.5)*255);normal[j+3]=255;
 }
 const out={normal,roughness,resolution:n,cycles,effectiveGrainSizeMm:p.tileSizeMm/cycles,generationMs:performance.now()-start,cacheHit:false};
 pixelCache.set(key,out);while(pixelCache.size>8)pixelCache.delete(pixelCache.keys().next().value);return out;
}

function texture(THREE,data,n,anisotropy){
 const t=new THREE.DataTexture(data,n,n,THREE.RGBAFormat,THREE.UnsignedByteType);
 t.colorSpace=THREE.NoColorSpace;t.channel=1;t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=anisotropy;t.needsUpdate=true;return t;
}

function physicalUV(THREE,geometry){
 const g=geometry.clone(),p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){
  const x=Math.abs(n.getX(i)),y=Math.abs(n.getY(i)),z=Math.abs(n.getZ(i));
  if(z>=x&&z>=y){uv[i*2]=p.getX(i);uv[i*2+1]=p.getY(i);}
  else if(x>=y){uv[i*2]=p.getZ(i);uv[i*2+1]=p.getY(i);}
  else{uv[i*2]=p.getX(i);uv[i*2+1]=p.getZ(i);}
 }
 g.setAttribute('uv1',new THREE.BufferAttribute(uv,2));return g;
}

export function attachCoreFinish(THREE,root,input={},maxAnisotropy=4){
 const entries=[],materials=new Map(),geometries=new Map();let p=finishParameters(input),normalTexture=null,roughTexture=null,currentResolution=0,generationMs=0,cacheHit=false;
 let baseRoughness=.7;
 root.traverse(o=>{
  if(!o.isMesh||o.userData.coreSurface!=='shell')return;
  if(Array.isArray(o.material))throw new Error('Core coating expects a single shell material.');
  const oldMaterial=o.material,oldGeometry=o.geometry;
  baseRoughness=oldMaterial.roughness;
  if(!materials.has(oldMaterial))materials.set(oldMaterial,oldMaterial.clone());
  if(!geometries.has(oldGeometry))geometries.set(oldGeometry,physicalUV(THREE,oldGeometry));
  o.material=materials.get(oldMaterial);o.geometry=geometries.get(oldGeometry);entries.push({o,oldMaterial,oldGeometry});
 });
 if(!entries.length)throw new Error('No authored Core shell surfaces were found.');
 function configure(patch={}){
  const next=finishParameters({...p,...patch}),pixels=finishPixels(next,baseRoughness);
  generationMs=pixels.generationMs;cacheHit=pixels.cacheHit;p=next;
  if(currentResolution!==p.resolution){
   normalTexture?.dispose();roughTexture?.dispose();
   normalTexture=texture(THREE,pixels.normal,p.resolution,Math.min(4,maxAnisotropy));roughTexture=texture(THREE,pixels.roughness,p.resolution,Math.min(4,maxAnisotropy));currentResolution=p.resolution;
  }else{
   if(normalTexture.image.data!==pixels.normal){normalTexture.image.data=pixels.normal;normalTexture.needsUpdate=true;}
   if(roughTexture.image.data!==pixels.roughness){roughTexture.image.data=pixels.roughness;roughTexture.needsUpdate=true;}
  }
  const repeat=1000/p.tileSizeMm;normalTexture.repeat.set(repeat,repeat);roughTexture.repeat.set(repeat,repeat);
  normalTexture.name='Core coating normal';roughTexture.name='Core coating roughness';
  for(const m of materials.values()){
   const first=!m.normalMap;m.normalMap=normalTexture;m.normalScale.set(p.normalStrength,p.normalStrength);m.normalMapType=THREE.TangentSpaceNormalMap;
   m.roughnessMap=roughTexture;m.roughness=1;m.userData.coreCoating={...p,baseRoughness};if(first)m.needsUpdate=true;
  }
  root.userData.coreCoating={...p,baseRoughness};return metrics();
 }
 function metrics(){
  let texels=0,n=p.resolution;while(n>=1){texels+=n*n;n=Math.floor(n/2);}
  return{parameters:{...p},baseRoughness,generationMs,cacheHit,textureBytes:texels*4*2,textureCount:2,shellMeshes:entries.length,materialCount:materials.size,trianglesAdded:0,drawCallsAdded:0};
 }
 configure(p);
 return{configure,metrics,dispose(){
  for(const e of entries){e.o.material=e.oldMaterial;e.o.geometry=e.oldGeometry;}
  for(const m of materials.values())m.dispose();for(const g of geometries.values())g.dispose();normalTexture?.dispose();roughTexture?.dispose();delete root.userData.coreCoating;
 }};
}

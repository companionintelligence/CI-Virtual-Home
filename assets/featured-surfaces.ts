// Featured-home surface upgrade. Preserve authored PBR pairs, generate matched
// maps for flat patterned surfaces, and add fine grain to unpatterned finishes.
import { showcase } from './showcase.js';
import { createSurfaceNoiseLibrary } from './surface-noise.js';
import { bevelMesh } from './surface-bevel.js';
import { bevelCylinder } from './surface-bevel-cylinder.js';
import { bevelTube } from './surface-bevel-tube.js';
import { bevelCompound } from './surface-bevel-compound.js';
import { bevelPartialCylinder } from './surface-bevel-partial.js';
import { refineCores } from './core-enclosure.js';
import { createCoupledSurfaceLibrary } from './surface-coupled.js';
import { worldUV } from './textures.js';
import { addSurfaceTangents } from './surface-tangents.js';
import { prepareHomeBindings, applyHomeSculta } from './home-sculta.js';

export const SURFACE_HOMES = new Set<string>(showcase.map(h => h.id));
const libraries = new WeakMap<any, Map<number, any>>(), applied = new WeakMap<any, any>();
const mappedGeometry = new WeakMap<any, Map<string, any>>();
const coupledLibraries = new WeakMap<any, any>(), surfaceRegistries = new WeakMap<any, any[]>();
const PATTERNED = new Set(['wood-grain','wood-planks','brick','siding','stone']);
export function surfaceMaterials(scene: any) { return surfaceRegistries.get(scene) || []; }
// Review inventories must point at the CURRENT meshes after a model swap. Keep
// material objects and recipes; rebuild use counts, coverage and focus bounds.
// Also exported for an isolated review that applies the shared adapter itself.
export function reindexSurfaceMaterials({THREE,scene,roots,colors={},nativeUses}: any) {
  const previous=surfaceMaterials(scene),oldItems=new Map<any,any>(),presets=new Map<any,string>();
  for(const row of previous){presets.set(row.material,row.preset);for(const item of row.items)oldItems.set(item.mesh,item);}
  if(nativeUses)for(const items of nativeUses.values())for(const item of items)oldItems.set(item.mesh,item);
  scene.updateMatrixWorld(true);
  const current=new Map<any,any[]>(),seen=new Set<any>();
  for(const root of roots||[scene]){if(root.userData?.world)continue;root.traverse(mesh=>{
    if(!mesh.isMesh||seen.has(mesh)||!mesh.geometry?.attributes.position?.count)return;seen.add(mesh);
    const c=context(mesh),tag=mesh.geometry.userData.homeSculta,old=oldItems.get(mesh);
    const geometryCoverage=tag?{bevel:'unsupported',reason:'Authored Sculta geometry; native bevel coverage does not certify its fillets',vertices:mesh.geometry.attributes.position.count,triangles:(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3}:old?.geometryCoverage;
    const item={mesh,asset:c.type||mesh.name,geometryCoverage,bounds:new THREE.Box3().setFromObject(mesh,true)};
    for(const material of Array.isArray(mesh.material)?mesh.material:[mesh.material]){if(!material)continue;if(!current.has(material))current.set(material,[]);current.get(material).push(item);}
  });}
  const registry=[...current].map(([material,items])=>{const classification=classifySurface(material,items[0].mesh,colors);return{material,items,preset:material.userData.surfaceRecipe?.kind||presets.get(material)||classification.kind||classification.skip||'special'};});
  surfaceRegistries.set(scene,registry);return registry;
}
export function surfaceDetailState(mat: any) { return applied.get(mat); }
export function updateSurfaceDetail(mat: any, patch: { strength?: number; scale?: number; rotation?: number }) {
  const state = applied.get(mat); if (!state) return false;
  if (patch.strength !== undefined) state.uniforms.uSurfaceDetailParams.value.x = patch.strength;
  if (patch.scale !== undefined) state.uniforms.uSurfaceDetailPeriod.value.set(state.set.period[0] * patch.scale, state.set.period[1] * patch.scale);
  if (patch.rotation !== undefined) state.uniforms.uSurfaceDetailRotation.value.set(Math.cos(patch.rotation), Math.sin(patch.rotation));
  const period=state.uniforms.uSurfaceDetailPeriod.value,rotation=state.uniforms.uSurfaceDetailRotation.value;
  state.uniforms.uSurfaceDetailTransform.value.set(rotation.x,rotation.y,1/period.x,1/period.y);
  return true;
}
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const SURFACE_KIND = { oak:'wood-planks',herringbone:'wood-planks',deck:'wood-planks',timber:'wood-grain',brick:'brick',paintedbrick:'brick',stone:'stone',pavers:'stone',concrete:'stone',terrazzo:'stone',marble:'stone',tile:'ceramic',hextile:'ceramic',checker:'ceramic',terracotta:'ceramic',siding:'siding',battens:'siding',wainscot:'siding',stucco:'paint',paint:'paint',wallpaper:'paint',carpet:'fabric-rough',corrugated:'brushed-metal','standing-seam':'brushed-metal','asphalt-shingle':'stone','clay-tile':'ceramic',membrane:'plastic' };
const SPECIAL = new Set(['water','lawn','grass','litter','sand','asphalt']);
const FURNITURE = /table|desk|chair|stool|bench|sofa|sectional|bed|wardrobe|dresser|nightstand|cabinet|storage|shelf|shelves|bookcase|bookshelf|credenza|console|counter|island|vanity|ottoman|lounger|rack|crib|chest|kitchen/;
// Legacy hero/site factories predate itemType. Keep their real furniture in
// scope, while "Bed edging" and vegetable beds remain landscape structures.
const LEGACY_FURNITURE = /\b(?:tables?|desks?|chairs?|stools?|bench(?:es)?|sofas?|sectionals?|wardrobes?|dressers?|nightstands?|cabinets?|storage|shelf|shelves|bookcases?|bookshelves|credenzas?|consoles?|counters?|islands?|vanity|ottomans?|loungers?|racks?|cribs?|chests?)\b/;
const LANDSCAPE_PARTS=new Set(['bed','garden-beds','planting','scatter','tree','grove','flowers','shrub','hedge','palm','cypress','cactus','planter','rock','path','terrace','deck','fence']);
const CLOTH = /fabric|linen|cushion|pillow|duvet|blanket|drape|curtain|towel|rug|carpet|upholster|mattress|bedding/;
const VEGETATION = /leaf|leaves|foliage|flower|petal|bush|shrub|tree|grass|plant|frond|lawn/;

export function featuredSurfacesEnabled(id: string, search = '') {
  return SURFACE_HOMES.has(id) && new URLSearchParams(search).get('surfaces') !== '0';
}
function context(mesh) {
  let type='',role='',name='',clothRole='',siteType='';
  for(let n=mesh;n;n=n.parent){
    if(!siteType && n.userData?.siteType)siteType=n.userData.siteType;
    if(!clothRole && n.userData?.role)clothRole=n.userData.role;
    if(!type && n.userData?.itemType)type=n.userData.itemType;
    if(!role && n.userData?.role && ['item','hero','floor','wall','roof','ceiling','site','ground','structure','finish'].includes(n.userData.role))role=n.userData.role;
    if(n.name)name+=' '+n.name;
  }
  return{type,role,name,clothRole,siteType};
}
export function classifySurface(mat, mesh, colors: any = {}) {
  if(mat?.userData?.proceduralArt)return{skip:'texture-free vertex artwork'};
  if(!mat || !(mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial))return{skip:'unlit / display'};
  if(mat.transparent || mat.transmission>0 || mat.opacity<.98)return{skip:'glass / transparency'};
  if(mat.userData?.surface==='water')return{skip:'water'};
  if(mat.emissive?.getHex() && mat.emissiveIntensity>0)return{skip:'emitting light'};
  const c=context(mesh),surface=mat.userData?.surface;
  if(SPECIAL.has(surface))return{skip:'landscape with authored shader'};
  if(['tree','grove','planting','flowers','shrub','hedge','palm','cypress','cactus','scatter'].includes(c.siteType))return{skip:'authored landscape vegetation'};
  const desc=(c.type+' '+c.name+' '+c.clothRole+' '+mat.name).toLowerCase();
  const vegetation=VEGETATION.test(c.type+' '+c.clothRole); const green=mat.color && mat.color.g>mat.color.r*1.2 && mat.color.g>mat.color.b*1.12;
  if(vegetation && (green || /leaf|foliage|petal|frond/.test(mesh.userData?.role||mesh.name.toLowerCase())))return{skip:'foliage'};
  if(vegetation && mat.metalness<.3)return{kind:'ceramic',reason:'plant vessel / non-leaf part'};
  if(mesh.userData?.coreSurface==='shell')return{kind:'powder-coat',reason:'Core enclosure'};
  if(mesh.userData?.surfaceRole==='cloth-sheet')return{kind:'fabric-rough',reason:'authored flexible cover'};
  if(surface==='leather' || mesh.userData?.surfaceRole==='leather' || mesh.name==='leather')return{kind:'leather',reason:'authored upholstery material'};
  if(SURFACE_KIND[surface])return{kind:SURFACE_KIND[surface],reason:'authored surface'};
  if(mat.metalness>=.45)return{kind:mat.roughness>=.52?'powder-coat':'brushed-metal',reason:'metal material'};
  const color=mat.color?.getHex();
  if(color===colors.wood)return{kind:'wood-grain',reason:'house wood role'};
  if(color===colors.rug)return{kind:'fabric-rough',reason:'house rug role'};
  if(color===colors.fabric || color===colors.fabric2)return{kind:'fabric-rough',reason:'house upholstery role'};
  if(color===colors.linen || CLOTH.test(c.clothRole))return{kind:'fabric-smooth',reason:'cloth role'};
  if(color===colors.cabinet)return{kind:'paint',reason:'painted casework'};
  if(/brick/.test(desc))return{kind:'brick',reason:'masonry asset'};
  if(/siding|clapboard|shiplap/.test(desc))return{kind:'siding',reason:'cladding asset'};
  if(/stone|slate|marble|travertine|terrazzo|concrete|granite/.test(mat.name+' '+mesh.name))return{kind:'stone',reason:'stone part'};
  const rgb=mat.color;const warm=rgb && rgb.r>rgb.b*1.25 && rgb.g>rgb.b*1.12;
  if(warm && FURNITURE.test(desc) && mat.roughness<.8)return{kind:'wood-grain',reason:'timber furniture part'};
  if(CLOTH.test(desc) || /sofa|chair|ottoman|mattress|bed/.test(c.type) && mat.roughness>=.75)return{kind:mat.roughness>=.85?'fabric-rough':'fabric-smooth',reason:'soft furnishing'};
  if(/ceramic|porcelain|basin|toilet|bath|sink|vase|mug|bowl|plate|pottery|tile/.test(desc) && mat.roughness<=.65)return{kind:'ceramic',reason:'ceramic asset'};
  if(/wood|oak|walnut|timber|bamboo|cedar|parquet/.test(mat.name+' '+mesh.name))return{kind:'wood-grain',reason:'timber part'};
  if(c.role==='floor')return{kind:'wood-planks',reason:'unlabelled floor'};
  if(/plastic|rubber|cable|keyboard|monitor|computer|laptop|server|speaker|appliance|socket|switch|remote|gamepad|controller|bin/.test(desc))return{kind:'plastic',reason:'moulded / electronic part'};
  if(c.role==='ground' || /stone|concrete|paving|patio/.test(c.type))return{kind:'stone',reason:'mineral surface'};
  return{kind:'paint',reason:'smooth painted surface fallback'};
}

function physicalGeometry(THREE,mesh,wood=false,frame=false) {
  const original=mesh.geometry,scale=mesh.getWorldScale(new THREE.Vector3()),key=[scale.x,scale.y,scale.z].map(v=>v.toFixed(5)).join(',')+(wood?'wood':'plain')+(frame?'frame':'');
  let cache=mappedGeometry.get(original);if(!cache){cache=new Map();mappedGeometry.set(original,cache);}if(cache.has(key)){mesh.geometry=cache.get(key);return 0;}
  const g=original.clone();if(!g.attributes.normal)g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);g.computeBoundingBox();const size=g.boundingBox.getSize(new THREE.Vector3()).multiply(scale),old=g.attributes.uv,tag=original.userData.surfaceBevel,faces=tag?.faces;
  const physical=g.attributes.surfaceUv,preserveAll=physical&&tag?.mapping?.physicalAttribute==='surfaceUv',ranges=tag?.physicalUvRanges;
  const round=/Sphere|Cylinder|Cone|Torus/.test(original.type);
  for(let i=0;i<p.count;i++){
    if(physical&&(preserveAll||ranges?.some(r=>i>=r.vertexStart&&i<r.vertexStart+r.vertexCount))){uv[i*2]=physical.getX(i);uv[i*2+1]=physical.getY(i);continue;}
    if(round && old){uv[i*2]=old.getX(i)*Math.max(Math.abs(size.x),Math.abs(size.z))*Math.PI;uv[i*2+1]=old.getY(i)*Math.abs(size.y);continue;}
    const face=faces?.find(f=>i>=f.vertexStart&&i<f.vertexStart+f.vertexCount), normal=face?.normal||[n.getX(i),n.getY(i),n.getZ(i)];
    const x=Math.abs(normal[0]),y=Math.abs(normal[1]),z=Math.abs(normal[2]);
    if(wood){const normalAxis=y>=x&&y>=z?1:x>=z?0:2,axes=[0,1,2].filter(a=>a!==normalAxis),lengths=[Math.abs(size.x),Math.abs(size.y),Math.abs(size.z)],v=lengths[axes[0]]>=lengths[axes[1]]?axes[0]:axes[1],u=axes.find(a=>a!==v);uv[i*2]=p.getComponent(i,u)*scale.getComponent(u);uv[i*2+1]=p.getComponent(i,v)*scale.getComponent(v);continue;}
    if(y>=x && y>=z){uv[i*2]=p.getX(i)*scale.x;uv[i*2+1]=-p.getZ(i)*scale.z;}
    else if(x>=z){uv[i*2]=-p.getZ(i)*scale.z*Math.sign(normal[0]||1);uv[i*2+1]=p.getY(i)*scale.y;}
    else{uv[i*2]=p.getX(i)*scale.x*Math.sign(normal[2]||1);uv[i*2+1]=p.getY(i)*scale.y;}
  }
  if(tag?.cylinderRings&&tag.cylinderFrame){
    const f=tag.cylinderFrame,point=new THREE.Vector3(),world3=new THREE.Matrix3().setFromMatrix4(mesh.matrixWorld),axis=new THREE.Vector3().fromArray(f.columns[1]).applyMatrix3(world3),height=axis.length()*f.height;
    // Use each emitted side ring's actual polygon circumference in metres.
    // Caps retain planar mapping. UV0 and authored image coordinates survive.
    for(const ring of tag.cylinderRings){if(ring.region!=='side')continue;const distances=[0];let length=0;
      for(let j=1;j<ring.vertexCount;j++){point.fromBufferAttribute(p,ring.vertexStart+j).sub(new THREE.Vector3().fromBufferAttribute(p,ring.vertexStart+j-1)).applyMatrix3(world3);length+=point.length();distances.push(length);}
      for(let j=0;j<ring.vertexCount;j++){const i=ring.vertexStart+j;uv[i*2]=distances[j];uv[i*2+1]=(ring.parameterV??0)*height;}
    }
  }
  g.setAttribute('surfaceUv',new THREE.BufferAttribute(uv,2));
  if(frame)addSurfaceTangents(THREE,g);
  cache.set(key,g);mesh.geometry=g;return uv.byteLength;
}
const FRAGMENT = `
varying vec2 vSurfaceDetailUv;
uniform sampler2D uSurfaceDetail;
uniform vec4 uSurfaceDetailParams;
uniform vec4 uSurfaceDetailTransform;
mat3 surfaceTangentFrame(vec3 eye, vec3 N, vec2 uv) {
 vec3 q0=dFdx(eye),q1=dFdy(eye);vec2 s0=dFdx(uv),s1=dFdy(uv);
 vec3 p1=cross(q1,N),p0=cross(N,q0);
 vec3 T=p1*s0.x+p0*s1.x,B=p1*s0.y+p0*s1.y;
 float det=max(dot(T,T),dot(B,B));float k=det>1.e-20?inversesqrt(det):0.;
 return mat3(T*k,B*k,N);
}
`;
export function attachSurfaceDetail(THREE,mat,set,options:any={}) {
  if(applied.has(mat))return;
  const compile=mat.onBeforeCompile,baseKey=mat.customProgramCacheKey(),clone=mat.clone,hadCompile=own(mat,'onBeforeCompile'),hadKey=own(mat,'customProgramCacheKey');
  const shaderSafe=!own(mat,'onBeforeCompile') && !own(mat,'customProgramCacheKey') || !!(mat.userData.worldUV || mat.userData.neutralIndirect);
  const contentSafe=!own(mat,'onBeforeCompile') && !own(mat,'customProgramCacheKey');
  const cycles=set.period.map(v=>Math.max(1,Math.min(48,Math.round(v/Math.max(set.parameters.grainScale,1e-6))))), range=Math.max(.8,Math.min(18,set.parameters.grainScale*2400));
  // Retain the review's readable period/rotation state, uploading them together.
  const uniforms={uSurfaceDetailRotation:{value:new THREE.Vector2(1,0)},uSurfaceDetail:{value:set.normalMap},uSurfaceDetailPeriod:{value:new THREE.Vector2(...set.period)},uSurfaceDetailTransform:{value:new THREE.Vector4(1,0,1/set.period[0],1/set.period[1])},uSurfaceDetailParams:{value:new THREE.Vector4(set.normalScale,1/set.roughnessMean,...(options.pixelLod!==false?cycles:[range,range*.5]))}};
  mat.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 surfaceUv; varying vec2 vSurfaceDetailUv; uniform vec4 uSurfaceDetailTransform;').replace('#include <uv_vertex>','#include <uv_vertex>\nvSurfaceDetailUv=vec2(uSurfaceDetailTransform.x*surfaceUv.x-uSurfaceDetailTransform.y*surfaceUv.y,uSurfaceDetailTransform.y*surfaceUv.x+uSurfaceDetailTransform.x*surfaceUv.y)*uSurfaceDetailTransform.zw;');
    if(options.precomputedFrame){
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 surfaceTangent; varying vec4 vSurfaceTangent;').replace('#include <defaultnormal_vertex>',`#include <defaultnormal_vertex>
vec3 surfaceT=surfaceTangent.xyz;
float surfaceHand=surfaceTangent.w;
#ifdef USE_INSTANCING
surfaceT=mat3(instanceMatrix)*surfaceT;
surfaceHand*=sign(dot(cross(instanceMatrix[0].xyz,instanceMatrix[1].xyz),instanceMatrix[2].xyz));
#endif
surfaceHand*=sign(dot(cross(modelViewMatrix[0].xyz,modelViewMatrix[1].xyz),modelViewMatrix[2].xyz));
surfaceT=normalize(mat3(modelViewMatrix)*surfaceT);
${set.period[0]===set.period[1]?'vec3 surfaceB=cross(normalize(transformedNormal),surfaceT)*sign(surfaceHand); surfaceT=surfaceT*uSurfaceDetailTransform.x-surfaceB*uSurfaceDetailTransform.y;':''}
vSurfaceTangent=vec4(surfaceT,surfaceHand);`);
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+FRAGMENT)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat surfaceFade=1.-smoothstep(uSurfaceDetailParams.w,uSurfaceDetailParams.z,length(vViewPosition)); vec4 surfaceDetail=vec4(.5,.5,1.,1./uSurfaceDetailParams.y); if(surfaceFade>.001){surfaceDetail=texture2D(uSurfaceDetail,vSurfaceDetailUv); roughnessFactor*=mix(1.,surfaceDetail.a*uSurfaceDetailParams.y,surfaceFade);}')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(surfaceFade>.001){vec3 surfaceN=surfaceDetail.xyz*2.-1.; surfaceN.xy*=uSurfaceDetailParams.x*surfaceFade; normal=normalize(surfaceTangentFrame(-vViewPosition,normal,vSurfaceDetailUv)*surfaceN);}');
    if(options.pixelLod!==false)shader.fragmentShader=shader.fragmentShader.replace('float surfaceFade=1.-smoothstep(uSurfaceDetailParams.w,uSurfaceDetailParams.z,length(vViewPosition));','vec2 surfaceFootprint=fwidth(vSurfaceDetailUv)*uSurfaceDetailParams.zw; float surfaceFade=1.-smoothstep(.25,.5,max(surfaceFootprint.x,surfaceFootprint.y));');
    if(options.precomputedFrame){
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vSurfaceTangent;').replace('normal=normalize(surfaceTangentFrame(-vViewPosition,normal,vSurfaceDetailUv)*surfaceN);',`if(abs(vSurfaceTangent.w)>.5){
vec3 surfaceT=normalize(vSurfaceTangent.xyz-normal*dot(normal,vSurfaceTangent.xyz));
vec3 surfaceB=cross(normal,surfaceT)*sign(vSurfaceTangent.w);
#ifdef DOUBLE_SIDED
surfaceT*=faceDirection;
#endif
${set.period[0]===set.period[1]?'vec3 surfaceU=surfaceT; vec3 surfaceV=surfaceB;':`float surfacePeriod=min(uSurfaceDetailTransform.z,uSurfaceDetailTransform.w);
vec3 surfaceU=(surfaceT*uSurfaceDetailTransform.x-surfaceB*uSurfaceDetailTransform.y)*(surfacePeriod/uSurfaceDetailTransform.z);
vec3 surfaceV=(surfaceT*uSurfaceDetailTransform.y+surfaceB*uSurfaceDetailTransform.x)*(surfacePeriod/uSurfaceDetailTransform.w);`}
normal=normalize(surfaceU*surfaceN.x+surfaceV*surfaceN.y+normal*surfaceN.z);
}else{normal=normalize(surfaceTangentFrame(-vViewPosition,normal,vSurfaceDetailUv)*surfaceN);}`);
    }
  };
  const programKey=`${baseKey}|surface-detail-v3-${options.precomputedFrame?'vertex':'derivative'}-${options.pixelLod!==false?'pixel':'distance'}-${options.precomputedFrame&&set.period[0]!==set.period[1]?'anisotropic':'square'}`;mat.customProgramCacheKey=()=>programKey;
  mat.userData.surfaceNoise={kind:set.parameters.kind||set.normalMap.name,texture:set.normalMap.uuid,period:[...set.period],normalScale:set.normalScale,roughnessMean:set.roughnessMean,detailRange:Math.max(.8,Math.min(18,set.parameters.grainScale*2400)),baseShaderSafe:shaderSafe,baseContentSafe:contentSafe};
  mat.clone=function(){const copy=clone.call(this);if(hadCompile && !own(copy,'onBeforeCompile'))copy.onBeforeCompile=compile;if(hadKey && !own(copy,'customProgramCacheKey'))copy.customProgramCacheKey=()=>baseKey;attachSurfaceDetail(THREE,copy,set,options);return copy;};
  mat.needsUpdate=true;applied.set(mat,{set,uniforms});
}
const means=new WeakMap<any,any>();
function textureMean(THREE,texture){if(means.has(texture))return means.get(texture);const image=texture.image;let data=image?.data,channels=texture.format===THREE.RGFormat?2:4;if(!data&&typeof document!=='undefined'){const c=document.createElement('canvas');c.width=c.height=16;const ctx=c.getContext('2d');ctx.drawImage(image,0,0,16,16);data=ctx.getImageData(0,0,16,16).data;channels=4;}const rgb=[0,0,0];let count=0;if(data){const stride=Math.max(channels,Math.floor(data.length/256/channels)*channels);for(let i=0;i<data.length;i+=stride){for(let j=0;j<3;j++)rgb[j]+=data[i+Math.min(j,channels-1)]/255;count++;}}const col=new THREE.Color().setRGB(...(count?rgb.map(v=>v/count):[1,1,1]));if(texture.colorSpace===THREE.SRGBColorSpace)col.convertSRGBToLinear();means.set(texture,col);return col;}
function disposeOnExit(lib){if(typeof window!=='undefined')window.addEventListener('pagehide',event=>{if(!event.persisted)lib.dispose();});}
function library(THREE,renderer,resolution){let map=libraries.get(renderer);if(!map){map=new Map();libraries.set(renderer,map);}if(!map.has(resolution)){const lib=createSurfaceNoiseLibrary({THREE,resolution,anisotropy:Math.min(4,renderer.capabilities.getMaxAnisotropy())});map.set(resolution,lib);disposeOnExit(lib);}return map.get(resolution);}

export function applyFeaturedSurfaces({THREE,scene,roots,renderer,id,colors={},search='',homeScultaReview=false}: any) {
  if(!featuredSurfacesEnabled(id,search))return{enabled:false,house:id};
  const begin=performance.now(),params=new URLSearchParams(search),small=typeof matchMedia!=='undefined' && matchMedia('(pointer:coarse)').matches;
  const resolution=params.get('surfaceResolution')==='128'?128:params.get('surfaceResolution')==='256'?256:128;
  const lib=library(THREE,renderer,resolution),report:any={enabled:true,house:id,resolution,materials:0,meshes:0,normalMappedMeshes:0,authoredNormalMapsPreserved:0,vertexNormalsAdded:0,uvBytes:0,beveledMeshes:0,bevelCandidates:0,bevelSkipped:{},bevelTrianglesAdded:0,maxBevelBoundsDelta:0,bevelSafety:[],furnitureFinish:{eligibleMeshes:0,beveledMeshes:0,authoredRoundedMeshes:0,remainingMeshes:0,remainingParts:0,intentionalExclusions:0,remaining:[],exclusions:{}},byPreset:{},skipped:{},bevelByAsset:{},assignments:[],core:[]};
  const inc=(o,k)=>{o[k]=(o[k]||0)+1;};
  const targets=roots.filter(root=>!root.userData?.world);report.backgroundMeshesUnchanged=0;for(const root of roots)if(root.userData?.world)root.traverse(o=>{if(o.isMesh)report.backgroundMeshesUnchanged++;});
  const homeBindings=prepareHomeBindings({roots:targets,id,search});
  const adapter={__THREE:THREE,__houseDebug:()=>({scene,renderer}),__houseViewer:typeof window!=='undefined'?(window as any).__houseViewer:null};
  for(const root of targets)report.core.push(...refineCores(adapter,root));scene.updateMatrixWorld(true);
  const meshes:any[]=[],seen=new Set();for(const root of targets)root.traverse(o=>{if(o.isMesh && !seen.has(o)){seen.add(o);meshes.push(o);}});
  const uses=new Map<any, any[]>(),allUses=new Map<any, any[]>();
  const coverageCounts=()=>({added:0,'existing-rounded':0,'existing-beveled':0,sharp:0,unsupported:0,total:0,radiusWorldMin:null,radiusWorldMax:null,radiusWorldCount:0});
  report.geometryCoverage={...coverageCounts(),furniture:coverageCounts(),structural:coverageCounts(),other:coverageCounts()};
  report.coverage={
    added:'New physical world-radius furniture fillet; capped at one quarter of physical thickness.',
    'existing-rounded':'Authored sphere, torus or capsule geometry retained; does not mean a fillet was added.',
    'existing-beveled':'Existing surfaceBevel geometry tag retained; world radius counted only when its metric still matches.',
    sharp:'Known hard-edged primitive retained; reason records the exclusion or unsupported bevel operation.',
    unsupported:'No verified rounded or beveled geometry; merged, cloth and arbitrary meshes are not assumed rounded.',
    scope:'Counts are per mesh, not per material use. Furniture, structural and other totals are separate; world background is excluded.'
  };
  for(const mesh of meshes){
    report.meshes++;const list=Array.isArray(mesh.material)?mesh.material:[mesh.material],c=context(mesh),kinds=[],materialSkips=[];
    const source=mesh.geometry,vertices=source.attributes.position?.count||0,triangles=(source.index?.count??vertices)/3;
    const tag=source.userData.surfaceBevel,tagged=tag?.version===1&&['box','affine-box','cylinder-rims','tube-rims','compound'].includes(tag.shape)&&tag.trianglesAfter===triangles&&(tag.containedInSource||tag.verifiedInsideOuterEnvelope||tag.verifiedInsideCappedEnvelope||tag.verifiedInsideAuthoredEnvelope);
    const rounded=/^(Sphere|Torus|TorusKnot|Capsule)Geometry$/.test(source.type),sharp=/^(Box|Cylinder|Cone|Plane)Geometry$/.test(source.type)&&!!source.parameters;
    const geometryCoverage:any={bevel:tagged?'existing-beveled':rounded?'existing-rounded':sharp?'sharp':'unsupported',reason:tagged?'surface-bevel-tag':rounded?'authored-curved-geometry':'not-a-furniture-bevel-candidate',radiusWorld:null,vertices,triangles};
    for(const mat of list){if(!allUses.has(mat))allUses.set(mat,[]);allUses.get(mat).push({mesh,asset:c.type||mesh.name,geometryCoverage});const result=classifySurface(mat,mesh,colors);if(result.skip){inc(report.skipped,result.skip);materialSkips.push(result.skip);continue;}kinds.push(result.kind);if(!uses.has(mat))uses.set(mat,[]);uses.get(mat).push({mesh,...result});}
    if(kinds.length&&!source.attributes.normal)report.vertexNormalsAdded++;
    const description=(c.type+' '+c.name).toLowerCase(),structural=['floor','wall','roof','ceiling','ground','structure','finish'].includes(c.role),furniture=!structural&&!LANDSCAPE_PARTS.has(c.siteType)&&(c.type?FURNITURE.test(c.type):LEGACY_FURNITURE.test(c.name.toLowerCase()))&&!mesh.userData.coreSurface;
    const excludedPart=/screen|display|picture|artwork|paper|page/.test(mesh.name.toLowerCase()),lightOnly=materialSkips.length===list.length&&materialSkips.every(s=>s==='emitting light'),flat=/^(Plane|Circle)Geometry$/.test(source.type);
    if(!tagged&&!rounded)geometryCoverage.reason=!kinds.length?materialSkips.join('; ')||'no-supported-material':structural?'structural-surface':mesh.userData.coreSurface?'Core enclosure':!furniture?'not-furniture':excludedPart?'display / artwork / paper':kinds.some(k=>['brick','siding'].includes(k))?'masonry / siding':'unsupported-geometry';
    if(furniture){
      const exclusion=excludedPart?'display / artwork / paper':lightOnly?'light lens':flat?'zero-thickness surface':mesh.userData.surfaceRole==='cloth-sheet'?'flexible fabric cover':kinds.some(k=>['brick','siding'].includes(k))?'masonry / siding':null;
      if(exclusion){report.furnitureFinish.intentionalExclusions++;inc(report.furnitureFinish.exclusions,exclusion);}
      else{
        report.furnitureFinish.eligibleMeshes++;
        report.bevelCandidates++;
        let result;
        if(tagged)result={changed:false,reason:'already-beveled',remainingParts:tag.complete===false?tag.parts?.filter(p=>p.status==='remaining').length:0};
        else if(rounded)result={changed:false,reason:'authored-rounded-geometry'};
        else{
          let worldRadius=.0025;
          // Only recognized small box inputs need a bounds scan. Curves and
          // unsupported compounds still retain their original skip reasons.
          if(['BoxGeometry','BufferGeometry'].includes(source.type)&&triangles===12&&vertices<=36){
            const size=new THREE.Box3().setFromBufferAttribute(source.attributes.position).getSize(new THREE.Vector3()),e=mesh.matrixWorld.elements;
            const thickness=Math.min(size.x*Math.hypot(e[0],e[1],e[2]),size.y*Math.hypot(e[4],e[5],e[6]),size.z*Math.hypot(e[8],e[9],e[10]));
            worldRadius=Math.max(.0025,Math.min(.006,thickness*.09));
          }
          result=bevelMesh(THREE,mesh,{worldRadius});
          if(!result.changed&&source.type==='CylinderGeometry'&&source.parameters?.thetaLength<Math.PI*2-1e-7)result=bevelPartialCylinder(THREE,mesh,{worldRadius});
          else if(!result.changed&&/^(Cylinder|Cone)Geometry$/.test(source.type))result=bevelCylinder(THREE,mesh,{worldRadius});
          if(!result.changed&&source.type==='TubeGeometry')result=bevelTube(THREE,mesh,{worldRadius});
          if(!result.changed&&['BufferGeometry','BoxGeometry','IcosahedronGeometry'].includes(source.type))result=bevelCompound(THREE,mesh,{worldRadius});
        }
        if(!result.changed){inc(report.bevelSkipped,result.reason);geometryCoverage.reason=result.reason;}
        else{
          geometryCoverage.bevel='added';geometryCoverage.reason='world-radius-fillet';geometryCoverage.radiusWorld=result.radiusWorld;
          report.beveledMeshes++;report.bevelTrianglesAdded+=result.trianglesAdded;report.maxBevelBoundsDelta=Math.max(report.maxBevelBoundsDelta,result.boundsDelta||0);inc(report.bevelByAsset,c.type||c.name.trim().slice(0,60));
          const t=mesh.geometry.userData.surfaceBevel;
          report.bevelSafety.push({asset:c.type,shape:t.shape,radiusWorld:result.radiusWorld,outwardExpansionWorld:result.outwardExpansionMax??0,inwardShrinkWorld:result.inwardShrinkMax??0,inwardCutLimitWorld:result.inwardCutLimitWorld??Math.min(result.inwardShrinkBudgetWorld??result.radiusWorld,2*result.radiusWorld),containedInSource:!!t.containedInSource,verifiedEnvelope:!!(t.verifiedInsideOuterEnvelope||t.verifiedInsideCappedEnvelope||t.verifiedInsideAuthoredEnvelope),boundsDelta:result.boundsDelta||0});
        }
        if(result.reason==='authored-rounded-geometry'||rounded){geometryCoverage.bevel='existing-rounded';geometryCoverage.reason='authored-rounded-geometry';report.furnitureFinish.authoredRoundedMeshes++;}
        else if(result.changed||tagged)report.furnitureFinish.beveledMeshes++;
        const remains=result.remainingParts??((result.changed||tagged||rounded||result.reason==='authored-rounded-geometry')?0:1);
        geometryCoverage.remainingParts=remains;
        if(remains){report.furnitureFinish.remainingMeshes++;report.furnitureFinish.remainingParts+=remains;report.furnitureFinish.remaining.push({asset:c.type,name:mesh.name,reason:result.reason||'partial-compound',parts:result.parts?.filter(p=>p.status==='remaining'),count:remains});}
      }
    }
    if(kinds.length){
      if(!mesh.geometry.attributes.normal){mesh.geometry=mesh.geometry.clone();mesh.geometry.computeVertexNormals();}
      const needsFrame=list.some(mat=>{const c=classifySurface(mat,mesh,colors);return c.kind&&!PATTERNED.has(c.kind)&&!(mat.map&&mat.normalMap);});
      if(list.some(mat=>!mat.map||!mat.normalMap))report.uvBytes+=physicalGeometry(THREE,mesh,kinds.some(k=>k==='wood-grain'||k==='wood-planks'),needsFrame);report.normalMappedMeshes++;
    }
    if(tagged&&tag.radiusSpace==='world'&&Number.isFinite(tag.radiusWorld)&&tag.radiusWorld>0&&tag.worldMetric?.length===6){
      const e=mesh.matrixWorld.elements,a=[e[0],e[1],e[2]],b=[e[4],e[5],e[6]],d=[e[8],e[9],e[10]],dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
      const metric=[dot(a,a),dot(a,b),dot(a,d),dot(b,b),dot(b,d),dot(d,d)],scale=Math.max(metric[0],metric[3],metric[5]);
      if(tag.worldMetric.every((v,i)=>Number.isFinite(v)&&Math.abs(v-metric[i])<=Math.max(Math.abs(v),Math.abs(metric[i]))*1e-9+scale*1e-12))geometryCoverage.radiusWorld=tag.radiusWorld;
    }
    geometryCoverage.vertices=mesh.geometry.attributes.position?.count||0;geometryCoverage.triangles=(mesh.geometry.index?.count??geometryCoverage.vertices)/3;
    for(const counts of [report.geometryCoverage,report.geometryCoverage[structural?'structural':furniture?'furniture':'other']]){
      counts.total++;counts[geometryCoverage.bevel]++;
      if(Number.isFinite(geometryCoverage.radiusWorld)&&geometryCoverage.radiusWorld>0){const r=geometryCoverage.radiusWorld;counts.radiusWorldCount++;counts.radiusWorldMin=counts.radiusWorldMin===null?r:Math.min(counts.radiusWorldMin,r);counts.radiusWorldMax=counts.radiusWorldMax===null?r:Math.max(counts.radiusWorldMax,r);}
    }
  }
  for(const [mat,items]of uses){
    // Shared material retains one semantic role. Authored roles outrank fallback.
    const chosen=items.find(x=>x.reason==='Core enclosure')||items.find(x=>x.reason==='authored surface')||items.find(x=>!x.reason.includes('fallback'))||items[0];
    const hadNormal=!!mat.normalMap;
    if(mat.map && mat.normalMap){
      mat.userData.surfaceRecipe={kind:chosen.kind,alignment:'Authored colour and relief use the same texture coordinates',source:'authored-pbr',baseContentSafe:false};
      report.alignedAuthoredMaterials=(report.alignedAuthoredMaterials||0)+1;
    }else if(PATTERNED.has(chosen.kind)){
      if(!coupledLibraries.has(renderer)){const coupled=createCoupledSurfaceLibrary({THREE,resolution,anisotropy:Math.min(4,renderer.capabilities.getMaxAnisotropy())});coupledLibraries.set(renderer,coupled);disposeOnExit(coupled);}
      const set=coupledLibraries.get(renderer).get(chosen.kind),baseSafe=!own(mat,'onBeforeCompile')&&!own(mat,'customProgramCacheKey');
      if(mat.map){const avg=textureMean(THREE,mat.map);mat.color.multiply(avg);}
      const mean=Array.isArray(set.albedoMeanLinear)?set.albedoMeanLinear.reduce((a,b)=>a+b,0)/3:set.albedoMeanLinear||1;
      mat.color.multiplyScalar(1/Math.max(.1,mean));mat.map=set.map;mat.normalMap=set.normalMap;mat.roughnessMap=set.roughnessMap;mat.roughness/=set.roughnessMean;mat.normalScale.set(set.normalScale,set.normalScale);
      const compile=mat.onBeforeCompile,baseKey=mat.customProgramCacheKey();worldUV(THREE,mat,{period:set.period,mode:'physical',packedNormalRoughness:true});
      if(!baseSafe){const mapping=mat.onBeforeCompile;mat.onBeforeCompile=function(shader,renderer){compile.call(this,shader,renderer);mapping.call(this,shader,renderer);};const mappingKey=mat.customProgramCacheKey();mat.customProgramCacheKey=()=>baseKey+'|'+mappingKey;}
      mat.userData.surfaceRecipe={kind:chosen.kind,alignment:'Colour, normal and roughness are generated from the same height and mask',source:'coupled-height',albedoMeanLinear:mean,baseContentSafe:baseSafe,period:[...set.period]};mat.needsUpdate=true;
      report.coupledMaterials=(report.coupledMaterials||0)+1;
    }else{
      const coreResolution=params.has('surfaceResolution')?resolution:small?128:256;const set=lib.get(chosen.kind,{microOnly:!!mat.normalMap,resolution:chosen.kind==='powder-coat'?coreResolution:resolution});attachSurfaceDetail(THREE,mat,set,{precomputedFrame:!(params.has('surfaceAudit')&&params.get('surfaceNormalPath')==='derivative'),pixelLod:!(params.has('surfaceAudit')&&params.get('surfaceLod')==='legacy')});
    }
    report.materials++;if(hadNormal)report.authoredNormalMapsPreserved++;inc(report.byPreset,chosen.kind);
    if(report.assignments.length<80)report.assignments.push({preset:chosen.kind,reason:chosen.reason,asset:context(chosen.mesh).type||chosen.mesh.name,parts:items.length});
  }
  const explicitModelReview=params.get('homeModels')==='review'&&(params.has('materialReview')||params.has('surfaceAudit'));
  report.homeSculta=applyHomeSculta({THREE,scene,roots:targets,id,search,review:homeScultaReview||explicitModelReview,bindings:homeBindings,detailState:surfaceDetailState});
  if(params.has('materialReview'))reindexSurfaceMaterials({THREE,scene,roots:targets,colors,nativeUses:allUses});
  const currentMeshes:any[]=[];for(const root of targets)root.traverse(o=>{if(o.isMesh)currentMeshes.push(o);});
  report.tangentBytes=[...new Set<any>(currentMeshes.map(mesh=>mesh.geometry))].reduce((total,g)=>total+(g.attributes.surfaceTangent?.array.byteLength||0),0);
  report.library=lib.stats();report.coupledLibrary=coupledLibraries.get(renderer)?.stats();report.coupledPackedRoughness=true;report.coreResolution=params.has('surfaceResolution')?resolution:small?128:256;report.ms=performance.now()-begin;report.oneDetailSamplePerFragment=true;report.subpixelDistanceFade=params.has('surfaceAudit')&&params.get('surfaceLod')==='legacy';report.subpixelFootprintFiltering=!report.subpixelDistanceFade;report.precomputedSurfaceFrames=!(params.has('surfaceAudit')&&params.get('surfaceNormalPath')==='derivative');report.detailUniformsPacked=true;report.sharedPresetProgram=true;
  return report;
}

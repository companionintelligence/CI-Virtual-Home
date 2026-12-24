// Approved Core enclosure refinement. Its dimensions, ports,
// placement, connectors and interaction API stay with the source factory.
import { applyCoreSculta } from './core-sculta.js';
export const CORE_HOLE_DIAMETER_SCALE=0.70;
export const CORE_POWER_RING_INTENSITY=3.2;
const completed=new WeakSet();
const coverageMaps=new WeakMap();
const powerPreviews=new WeakMap();

export type CorePowerPreview={set(power:number,pressed?:boolean):void;release():void};

/** A scoped paused preview of the native power state. The shot may still
 * apply frames (resize, inspection, seek); remember its latest requested
 * state and restore it, including button travel, when the preview ends. */
export function previewCorePower(core,authored:{power:number;pressed:boolean},valid:()=>boolean=()=>true):CorePowerPreview{
 const state=core.userData.core;
 powerPreviews.get(state)?.release();
 const native=state.setPower;
 let released=false,wanted={...authored},shown={...authored};
 const apply=value=>native.call(state,value.power,value.pressed);
 const preview:CorePowerPreview={
  set(power,pressed=false){if(released)return;shown={power,pressed};apply(shown);},
  release(){
   if(released)return;released=true;
   if(state.setPower===intercept)state.setPower=native;
   if(powerPreviews.get(state)===preview)powerPreviews.delete(state);
   apply(wanted);
  }
 };
 const intercept=(power,pressed=false)=>{
  wanted={power,pressed};
  // In particular, a Play gesture must use the authored state immediately,
  // even if the director's next frame has not run yet.
  if(!valid()){preview.release();return;}
  apply(shown);
 };
 state.setPower=intercept;powerPreviews.set(state,preview);
 return preview;
}

/** The actual front-panel control, for both the original and refined Core. */
export function corePowerParts(core){
 const body=core?.userData?.core&&core.getObjectByName('chassis');
 if(!body)return null;
 const button=body.getObjectByName('power button (recessed)')||body.children.find(o=>o.geometry?.type==='CylinderGeometry'&&Math.abs(o.geometry.parameters.radiusTop-.0056)<1e-6);
 const ring=body.getObjectByName('power status ring (flush)')||body.children.find(o=>o.geometry?.type==='RingGeometry'&&Math.abs(o.geometry.parameters.outerRadius-.0062)<1e-6);
 const bezel=body.getObjectByName('power bezel (flush)')||body.children.find(o=>o.geometry?.type==='RingGeometry'&&Math.abs(o.geometry.parameters.outerRadius-.0072)<1e-6);
 return button&&ring&&bezel?{button,ring,bezel}:null;
}

function coverageTexture(THREE,source,geometry,top,anisotropy){
 if(coverageMaps.has(source))return coverageMaps.get(source);
 const {width,height}=geometry.parameters,px=6400;
 const canvas=document.createElement('canvas');canvas.width=Math.round(width*px);canvas.height=Math.round(height*px);
 const context=canvas.getContext('2d');context.fillStyle='white';context.fillRect(0,0,canvas.width,canvas.height);
 const frame=top?{l:.014,r:.014,t:.014,b:.022}:{l:.010,r:.010,t:.010,b:.010};
 const pitch=.0032*px,oldRadius=.001*px,radius=oldRadius*CORE_HOLE_DIAMETER_SCALE;
 const fl=frame.l*px,fr=frame.r*px,ft=frame.t*px,fb=frame.b*px;
 context.fillStyle='black';let holes=0;
 // Preserve the original hole centres, pitch and border widths; shrink only
 // the hole diameter. Open area is 49% of the original field's open area.
 for(let row=0,y=ft+oldRadius;y<canvas.height-fb-oldRadius;y+=pitch*.866,row++){
  for(let x=fl+oldRadius+(row%2?pitch/2:0);x<canvas.width-fr-oldRadius;x+=pitch){
   context.beginPath();context.arc(x,y,radius,0,Math.PI*2);context.fill();holes++;
  }
 }
 const pixels=context.getImageData(0,0,canvas.width,canvas.height),data=new Uint8Array(pixels.data.length);
 for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
  const src=(y*canvas.width+x)*4,dst=((canvas.height-1-y)*canvas.width+x)*4;
  // White RGB even in fully clear pixels prevents dark mip fringes. Alpha is
  // coverage only; the material supplies the actual powder-coat colour.
  data[dst]=data[dst+1]=data[dst+2]=255;data[dst+3]=pixels.data[src];
 }
 const texture=new THREE.DataTexture(data,canvas.width,canvas.height,THREE.RGBAFormat,THREE.UnsignedByteType);
 texture.colorSpace=THREE.SRGBColorSpace;texture.flipY=false;texture.generateMipmaps=true;
 texture.anisotropy=anisotropy;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;
 texture.needsUpdate=true;
 texture.userData.corePerforation={diameterScale:CORE_HOLE_DIAMETER_SCALE,diameterMetres:.0014,pitchMetres:.0032,holeCount:holes,openAreaRatio:.49,frame};
 coverageMaps.set(source,texture);return texture;
}

function frontPanel(THREE,width,height,depth,powerHole){
 const bevel=.00025,radius=.00175,w=width-2*bevel,h=height-2*bevel;
 const shape=new THREE.Shape();
 shape.moveTo(-w/2+radius,-h/2);shape.lineTo(w/2-radius,-h/2);
 shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+radius);shape.lineTo(w/2,h/2-radius);
 shape.quadraticCurveTo(w/2,h/2,w/2-radius,h/2);shape.lineTo(-w/2+radius,h/2);
 shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-radius);shape.lineTo(-w/2,-h/2+radius);
 shape.quadraticCurveTo(-w/2,-h/2,-w/2+radius,-h/2);
 if(powerHole){
  const hole=new THREE.Path(),cy=powerHole.y-height/2;
  for(let i=0;i<96;i++){
   const angle=-i/96*Math.PI*2,x=powerHole.x+Math.cos(angle)*powerHole.radius,y=cy+Math.sin(angle)*powerHole.radius;
   if(i===0)hole.moveTo(x,y);else hole.lineTo(x,y);
  }
  hole.closePath();shape.holes.push(hole);
 }
 const thickness=depth-2*bevel;
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,curveSegments:5,steps:1});
 geometry.translate(0,0,-thickness/2);geometry.computeBoundingBox();return geometry;
}

export function refineCores(win,root=null){
 const THREE=win.__THREE,debug=win.__houseDebug?.();
 if(!THREE||!debug?.scene)return [];
 const cores=[];(root||debug.scene).traverse(o=>{if(o.userData?.core)cores.push(o);});
 const report=[];
 for(const core of cores){
  if(completed.has(core))continue;
  const state=core.userData.core,body=core.getObjectByName('chassis');if(!body)continue;
  const before=state.box(),oldSize=before.getSize(new THREE.Vector3());
  const panel=body.children.find(o=>o.isMesh&&o.geometry.type==='BoxGeometry'&&Math.abs(o.geometry.parameters.width-state.W)<1e-5&&Math.abs(o.geometry.parameters.height-state.H)<1e-5&&o.position.z>0);
  if(!panel)continue;
  const shell=panel.material,paint=new Map(),isChalk=state.finish!=='charcoal';
  const thickness=panel.geometry.parameters.depth,faceZ=panel.position.z+thickness/2;
  const button=body.children.find(o=>o.geometry?.type==='CylinderGeometry'&&Math.abs(o.geometry.parameters.radiusTop-.0056)<1e-6&&o.position.z>state.D/2);
  const bezel=body.children.find(o=>o.geometry?.type==='RingGeometry'&&Math.abs(o.geometry.parameters.outerRadius-.0072)<1e-6);
  const status=body.children.find(o=>o.geometry?.type==='RingGeometry'&&Math.abs(o.geometry.parameters.outerRadius-.0062)<1e-6);
  if(!button||!bezel||!status)continue;
  body.updateWorldMatrix(true,true);const inverseBody=body.matrixWorld.clone().invert();
  const coat=material=>{
   if(paint.has(material))return paint.get(material);
   const clone=material.clone();clone.roughness=isChalk ? 0.70 : 0.66;clone.metalness=isChalk ? 0.08 : 0.16;
   clone.envMapIntensity=.65;paint.set(material,clone);return clone;
  };
  let panels=0,meshCount=0,triangles=0,interiorMeshes=0;
  core.traverse(o=>{
   if(!o.isMesh)return;
   o.geometry.computeBoundingBox();
   const localBox=o.geometry.boundingBox.clone().applyMatrix4(inverseBody.clone().multiply(o.matrixWorld));
   const interior=localBox.min.x>=-state.W/2+.0007&&localBox.max.x<=state.W/2-.0007&&localBox.min.z>=-state.D/2+.001&&localBox.max.z<=state.D/2-.001&&localBox.min.y>=.001&&localBox.max.y<=state.H-.001;
   o.userData.coreSurface=interior?'interior':'exterior';
   o.userData.coreShadowCast=!!o.castShadow&&!interior;
   if(interior){o.castShadow=false;o.receiveShadow=false;interiorMeshes++;}
   if(o.name==='desk glow (not exported)'){o.visible=false;return;}
   if(o.material===shell){o.material=coat(o.material);o.userData.coreSurface='shell';}
   if(o.geometry.type==='PlaneGeometry'&&o.material.map?.image?.getContext){
    const material=coat(o.material),top=Math.abs(o.geometry.parameters.height-state.D)<1e-5;
    material.map=coverageTexture(THREE,o.material.map,o.geometry,top,Math.min(8,debug.renderer.capabilities.getMaxAnisotropy()));material.alphaMap=null;
    material.color.copy(shell.color);material.side=THREE.FrontSide;
    // A masked metal panel writes depth. Treating it as blended glass made
    // the house's occlusion pass skip the shell and shade its internals.
    material.transparent=false;material.alphaTest=.5;material.alphaToCoverage=true;material.depthWrite=true;material.needsUpdate=true;
    material.userData.corePerforation=material.map.userData.corePerforation;
    o.material=material;o.userData.coreSurface='shell';
    o.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:material.map,alphaTest:.5,side:THREE.FrontSide});
    o.customDistanceMaterial=new THREE.MeshDistanceMaterial({map:material.map,alphaTest:.5,side:THREE.FrontSide});
    panels++;
   }
   if(o.parent?.name==='fan rotor'){
    if(o.geometry.type==='RingGeometry'){o.visible=false;return;}
    if(o.geometry.type==='ShapeGeometry'){
     o.material=o.material.clone();o.material.color.multiplyScalar(.25);o.material.metalness=.12;o.material.roughness=.72;
    }
   }
   meshCount++;triangles+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3;
  });
  panel.geometry=frontPanel(THREE,state.W,state.H,thickness,{x:button.position.x,y:button.position.y,radius:.0075});
  button.name='power button (recessed)';bezel.name='power bezel (flush)';status.name='power status ring (flush)';
  button.userData.corePowerTarget='button';status.userData.corePowerTarget='ring';bezel.userData.corePowerTarget='outer-ring';
  button.geometry=new THREE.CylinderGeometry(.0056,.0056,.003,96);
  bezel.geometry=new THREE.RingGeometry(.0063,.0072,96);bezel.position.z=faceZ;
  status.geometry=new THREE.RingGeometry(.00575,.0061,96);status.position.z=faceZ;
  // Illuminate the existing outer annulus around the recessed cap as well
  // as the narrow status ring. Both remain flush with the front panel.
  bezel.material.emissive.copy(status.material.emissive);
  const dark=button.material.clone();dark.color.setRGB(.006,.007,.009);dark.roughness=.9;dark.metalness=0;dark.side=THREE.DoubleSide;
  const socket=new THREE.Mesh(new THREE.CylinderGeometry(.0072,.0072,.0028,96,1,true),dark);
  socket.name='power socket wall';socket.rotation.x=Math.PI/2;socket.position.set(button.position.x,button.position.y,faceZ-.0014);body.add(socket);
  const back=new THREE.Mesh(new THREE.CircleGeometry(.0072,96),dark);
  back.name='power socket back';back.position.set(button.position.x,button.position.y,faceZ-.0028);body.add(back);
  for(const o of [button,bezel,status,socket,back]){o.castShadow=false;o.userData.coreShadowCast=false;}
  for(const o of [socket,back]){o.userData.coreSurface='interior';o.receiveShadow=false;}
  const nativePower=state.setPower.bind(state);
  const capHalf=button.geometry.parameters.height/2,recess=.0006,travel=.0007;
  state.setPower=(p,pressed=false)=>{
   nativePower(Number.isFinite(p)?Math.max(0,Math.min(1,p)):0,pressed);
   button.position.z=faceZ-recess-capHalf-(pressed?travel:0);
   // Light the outer bezel and the narrow status annulus, never the cap.
   // Keep their materials (including featured-surface shader detail) and
   // assign an absolute level:
   // repeated draws, seeks and wake replays must never compound a multiplier.
   status.material.emissiveIntensity=CORE_POWER_RING_INTENSITY*state.power;
   bezel.material.emissiveIntensity=CORE_POWER_RING_INTENSITY*state.power;
  };
  state.setPower(state.power);
  const sculta=applyCoreSculta(THREE,core,panel,()=>win.__houseViewer?.control?.requestDraw());
  body.updateWorldMatrix(true,true);
  const size=state.box().getSize(new THREE.Vector3());
  completed.add(core);
  core.userData.coreAssetRevision=3;
  core.userData.corePower={faceZ,recessMetres:recess,travelMetres:travel,buttonHalfDepth:capHalf};
  report.push({finish:state.finish,pose:state.pose,revision:3,perforatedPanels:panels,holeDiameterScale:CORE_HOLE_DIAMETER_SCALE,openAreaRatio:.49,interiorMeshes,interiorShadowCasters:0,meshCount,trianglesBeforeBevel:triangles,beforeSize:oldSize.toArray(),afterSize:size.toArray(),sizeDelta:size.clone().sub(oldSize).toArray(),chassisDimensions:[state.W,state.H,state.D],buttonRecessMetres:faceZ-(button.position.z+capHalf),bezelOffsetMetres:bezel.position.z-faceZ,statusOffsetMetres:status.position.z-faceZ,power:state.power,sculta});
 }
 if(report.length){win.__houseViewer?.control?.requestDraw();win.__coreRefinementReport=[...(win.__coreRefinementReport||[]),...report];}
 return report;
}

import fs from 'node:fs';import path from 'node:path';
import {ROOT,serve,loadPlaywright,stubGoogleFonts,LAUNCH_ARGS} from '../../../scripts/portal-lib.mts';
const dir=path.join(ROOT,'reference/design/beatcard-refinements-2026-12-20');
const output=path.join(dir,'models');fs.mkdirSync(output,{recursive:true});
const srv=await serve(dir),pw=await loadPlaywright();
const browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});const rows=[];
try{
 const page=await browser.newPage({viewport:{width:1000,height:760},reducedMotion:'reduce'});await stubGoogleFonts(page,srv.origin);
 await page.goto(srv.url('option-wide.html?core=original'));
 await page.waitForFunction(()=>document.documentElement.dataset.ready==='yes'||document.documentElement.dataset.error,null,{timeout:90000});
 const error=await page.evaluate(()=>document.documentElement.dataset.error);if(error)throw Error(error);
 const frame=page.frames().find(f=>f.url().includes('room-creator'))!;
 for(const finish of ['chalk','charcoal'])for(const pose of ['prone','upright']){
  const qa=await page.evaluate(async({finish,pose})=>{
   const {refineCores}=await import('./core-refinement.js');const win=(window as any).__review.win,THREE=win.__THREE;
   const core=win.__houseCoreFactory({finish,pose});const report=refineCores(win,core)[0],state=core.userData.core;
   const button=core.getObjectByName('power button (recessed)'),bezel=core.getObjectByName('power bezel (flush)'),status=core.getObjectByName('power status ring (flush)'),body=core.getObjectByName('chassis');
   const {faceZ,buttonHalfDepth}=core.userData.corePower;
   const masks=[],casters=[];core.traverse(o=>{if(!o.isMesh)return;if(o.material?.userData.corePerforation)masks.push({alphaTest:o.material.alphaTest,depthWrite:o.material.depthWrite,transparent:o.material.transparent,scale:o.material.userData.corePerforation.diameterScale,holes:o.material.userData.corePerforation.holeCount});if(o.userData.coreSurface==='interior'&&o.castShadow)casters.push(o.name||o.uuid);});
   state.setPower(1,false);const restingRecess=faceZ-(button.position.z+buttonHalfDepth);
   state.setPower(1,true);const pressedRecess=faceZ-(button.position.z+buttonHalfDepth);
   state.setPower(0);const poweredOff=state.power===0&&status.material.emissiveIntensity===0;
   state.setPower(1,false);state.spin(.4);state.tick(.1);const fanMoves=core.getObjectByName('fan rotor').rotation.y>.4;
   const anchors=state.anchors();body.updateWorldMatrix(true,true);
   const origin=body.localToWorld(new THREE.Vector3(button.position.x,button.position.y,faceZ+.03));
   const direction=new THREE.Vector3(0,0,-1).transformDirection(body.matrixWorld);
   const ray=new THREE.Raycaster(origin,direction,0,.1);
   const hits=ray.intersectObject(body,true);const firstHit=hits.find(h=>h.object.visible&&h.object.material?.visible!==false)?.object.name;
   let rimSamplesClear=0;
   for(let i=0;i<24;i++){
    const angle=i/24*Math.PI*2,r=.00717;
    const from=body.localToWorld(new THREE.Vector3(button.position.x+Math.cos(angle)*r,button.position.y+Math.sin(angle)*r,faceZ+.03));
    ray.set(from,direction);
    const first=ray.intersectObject(body,true).find(h=>h.object.visible&&h.object.material?.visible!==false);
    if(first?.object===bezel)rimSamplesClear++;
   }
   win.__coreForExport=core;
   return {...report,masks,interiorCasters:casters,restingRecess,pressedRecess,poweredOff,poweredOn:state.power===1,fanMoves,anchorsFinite:[...anchors.inlet.toArray(),...anchors.io.toArray()].every(Number.isFinite),firstHit,rimSamplesClear,ringFlush:Math.abs(bezel.position.z-faceZ)<1e-7&&Math.abs(status.position.z-faceZ)<1e-7};
  },{finish,pose});
  if(qa.holeDiameterScale!==.7||qa.interiorCasters.length||qa.masks.length!==3||qa.masks.some(m=>m.transparent||!m.depthWrite||m.alphaTest!==.5||m.scale!==.7)||!qa.ringFlush||qa.rimSamplesClear!==24||Math.abs(qa.restingRecess-.0006)>1e-7||Math.abs(qa.pressedRecess-.0013)>1e-7||qa.firstHit!=='power button (recessed)'||!qa.poweredOff||!qa.poweredOn||!qa.fanMoves||!qa.anchorsFinite)throw Error('Core asset check failed: '+JSON.stringify(qa));
  const b64=await frame.evaluate(async()=>{
   const {GLTFExporter}=await import('./assets/vendor/three/exporters/GLTFExporter.js');
   const buffer=await new GLTFExporter().parseAsync((window as any).__coreForExport,{binary:true,onlyVisible:true});
   const bytes=new Uint8Array(buffer as ArrayBuffer);let text='';for(let i=0;i<bytes.length;i+=32768)text+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(text);
  });
  const filename=`core-${finish}-${pose}.glb`;fs.writeFileSync(path.join(output,filename),Buffer.from(b64,'base64'));
  rows.push({...qa,filename,bytes:fs.statSync(path.join(output,filename)).size});
  console.log(finish,pose,JSON.stringify({holeScale:qa.holeDiameterScale,interiorCasters:qa.interiorCasters.length,recess:qa.restingRecess,pressedRecess:qa.pressedRecess,ringFlush:qa.ringFlush,firstHit:qa.firstHit,bytes:rows.at(-1).bytes}));
 }
 fs.writeFileSync(path.join(dir,'core-asset-audit-v2.json'),JSON.stringify({revision:2,holeDiameterScale:.7,viewsUnchanged:true,variants:rows},null,2)+'\n');
}finally{await browser.close();await srv.close();}

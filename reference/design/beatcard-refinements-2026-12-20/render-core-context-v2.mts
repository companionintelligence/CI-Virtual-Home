import path from 'node:path';import fs from 'node:fs';
import {ROOT,serve,loadPlaywright,stubGoogleFonts,LAUNCH_ARGS} from '../../../scripts/portal-lib.mts';
const dir=path.join(ROOT,'reference/design/beatcard-refinements-2026-12-20');
const srv=await serve(dir),pw=await loadPlaywright(),browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});
const rows=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2,reducedMotion:'reduce'});await stubGoogleFonts(page,srv.origin);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(srv.url('option-wide.html?core=refined'));
 await page.waitForFunction(()=>document.documentElement.dataset.ready==='yes'||document.documentElement.dataset.error,null,{timeout:90000});
 const failure=await page.evaluate(()=>document.documentElement.dataset.error);if(failure)throw Error(failure);
 for(const [mode,width,height] of [['desktop',1440,900],['mobile',390,844]] as const){
  await page.setViewportSize({width,height});await page.waitForTimeout(200);await page.evaluate(async()=>{await (window as any).__review.goBeat(5)});
  const data=await page.evaluate(()=>{
   const win=(window as any).__review.win,THREE=win.__THREE,{scene,camera}=win.__houseDebug(),core=scene.getObjectByName('Companion Core (Hero)');
   const box=core.userData.core.box(),points=[];
   for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])points.push(new THREE.Vector3(x,y,z).project(camera));
   const margin=20,x=Math.max(0,Math.floor((Math.min(...points.map(p=>p.x))+1)/2*win.innerWidth-margin)),y=Math.max(0,Math.floor((1-Math.max(...points.map(p=>p.y)))/2*win.innerHeight-margin));
   const right=(Math.max(...points.map(p=>p.x))+1)/2*win.innerWidth+margin,bottom=(1-Math.min(...points.map(p=>p.y)))/2*win.innerHeight+margin;
   return {revision:core.userData.coreAssetRevision,clip:{x,y,width:Math.min(win.innerWidth-x,Math.ceil(right-x)),height:Math.min(win.innerHeight-y,Math.ceil(bottom-y))},asset:win.__coreRefinementReport.at(-1)};
  });
  if(data.revision!==2||data.clip.width<1||data.clip.height<1)throw Error(JSON.stringify(data));
  await page.screenshot({path:path.join(dir,'renders',`core-v2-context-${mode}.png`),clip:data.clip});rows.push({mode,...data});
 }
 if(errors.length)throw Error(errors.join('\n'));
 fs.writeFileSync(path.join(dir,'core-context-audit-v2.json'),JSON.stringify(rows,null,2)+'\n');console.log('Captured Core-only desktop/mobile crops through the unchanged home renderer.');
}finally{await browser.close();await srv.close();}

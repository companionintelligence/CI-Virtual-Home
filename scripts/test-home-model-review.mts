// Isolated browser contexts only. Intercepts feedback writes; user notes stay intact.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {ROOT,parseArgs,loadPlaywright,LAUNCH_ARGS,stubGoogleFonts} from './portal-lib.mts';
const args=parseArgs(process.argv.slice(2)),origin=String(args.origin||'http://127.0.0.1:8942'),out=path.resolve(args.out||'/tmp/ci-home-models-fix-20261222/ui');
assert(out.startsWith('/tmp/ci-home-models-'));assert.equal(process.env.PORTAL_GL,'default');fs.mkdirSync(out,{recursive:true});
const homes=['lakecabin','mesamariposa','aurora','seraphine','studio-loft'],report:any={status:'running',profiles:[],failures:[],errors:[]};
const manifest=JSON.parse(fs.readFileSync(path.join(ROOT,'assets/models/home-sculta/manifest.json'),'utf8'));
const pw=await loadPlaywright(),browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});
const save=()=>fs.writeFileSync(path.join(out,'audit.json'),JSON.stringify(report,null,2)+'\n');
try{
 for(const profile of [{id:'desktop',width:1440,height:1000,dpr:1},{id:'mobile',width:390,height:844,dpr:2}]){
  const context=await browser.newContext({viewport:{width:profile.width,height:profile.height},deviceScaleFactor:profile.dpr,isMobile:profile.id==='mobile',hasTouch:profile.id==='mobile'});
  const row:any={...profile,homes:[],plans:null};report.profiles.push(row);
  try{
   await context.route('**/__material_review',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(route.request().method()==='POST'?{saved:true,savedAt:new Date().toISOString()}:{})}));
   const page=await context.newPage();page.setDefaultTimeout(90000);await stubGoogleFonts(page,origin);
   page.on('pageerror',(e:any)=>report.errors.push({profile:profile.id,error:e.message}));
   await page.goto(origin+'/reference/design/featured-surfaces-2026-12-20/materials.html?home=lakecabin#materials',{waitUntil:'domcontentloaded'});
   for(const home of homes){
    if(home!=='lakecabin')await page.selectOption('#home-select',home);
    await page.waitForFunction((home:string)=>{const f=document.querySelector<HTMLIFrameElement>('#home-frame'),w=f?.contentWindow as any;return document.querySelector<HTMLSelectElement>('#home-select')?.value===home&&w?.__houseMaterialReview?.ready&&w.__houseDebug().house.id===home&&document.querySelector<HTMLElement>('#viewer-overlay')?.hidden;},home,{timeout:120000});
    const material=await page.evaluate(()=>{
     const w=(document.querySelector<HTMLIFrameElement>('#home-frame')!.contentWindow as any),api=w.__houseMaterialReview,items=api.inventory();
     const entry=items.find((x:any)=>x.assets.includes('trestle-table')&&x.supports.textureScale&&x.supports.rotation)||items.find((x:any)=>x.preset.startsWith('wood-')&&x.supports.textureScale&&x.supports.rotation);
     if(!entry)throw new Error('No matched wood material');
     const r=w.__houseSurfaceReport.homeSculta;if(r.errors.length)throw new Error(JSON.stringify(r.errors));
     return {id:entry.id,controls:entry.controls,assets:entry.assets,normalSource:entry.normalSource,aligned:entry.aligned,replaced:r.replaced.length};
    });
    assert.equal(material.replaced,manifest.models.reduce((n:any,m:any)=>n+(m.instances[home]?.length||0),0));assert(material.aligned);assert.notEqual(material.normalSource,'none');
    await page.locator(`[data-material-id="${material.id}"]`).click();
    await page.waitForFunction((id:string)=>document.querySelector('.material-row[aria-current="true"]')?.getAttribute('data-material-id')===id&&document.querySelector('#texture-previews')?.getAttribute('aria-busy')==='false',material.id);
    for(const [id,value]of [['texture-scale',1.25],['texture-rotation',17]])await page.locator('#'+id).evaluate((e:HTMLInputElement,value:any)=>{e.value=String(value);e.dispatchEvent(new Event('input',{bubbles:true}));},value);
    await page.waitForFunction((id:string)=>{const w=document.querySelector<HTMLIFrameElement>('#home-frame')!.contentWindow as any,m=w.__houseMaterialReview.inventory().find((m:any)=>m.id===id);return m.controls.textureScale===1.25&&m.controls.rotation===17;},material.id);
    const live=await page.evaluate((id:string)=>{
     const w=document.querySelector<HTMLIFrameElement>('#home-frame')!.contentWindow as any,scene=w.__houseDebug().scene,seen=new Set<any>(),meshes:any[]=[];
     scene.traverse((o:any)=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.userData.materialReviewKey===id){seen.add(m);meshes.push({asset:o.userData.homeSculta?.artifact||null,uv:!!o.geometry.attributes.surfaceUv,normal:!!o.geometry.attributes.normal});}});
     return {materials:seen.size,meshes,allCoupled:[...seen].every(m=>m.normalMap&&m.map?m.userData.worldUV?.mode==='physical':true),entry:w.__houseMaterialReview.inventory().find((m:any)=>m.id===id)};
    },material.id);
    assert(live.materials>0&&live.meshes.length>0);assert(live.allCoupled);assert(live.meshes.every((m:any)=>m.normal));
    await page.locator('#focus-material').click();await page.locator('#reset-material').click();
    await page.waitForFunction((id:string)=>{const w=document.querySelector<HTMLIFrameElement>('#home-frame')!.contentWindow as any,m=w.__houseMaterialReview.inventory().find((m:any)=>m.id===id);return m.controls.textureScale===m.defaults.textureScale&&m.controls.rotation===m.defaults.rotation;},material.id);
    // Reset is intentionally saved through a debounced queue. Compare storage
    // only after that user action is persisted, not while its old value waits.
    await page.waitForFunction(({home,id}:any)=>{const s=JSON.parse(localStorage.getItem('ci.featured-home-material-review.v1')||'{}'),m=s.homes?.[home]?.materials?.[id];return m?.controls?.textureScale===1&&m?.controls?.rotation===0;},{home,id:material.id});
    const width=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));assert(width.scroll<=width.width+1,'Review fits viewport');
    if(home==='lakecabin')await page.screenshot({path:path.join(out,profile.id+'-materials.png'),fullPage:true});
    await page.locator('#models-pane-button').click();await page.waitForFunction(()=>document.querySelector('#model-manifest-state')?.textContent?.includes('11 source types'),null,{timeout:120000});
    await page.locator('#refresh-model-manifest').click();await page.waitForFunction(()=>!document.querySelector<HTMLButtonElement>('#model-after')?.disabled);
    const textureBefore=await page.evaluate(()=>localStorage.getItem('ci.featured-home-material-review.v1'));
    await page.locator('#model-after').click();
    await page.waitForFunction((home:string)=>{const w=document.querySelector<HTMLIFrameElement>('#home-frame')?.contentWindow as any;return w?.__homeModelStudy?.metrics().home===home&&w.__homeModelStudy.metrics().version==='sculta';},home,{timeout:120000});
    await page.locator('#model-comment').fill('Temporary isolated QA note');await page.locator('#save-model-review').click();
    const storage=await page.evaluate(()=>({models:localStorage.getItem('ci.home-model-review.v1'),textures:localStorage.getItem('ci.featured-home-material-review.v1')}));assert(storage.models?.includes('Temporary isolated QA note'));
    const semantic=(s:string)=>{const x=JSON.parse(s||'{}');return Object.fromEntries(Object.entries<any>(x.homes||{}).map(([h,v])=>[h,Object.fromEntries(Object.entries<any>(v.materials||{}).map(([id,m])=>[id,{controls:m.controls,comment:m.comment,status:m.status}]))]));};
    assert.deepEqual(semantic(storage.textures),semantic(textureBefore),'Model notes do not alter texture controls/comments');
    if(home==='lakecabin')await page.screenshot({path:path.join(out,profile.id+'-models.png'),fullPage:true});
    row.homes.push({home,material,live,modelBeforeAfterWorks:true,notesIsolated:true,viewportFits:true});save();
    await page.locator('#materials-pane-button').click();
   }
   await page.goto(origin+'/reference/design/featured-layout-review-2026-12-22/index.html',{waitUntil:'domcontentloaded'});
   const loaded=[];
   for(const home of homes){await page.selectOption('#home',home);await page.waitForFunction(()=>{const im=document.querySelector<HTMLImageElement>('#plan');return im?.complete&&im.naturalWidth>0;});loaded.push({home,levels:await page.locator('#level option').count(),rooms:await page.locator('#room option').count()});}
   const width=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:innerWidth}));assert(width.scroll<=width.width+1,'Plans fit viewport');
   await page.selectOption('#home','lakecabin');await page.screenshot({path:path.join(out,profile.id+'-plans.png'),fullPage:true});row.plans={loaded,viewportFits:true};
  }catch(e:any){report.failures.push({profile:profile.id,error:e.stack||String(e)});console.error(e);}finally{await context.close();save();}
 }
 report.status=report.failures.length||report.errors.length?'failed':'passed';save();
}finally{await browser.close();save();}
console.log(JSON.stringify({status:report.status,profiles:report.profiles.map((r:any)=>({id:r.id,homes:r.homes.length,plans:r.plans})),failures:report.failures,errors:report.errors,out}));process.exitCode=report.status==='passed'?0:1;

import fs from 'node:fs';import path from 'node:path';
import {ROOT,serve,loadPlaywright,stubGoogleFonts,LAUNCH_ARGS} from '../../../scripts/portal-lib.mts';
const dir=path.join(ROOT,'reference/design/beatcard-refinements-2026-12-20');const srv=await serve(dir);const pw=await loadPlaywright();const browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});
const results=[];
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});await stubGoogleFonts(page,srv.origin);
 for(const variant of ['compact','wide','inline']){
  await page.goto(srv.url(`option-${variant}.html?beat=living-model`));await page.waitForFunction(()=>document.documentElement.dataset.ready==='yes',null,{timeout:90000});
  const frame=page.frames().find(f=>f.url().includes('room-creator'))!;
  for(const [mode,width,height] of [['desktop',1440,900],['mobile',390,844]] as const){
   await page.setViewportSize({width,height});await page.waitForTimeout(250);await page.evaluate(async()=>{await (window as any).__review.goBeat(9);(window as any).__review.doc.activeElement?.blur()});
   const data=await page.evaluate(()=>{const{doc}= (window as any).__review;const card=doc.querySelector('.st-card');const w=doc.defaultView;const rect=card.getBoundingClientRect();return{beat:card.dataset.beat,comparison:card.querySelector('.st-compare')?.textContent,comparisonUrl:card.querySelector('.st-compare')?.href,appHref:card.querySelector('.review-app')?.href,price:card.querySelector('.st-hub-details summary')?.textContent,overflow:doc.documentElement.scrollWidth>w.innerWidth,card:{x:rect.x,y:rect.y,w:rect.width,h:rect.height}};});
   if(data.beat!=='living-model'||!data.comparison?.includes('MagicaVoxel')||data.appHref!=='https://hub.ci.computer/store/blockbench'||data.overflow)throw Error(JSON.stringify(data));
   await page.screenshot({path:path.join(dir,'renders',`${variant}-${mode}-app-comparison.png`)});results.push({variant,mode,...data});
  }
 }
 await page.setViewportSize({width:1440,height:900});await page.goto(srv.url('option-compact.html'));await page.waitForFunction(()=>document.documentElement.dataset.ready==='yes',null,{timeout:90000});
 const frame=page.frames().find(f=>f.url().includes('room-creator'))!;
 await frame.locator('.st-btn-chapters').click();if(!await frame.locator('.st-chapters').isVisible())throw Error('Chapters failed');await frame.getByRole('button',{name:'Close chapters',exact:true}).click();
 await frame.locator('[data-act="play"]').click();await page.waitForFunction(()=> (window as any).__review.doc.querySelector('.vh').dataset.playing==='1');await frame.locator('[data-act="play"]').click();
 await frame.locator('.st-look').click();await page.waitForFunction(()=>!(window as any).__review.doc.querySelector('.vh-flybar').inert);await frame.locator('[data-act="exit-fly"]').click();await page.waitForFunction(()=>(window as any).__review.doc.querySelector('.vh-flybar').inert);
 const advanced=await page.evaluate(()=>{const{doc}= (window as any).__review;return{chaptersClosed:!doc.querySelector('.st-chapters').getClientRects().length,playing:doc.querySelector('.vh').dataset.playing,freeCameraExited:doc.querySelector('.vh-flybar').inert,sharePresent:!!doc.querySelector('[data-act="share"]'),fullscreenPresent:!!doc.querySelector('[data-act="fullscreen"]'),helpPresent:!!doc.querySelector('[data-act="help"]'),seekPresent:!!doc.querySelector('.vh-scrub input')};});
 if(!advanced.freeCameraExited||!advanced.sharePresent||!advanced.fullscreenPresent||!advanced.helpPresent||!advanced.seekPresent)throw Error(JSON.stringify(advanced));
 for(const [width,height] of [[360,740],[844,390]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(250);await page.evaluate(async()=>{await (window as any).__review.goBeat(5)});
  const data=await page.evaluate(()=>{const{doc}= (window as any).__review;const w=doc.defaultView;const r=doc.querySelector('.st-card').getBoundingClientRect();return{vw:w.innerWidth,vh:w.innerHeight,x:r.x,y:r.y,w:r.width,h:r.height,overflow:doc.documentElement.scrollWidth>w.innerWidth};});
  if(data.overflow||data.x<0||data.y<0||data.x+data.w>width+1||data.y+data.h>height+1)throw Error(JSON.stringify(data));results.push({smallViewport:true,...data});
 }
 fs.writeFileSync(path.join(dir,'controls-audit.json'),JSON.stringify({scenarios:results,advanced},null,2)+'\n');console.log(JSON.stringify({appComparisonViews:6,advanced,smallViewports:2}));
}finally{await browser.close();await srv.close();}

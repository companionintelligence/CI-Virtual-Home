import fs from 'node:fs';
import path from 'node:path';
import {ROOT,serve,loadPlaywright} from '../../../scripts/portal-lib.mts';
const dir=path.join(ROOT,'reference/design/beatcard-options-2026-12-19');
const srv=await serve(dir);const pw=await loadPlaywright();
const browser=await pw.chromium.launch({headless:true,args:['--no-sandbox']});
const results=[];
try {
 const page=await browser.newPage({viewport:{width:1360,height:844},deviceScaleFactor:2,reducedMotion:'reduce'});
 for(const n of [1,2,3]){
  await page.setViewportSize({width:1360,height:844});
  await page.goto(srv.url(`comparison-${n}.html`),{waitUntil:'networkidle'});
  for(const frame of page.frames())await frame.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:path.join(dir,'renders',`option-${n}-comparison.png`),fullPage:true});
 }
 for(const option of ['floating','split','dock'])for(const [mode,width,height] of [['small-mobile',360,740],['landscape',844,390]] as const){
  await page.setViewportSize({width,height});await page.goto(srv.url(`option-${option}.html`),{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  const state=await page.evaluate(()=>{const b=document.querySelector('.beat')!;const r=b.getBoundingClientRect();return {height:innerHeight,stage:document.querySelector('.stage')!.getBoundingClientRect().height,overflowX:document.documentElement.scrollWidth>innerWidth,overflowY:document.documentElement.scrollHeight>innerHeight,card:{x:r.x,y:r.y,w:r.width,h:r.height},scrolls:b.scrollHeight>b.clientHeight};});
  if(state.overflowX||state.overflowY||Math.abs(state.stage-height)>.5||state.card.x<-.5||state.card.y<-.5||state.card.x+state.card.w>width+.5||state.card.y+state.card.h>height+.5)throw Error(JSON.stringify({option,mode,...state}));
  await page.locator('[data-more]').click();if(!await page.locator('.more-content').isVisible())throw Error('More failed');
  await page.locator('.more-content summary').click();if(!await page.locator('.privacy-copy').isVisible())throw Error('Privacy disclosure failed');
  results.push({option,mode,...state,moreAndPrivacyOpen:true});
 }
 await page.setViewportSize({width:1440,height:900});await page.goto(srv.url('option-floating.html'));await page.locator('[data-fullscreen]').click();
 const fullscreen=await page.evaluate(()=>!!document.fullscreenElement);if(fullscreen)await page.evaluate(()=>document.exitFullscreen());
 fs.writeFileSync(path.join(dir,'responsive-audit.json'),JSON.stringify({cases:results,fullscreenBrowserApi:fullscreen},null,2)+'\n');
 console.log(JSON.stringify({responsiveCases:results.length,fullscreen,comparisonBoards:3}));
} finally {await browser.close();await srv.close();}

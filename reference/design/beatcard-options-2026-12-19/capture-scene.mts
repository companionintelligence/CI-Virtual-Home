import fs from 'node:fs';
import path from 'node:path';
import {ROOT,serve,stubGoogleFonts,loadPlaywright,LAUNCH_ARGS} from '../../../scripts/portal-lib.mts';
const dir=path.join(ROOT,'reference/design/beatcard-options-2026-12-19');
const srv=await serve(path.join(ROOT,'dist'));
const pw=await loadPlaywright();
const browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});
const data=JSON.parse(fs.readFileSync(path.join(dir,'story.json'),'utf8'));
try {
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
 await stubGoogleFonts(page,srv.origin);
 await page.goto(srv.url('room-creator?mode=view&house=walkup-duplex&family=rademaker'),{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.documentElement.dataset.viewer==='ready'&&!!(window as any).__houseStory,null,{timeout:90000});
 await page.evaluate(()=>document.fonts.ready);
 await page.locator('.st-start .st-actions .st-btn').last().click();
 await page.addStyleTag({content:'.vh,.st {visibility:hidden!important}'});
 const results=[];
 for (const [mode,width,height] of [['desktop',1440,900],['mobile',390,844]] as const){
  await page.setViewportSize({width,height});
  await page.waitForTimeout(300);
  await page.evaluate(async(i:number)=>{await (window as any).__houseStory.setMore(false);await (window as any).__houseStory.measure(i);},data.beatIndex);
  const canvas=page.locator('canvas').filter({visible:true}).first();
  const info=await canvas.evaluate((c:HTMLCanvasElement)=>({width:c.width,height:c.height,rect:c.getBoundingClientRect().toJSON(),parent:c.parentElement?.tagName,insideChrome:!!c.closest('.vh')}));
  // Only the rendered scene canvas is captured; DOM controls and captions are separate layers.
  await canvas.screenshot({path:path.join(dir,'assets',`scene-${mode}.png`),timeout:15000});
  results.push({mode,width,height,beat:data.beat.id,canvas:info,file:`assets/scene-${mode}.png`});
 }
 fs.writeFileSync(path.join(dir,'scene-captures.json'),JSON.stringify(results,null,2)+'\n');
 console.log(JSON.stringify(results));
} finally {await browser.close();await srv.close();}

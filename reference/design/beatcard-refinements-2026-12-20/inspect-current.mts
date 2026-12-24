import fs from 'node:fs';import path from 'node:path';
import {ROOT,serve,loadPlaywright,stubGoogleFonts,LAUNCH_ARGS} from '../../../scripts/portal-lib.mts';
const dir=path.join(ROOT,'reference/design/beatcard-refinements-2026-12-20');
const srv=await serve(path.join(ROOT,'dist'));const pw=await loadPlaywright();
const browser=await pw.chromium.launch({headless:true,args:LAUNCH_ARGS});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});await stubGoogleFonts(page,srv.origin);
 await page.goto(srv.url('room-creator.html?mode=view&house=walkup-duplex&family=rademaker'));
 await page.waitForFunction(()=>document.documentElement.dataset.viewer==='ready'&&!!(window as any).__houseStory,null,{timeout:90000});
 await page.locator('.st-start .st-actions .st-btn').last().click();await page.evaluate(async()=>{await (window as any).__houseStory.measure(5)});
 const data=await page.evaluate(()=>({
  controls:[...document.querySelectorAll('.vh button,.vh a,.st button,.st a')].filter((e:any)=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>({tag:e.tagName,cls:e.className,text:e.textContent,aria:e.getAttribute('aria-label'),title:e.getAttribute('title'),action:e.getAttribute('data-act'),href:e.getAttribute('href')})),
  card:document.querySelector('.st-card')?.outerHTML,
  header:document.querySelector('.vh-top')?.outerHTML,
  dock:document.querySelector('.vh-dock')?.outerHTML,
  root:document.querySelector('.vh')?.outerHTML.slice(0,1200),
  api:Object.keys((window as any).__houseStory),
 }));fs.writeFileSync(path.join(dir,'original-ui.json'),JSON.stringify(data,null,2)+'\n');console.log(JSON.stringify({controls:data.controls,api:data.api}));
}finally{await browser.close();await srv.close();}

import fs from 'node:fs';import path from 'node:path';
import {ROOT,serve,loadPlaywright} from '../../../scripts/portal-lib.mts';
const dir=path.join(ROOT,'reference/design/beatcard-refinements-2026-12-20');const srv=await serve(dir);const pw=await loadPlaywright();const browser=await pw.chromium.launch({headless:true,args:['--no-sandbox']});
try{const page=await browser.newPage({viewport:{width:1360,height:844},deviceScaleFactor:2});for(const n of [1,2,3]){await page.goto(srv.url(`comparison-${n}.html`),{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:path.join(dir,'renders',`option-${n}-comparison.png`),fullPage:true});}console.log('Rendered three desktop/mobile comparison boards.');}finally{await browser.close();await srv.close();}

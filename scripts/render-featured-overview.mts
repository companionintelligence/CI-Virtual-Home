// Contact sheet made by laying out actual QA captures, without cropping them.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, serve, loadPlaywright, LAUNCH_ARGS } from './portal-lib.mts';
const out=path.join(ROOT,'reference/design/featured-surfaces-2026-12-20');
const audit=JSON.parse(fs.readFileSync(path.join(out,'render-audit.json'),'utf8'));
if(audit.status!=='passed')throw new Error('A passed complete render audit is required');
const names={lakecabin:'Lake Cabin',aurora:'Aurora',seraphine:'Winthrop','studio-loft':'Warehouse Loft',mesamariposa:'Villa Mesa Mariposa'};
const rows=Object.entries(names).map(([id,label])=>{
 const images=['desktop','mobile'].map(profile=>{
  const c=audit.cases.find(c=>c.house===id&&c.profile===profile)?.captures.find(c=>c.version==='after'&&c.shot==='core-orbit');
  if(!c||!/^renders\/[a-z0-9/-]+\.png$/.test(c.filename))throw new Error('Missing or invalid actual capture '+id+'/'+profile);
  return `<figure><figcaption>${profile==='desktop'?'Desktop':'Mobile emulation'}</figcaption><img src="../${c.filename}" width="${c.dimensions.width}" height="${c.dimensions.height}" alt="${label}, ${profile}, actual render"></figure>`;
 });
 return `<section><h2>${label}</h2><div class="pair">${images.join('')}</div></section>`;
});
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Featured-home furniture finish</title><link rel="stylesheet" href="../canon/tokens.css"><style>@font-face{font-family:Manrope;src:url('../assets/manrope.woff2');font-weight:200 800}*{box-sizing:border-box}body{margin:0;padding:24px;width:1440px;background:var(--background);color:var(--foreground);font:14px/1.45 Manrope,sans-serif}h1{font-size:32px;line-height:1.2;margin:0 0 8px}h2{font-size:20px;line-height:1.3;margin:20px 0 8px}p{margin:0 0 16px}.pair{display:grid;grid-template-columns:3.5fr 1fr;gap:16px}figure{margin:0;min-width:0}figcaption{margin-bottom:6px}img{display:block;width:100%;height:auto;border:1px solid var(--hairline)}</style><h1>Five homes · completed furniture finish</h1><p>Actual Core/furniture captures. Mobile: 390 × 844, DPR 2, host-GPU emulation. Full measurements and before/after pairs are in the review gallery.</p>${rows.join('')}</html>`;
fs.writeFileSync(path.join(out,'renders/overview.html'),html);
const server=await serve(ROOT),{chromium}=await loadPlaywright();let browser;
try{
 browser=await chromium.launch({args:LAUNCH_ARGS});const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
 await page.goto(server.url('reference/design/featured-surfaces-2026-12-20/renders/overview.html'));
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images).map(i=>i.decode()));});
 await page.screenshot({path:path.join(out,'renders/featured-desktop-mobile-overview.png'),fullPage:true,animations:'disabled'});
 console.log('Saved overview from all ten actual scene captures.');
}finally{await browser?.close();await server.close();}

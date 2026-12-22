// CPU-only, inspectable previews of the exact seamless generator fields.
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {SURFACE_PRESETS,surfacePixels} from '../assets/surface-noise.ts';
const out=path.resolve('reference/design/featured-surfaces-2026-12-20/swatches');fs.mkdirSync(out,{recursive:true});const rows=[];
function png(name:string,bytes:Uint8Array,size:number){execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-threads','1','-f','rawvideo','-pixel_format','rgba','-video_size',`${size}x${size}`,'-i','pipe:0','-frames:v','1','-threads','1',path.join(out,name)],{input:bytes,stdio:['pipe','ignore','pipe']});}
for(const [kind,p]of Object.entries(SURFACE_PRESETS)){
 const pixels=surfacePixels(kind,{resolution:256}),normal=pixels.normal.slice(),height=new Uint8Array(256*256*4),mask=height.slice(),rough=height.slice();let lo=Infinity,hi=-Infinity;for(const h of pixels.heights){lo=Math.min(lo,h);hi=Math.max(hi,h);}
 for(let i=0;i<256*256;i++){normal[i*4+3]=255;for(const [a,v]of [[height,Math.round((pixels.heights[i]-lo)/Math.max(hi-lo,1e-20)*255)],[mask,Math.round(pixels.mask[i]*255)],[rough,pixels.roughness[i*2+1]]] as const){a[i*4]=a[i*4+1]=a[i*4+2]=v;a[i*4+3]=255;}}
 for(const [suffix,bytes]of [['normal',normal],['height',height],['mask',mask],['roughness',rough]] as const)png(`${kind}-${suffix}.png`,bytes,256);
 rows.push({kind,parameters:p,normal:`swatches/${kind}-normal.png`,height:`swatches/${kind}-height.png`,mask:`swatches/${kind}-mask.png`,roughness:`swatches/${kind}-roughness.png`,heightDisplayRangeMicrons:[lo*1e6,hi*1e6]});
}
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({note:'These are generator fields, not albedo. Normal previews have opaque alpha; live normal alpha packs roughness. Height is contrast-normalized for inspection. Images repeat 2×2 in the review.',presets:rows},null,2)+'\n');console.log(`Wrote ${rows.length} normal/height/mask/roughness sets.`);

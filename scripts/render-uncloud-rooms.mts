// Build reusable moving 9:16 shots from the live homes. Use --proof to look at every tour stop first.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { LAUNCH_ARGS, loadPlaywright, ROOT, serve, stubGoogleFonts } from './portal-lib.mts';
import { beatRestFrame } from '../assets/story/track.js';
import { showcase } from '../assets/showcase.ts';

const {values:args}=parseArgs({options:{
  out:{type:'string'},house:{type:'string'},proof:{type:'boolean'},shots:{type:'string'},
}});
if (!args.out) throw Error('Use --out directory');
const out=path.resolve(args.out);
const pw=await loadPlaywright();
const site=await serve(ROOT);

// This function runs in Chromium. A camera samples one continuous arc in world space per shot.
async function prepare({id,res}: {id:string,res:string}) {
  const w=window as any,T=w.__THREE, {house,presets,scene,renderer}=w.__houseDebug(),hero=house.anchors.hero;
  const v=(...n:number[])=>new T.Vector3(...n);
  const fill=new T.DirectionalLight(0xfff5e4,.54), edge=new T.DirectionalLight(0xd1eaff,0);
  scene.add(fill,fill.target,edge,edge.target);
  let view={eye:v(0,1,3),target:v(0,1,0),fov:56};
  const key='house:'+id+':series', duration=4.5;
  presets[key]={type:'series',name:'Uncloud',duration,closed:false,dressing:{walls:'up',roof:'on'},
    eyePoints:[view.eye,v(1,1,3),v(2,1,3)],targetPoints:[view.target,v(1,1,0),v(2,1,0)],
    frameAt:(s:number)=>({s,...view})};
  const settings={shot:'series',aspect:'9:16',fps:12,res};
  const info=w.__houseRenderBegin(settings);
  const api={THREE:T,scene,camera:w.__houseDebug().camera,canvas:null};
  const body=document.createElement('div'),ctx={api,body,house,signal:new AbortController().signal,draw(){},status(){}};
  const mod=(n:string)=>import('./assets/story/demo-'+n+'.js');
  let movie:any,vinyl:any;
  if(id==='studio-loft'){const m=await mod('loft');m.loftProp(ctx);m.loft(ctx);}
  if(id==='aurora')movie=(await mod('aurora')).aurora(ctx);
  if(id==='lakecabin')(await mod('lake')).lakeProp(ctx);
  if(id==='mesamariposa'||id==='studio-loft')vinyl=(await mod('vinyl')).mountRecord(ctx);
  const pad=document.createElement('canvas');pad.width=pad.height=128;
  const painter=pad.getContext('2d')!,shadow=painter.createRadialGradient(64,64,0,64,64,64);
  shadow.addColorStop(0,'#240f06ac');shadow.addColorStop(.58,'#240f0664');shadow.addColorStop(1,'#240f0600');
  painter.fillStyle=shadow;painter.fillRect(0,0,128,128);
  const contact=new T.Mesh(new T.PlaneGeometry(.345,.30),new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true,depthWrite:false}));
  contact.position.set(hero.x,hero.surfaceTop+.001,hero.z);contact.rotation.x=-Math.PI/2;
  scene.add(contact);
  // An additive spot under the front panel can read as a gap on polished desks.
  const glow=hero.device.getObjectByName('desk glow (not exported)');
  if(glow)glow.visible=false;
  await w.__houseComposerWarm(settings);
  // Geometry, sun direction and room lighting remain static during these short dollies.
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  w.__plate=(shot:any,i:number,n:number)=>{
    const t=i/(n-1),u=t*.68+.32*t*t*(3-2*t),d=shot.reverse?1-u:u;
    movie?.pose?.(shot.key==='living-scene'?Math.max(0,Math.min(1,(t-.15)*2)):0);
    vinyl?.spin(t*4.5);
    // The proof stand only exists at the interactive poster stop. Other
    // beats, including the reverse view from behind it, use the base loft.
    if(id==='studio-loft')scene.getObjectByName('loft-print-easel').visible=shot.key==='loft-wall';
    if(shot.key==='loft-wall') (body.querySelectorAll('.ci-demo-loft button')[Math.min(2,Math.floor(t*3))] as HTMLButtonElement)?.click();
    const product=shot.key==='core';
    let eye,target,fov;
    if(product) {
      const [fx,fz]=hero.fwd,front=v(fx,0,fz),side=v(fz,0,-fx);
      const box=v(hero.x,(hero.coreBox[1]+hero.coreBox[4])*.5,hero.z);
      eye=box.clone().addScaledVector(front,.79-.117*u).addScaledVector(side,.22-.135*u);
      eye.y+=.286-.111*u; target=box.add(v(0,-.033,0));fov=50;
    } else if(shot.key==='records-trim'||shot.key==='platform-records') {
      const turntable=house.anchors.placed.find((o:any)=>o.userData.itemType==='record-player');
      const at=(x:number,y:number,z:number)=>turntable.localToWorld(v(x,y,z));
      eye=shot.key==='platform-records'?at(-.1-.23*u,.87+.12*u,.56+.11*u):at(-.33+.39*u,.98-.13*u,.58-.11*u);
      target=at(.015,-.187,.06);fov=56;
    } else {
      const dest=v(...shot.focus);
      eye=v(...shot.eye);
      const ray=dest.clone().sub(eye),dist=ray.length(),across=v(ray.z,0,-ray.x).normalize();
      eye.addScaledVector(ray,shot.inset+d*shot.push);
      eye.addScaledVector(across,(d-.5)*Math.min(.35,dist*.095));
      fov=shot.fov;
      target=dest.clone();
      target.y-=Math.tan(fov*Math.PI/360)*eye.distanceTo(dest)*.13;
    }
    view={eye,target,fov};
    fill.position.copy(eye).add(v(0,.35,0)); fill.target.position.copy(target);
    fill.intensity=product?.68:shot.light??.55; edge.intensity=0;
    if(product && id==='aurora'){
      const norm=v(hero.fwd[0],0,hero.fwd[1]);
      fill.position.copy(target).add(target.clone().sub(eye).reflect(norm));fill.intensity=2.6;
      edge.position.copy(target).add(target.clone().sub(eye).reflect(v(0,1,0)));
      edge.target.position.copy(target);edge.intensity=.53;
    }
    w.__houseRenderFrames(i,1,null);
    return renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1];
  };
  return info;
}
const browser=await pw.chromium.launch({args:LAUNCH_ARGS});
try {
 for(const home of showcase) {
  const id=home.id;
  if(args.house && !args.house.split(',').includes(id))continue;
  const file=path.join(ROOT,'content/families',home.slug+'.bake.json');
  const {track}=JSON.parse(fs.readFileSync(file,'utf8'));
  const dir=path.join(out,'stages',id);fs.mkdirSync(dir,{recursive:true});
  const views=Object.keys(track.beats).filter(k=>!k.startsWith('ftue-')).concat('core').map((key,i)=>{
    if(key==='core')return {key};
    const f=beatRestFrame(track,key,9/16)!;
    const focus=track.beats[key].focus.slice();
    const outside=/^garden-|^court-|^outro-/.test(key);
    if(!outside)focus[1]=Math.max(focus[1],Math.floor(f.eye[1]/2.9)*2.9+.79);
    return {key,eye:f.eye,focus,fov:Math.min(69,Math.max(47,f.fov*.93)),inset:.016,push:.112,reverse:!!(i%2),light:outside?.12:.59};
  });
  const cfg=path.join(ROOT,'scripts/film/uncloud-shots.json');
  const custom=fs.existsSync(cfg)?JSON.parse(fs.readFileSync(cfg,'utf8'))[id]:null;
  const keys=args.shots?.split(',')||(!args.proof&&custom?Object.keys(custom).concat('core'):views.map(c=>c.key));
  const selected=keys.map(key=>{
    const v=views.find(c=>c.key===key);
    if(!v)throw Error('No view '+id+'/'+key);
    return {...v,...custom?.[key]};
  });
  if(!args.shots)fs.writeFileSync(path.join(dir,args.proof?'angles.json':'shots.json'),JSON.stringify(selected,null,2));
  const page=await browser.newPage({viewport:{width:360,height:640}});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  try{
    await stubGoogleFonts(page,site.origin);
    await page.addInitScript(()=>{(window as any).__houseSupersample=1;(window as any).__fillNoWarm=true});
    await page.goto(site.url('room-creator.html?house='+id),{waitUntil:'domcontentloaded'});
    await page.waitForFunction(id=>document.documentElement.dataset.houseReady===id,id,{timeout:120000});
    const info=await page.evaluate(prepare,{id,res:args.proof?'540':'1080'});
    for(const shot of selected) {
      const base=path.join(dir,shot.key),n=shot.key==='core'?37:55;
      async function draw(i:number) {
        const data=await page.evaluate(({shot,i,n})=>(window as any).__plate(shot,i,n),{shot,i,n});
        if(!data?.startsWith('/9j/')||errors.length)throw Error(id+' '+shot.key+' '+errors.join(','));
        return Buffer.from(data,'base64');
      }
      if(args.proof){fs.writeFileSync(base+'.jpg',await draw(23));continue}
      const ff=spawn('ffmpeg',['-v','error','-nostdin','-y','-f','image2pipe','-framerate','12','-c:v','mjpeg','-i','-',
        '-vf','framerate=fps=30:interp_start=0:interp_end=255:flags=0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-frames:v',String(shot.key==='core'?90:135),'-c:v','libx264','-preset','veryfast','-crf','13','-threads','3',
        '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',base+'.partial.mp4'],{stdio:['pipe','ignore','inherit']});
      const done=once(ff,'close');
      try {for(let i=0;i<n;i++){
        const bytes=await draw(i);
        if(i===23)fs.writeFileSync(base+'.jpg',bytes);
        if(!ff.stdin.write(bytes))await once(ff.stdin,'drain');
      }}finally{ff.stdin.end()}
      if((await done)[0])throw Error('Encoding failed '+base);
      fs.renameSync(base+'.partial.mp4',base+'.mp4');console.log(id,shot.key,'done');
    }
    await page.evaluate(()=>(window as any).__houseRenderEnd());
    console.log(id,'finished',selected.length,info.w,info.h);
  }finally{await page.close()}
 }
}finally{await browser.close();await site.close()}

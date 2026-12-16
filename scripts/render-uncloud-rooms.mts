// Build reusable moving 9:16 shots from the live homes. Use --proof to look at every tour stop first.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { LAUNCH_ARGS, loadPlaywright, ROOT, serve, stubGoogleFonts } from './portal-lib.mts';
import { beatRestFrame } from '../assets/story/track.js';
import { showcase } from '../assets/showcase.ts';
import { fitPlate } from './uncloud-framing.mts';

const {values:args}=parseArgs({options:{
  out:{type:'string'},house:{type:'string'},proof:{type:'boolean'},shots:{type:'string'}, sample:{type:'boolean'},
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
  const key='house:'+id+':series', duration=9;
  presets[key]={type:'series',name:'Uncloud',duration,closed:false,dressing:{walls:'up',roof:'on'},
    eyePoints:[view.eye,v(1,1,3),v(2,1,3)],targetPoints:[view.target,v(1,1,0),v(2,1,0)],
    frameAt:(s:number)=>({s,...view})};
  const settings={shot:'series',aspect:'9:16',fps:30,res};
  const info=w.__houseRenderBegin(settings);
  const api={THREE:T,scene,camera:w.__houseDebug().camera,canvas:null};
  const body=document.createElement('div'),ctx={api,body,house,signal:new AbortController().signal,draw(){},status(){}};
  const mod=(n:string)=>import('./assets/story/demo-'+n+'.js');
  let movie:any,vinyl:any,birds:any;
  if(id==='studio-loft'){const m=await mod('loft');m.loftProp(ctx);m.loft(ctx);}
  if(id==='aurora')movie=(await mod('aurora')).aurora(ctx);
  if(id==='lakecabin'){
    const lake=await mod('lake');
    lake.lakeProp(ctx);
    birds=lake.mountSwans?.(ctx);
  }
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
  // Stage the computer in the same world coordinates as Core, on a separate
  // take. The screen and the installer photography come from CI-Common.
  const laptop=new T.Group();
  laptop.position.set(hero.x,hero.surfaceTop+.001,hero.z);
  // The laptop lid faces local +Z. The Core face and desk face -Z.
  laptop.rotation.y=hero.rot+Math.PI;
  const aluminium=new T.MeshStandardMaterial({color:0x969dac,metalness:.53,roughness:.32});
  const black=new T.MeshStandardMaterial({color:0x101723,roughness:.58});
  const block=(parent:any,mat:any,x:number,y:number,z:number,w:number,h:number,d:number)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
    mesh.position.set(x,y,z); mesh.castShadow=true;
    parent.add(mesh);return mesh;
  };
  block(laptop,aluminium,0,.006,0,.298,.012,.201);
  block(laptop,black,0,.012,-.027,.268,.002,.104);
  for(let row=0;row<6;row++)for(let k=0;k<15;k++){
    if(row===5 && k>=5 && k<=9 && k!==7)continue;
    block(laptop,black,.0176*(k-7),.014,.015-row*.0165,k===7&&row===5?.085:.0159,.003,.0145);
  }
  block(laptop,new T.MeshStandardMaterial({color:0x727e87}),0,.012,.061,.112,.001,.063);
  const lid=new T.Group();
  lid.position.set(0,.011,-.094); lid.rotation.x=-.29; laptop.add(lid);
  block(lid,black,0,.094,0,.298,.19,.006);
  const screen=await new T.TextureLoader().loadAsync('/scripts/film/product/hub.png');
  screen.colorSpace=T.SRGBColorSpace;screen.anisotropy=8;
  const glass=new T.Mesh(new T.PlaneGeometry(.284,.1784),new T.MeshBasicMaterial({map:screen,toneMapped:false}));
  glass.position.set(0,.095,.0035);lid.add(glass);
  laptop.visible=false;scene.add(laptop);
  const cables=['Hero Power Cord','Hero Display Lead'].map(n=>scene.getObjectByName(n)).filter(Boolean);
  const piano=house.anchors.placed.find((o:any)=>o.userData.itemType==='grand-piano');
  const music=piano?(await mod('receipts')).mountPiano(ctx):null;
  if(piano&&!music)throw Error('Missing grand piano for Seraphine');
  const tuning={date:'18 Oct 2026',title:'Piano tuning',detail:'Grand piano · Annual service',total:'$185'};
  await w.__houseComposerWarm(settings);
  // Only moving subjects and product swaps invalidate the baked shadow map.
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  w.__plate=(shot:any,i:number,n:number)=>{
    const t=i/(n-1),u=t*.68+.32*t*t*(3-2*t),d=shot.reverse?1-u:u;
    const feature=shot.key==='feature',sec=t*9,pc=shot.key==='hub';
    const light=feature?Math.max(0,Math.min(1,(sec-1.5)/5.5)):0;
    movie?.pose?.(shot.key==='living-scene'?Math.max(0,Math.min(1,(t-.15)*2)):light,feature?Math.max(0,sec-7):0);
    laptop.visible=pc;hero.device.visible=!pc;
    for(const cord of cables)cord.visible=!pc;
    contact.scale.set(pc?1.2:1,1,1);
    if(feature&&music){
      const strike=(x:number)=>Math.exp(-Math.pow((sec-x)/.115,2));
      music.press(strike(.065)+strike(.64));
      music.show(sec>=5.3?tuning:undefined);
    }
    if(i===0||feature&&(id==='aurora'&&light>0&&light<1||id==='lakecabin'||id==='seraphine'&&sec<1.2))renderer.shadowMap.needsUpdate=true;
    vinyl?.spin(feature?sec:t*4.5);
    // The proof stand only exists at the interactive poster stop. Other
    // beats, including the reverse view from behind it, use the base loft.
    if(id==='studio-loft')scene.getObjectByName('loft-print-easel').visible=feature||shot.key==='loft-wall';
    if(id==='studio-loft'&&(feature||shot.key==='loft-wall')){
      const sample=feature?(sec<3.6?0:sec<5.2?1:2):Math.min(2,Math.floor(t*3));
      const choice=body.querySelectorAll('.ci-demo-loft button')[sample] as HTMLButtonElement;
      if(choice.getAttribute('aria-pressed')!=='true')choice.click();
    }
    const product=shot.key==='core';
    let eye,target,fov;
    if(feature&&id==='lakecabin'){
      birds.pose(t);
      ({eye,target,fov}=birds.view(t));
    }else if(feature&&id==='aurora'){
      ({eye,target,fov}=movie.view(t));
    }else if(feature&&id==='studio-loft'){
      const poster=scene.getObjectByName('loft-print');
      const at=(x:number,y:number,z:number)=>poster.localToWorld(v(x,y,z));
      // A short physical lift returns the loose paper edge to rest at each cut.
      const paper=poster.geometry.attributes.position;
      const curl=(s:number)=>Math.exp(-Math.pow((sec-s)/.16,2));
      const lift=.015+.124*(curl(1.84)+curl(3.6)+curl(5.2));
      for(let j=0;j<paper.count;j++){
        const x=paper.getX(j)/.735,y=paper.getY(j)/.49;
        paper.setZ(j,lift*(1-x*x)*Math.max(0,-y)**6);
      }
      paper.needsUpdate=true;
      const pull=Math.min(1,sec/2.45),e=pull*pull*(3-2*pull);
      eye=at(.26*(1-e),.22*(1-e),1.04+2.38*e-.15*u);
      target=at(.27*(1-e),.06-.34*e,0);fov=54;
    }else if(feature&&id==='seraphine'){
      const at=(x:number,y:number,z:number)=>piano.localToWorld(v(x,y,z));
      if(sec<2.35){
        eye=at(-.28+.125*sec,1.04,.99);target=at(-.055,.718,.702);fov=49;
      }else{
        if(sec<6.4){
          eye=at(-1.22+1.55*u,1.72-.32*u,1.89);target=at(-.08,.79,.67);fov=61;
        }else{
          eye=at(-.18+.23*u,1.29,1.31-.12*u);target=at(.024,1.01,.51);fov=59;
        }
      }
    }else if(pc){
      const at=(x:number,y:number,z:number)=>laptop.localToWorld(v(x,y,z));
      eye=at(.132-.096*u,.262-.04*u,.705-.054*u);target=at(0,.017,-.07);fov=54;
    }else if(product) {
      const [fx,fz]=hero.fwd,front=v(fx,0,fz),side=v(fz,0,-fx);
      const box=v(hero.x,(hero.coreBox[1]+hero.coreBox[4])*.5,hero.z);
      eye=box.clone().addScaledVector(front,.79-.117*u).addScaledVector(side,.22-.135*u);
      eye.y+=.286-.111*u; target=box.add(v(0,-.033,0));fov=50;
    } else if(feature||shot.key==='records-trim'||shot.key==='platform-records') {
      const turntable=house.anchors.placed.find((o:any)=>o.userData.itemType==='record-player');
      const at=(x:number,y:number,z:number)=>turntable.localToWorld(v(x,y,z));
      eye=shot.key==='platform-records'?at(-.1-.23*u,.87+.12*u,.56+.11*u):at(-.33+.39*u,.98-.13*u,.58-.11*u);
      target=at(.015,-.187,.06);fov=56;
      if(feature){
        const pull=Math.min(1,sec/3),e=pull*pull*(3-2*pull);
        eye=at(-.12+.27*u,.48+.29*e,.25+.14*e);target=at(-.015,.031-.053*e,.052);fov=54;
      }
    } else if(shot.fitSubject) {
      eye=v(...shot.eye).lerp(v(...shot.end),d);
      target=eye.clone().add(v(...shot.direction));
      fov=shot.fov;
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
    if(feature&&id==='seraphine'){
      fill.intensity=1.18;edge.position.copy(target).add(v(.7,.87,-.69));edge.target.position.copy(target);edge.intensity=2.4;
    }
    if(feature&&id==='aurora')fill.intensity=.10;
    if(feature&&id==='lakecabin')fill.intensity=.18;
    if(product){
      edge.position.copy(target).add(v(.8,.85,-.5));edge.target.position.copy(target);edge.intensity=.61;
    }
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
  const specials=['core','hub','feature'];
  const views=Object.keys(track.beats).filter(k=>!k.startsWith('ftue-')).concat(specials).map((key,i)=>{
    if(specials.includes(key))return {key};
    const f=beatRestFrame(track,key,9/16)!;
    const focus=track.beats[key].focus.slice();
    const outside=/^garden-|^court-|^outro-/.test(key);
    if(!outside)focus[1]=Math.max(focus[1],Math.floor(f.eye[1]/2.9)*2.9+.79);
    return {key,eye:f.eye,focus,fov:Math.min(69,Math.max(47,f.fov*.93)),inset:.016,push:.112,reverse:!!(i%2),light:outside?.12:.59};
  });
  const cfg=path.join(ROOT,'scripts/film/uncloud-shots.json');
  const custom=fs.existsSync(cfg)?JSON.parse(fs.readFileSync(cfg,'utf8'))[id]:null;
  const keys=args.shots?.split(',')||(!args.proof&&custom?Object.keys(custom).concat(specials):views.map(c=>c.key));
  const selected=keys.map(key=>{
    const v=views.find(c=>c.key===key);
    if(!v)throw Error('No view '+id+'/'+key);
    const shot={...v,...custom?.[key]};
    if(shot.fitSubject){
      const {box,focus}=track.beats[key];
      return {key,fitSubject:true,reverse:shot.reverse,light:shot.light,...fitPlate(shot.eye,focus,box,key==='outro-street')};
    }
    return shot;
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
      const base=path.join(dir,shot.key),native=specials.includes(shot.key);
      const frames=shot.key==='feature'?270:native?90:135;
      const n=native?frames:55;
      async function draw(i:number) {
        const data=await page.evaluate(({shot,i,n})=>(window as any).__plate(shot,i,n),{shot,i,n});
        if(!data?.startsWith('/9j/')||errors.length)throw Error(id+' '+shot.key+' '+errors.join(','));
        return Buffer.from(data,'base64');
      }
      if(args.sample){
        for(const pos of [0,.19,.38,.54,.74,.92]){
          const i=Math.round(pos*(n-1));
          fs.writeFileSync(base+'-'+i+'.jpg',await draw(i));
        }
        console.log(id,shot.key,'samples ready');continue;
      }
      if(args.proof){fs.writeFileSync(base+'.jpg',await draw(Math.floor(.45*n)));continue}
      const ff=spawn('ffmpeg',['-v','error','-nostdin','-y','-f','image2pipe','-framerate',native?'30':'12','-c:v','mjpeg','-i','-',
        '-vf',(native?'':'framerate=fps=30:interp_start=0:interp_end=255:flags=0,')+'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-frames:v',String(frames),'-c:v','libx264','-preset','veryfast','-crf','13','-threads','3',
        '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',base+'.partial.mp4'],{stdio:['pipe','ignore','inherit']});
      const done=once(ff,'close');
      try {for(let i=0;i<n;i++){
        const bytes=await draw(i);
        if(i===Math.floor(.44*n))fs.writeFileSync(base+'.jpg',bytes);
        if(shot.key==='feature'&&i===221)fs.writeFileSync(base+'-result.jpg',bytes);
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

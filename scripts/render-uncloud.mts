#!/usr/bin/env -S node --experimental-strip-types
// pnpm run build && PORTAL_GL=egl node --experimental-strip-types scripts/render-uncloud.mts --smoke
import { once } from 'node:events';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, renameSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { LAUNCH_ARGS, loadPlaywright, ROOT, serve, stubGoogleFonts } from './portal-lib.mts';
import { stageStory } from './film/uncloud-scene.mts';
import { prepareTitles } from './film/uncloud-titles.mts';
import { writeSoundtrack } from './film/uncloud-audio.mts';
import { encodeArgs } from './film/ads-encode.mts';
import { stories } from '../assets/story/uncloud.ts';
import { GEO_SRC } from './review/geom-page.mts';

// Check the actual portrait camera after the beauty render. The tour's 16:9
// close-up uses a different lens and can miss a lamp in the path of this shot.
async function checkProductShot(page: any, id: string) {
  await page.evaluate(GEO_SRC);
  const samples = await page.evaluate(() => {
    const w = window as any, geo = w.__geo;
    const device = w.__houseDebug().house.anchors.hero.device;
    geo.buildRegistry();
    const owned = new Set<number>();
    device.traverse((m: any) => {
      if (m.isMesh && m.name !== 'desk glow (not exported)') owned.add(geo.ids.get(m));
    });
    const width = 360, height = 640;
    return [270, 315, 359].map(frame => {
      w.__uncloud.draw(frame);
      const { camera } = w.__houseDebug();
      const full = geo.idPass(camera, width, height);
      const hidden = geo.meshes.filter((m: any) => m.visible && !owned.has(geo.ids.get(m)));
      try {
        for (const m of hidden) m.visible = false;
        const solo = geo.idPass(camera, width, height);
        let pixels = 0, blocked = 0, cropped = false;
        for (let i = 0; i < solo.length; i++) {
          if (!owned.has(solo[i])) continue;
          pixels++;
          if (!owned.has(full[i])) blocked++;
          const x = i % width, y = Math.floor(i / width);
          if (!x || x === width - 1 || !y || y === height - 1) cropped = true;
        }
        return { frame, pixels, blocked, cropped };
      } finally { for (const m of hidden) m.visible = true; }
    });
  });
  console.log(id, 'portrait Core', JSON.stringify(samples));
  if (samples.some(s => s.cropped || !s.pixels || s.blocked > s.pixels * .01))
    throw Error(id + ' Core missing, cropped or obscured during product shot');
}

const { values } = parseArgs({options: {
  out: {type:'string', default:'video'}, house:{type:'string'}, smoke:{type:'boolean'}, video:{type:'boolean'},
}});
if (!!values.video === !!values.smoke) throw Error('Choose --smoke or --video. Optional --out directory and --house id,id');
const homes = values.house?.split(',') || Object.keys(stories);
if (homes.some(id => !Object.hasOwn(stories,id))) throw Error('Unknown home');
const fps = 30, res = values.smoke ? '360' : '1080';
const parent = path.resolve(values.out);
mkdirSync(parent,{recursive:true});
const dir = mkdtempSync(path.join(parent, values.smoke ? 'proofs-' : 'uncloud-'));
console.log(dir);
const pw = await loadPlaywright();
const server = await serve(ROOT);
async function render(browser: any, id: string) {
  const page = await browser.newPage({ viewport: {width:360,height:640} });
  const errors: string[] = [];
  page.on('pageerror', (e: Error) => errors.push(e.message));
  try {
    await stubGoogleFonts(page, server.origin);
    await page.addInitScript(() => {
      window.__houseSupersample = 1;
      (window as any).__fillNoWarm = true;
    });
    await page.goto(server.url('room-creator.html?house=' + id), {waitUntil:'domcontentloaded'});
    await page.waitForFunction(id => document.documentElement.dataset.houseReady === id, id, { timeout:90000 });
    const info = await page.evaluate(stageStory, {id, res, fps});
    await page.evaluate(prepareTitles);
    async function grab(i: number) {
      const data = await page.evaluate((i: number) => (window as any).__uncloud.frame(i), i);
      if (!data?.startsWith('/9j/') || errors.length) throw Error(id + ' frame ' + i + ': ' + errors.join(', '));
      return Buffer.from(data, 'base64');
    }
    if (values.smoke) {
      const folder = path.join(dir, id);
      mkdirSync(folder);
      for (const i of [0, 66, 78, 125, 178, 205, 258, 273, 355]) {
        const frame = await grab(i);
        writeFileSync(path.join(folder, String(i).padStart(3, '0') + '.jpg'),frame);
      }
      await checkProductShot(page, id);
      console.log(id, 'proofs complete');
    } else {
      const target = path.join(dir, id);
      const voice = target + '.wav', temp = target + '.partial.mp4';
      writeSoundtrack(voice, id, info.duration);
      const args = encodeArgs({fps,from:info,out:info,file:temp});
      args.splice(args.indexOf('-map'), 0, '-i', voice);
      args.splice(args.indexOf('-an'), 1, '-map', '1:a:0', '-c:a', 'aac', '-b:a','192k','-ar','48000','-shortest');
      const ff = spawn('ffmpeg', args, {stdio:['pipe','ignore','inherit']});
      const done = once(ff, 'close');
      try {
        for(let i = 0; i < info.frames; i++) {
          if (!ff.stdin.write(await grab(i))) await once(ff.stdin, 'drain');
          if ((i + 1) % 60 === 0) console.log(id, i+1, '/', info.frames);
        }
      } finally { ff.stdin.end(); }
      if ((await done)[0] !== 0) throw Error(id + ' encoding failed');
      const result = JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',temp],{encoding:'utf8'}));
      const [video,audio] = result.streams;
      if (Number(video.nb_frames)!==info.frames || video.width!==1080 || video.height!==1920 ||
          Number(video.duration)!==12 || audio?.codec_name!=='aac' || audio.channels!==2) throw Error(id + ' invalid video');
      await checkProductShot(page, id);
      renameSync(temp,target + '.mp4');
      console.log(id, 'verified');
    }
    await page.evaluate(()=>window.__houseRenderEnd());
  } finally { await page.close(); }
}
try {
  const browser = await pw.chromium.launch({args:LAUNCH_ARGS});
  try { for(const id of homes) await render(browser,id); }
  finally { await browser.close(); }
} finally { await server.close(); }

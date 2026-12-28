// Render the village guide’s six portraits with the player’s actual rigs and accessories.
// From webgpu run node scripts/quay-portraits.mjs. All requests resolve to local modules or models.
import './help.mjs';
import { chromium } from 'playwright';
import { build } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const entry = resolve('portraitStudio.js');
const result = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  plugins: [{
    name: 'portrait-studio',
    resolveId(id) { if (id === entry) return id; },
    load(id) {
      if (id === entry) return [
        "import * as T from 'three';",
        "import { createHarbourCast, residents } from '@opencompanion/harbour';",
        "import { dressResident } from './src/harbour/wardrobe.ts';",
        "window.studio = { T, createHarbourCast, residents, dressResident };",
      ].join('\n');
    }
  }],
  resolve: { alias: { 'three/webgpu': 'three' } },
  build: { write: false, lib: { entry, name: 'portraitStudio', formats: ['iife'] } },
});
const browser = await chromium.launch({ executablePath: chromium.executablePath(), args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  await page.route('**/*', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Studio</title>' });
    if (/^\/opencompanion\/[\w.-]+\.glb$/.test(path))
      return route.fulfill({ path: join('public', path), contentType:'model/gltf-binary' });
    return route.abort();
  });
  await page.goto('https://studio.invalid/');
  await page.addScriptTag({ content: result[0].output[0].code });
  const pictures = await page.evaluate(async () => {
    const { T, createHarbourCast, residents, dressResident } = window.studio;
    const scene = new T.Scene(), cast = createHarbourCast(scene, '/opencompanion');
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(960,960);
    const camera = new T.PerspectiveCamera(25,1,.05,7);
    const lamp = (color, intensity, x,y,z) => {
      const light = new T.DirectionalLight(color,intensity);
      light.position.set(x,y,z);
      scene.add(light);
    };
    scene.add(new T.HemisphereLight(0xfff3de,0xb7ccdf,1.14));
    lamp(0xffe0ba, 2.12,-1.4,1,1.6);
    lamp(0xb2deff, .82,1,.15,1);
    lamp(0xffdf9d, 3.6,.8,.65,-1);
    const angles = { rose:-.32, liv:.37, nell:.23, nadia:-.22, hugo:-.31, felix:.29 };
    const photos = {};
    for (const id of residents) {
      const actor = await cast.load(id);
      const undress = dressResident(id, actor);
      for (let i=0;i<14;i++) cast.pose(id, { x:0,y:0,z:0,yaw:angles[id],distance:0,attention:{x:angles[id]*.5,y:1.61,z:1.5} }, 1+i*.07);
      const warmth = { nell:.64, rose:.29, liv:.52, felix:.35, hugo:.44, nadia:.27 }[id];
      actor.traverse((m) => {
        for (const [shape, weight] of Object.entries({
          AK_44_MouthSmileLeft: warmth, AK_45_MouthSmileRight: warmth*.87,
          AK_19_EyeSquintLeft: warmth*.42, AK_20_EyeSquintRight: warmth*.39,
          AK_04_BrowOuterUpLeft: .18, AK_03_BrowInnerUp:.1,
        })) {
          const slot = m.morphTargetDictionary?.[shape];
          if (slot !== undefined) m.morphTargetInfluences[slot] = weight;
        }
      });
      actor.updateMatrixWorld(true);
      const eye = side => actor.getObjectByName('Bip01_'+side+'Eye').getWorldPosition(new T.Vector3());
      const focus = eye('L').lerp(eye('R'),.5);
      focus.y -= id==='liv' || id==='felix' ? .041 : .069;
      camera.position.copy(focus).add(new T.Vector3(0,.105,id==='hugo' ? 1.18 : id==='liv' || id==='felix' ? 1.26 : 1.14));
      camera.lookAt(focus);
      renderer.render(scene,camera);
      const canvas = document.createElement('canvas');
      canvas.width=canvas.height=480;
      const c=canvas.getContext('2d');
      c.imageSmoothingQuality='high';
      c.drawImage(renderer.domElement,0,0,480,480);
      photos[id]=canvas.toDataURL('image/webp',.92);
      actor.visible=false;
      undress();
    }
    cast.dispose();
    renderer.dispose();
    return photos;
  });
  await mkdir('public/quay', {recursive:true});
  for (const [id, picture] of Object.entries(pictures)) {
    if (!picture.startsWith('data:image/webp;')) throw new Error('WebP encoder required');
    const bytes=Buffer.from(picture.split(',')[1], 'base64');
    await writeFile('public/quay/'+id+'.webp', bytes);
    console.log(id, bytes.length);
  }
} finally {
  await browser.close();
}

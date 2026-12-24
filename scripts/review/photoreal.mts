#!/usr/bin/env -S node --experimental-strip-types
// Before/after rig for the live player's look in the two primary homes: the same fixed cameras, the same pipeline
// (assets/viewer.ts `?surfaceAudit`), one picture and one timing row per view. Advisory: not part of `check` or CI.
//
//   node --experimental-strip-types scripts/review/photoreal.mts capture --label before [--query no=photoreal]
//   node --experimental-strip-types scripts/review/photoreal.mts bench   --label before [--query no=photoreal] [--gpu low]
//
//   --houses a,b     default lakecabin,mesamariposa          --views id,id  only these views
//   --out <dir>      default $REVIEW_DIR or test/qa/photoreal (gitignored)   --size 1600x900   --dpr 1
//   --gpu low|high   which adapter to ask the browser for on a machine with two (the row records the one it got)
//   --throttle 4     CDP CPU throttling                        --frames 60    timed frames a view
//
// A view's time is whole frames of the player's own pipeline (shadow map, scene, finish passes), submitted back to back and
// closed with a one-pixel readback, so it is not capped by the display. `gpuMs` is EXT_disjoint_timer_query where there is one.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadPlaywright, serve, stubGoogleFonts, parseArgs } from '../portal-lib.mts';

const MODE = process.argv[2] === 'bench' ? 'bench' : 'capture';
const args = parseArgs(process.argv.slice(3));
const LABEL = args.label || 'run', HOUSES = (args.houses || 'lakecabin,mesamariposa').split(',');
const [W, H] = (args.size || '1600x900').split('x').map(Number), DPR = Number(args.dpr || 1);
const OUT = path.resolve(args.out || process.env.REVIEW_DIR || path.join(ROOT, 'test', 'qa', 'photoreal'));
const FRAMES = Number(args.frames || 60), QUERY = (args.query || '').replace(/^[?&]+/, '');

type View = { id: string; room: string; corner?: 'NW' | 'SE' | 'NE' | 'SW'; pos?: number[]; target?: number[]; fov?: number };
// Rooms a visitor's tour spends its time in, from the review rig's corner cameras, plus the outside of each home.
export const VIEWS: Record<string, View[]> = {
  lakecabin: [
    { id: 'living', room: 'Living Room', corner: 'NW' }, { id: 'living-2', room: 'Living Room', corner: 'SE' },
    { id: 'kitchen', room: 'Kitchen', corner: 'SE' }, { id: 'dining', room: 'Dining', corner: 'NW' },
    { id: 'study', room: 'Study', corner: 'NW' }, { id: 'bedroom', room: 'Master Bedroom', corner: 'SE' },
    { id: 'bath', room: 'Bath', corner: 'NW' }, { id: 'exterior', room: '', pos: [15, 5.5, 19], target: [0, 2.2, 0], fov: 42 },
  ],
  mesamariposa: [
    { id: 'living', room: 'Living Room', corner: 'NW' }, { id: 'living-2', room: 'Living Room', corner: 'SE' },
    { id: 'kitchen', room: 'Kitchen', corner: 'SE' }, { id: 'dining', room: 'Conservatory Dining', corner: 'NW' },
    { id: 'sunroom', room: 'Sun Room', corner: 'SW' }, { id: 'bedroom', room: 'Primary Bedroom', corner: 'SE' },
    { id: 'bath', room: 'Primary Bath', corner: 'NW' }, { id: 'exterior', room: '', pos: [15, 5.5, 21], target: [0, 2.6, 0], fov: 42 },
  ],
};

function cameraFor(spec: any, v: View) {
  if (v.pos) return { position: v.pos, target: v.target!, fov: v.fov || 60 };
  for (const lv of spec.levels) for (const r of lv.rooms || []) if (r.name === v.room) {
    const rects = r.rects || [r.bounds];
    const b = rects.reduce((a: any, q: any) => (!a || q.w * q.d > a.w * a.d ? q : a), null);
    const fx = v.corner!.includes('E') ? 1 : 0, fz = v.corner!.includes('S') ? 1 : 0, m = Math.min(.55, Math.min(b.w, b.d) * .2), y = (lv.y || 0) + 1.5;
    return { position: [fx ? b.x + b.w - m : b.x + m, y, fz ? b.z + b.d - m : b.z + m], target: [b.x + b.w * (fx ? .25 : .75), y - .45, b.z + b.d * (fz ? .25 : .75)], fov: v.fov || 60 };
  }
  throw new Error(`no room ${v.room}`);
}
const med = (a: number[]) => { const b = a.filter(Number.isFinite).sort((x, y) => x - y); return b.length ? b[b.length >> 1] : NaN; };

const LOW = args.gpu === 'low';
const gpuArgs = process.platform === 'darwin' ? ['--use-angle=metal'] : ['--use-gl=angle', '--use-angle=default'];
const browser = await (await loadPlaywright()).chromium.launch({
  headless: args.headed !== 'true', channel: 'chromium',
  args: [...gpuArgs, '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--disable-frame-rate-limit', '--disable-gpu-vsync', ...(LOW ? ['--force_low_power_gpu'] : ['--force_high_performance_gpu'])],
});
const srv = await serve(ROOT);
const rows: any[] = [];
try {
  for (const house of HOUSES) {
    const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'houses', `${house}.json`), 'utf8'));
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR });
    const page = await ctx.newPage(), errors: string[] = [];
    page.on('pageerror', (e: Error) => errors.push(e.message)); page.on('console', (m: any) => { if (m.type() === 'error' || /THREE|shader|WebGL/i.test(m.text())) errors.push(m.text().slice(0, 600)); });
    await stubGoogleFonts(page, srv.origin);
    if (args.throttle) await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: Number(args.throttle) });
    // The page asks for the high-performance adapter; on a two-adapter machine that would undo --gpu low.
    if (LOW) await page.addInitScript(`(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,a){return g.call(this,t,a&&a.powerPreference?{...a,powerPreference:'low-power'}:a)}})()`);
    const t0 = Date.now();
    await page.goto(`${srv.url('room-creator.html')}?mode=view&house=${house}&shot=orbit&play=0&tod=${args.tod || 'day'}&surfaceAudit=1${QUERY ? '&' + QUERY : ''}`, { waitUntil: 'domcontentloaded', timeout: 240000 });
    await page.waitForFunction(() => document.documentElement.dataset.viewer === 'ready' || document.querySelector('.vh-error:not([hidden])'), null, { timeout: 240000 });
    const readyMs = Date.now() - t0;
    const gpu = await page.evaluate(() => { const gl = (window as any).__houseDebug().renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'unknown'; });
    await page.evaluate((r: number) => (window as any).__houseViewer.surfaceAudit.setPixelRatio(r), DPR);
    await page.addStyleTag({ content: '.vh-top,.vh-dock,.vh-flybar,.vh-toast,.vh-loader{display:none!important}' });
    // whatever the player still builds after it is up (textures drawn off the main path) is waited for
    await page.waitForFunction(() => { const p = (window as any).__houseViewer.photoreal; return !p || p.ready !== false; }, null, { timeout: 120000 });
    // and the sky, which is worked out a moment after the home is up: without it the first pictures show a grey one
    if (MODE !== 'bench') for (let i = 0; i < 15; i++) { await page.evaluate(() => (window as any).__houseViewer.surfaceAudit.render()); await page.waitForTimeout(200); }
    console.log(`${house}: ready ${readyMs} ms on ${gpu}`);
    for (const v of VIEWS[house]) {
      if (args.views && !args.views.split(',').includes(v.id)) continue;
      const cam = cameraFor(spec, v);
      const row = await page.evaluate(async ({ cam, bench, frames }: any) => {
        const S = (window as any).__houseViewer.surfaceAudit, r = (window as any).__houseDebug().renderer, gl = r.getContext(), px = new Uint8Array(4);
        const sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        S.setCamera(cam); for (let i = 0; i < 32; i++) S.render(); sync();   // (the room's own reflections arrive over some 30 frames)
        const m = S.metrics(), out: any = { meshes: m.meshes, materials: m.materials, triangles: m.triangles, textures: m.textureCount, geometryMB: m.geometryBytes / 1e6, calls: m.drawCalls, drawnTriangles: m.renderTriangles, programs: r.info.programs?.length };
        let bytes = 0; const seen = new Set(); (window as any).__houseDebug().scene.traverse((o: any) => { for (const mat of [].concat(o.material || [])) for (const t of Object.values<any>(mat)) if (t?.isTexture && t.image && !seen.has(t.source)) { seen.add(t.source); bytes += t.image.width * t.image.height * (t.format === 1030 ? 2 : 4) * 4 / 3; } });
        out.textureMB = bytes / 1e6;
        if (bench) {
          const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), wall: number[] = [], qs: any[] = [];
          for (let k = 0; k < 5; k++) { sync(); const a = performance.now(); for (let i = 0; i < frames; i++) S.render(); sync(); wall.push((performance.now() - a) / frames); await new Promise(f => setTimeout(f, 30)); }
          if (ext) for (let k = 0; k < 12; k++) { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); S.render(); gl.endQuery(ext.TIME_ELAPSED_EXT); qs.push(q); sync(); }
          for (let k = 0; k < 60 && qs.length && !gl.getQueryParameter(qs[qs.length - 1], gl.QUERY_RESULT_AVAILABLE); k++) await new Promise(f => setTimeout(f, 20));
          // the camera turning a little each frame, drawn as the player draws while it moves: what a visitor feels
          const eye = (window as any).__houseDebug().camera, q0 = eye.quaternion.clone(), turn = (i: number) => { eye.quaternion.copy(q0); eye.rotateY(Math.sin(i * .05) * .12); eye.updateMatrixWorld(true); }, move: number[] = []; let step = 0;
          for (let i = 0; i < 12; i++) { turn(step++); S.render(true); }
          for (let k = 0; k < 5; k++) { sync(); const a = performance.now(); for (let i = 0; i < frames; i++) { turn(step++); S.render(true); } sync(); move.push((performance.now() - a) / frames); await new Promise(f => setTimeout(f, 30)); }
          eye.quaternion.copy(q0); eye.updateMatrixWorld(true); S.render(); out.move = move;
          out.wall = wall; out.gpu = gl.getParameter(ext?.GPU_DISJOINT_EXT) ? [] : qs.map(q => gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6);
          const c: number[] = []; for (let i = 0; i < 20; i++) { const a = performance.now(); S.render(); c.push(performance.now() - a); if (i % 4 === 3) sync(); } out.cpu = c;
        }
        S.render(); return out;
      }, { cam, bench: MODE === 'bench', frames: FRAMES });
      const rec: any = { label: LABEL, house, view: v.id, gpu, width: W * DPR, height: H * DPR, query: QUERY, readyMs, ...row };
      if (MODE === 'bench') { rec.frameMs = +med(row.wall).toFixed(3); rec.moveMs = +med(row.move).toFixed(3); rec.gpuMs = +med(row.gpu).toFixed(3); rec.cpuMs = +med(row.cpu).toFixed(3); rec.fps = +(1000 / rec.frameMs).toFixed(1); }
      else {
        const dir = path.join(OUT, LABEL); fs.mkdirSync(dir, { recursive: true });
        const url: string = await page.evaluate(() => { (window as any).__houseViewer.surfaceAudit.render(); return (document.getElementById('three-canvas') as HTMLCanvasElement).toDataURL('image/png'); });
        fs.writeFileSync(path.join(dir, `${house}-${v.id}.png`), Buffer.from(url.split(',')[1], 'base64'));
      }
      rows.push(rec);
      console.log(`  ${v.id.padEnd(10)} ${MODE === 'bench' ? `${String(rec.frameMs).padStart(7)} ms still  ${String(rec.moveMs).padStart(7)} ms moving  gpu ${rec.gpuMs}  cpu ${rec.cpuMs}  ` : ''}calls ${row.calls}  tris ${Math.round(row.drawnTriangles / 1000)}k  tex ${row.textures} (${row.textureMB.toFixed(0)} MB)`);
    }
    const state = await page.evaluate(() => { const v = (window as any).__houseViewer; return { finish: v.finish, sky: v.sky, lit: v.litMaterials, detail: v.detailMaterials, models: v.models, photoreal: v.photoreal || null }; });
    console.log(' ', JSON.stringify(state)); if (errors.length) console.log('  ERRORS', [...new Set(errors)].slice(0, 6).join('\n    '));
    if (errors.length) process.exitCode = 1;
    await ctx.close();
  }
} finally { await browser.close(); await srv.close(); }
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, `${MODE}-${LABEL}.json`), JSON.stringify(rows, null, 1));
console.log(`wrote ${path.join(OUT, `${MODE}-${LABEL}.json`)}`);

// Spends a few minutes in an emulated headset, in the test house and on the WebGL2 backend, and checks what a stay there may and may not do:
// node scripts/xr-check.mjs [framebuffer, webgpu, computer, device=quest2, ...] [--out=folder]. Its pictures go to ~/.cache/nav. BREAK=<code> runs in the page first, to see a check fail.
import './help.mjs';
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const args = process.argv.slice(2), out = resolve(args.find((a) => a.startsWith('--out='))?.slice(6) || join(homedir(), '.cache/nav')), query = args.filter((a) => !a.startsWith('--')).join('&');
mkdirSync(out, { recursive: true });
const server = await createServer({ cacheDir: resolve(out, '.vite'), server: { port: 5900 + Math.floor(Math.random() * 90), strictPort: false, hmr: false, watch: null }, logLevel: 'silent' });
await server.listen();
const origin = server.resolvedUrls.local[0], browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=vulkan', '--ignore-gpu-blocklist'] });
const problems = [], elsewhere = new Set();
let failed = 0, shots = 0;
const check = (name, ok, detail) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || detail === undefined ? '' : `  ${JSON.stringify(detail)}`}`); };

/** Runs in the page: what the checks need to see and to move. */
function helpers() {
  const { device, engine, xr, fade, navigation } = window, { renderer, scene, camera, quality } = engine, trace = [];
  engine.onUpdate(() => { const v = xr.active, g = v?.rig.group; trace.push(g ? [g.position.x, g.position.z, g.rotation.y, v.rig.scale, fade.level, v.rig.head.x, v.rig.head.z] : null); });
  const pointer = (hand) => device.primaryInputMode === 'hand' ? device.hands[hand] : device.controllers[hand];
  const turn = (thing, yaw, pitch) => { const a = yaw / 2, b = pitch / 2; thing.quaternion.set(Math.cos(a) * Math.sin(b), Math.sin(a) * Math.cos(b), -Math.sin(a) * Math.sin(b), Math.cos(a) * Math.cos(b)); };
  const seek = (thing, at) => { const d = at.clone().sub(thing.position).normalize(); turn(thing, Math.atan2(-d.x, -d.z), Math.asin(d.y)); };
  /** Where a button of the panel hangs in the room. */
  const spot = (id) => {
    for (const { sheet, mesh, distance } of [xr.active.panel.board, xr.active.panel.dock]) {
      const b = mesh.visible && sheet?.buttons.find((button) => button.item.id === id), unit = distance * Math.PI / 180;
      if (b) return mesh.position.clone().set((b.x + b.w / 2 - sheet.width / 2) * unit, (sheet.height / 2 - b.y - b.h / 2) * unit, 0).applyQuaternion(mesh.quaternion).add(mesh.position);
    }
    throw new Error(`no button ${id}`);
  };
  const graph = () => { const all = []; scene.traverse((o) => all.push(o.uuid)); return all.join(); };
  /** From the start of one frame to the start of the next. */
  const span = (begin, end) => new Promise((done) => { let n = 0; const stop = engine.onUpdate(() => { if (++n === 1) begin(); else { stop(); end(); done(); } }); });
  /** Everything a frame has the graphics card draw: into which picture, how large a part of it, and how often. */
  const drawn = async () => {
    const list = [], add = (into, part, kind) => { const last = list.find((l) => l.into === into && l.part === part && l.kind === kind); if (last) last.n++; else list.push({ into, part, kind, n: 1 }); };
    if (renderer.backend.isWebGPUBackend) {
      const { device } = renderer.backend, encode = device.createCommandEncoder.bind(device), bundle = device.createRenderBundleEncoder.bind(device), held = new Map(), DRAWS = ['draw', 'drawIndexed', 'drawIndirect', 'drawIndexedIndirect'];
      const counted = (thing, count) => { for (const k of DRAWS) { const f = thing[k].bind(thing); thing[k] = (...a) => { count(); f(...a); }; } return thing; };
      await span(() => {
        device.createRenderBundleEncoder = (options) => { let n = 0; const b = counted(bundle(options), () => { n++; }), finish = b.finish.bind(b); b.finish = (...a) => { const done = finish(...a); held.set(done, n); return done; }; return b; };
        // The emulator has encoders of its own, to show the picture on the page.
        device.createCommandEncoder = (options) => {
          const encoder = encode(options), begin = encoder.beginRenderPass.bind(encoder);
          if (options?.label?.startsWith('renderContext')) encoder.beginRenderPass = (pass) => {
            const [a] = pass.colorAttachments, into = `the ${a?.resolveTarget ? 'smooth' : 'plain'} picture`, part = `pass ${list.length + 1}`, own = { into, part, kind: 'draw', n: 0 }, p = counted(begin(pass), () => { own.n++; }), run = p.executeBundles.bind(p);
            list.push(own);
            p.executeBundles = (all) => { for (const b of all) own.n += held.get(b) ?? 0; run(all); };
            return p;
          };
          return encoder;
        };
      }, () => { delete device.createCommandEncoder; delete device.createRenderBundleEncoder; });
      return list;
    }
    const gl = renderer.getContext(), names = new Map(), real = {};
    const picture = () => {
      const fb = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
      if (!fb) return 'page';
      if (!names.has(fb)) { const of = (what) => gl.getFramebufferAttachmentParameter(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, what), bits = of(gl.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE) === gl.NONE ? 0 : of(gl.FRAMEBUFFER_ATTACHMENT_RED_SIZE); names.set(fb, `${names.size + 1}: ${bits} bit, ${gl.getParameter(gl.SAMPLES)} samples`); }
      return names.get(fb);
    };
    await span(() => { for (const [k, kind] of Object.entries({ drawArrays: 'draw', drawElements: 'draw', drawArraysInstanced: 'draw', drawElementsInstanced: 'draw', blitFramebuffer: 'copy' })) { real[k] = kind; gl[k] = function (...a) { add(picture(), kind === 'copy' ? 'all' : [...gl.getParameter(gl.VIEWPORT)].join(), kind); return Object.getPrototypeOf(gl)[k].apply(gl, a); }; } }, () => { for (const k of Object.keys(real)) delete gl[k]; });
    return list;
  };
  window.h = {
    trace, turn, spot, pointer, drawn,
    point: (hand, id) => seek(pointer(hand), spot(id)),
    /** Points at the floor of the home, seen from the room. */
    aim: (hand, x, y, z) => { const { rig } = xr.active, p = pointer(hand); seek(p, rig.toRoom(rig.head.clone().set(x, y, z))); },
    press: (hand, down) => { const p = pointer(hand); if (p.updatePinchValue) p.updatePinchValue(down ? 1 : 0); else p.updateButtonValue('trigger', down ? 1 : 0); },
    button: (hand, id, down) => device.controllers[hand].updateButtonValue(id, down ? 1 : 0),
    stick: (hand, x, y) => device.controllers[hand].updateAxes('thumbstick', x, y),
    look: (yaw, pitch = 0) => turn(device, yaw, pitch),
    at: () => { const v = xr.active; return { feet: v.rig.feet, head: v.rig.head.toArray(), heading: v.rig.heading, open: v.panel.open, target: v.locomotion.target, jumps: v.jumps, tabletop: v.tabletop, scale: v.rig.scale, kinds: v.pointers.all.map((p) => p.kind) }; },
    /** Everything a stay in the headset has to leave as it was. */
    desktop: () => { const { tier, source, manual } = quality.state, { width, height } = renderer.domElement; return { tier, source, manual, graph: graph(), parent: camera.parent?.uuid ?? null, background: scene.background?.getHex?.() ?? null, fov: Math.round(camera.fov), near: camera.near, width, height, ratio: renderer.getPixelRatio(), presenting: renderer.xr.isPresenting, enabled: renderer.xr.enabled, busy: fade.busy, state: xr.state }; },
    memory: () => ({ geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }),
    view: () => ({ mode: navigation.mode, eye: navigation.viewer.toArray(), yaw: navigation.view.yaw }),
    /** Moves of the wearer that could be seen: the picture was not black right before or while it changed. */
    seen: () => trace.slice(1).filter((now, i) => { const was = trace[i]; return now && was && [0, 1, 2, 3].some((k) => Math.abs(now[k] - was[k]) > 1e-5) && (now[4] < 1 || was[4] < 1); }).length,
    moves: () => trace.slice(1).filter((now, i) => { const was = trace[i]; return now && was && [0, 1, 2, 3].some((k) => Math.abs(now[k] - was[k]) > 1e-5); }).length,
  };
}

const open = async (path) => {
  const page = await browser.newPage({ viewport: { width: 1600, height: 880 } });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text().slice(0, 900)}`); });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.stack?.slice(0, 900)}`));
  page.on('request', (r) => { if (!r.url().startsWith(origin) && !/^(data|blob):/.test(r.url())) elsewhere.add(r.url()); });
  await page.goto(`${origin}sandbox/xr.html?${path}`);
  await page.waitForFunction(() => window.ready, null, { timeout: 60_000 });
  return page;
};

try {
  const bare = await open('none');
  check('a computer without a headset shows no button for one', await bare.evaluate(() => [...document.querySelectorAll('#bar button')].every((b) => b.hidden)));
  await bare.close();
  const unbound = await open('webgpu&unbound'), said = await unbound.evaluate(async () => [window.xr.support.vr, await window.xr.enter('vr'), window.xr.state]);
  check('a headset that cannot show what WebGPU draws is told apart', said.join() === 'needs-webgl,needs-webgl,idle', said);
  await unbound.close();

  const page = await open(query), run = (f, ...args) => page.evaluate(f, args);
  const until = (f, arg, ms = 6000) => page.waitForFunction(f, arg, { timeout: ms }).then(() => true, () => false);
  /** Waits, and longer where the page draws slowly: a press has to last for some frames. */
  const pause = async (ms) => { const from = await run(() => window.h.trace.length); await page.waitForTimeout(ms); await until((n) => window.h.trace.length >= n, from + ms / 30); };
  const shot = async (name) => { const file = join(out, `${String(shots++).padStart(2, '0')}-${name}.png`); await page.screenshot({ path: file }); return file; };
  /** Mean, spread and the difference of the two halves of what is on the page, 0 to 255, with the edges left out. */
  const picture = async () => {
    const png = (await page.screenshot()).toString('base64');
    return page.evaluate(async (data) => {
      const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode();
      const c = new OffscreenCanvas(320, 88).getContext('2d'); c.drawImage(image, 0, 0, 320, 88);
      const px = c.getImageData(0, 0, 320, 88).data, eye = (at) => { const v = []; for (let y = 8; y < 80; y++) for (let x = 8; x < 152; x++) v.push(px[(y * 320 + x + at) * 4 + 1]); return v; }, a = eye(0), b = eye(160);
      const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length, spread = (v) => { const m = mean(v); return Math.sqrt(mean(v.map((x) => (x - m) ** 2))); };
      return { left: mean(a), right: mean(b), leftSpread: spread(a), rightSpread: spread(b), apart: mean(a.map((x, i) => Math.abs(x - b[i]))) };
    }, png);
  };
  /** How many of the page's points show the mark, for each eye. */
  const marked = async () => {
    const png = (await page.screenshot()).toString('base64');
    return page.evaluate(async (data) => {
      const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode();
      const c = new OffscreenCanvas(1600, 880).getContext('2d'); c.drawImage(image, 0, 0);
      const px = c.getImageData(0, 0, 1600, 880).data, eyes = [0, 0];
      for (let i = 0; i < px.length; i += 4) if (px[i] > 200 && px[i + 2] > 200 && px[i + 1] < 190) eyes[(i / 4) % 1600 < 800 ? 0 : 1]++;
      return eyes;
    }, png);
  };
  await page.evaluate(helpers);
  if (process.env.BREAK) await page.evaluate(process.env.BREAK);

  console.log(await run(() => (window.engine.renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL2')), query || 'projection layers');

  // The visitor stands somewhere on the screen, with a quality of their own choice.
  await run(() => { window.engine.quality.setManual(1); window.navigation.setMode('walk'); window.navigation.stand({ feet: [4, 0, 5], yaw: 0.9 }); });
  await pause(1500);
  const before = await run(() => window.h.desktop());
  await page.click('#vr');
  const entered = await until(() => window.xr.state === 'running');
  check('the button takes the visitor into the headset', entered, await run(() => window.log));
  if (!entered) throw new Error('no session');
  check('it gets light', await until(() => window.xr.active.lit && window.fade.level === 0));
  const start = await run(() => window.h.at());
  check('the visitor stands where they stood on the screen, and looks the same way', Math.hypot(start.feet[0] - 4, start.feet[1], start.feet[2] - 5) < 0.01 && Math.abs(start.heading - 0.9) < 0.01, start);
  check('the eyes are as high as the headset says', Math.abs(start.head[1] - 1.6) < 0.01, start.head);
  check('the tier is the one for headsets', await run(() => { const { tier, source } = window.engine.quality.state; return tier === 0 && source === 'xr'; }));
  const views = await picture();
  await shot('arrived');
  check('two views are drawn, each from its own eye', (await run(() => window.probe.views)) === 2 && views.leftSpread > 4 && views.rightSpread > 4 && views.apart > 0.5, views);

  // The mark a metre ahead, and then a metre behind the wall ahead.
  const ahead = (behind) => run(([behind]) => { const { head, heading } = window.h.at(), d = [-Math.sin(heading), 0, -Math.cos(heading)], far = behind ? window.navigation.site.space.raycast(head, d).distance + 1 : 1; window.mark.position.set(...head.map((v, k) => v + d[k] * far)); window.mark.visible = true; }, behind);
  await ahead(false); await pause(200); const near = await marked();
  await shot('near');
  await ahead(true); await pause(200); const far = await marked();
  await run(() => { window.mark.visible = false; });
  check(`what is near hides what is behind it, in both eyes${await run(() => window.engine.renderer.reversedDepthBuffer) ? ', with depth reversed' : ''}`, near.every((n) => n > 2000) && far.every((n) => n === 0), { near, far });

  // What a frame costs.
  const drawn = await run(() => window.h.drawn()), eyes = drawn.filter((d) => d.kind === 'draw'), copies = drawn.filter((d) => d.kind === 'copy' && d.into !== 'page');
  check(`a frame draws the home once for each eye, ${eyes[0]?.n} calls, and nothing else`, eyes.length === 2 && eyes[0].into === eyes[1].into && eyes[0].part !== eyes[1].part && eyes[0].n === eyes[1].n && !/16 bit|page/.test(eyes[0].into) && copies.length <= 1, drawn);
  check('its edges are smoothed', /framebuffer/.test(query) ? await run(() => window.engine.renderer.xr.getBaseLayer().antialias) : /smooth|4 samples/.test(eyes[0]?.into), eyes);

  // Going somewhere with the stick.
  await run(() => { window.h.aim('right', 1.2, 0, 4.6); window.h.stick('right', 0, -1); });
  check('the stick aims at the floor', await until(() => window.xr.active.locomotion.target !== null), await run(() => window.h.at()));
  await pause(300);
  await shot('aiming');
  const target = await run(() => window.h.at().target);
  await run(() => window.h.stick('right', 0, 0));
  check('letting go moves the wearer there', await until(() => window.xr.active.jumps === 1) && await run(([[x, y, z]]) => { const [a, b, c] = window.h.at().feet; return Math.hypot(a - x, b - y, c - z) < 0.01; }, target), await run(() => window.h.at()));
  await until(() => !window.fade.busy);
  await run(() => { window.h.turn(window.device.controllers.right, 0, 0.9); window.h.press('right', true); });
  await pause(400);
  await shot('refused');
  const nowhere = await run(() => { const at = window.h.at(); window.h.press('right', false); return at; });
  await pause(500);
  check('pointing at the ceiling leads nowhere', nowhere.target === null && (await run(() => window.h.at().jumps)) === 1, nowhere);

  // Turning, a step away from the middle of the play area.
  await run(() => window.device.position.set(0.3, 1.6, -0.2)); await pause(300);
  const was = await run(() => window.h.at());
  await run(() => window.h.stick('left', 1, 0));
  await pause(900);
  const turned = await run(() => window.h.at());
  await run(() => window.h.stick('left', 0, 0));
  check('a push to the side turns by 30 degrees, once', Math.abs(was.heading - turned.heading - Math.PI / 6) < 1e-3, [was.heading, turned.heading]);
  check('the head stays where it is in a turn', Math.hypot(was.head[0] - turned.head[0], was.head[2] - turned.head[2]) < 1e-3, [was.head, turned.head]);

  // The panel.
  await run(() => window.h.button('right', 'a-button', true)); await pause(120); await run(() => window.h.button('right', 'a-button', false));
  check('a button on the controller opens the panel', await until(() => window.xr.active.panel.open && window.xr.active.panel.board.mesh.visible));
  await pause(600);
  await run(() => window.h.point('right', 'light:golden hour')); await pause(200);
  await shot('panel');
  await run(() => window.h.press('right', true)); await pause(150); await run(() => window.h.press('right', false)); await pause(400);
  check('the trigger presses what the ray points at, and nobody is moved', await run(() => window.log.includes('light:golden hour') && window.h.at().jumps === 2), await run(() => [window.log, window.h.at()]));
  await run(() => { window.h.point('right', 'light:night'); }); await pause(150); await run(() => window.h.press('right', true)); await pause(150);
  await run(() => { window.h.point('right', 'home:next'); }); await pause(150); await run(() => window.h.press('right', false)); await pause(300);
  check('a press that slides off its button does nothing', await run(() => !window.log.includes('light:night') && !window.log.includes('home:next') && window.h.at().jumps === 2), await run(() => window.log));
  await run(() => window.h.point('right', 'light:night')); await pause(150); await run(() => window.h.press('right', true)); await pause(150);
  await run(() => { window.device.controllers.right.connected = false; }); await pause(500);
  check('a controller that is lost in the middle of a press presses nothing', await run(() => !window.log.includes('light:night') && window.h.at().kinds.length === 1), await run(() => window.h.at()));
  await run(() => { window.h.press('right', false); window.device.controllers.right.connected = true; }); await pause(400);
  check('it works again when it is back', await run(() => window.h.at().kinds.length === 2));
  await run(() => window.h.point('right', 'xr:menu')); await pause(150); await run(() => window.h.press('right', true)); await pause(150); await run(() => window.h.press('right', false)); await pause(300);
  check('the panel closes from its own button', await run(() => !window.h.at().open));

  // Hands instead of controllers.
  await run(() => { window.device.primaryInputMode = 'hand'; }); await pause(500);
  check('hands take over from controllers', await run(() => window.h.at().kinds.every((k) => k === 'hand') && window.h.at().kinds.length === 2), await run(() => window.h.at().kinds));
  await run(() => { const [x, , z] = window.h.at().feet; window.h.aim('right', x + 1.6, 0, z - 0.9); window.h.press('right', true); }); await pause(400);
  await shot('hands');
  const pinch = await run(() => window.h.at().target);
  await run(() => window.h.press('right', false));
  check('a pinch points and goes', pinch !== null && await until(() => window.xr.active.jumps === 3), pinch);
  await until(() => !window.fade.busy);

  // Nothing in the hands: the look does it all.
  await run(() => { window.device.hands.left.connected = window.device.hands.right.connected = false; }); await pause(2200);
  await run(() => { const at = window.h.spot('xr:menu'), d = at.sub(window.device.position).normalize(); window.h.look(Math.atan2(-d.x, -d.z), Math.asin(d.y)); }); await pause(700);
  await shot('looking');
  check('without anything in the hands, a look that rests on a button presses it', await until(() => window.xr.active.panel.open, null, 4000));
  await run(() => { window.h.look(0); window.device.primaryInputMode = 'controller'; window.device.hands.left.connected = window.device.hands.right.connected = true; window.xr.active.panel.toggle(false); }); await pause(600);

  // Looking away, and a story that takes the wearer along.
  await run(() => window.device.updateVisibilityState('visible-blurred')); await pause(200);
  await run(() => { const [x, , z] = window.h.at().feet; window.h.aim('right', x + 1, 0, z); window.h.press('right', true); }); await pause(300); await run(() => window.h.press('right', false)); await pause(400);
  check('nothing is pressed while the menu of the headset is open', await run(() => window.h.at().jumps === 3));
  await run(() => window.device.updateVisibilityState('visible')); await pause(300);
  const told = await run(() => window.navigation.flyTo([13, 4.85, 3.2], [11, 4, 1]));
  check('a story takes the wearer to its view, on another floor', told === true && await run(() => { const { feet, heading } = window.h.at(); return Math.abs(feet[1] - 3.2) < 0.01 && Math.abs(heading - Math.atan2(2, 2.2)) < 0.5; }), await run(() => window.h.at()));
  await until(() => !window.fade.busy);
  await shot('story');
  const mark = await run(() => window.h.trace.length), settled = await run(() => window.h.at());
  await run(() => window.device.recenter()); await pause(300);
  const centered = await run(() => window.h.at()), jolt = await run(([from]) => { const frames = window.h.trace.splice(from - 1); window.h.trace.push(null); return Math.max(...frames.slice(1).map((f, i) => Math.hypot(f[5] - frames[i][5], f[6] - frames[i][6]))); }, mark);
  check('when the headset sets its middle anew, the wearer stays where they are', jolt < 0.05 && Math.hypot(centered.feet[0] - settled.feet[0], centered.feet[1] - settled.feet[1], centered.feet[2] - settled.feet[2]) < 0.05, [jolt, settled.feet, centered.feet]);
  await run(async () => { const { home, navigation, fade } = window; await fade.out(0.1); navigation.setHome({ ...home, plan: { ...home.plan, id: 'another' } }); await fade.in(0.1); }); await pause(300);
  check('another home is entered at its door', await run(() => { const { site } = window.navigation, a = site.arrival(site.plan.viewpoint.eye), { feet, heading } = window.h.at(); return site.plan.id === 'another' && Math.hypot(feet[0] - a.x, feet[1] + 1.65 - a.y, feet[2] - a.z) < 0.05 && Math.abs(Math.sin((heading - a.yaw) / 2)) < 0.05; }), await run(() => window.h.at()));
  const { moves, seen, trace } = await run(() => ({ moves: window.h.moves(), seen: window.h.seen(), trace: window.h.trace.length }));
  check(`every one of ${moves} moves happened on a black frame, in ${trace} frames`, moves >= 4 && seen === 0, { moves, seen });
  await run(() => { void window.fade.out(0.05); }); await pause(500);
  const black = await picture();
  await run(() => { void window.fade.in(0.05); }); await pause(400);
  check('black is black in both eyes', black.left + black.right + black.leftSpread + black.rightSpread < 0.01, black);

  // Back to the screen.
  const left = await run(() => window.h.at());
  await run(() => window.h.button('right', 'a-button', true)); await pause(120); await run(() => window.h.button('right', 'a-button', false)); await pause(700);
  await run(() => window.h.point('right', 'xr:exit')); await pause(150); await run(() => window.h.press('right', true)); await pause(150); await run(() => window.h.press('right', false));
  check('the panel ends the session', await until(() => window.xr.state === 'idle' && !window.fade.busy));
  await pause(600);
  await shot('left');
  const after = await run(() => window.h.desktop()), view = await run(() => window.h.view());
  check('the screen is as it was: scene, tier and own choice of tier, camera, size', JSON.stringify(after) === JSON.stringify(before), Object.fromEntries(Object.entries(after).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(before[k]))));
  check('the visitor stands where the headset left them, eyes at 1.65 m', view.mode === 'walk' && Math.hypot(view.eye[0] - left.feet[0], view.eye[2] - left.feet[2]) < 0.1 && Math.abs(view.eye[1] - left.feet[1] - 1.65) < 0.02 && Math.abs(view.yaw - left.heading) < 0.05, { view, left });
  const frames = await run(() => window.probe.frames); await pause(400);
  check('the screen is drawn again', (await run(() => window.probe.frames)) > frames + 5 && (await picture()).left > 20, await picture());

  // Again, ended by the headset itself; then given up while it starts, twice in a row, and refused.
  const memory = await run(() => window.h.memory());
  const again = async () => { await page.click('#vr'); return await until(() => window.xr.state === 'running' && window.xr.active.lit); };
  check('it can be entered again', await again());
  await run(() => { void window.device.activeSession.end(); });
  check('the headset can end it', await until(() => window.xr.state === 'idle' && !window.fade.busy) && JSON.stringify(await run(() => window.h.desktop())) === JSON.stringify(before), await run(() => window.h.desktop()));
  await pause(300);
  check('a second stay leaves nothing behind', JSON.stringify(await run(() => window.h.memory())) === JSON.stringify(memory), [memory, await run(() => window.h.memory())]);
  const early = await run(async () => { const entering = window.xr.enter('vr'), twice = await window.xr.enter('vr'); await window.xr.exit(); return [await entering, twice]; });
  check('it can be given up while it starts', early[0] === 'ended' && early[1] === 'busy' && await until(() => window.xr.state === 'idle' && !window.fade.busy) && JSON.stringify(await run(() => window.h.desktop())) === JSON.stringify(before), early);
  const refused = await run(async () => { const { xr } = navigator, ask = xr.requestSession; xr.requestSession = () => Promise.reject(new DOMException('no', 'NotAllowedError')); const answer = await window.xr.enter('vr'); xr.requestSession = ask; return answer; });
  check('a no from the visitor is taken as one', refused === 'refused' && await run(() => window.xr.state === 'idle'), refused);

  // The real room.
  await run(() => { window.device.position.set(0, 1.6, 0); window.h.look(0); });
  await page.click('#ar');
  check('the home stands in the real room as a model', await until(() => window.xr.state === 'running' && window.xr.active.lit) && await run(() => { const { tabletop, scale } = window.h.at(); return tabletop && scale > 8 && window.log.includes('passthrough true') && window.engine.scene.background === null; }), await run(() => window.h.at()));
  await pause(600);
  await shot('table');
  await run(() => { const { rig, table } = window.xr.active; void rig; const c = window.device.controllers.right, at = table.at.clone(), d = at.sub(c.position).normalize(); window.h.turn(c, Math.atan2(-d.x, -d.z), Math.asin(d.y)); }); await pause(200);
  const stood = await run(() => window.xr.active.table.at.toArray());
  await run(() => window.h.press('right', true)); await pause(200);
  await run(() => { const p = window.device.controllers.right.position; p.set(p.x + 0.25, p.y, p.z); }); await pause(300);
  const carried = await run(() => window.xr.active.table.at.toArray());
  await run(() => window.h.press('right', false)); await pause(200);
  check('it can be taken along', Math.abs(carried[0] - stood[0] - 0.25) < 0.02, [stood, carried]);
  await run(() => window.h.button('right', 'a-button', true)); await pause(120); await run(() => window.h.button('right', 'a-button', false)); await pause(700);
  await run(() => window.h.point('right', 'xr:scale')); await pause(150); await run(() => window.h.press('right', true)); await pause(150); await run(() => window.h.press('right', false));
  check('and be stepped into, in its own size', await until(() => !window.xr.active.tabletop && !window.fade.busy) && await run(() => window.h.at().scale === 1));
  await pause(300);
  await shot('inside');

  // The model taken apart, from the panel and by hand.
  const menu = async () => { await run(() => window.h.button('right', 'a-button', true)); await pause(120); await run(() => window.h.button('right', 'a-button', false)); await pause(700); };
  const pick = async (id) => { await run(([id]) => window.h.point('right', id), id); await pause(150); await run(() => window.h.press('right', true)); await pause(150); await run(() => window.h.press('right', false)); await pause(300); };
  /** Raises the hand by so many metres, as fast as a hand does. */
  const raise = async (by) => { for (let i = 0; i < 12; i++) { await run(([d]) => { const p = window.device.controllers.right.position; p.set(p.x, p.y + d, p.z); }, by / 12); await page.waitForTimeout(20); } await pause(250); };
  const opened = () => run(() => window.navigation.opened?.mode ?? 'closed'), ways = () => run(() => window.log.filter((l) => l.startsWith('open ')));
  if (!(await run(() => window.xr.active.panel.open))) await menu();
  await pick('xr:scale'); await until(() => window.xr.active.tabletop && !window.fade.busy); await pause(300);
  if (!(await run(() => window.xr.active.panel.open))) await menu();
  await pick('xr:view:dollhouse');
  check('the panel takes the model apart', (await opened()) === 'dollhouse', await ways());
  await shot('dollhouse');
  await menu();
  const { scale } = await run(() => window.h.at());
  await run(() => { const { position: p } = window.device.controllers.right; p.set(0.25, 1.75, -0.35); }); await pause(100);
  await run(() => window.h.aim('right', 12, 6.4, 4)); await pause(400);
  check('a ray that rests on a room tells which one it is', await run(() => window.log.at(-1) === 'over studio' && window.xr.active.panel.dock.sheet.lines.some((l) => l.text === 'The studio')), await run(() => [window.log.at(-1), window.xr.active.panel.dock.sheet.lines.map((l) => l.text)]));
  await shot('over');
  await run(() => window.h.press('right', true)); await pause(200); await raise(0.09);
  check('a hand that lifts it sets its floors apart', (await opened()) === 'floors', await ways());
  await pause(1200);
  await run(() => window.h.press('right', false)); await pause(200);
  check('and it stays below the eyes', await run(([was]) => { const { rig } = window.xr.active, high = window.navigation.opened.rooms().map(({ room, at }) => rig.toRoom(rig.head.clone().set(at.x, at.y, at.z)).y), low = rig.toRoom(rig.head.clone().set(7, -0.8, 3)).y; return window.h.at().scale >= was && Math.max(...high) < rig.local.y - 0.19 && low > 0.3; }, scale), await run(() => window.h.at()));
  await shot('floors');
  await run(() => window.h.aim('right', 12, 15, 4)); await pause(200); await run(() => window.h.button('right', 'squeeze', true)); await pause(200); await raise(-0.25);
  check('a grip closes it on the way down', (await opened()) === 'closed' && (await ways()).slice(-2).join() === 'open dollhouse,open whole', await ways());
  await pause(900);
  await run(() => window.h.button('right', 'squeeze', false)); await pause(100);
  await run(() => { const { position: p } = window.device.controllers.right; p.set(0.25, 1.75, -0.35); }); await pause(100);
  await run(() => window.h.aim('right', 11, 9.6, 3)); await pause(400);
  check('the strip says that the roof comes off', await run(() => window.xr.active.panel.dock.sheet.lines.some((l) => /Lift the roof/.test(l.text))), await run(() => window.xr.active.panel.dock.sheet.lines));
  await run(() => window.h.button('right', 'squeeze', true)); await pause(200); await raise(0.08); await run(() => window.h.button('right', 'squeeze', false)); await pause(700);
  check('and takes the roof off', (await opened()) === 'dollhouse' && (await run(() => !window.log.some((l) => l.startsWith('tap')))), await ways());
  await run(() => window.h.aim('right', 12, 6.4, 4)); await pause(300); await run(() => window.h.press('right', true)); await pause(120); await run(() => window.h.press('right', false));
  check('a room that is tapped is stepped into, and the home closes around the wearer', await until(() => !window.xr.active.tabletop && !window.fade.busy) && await run(() => { const { feet, scale } = window.h.at(); return scale === 1 && window.navigation.opened === null && window.log.includes('tap studio') && window.log.includes('inside') && feet[0] > 7.5 && Math.abs(feet[1] - 6.4) < 0.05; }), await run(() => [window.h.at(), window.log.slice(-6)]));
  await pause(300);
  await shot('stepped');
  await run(() => { window.dispatchEvent(new PageTransitionEvent('pagehide')); });
  check('it ends when the page is left, and the sky is back', await until(() => window.xr.state === 'idle' && !window.fade.busy) && await run(() => window.log.at(-2) === 'passthrough false') && JSON.stringify(await run(() => window.h.desktop())) === JSON.stringify(before), await run(() => window.log.slice(-4)));
  await page.close();
} catch (error) { failed++; console.log(`FAIL ${error.stack}`); } finally { await browser.close(); await server.close(); }
check('nothing was asked of another server', elsewhere.size === 0, [...elsewhere]);
console.log([...new Set(problems)].slice(0, 12).join('\n') || 'no console problems');
process.exit(failed || problems.some((p) => !p.startsWith('warning')) ? 1 : 0);

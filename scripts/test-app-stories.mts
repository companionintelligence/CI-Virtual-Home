// @check-house skip — requires a built full gallery and Chromium
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { ROOT, serve, loadPlaywright, LAUNCH_ARGS, stubGoogleFonts, parseArgs } from './portal-lib.mts';
import { hubAlternatives } from '../assets/story/uncloud.ts';
import { type Directory, listing } from '../assets/story/app-stories.ts';

const args = parseArgs(process.argv.slice(2));
const dir = path.resolve(args.dir || path.join(ROOT,'dist'));
const data: Directory = JSON.parse(fs.readFileSync(path.join(dir,'story/directory.json'),'utf8'));
const feed = JSON.parse(fs.readFileSync(path.join(ROOT,'content/story/hub-listings.json'),'utf8'));
const links = fs.readFileSync(path.join(dir,'_redirects'),'utf8').trim().split('\n');
assert.equal(links.length, feed.apps.length);
assert.deepEqual(data.stories.map(a=>a.id).sort(),feed.apps.map(a=>a.id).sort());
assert.equal(new Set(links.map(l=>l.split(' ')[0])).size,links.length);
assert.equal(data.places.length,44);
for (const row of data.stories) {
  const [from, dest, status] = links.find(l=>l.startsWith('/s/'+row.id+' '))!.split(' ');
  const params = new URL(dest,'https://homes.ci.computer').searchParams;
  assert.equal(from, '/s/'+row.id);
  assert.equal(status, '302');
  assert.equal(params.get(row.family ? 'house':'space'),row.place);
  assert.equal(params.get(row.film?'utm_content':'app'), row.film||row.id);
  if (row.family) {
    assert.equal(params.get('beat'),row.beat);
    assert.equal(params.get('family'),row.family);
  }
  const app = feed.apps.find(a=>a.id===row.id);
  assert.deepEqual(row.alternatives,app.replaces || app.alternatives);
  if (!row.film) assert.ok(row.hook && row.tip && row.outcome && row.action);
}
const server = await serve(dir, '/preview/');
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({args:LAUNCH_ARGS});
const origin = args.origin || server.url();
const rows = data.stories.filter(a=>!a.film);
const cases = data.places.filter(p=>args.apps || p.work || !data.stories.some(a=>a.place===p.id && a.film))
  .flatMap(p=> {
    const choices = rows.filter(a=>a.place===p.id);
    if (args.apps) return choices.filter(a=>args.apps.split(',').includes(a.id));
    const winner = choices.find(a=>a.alternatives.length && !a.deprecated) || choices[0];
    return winner ? [winner] : [];
  }).sort((a,b)=>Number(!a.family)-Number(!b.family)).reverse();
const jobs = cases.flatMap((row,i)=>(args.both?[true,false]:[i%2===0]).map(mobile=>({row,mobile})));
const shots = args.shots && path.resolve(args.shots);
const failures: string[] = [];
async function open(mobile) {
  const page = await browser.newPage({viewport:mobile ? {width:390,height:844}:{width:1366,height:820},
    isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce'});
  page.setDefaultTimeout(12000);
  if (!args.origin) await stubGoogleFonts(page,server.origin);
  page.on('request', (request: { url(): string }) => {
    const { hostname } = new URL(request.url());
    if (/(^|\.)(?:googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|cloudflareinsights\.com)$/.test(hostname))
      failures.push('Unexpected analytics request to ' + hostname);
  });
  return page;
}
async function worker() {
  while (jobs.length) {
    const {row,mobile} = jobs.shift()!;
    const page = await open(mobile);
    const errors:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    const id=row.place+'-'+row.id+'-'+(mobile?'phone':'desktop');
    const shot = async (label:string) => { if (shots) await page.screenshot({path:path.join(shots,id+'-'+label+'.jpg'),quality:83}); };
    try {
      await page.goto(origin+'s/'+row.id,{waitUntil:'domcontentloaded',timeout:65000});
      const story = page.locator('.app-story[data-app="'+row.id+'"]');
      await story.waitFor({ timeout:75000 });
      if (row.family) {
        assert.equal(await page.locator('.vh').first().getAttribute('data-beat'),row.beat);
        assert.equal(await page.locator('.st-demo-pin').count(),0);
      } else {
        await page.waitForSelector('.ci-workplace canvas',{timeout:15000});
        await page.waitForTimeout(380);
        assert.equal(await page.locator('.wp-pin').count(),4);
      }
      assert.equal(await story.locator('.app-compare').getAttribute('href'), hubAlternatives);
      assert.equal(await story.locator('.app-hook').textContent(),row.hook);
      assert.equal(await story.locator('a.app-store-link').first().getAttribute('href'),listing(row.id));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await shot('before');
      const example = story.locator('.app-action');
      assert.equal(await example.textContent(), row.family
        ? 'You could use it to ' + row.action.replace(/^./, c => c.toLowerCase()) + '.'
        : 'Use case example');
      await example.click();
      assert.equal(await story.locator('.app-answer').innerText(),row.outcome);
      assert.ok((await story.locator('.app-tip').innerText()).includes(row.tip));
      await shot('after');
      await story.locator('.app-disclosure summary').click();
      await story.locator('.app-disclosure p').first().waitFor();
      await story.locator('.app-replay').click();
      if (!row.family) {
        for(const btn of await page.locator('#stations button').all()) {
          assert.ok(await btn.isEnabled());
          await btn.click();
          const app = new URL(page.url()).searchParams.get('app');
          assert.equal(data.stories.find(a=>a.id===app)?.beat,await btn.getAttribute('data-station'));
          assert.equal(await page.locator('.app-story').getAttribute('data-app'),app);
        }
      } else {
        await page.locator('.st-look').click();
        await page.waitForSelector('.vh-flybar');
        await page.keyboard.press('Escape');
        await story.waitFor();
      }
      assert.deepEqual(errors,[]);
      console.log('PASS',id);
    } catch(e) {
      failures.push(id);console.log('FAIL',id,errors,String(e).slice(0,300));
      await shot('error').catch(()=>{});
    } finally { await page.close(); }
  }
}
try {
  for (const mobile of [true,false]) {
    const page = await open(mobile);
    await page.goto(origin+'apps',{waitUntil:'domcontentloaded'});
    await page.waitForSelector('.app-card');
    if (shots) await page.screenshot({path:path.join(shots,'apps-'+mobile+'.jpg')});
    const button = page.locator('#more');
    while(await button.isVisible()) await button.click();
    const shown = await page.locator('.app-card').evaluateAll(els=>els.map(c=>[c.dataset.app,c.querySelector('.app-open').getAttribute('href'),c.querySelector('.app-store-link').getAttribute('href')]));
    assert.equal(shown.length, feed.apps.length);
    for(const [id,scene,url] of shown) assert.deepEqual([scene,url],['./s/'+id,listing(id)]);
    assert.equal(await page.locator('.directory > .app-compare').getAttribute('href'), hubAlternatives);
    const acted = await page.evaluate(async (category) => {
      const {storyControls, directory, listing, disclosure} = await import(new URL('./assets/story/app-stories.js',location.href).href);
      const data = await directory();
      let count = 0;
      for (const row of data.stories) {
        if (row.film) continue;
        const card = storyControls(row,data.checked);
        const result = card.querySelector('.app-result');
        if (!result.hidden || card.querySelector('a').href !== listing(row.id)) throw Error(row.id);
        if (card.querySelector('.app-compare')?.getAttribute('href') !== category) throw Error(row.id);
        const example = card.querySelector('.app-action');
        const label = example.textContent;
        if (row.family) {
          if (!/^You could use it to [a-z].*[^.!?]\.$/.test(label) ||
              label.slice('You could use it to '.length, -1).toLowerCase() !== row.action.toLowerCase()) throw Error(row.id);
        } else if (label !== 'Use case example') throw Error(row.id);
        example.click();
        if (result.hidden || !result.textContent.includes(row.tip) || !result.textContent.includes(row.outcome)) throw Error(row.id);
        if (!card.querySelector('details').textContent.includes(disclosure(row))) throw Error(row.id);
        card.querySelector('.app-replay').click();
        if (!result.hidden) throw Error(row.id);
        count++;
      }
      return count;
    }, hubAlternatives);
    assert.equal(acted,rows.length);
    console.log('PASS scripted examples',mobile,acted);
    await page.locator('#search').fill('Google Photos');
    await page.locator('[data-app="immich"]').waitFor();
    await page.locator('#search').fill('');
    await page.locator('#scope').selectOption('alternatives');
    assert.equal(await page.locator('#results').innerText(),data.stories.filter(s=>s.alternatives.length).length+' stories');
    console.log('PASS directory',mobile,shown.length);
    await page.close();
  }
  await Promise.all(Array.from({length:Number(args.workers || 2)},worker));
} finally {await browser.close();await server.close();}
assert.deepEqual(failures,[]);

// The site as it is sent out: `vite build --mode site`, kept in memory.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';
import type { Rolldown } from 'vite';
import { beforeAll, describe, expect, test } from 'vitest';
import { APP, ROOT } from '../data/repo.ts';
import { routes, shortLinks } from '../render.ts';
import { tagsOf } from './pages.ts';

const out = new Map<string, string | Uint8Array>();
const text = (file: string): string => { const found = out.get(file); expect(found, `${file} was not built`).toBeDefined(); return typeof found === 'string' ? found : new TextDecoder().decode(found); };
beforeAll(async () => {
  const done = await build({ root: APP, configFile: path.join(APP, 'vite.config.ts'), mode: 'site', logLevel: 'silent', build: { write: false } }) as Rolldown.RolldownOutput;
  for (const item of done.output) out.set(item.fileName, item.type === 'chunk' ? item.code : item.source);
}, 60_000);

describe('the built site', () => {
  test('has every page and the files beside them', () => {
    for (const route of routes) expect(text(`${route || 'index'}.html`), route).toContain('<!doctype html>');
    for (const file of ['robots.txt', 'sitemap.xml', '_headers', '_redirects', 'site.webmanifest', 'app-links.tsv', 'story/directory.json', 'portal/campaign.js', 'portal/campaign.json']) expect(text(file).length, file).toBeGreaterThan(10);
    expect([...out.keys()].filter(f => /^(?:src|site|test|content)\//.test(f))).toEqual([]);
  });
  test('names no file that is not sent', () => {
    for (const route of routes) {
      const base = route === '404' ? '' : route, wrong = new Set<string>();
      for (const t of tagsOf(text(`${route || 'index'}.html`))) {
        for (const value of [t.at.src, t.at.poster, ...(t.name === 'link' ? [t.at.href] : []), ...(t.at.srcset ?? t.at.imagesrcset ?? '').split(', ').map(s => s.split(' ')[0])]) {
          if (!value || t.at.rel === 'canonical') continue;
          const at = new URL(value, `https://a.test/${base}`).pathname.slice(1);
          if (!out.has(at) && !fs.existsSync(path.join(APP, 'public', at))) wrong.add(value);
        }
      }
      expect([...wrong], route).toEqual([]);
    }
  });
  test('no page can meet a script or a style sheet from another day: the contents are in every address', () => {
    // The host keeps a script for four hours, whatever _headers says.
    const campaign = `portal/campaign.js?v=${createHash('sha256').update(text('portal/campaign.js')).digest('hex').slice(0, 10)}`;
    for (const route of routes) {
      const root = route === '404' ? '/' : route.includes('/') ? '../' : './';
      const named = tagsOf(text(`${route || 'index'}.html`)).flatMap(t => (t.name === 'script' ? t.at.src : t.at.rel === 'stylesheet' ? t.at.href : undefined) ?? []);
      expect(named.filter(a => !/^(?:\/|\.{1,2}\/)assets\/[\w.-]+-[\w-]{8}\.(?:js|css)$/.test(a)), route).toEqual(route === 'room-creator' ? [] : [root + campaign]);
    }
  });
  test('the style sheets and scripts name no file that is not sent either', () => {
    for (const [file, body] of out) {
      if (file.endsWith('.css')) for (const [, url] of String(body).matchAll(/url\(["']?([^)"']+)["']?\)/g)) {
        if (/^(?:data:|#)/.test(url)) continue;
        const at = new URL(url, `https://a.test/${file}`).pathname.slice(1);
        expect(out.has(at) || fs.existsSync(path.join(APP, 'public', at)), `${file}: ${url}`).toBe(true);
      }
      if (file.endsWith('.js') && file.startsWith('assets/')) expect(String(body), file).not.toMatch(/\bfrom\s*["'](?!\.)/);
    }
  });
  test('the frosted glass is written for every browser', () => {
    // The minifier writes the prefix itself; where a style sheet has both spellings, it can keep the prefixed one alone, and Chrome and Firefox do not read that.
    const css = [...out].filter(([file]) => file.endsWith('.css')).map(([, body]) => String(body)).join('\n'), plain = css.match(/(?<!-)backdrop-filter:/g) ?? [];
    expect(plain.length).toBeGreaterThan(3);
    expect(css.match(/-webkit-backdrop-filter:/g)?.length).toBe(plain.length);
  });
  test('the front page’s styles and scripts stay under 150 KB, and no page carries a framework or the 3D engine', () => {
    /** A page's own files and everything they import. */
    const weigh = (route: string): { raw: number; sent: number } => {
      const seen = new Set<string>(), add = (file: string): void => {
        if (seen.has(file)) return;
        seen.add(file);
        for (const [, next] of text(file).matchAll(/(?:from|import)\s*["'](\.[^"']+)["']/g)) add(path.posix.join(path.posix.dirname(file), next));
      };
      for (const t of tagsOf(text(`${route || 'index'}.html`))) {
        const value = t.name === 'script' ? t.at.src : t.name === 'link' && t.at.rel === 'stylesheet' ? t.at.href : '';
        if (value) add(new URL(value, `https://a.test/${route}`).pathname.slice(1));
      }
      return { raw: [...seen].reduce((n, f) => n + Buffer.byteLength(text(f)), 0), sent: [...seen].reduce((n, f) => n + gzipSync(text(f)).length, 0) };
    };
    for (const route of ['', 'apps', 'workplace', 'homes/seraphine', 'family/brennan']) {
      const { raw, sent } = weigh(route);
      expect(raw, `${route || 'front'} ${raw}`).toBeLessThan(route === '' ? 150_000 : 160_000);
      expect(sent, `${route || 'front'} ${sent}`).toBeLessThan(45_000);
    }
  });
  test('the rules for Cloudflare Pages hold', () => {
    const headers = text('_headers'), redirects = text('_redirects').trim().split('\n');
    // No header value may be longer than 2,000 characters; a file has at most 100 rules.
    expect(headers.split('\n').every(line => line.length < 2000)).toBe(true);
    expect(headers.split('\n').filter(line => line.startsWith('/')).length).toBeLessThan(100);
    expect(headers).toMatch(/^\/\*\n/m);
    expect(headers).toMatch(/\/assets\/\*\n[\s\S]*?immutable/);
    // Only files named by their contents may be kept for a year.
    for (const file of out.keys()) if (file.startsWith('assets/')) expect(file).toMatch(/-[\w-]{8}\.\w+$/);
    for (const file of out.keys()) if (/^portal\/(?:apps|ci)\//.test(file)) expect(file).toMatch(/\.[0-9a-f]{8,}\.\w+$/);
    expect(redirects.length).toBeLessThanOrEqual(2000);
    expect(redirects.filter(line => line.startsWith('/s/'))).toHaveLength(shortLinks.size);
    // A rule is read before the files are: none may stand in the way of a page.
    for (const line of redirects) expect(routes.includes(line.split(' ')[0].slice(1)), line).toBe(false);
  });
  test('the pictures and films of the portal are the repository’s own, byte for byte', () => {
    const sent = [...out].filter(([file]) => file.startsWith('portal/'));
    expect(sent.length).toBeGreaterThan(200);
    for (const [file, body] of sent.filter((_, i) => i % 25 === 0)) expect(Buffer.from(body as Uint8Array).equals(fs.readFileSync(path.join(ROOT, file))), file).toBe(true);
  });
});

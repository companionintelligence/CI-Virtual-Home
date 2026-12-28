import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { extname, join, relative, resolve } from 'node:path';
import { runnerImport, type Plugin } from 'vite';
import { codeOf } from '../scripts/shares/plugin.ts';

/** site/render.ts. It is loaded, not imported: it runs in Node with the repository's own .mts modules, which this configuration does not compile. */
interface Renderer {
  routes: readonly string[];
  renderPage(route: string, asset: (source: string, root: string) => string): string | null;
  shortLinks: ReadonlyMap<string, string>;
  posters(): Record<string, object>;
  playerHead(title: string, description: string): string;
  CAMPAIGN: string;
  files(): Record<string, string>;
  portalFiles(texts: Iterable<string>): string[];
}
const APP = resolve(import.meta.dirname, '..'), REPO = resolve(APP, '..');
const RENDER = join(APP, 'site/render.ts');
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.tsv': 'text/tab-separated-values; charset=utf-8', '.xml': 'application/xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.woff2': 'font/woff2',
};
/** The addresses this plugin answers in development: the pages, the short links and the files beside them. test/plugin.test.ts holds the two lists to render.ts. */
const PAGE = /^\/(?:|index\.html|village|apps|workplace|people|county(?:-year)?|user-stories|404|room-creator|(?:homes|family)(?:\/[\w-]+)?|company\/[\w-]+|s\/[\w-]+)\/?$/;
const BESIDE = new Set(['robots.txt', 'sitemap.xml', '_headers', '_redirects', 'app-links.tsv', 'story/directory.json', 'site.webmanifest']);
export const answers = (path: string): boolean => PAGE.test(path) || BESIDE.has(path.slice(1));

function send(res: ServerResponse, status: number, type: string, body: string): void {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
  res.end(body);
}
/** A file, whole or the part a video player asks for. */
function sendFile(req: IncomingMessage, res: ServerResponse, file: string): void {
  const size = statSync(file).size, range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
  const start = range ? Number(range[1]) : 0, end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  res.writeHead(range ? 206 : 200, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Content-Length': end - start + 1, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache',
    ...(range && { 'Content-Range': `bytes ${start}-${end}/${size}` }),
  });
  if (req.method === 'HEAD') res.end(); else createReadStream(file, { start, end }).pipe(res);
}
const move = (res: ServerResponse, to: string): void => { res.writeHead(302, { Location: to }); res.end(); };
/** Rocket Loader, which Cloudflare may put in front of the site, must leave every script alone. */
const guarded = (html: string): string => html.replace(/<script(?![^>]*(?:data-cfasync|application\/(?:ld\+)?json))/g, '<script data-cfasync="false"');

/** The 2D site around the 3D player: pages written from the repository's data, served as they are in development and written out in a build. */
export function site(): Plugin {
  let loaded: Promise<Renderer> | undefined;
  const once = (): Promise<Renderer> => loaded ??= runnerImport<Renderer>(RENDER, { configFile: false, root: APP, logLevel: 'error' }).then(r => r.module);
  let current: () => Promise<Renderer> = once, developing = false;
  const sources = (folder: string, kind: string): string[] => readdirSync(join(APP, 'site', folder)).filter(f => f.endsWith(kind) && !f.startsWith('_')).map(f => `site/${folder}/${f}`);

  return {
    name: 'virtual-homes-site',
    // `vite build` makes the site and the player; `vite build --mode site` the 2D pages alone, in a folder of their own unless --outDir names one.
    config: (user, { command, mode }) => (command === 'build' ? {
      build: {
        ...(mode === 'site' && !user.build?.outDir && { outDir: 'dist/site' }),
        rolldownOptions: {
          input: {
            ...(mode !== 'site' && { tour: join(APP, 'tour.html') }),
            ...Object.fromEntries(sources('client', '.ts').filter(f => !/\/(story|dom|films)\.ts$/.test(f)).map(f => [`page-${f.slice(12, -3)}`, join(APP, f)])),
            ...Object.fromEntries(sources('styles', '.css').filter(f => !f.endsWith('/tokens.css')).map(f => [`style-${f.slice(12, -4)}`, join(APP, f)])),
          },
        },
      },
    } : undefined),

    transformIndexHtml: {
      order: 'post',
      async handler(html, { path }) {
        if (!path.endsWith('tour.html')) return html;
        // While a page of the site is being edited the player still opens, without its poster. A build stops.
        const render = await current().catch((error: unknown) => { if (!developing) throw error; return null; });
        if (!render) return guarded(html);
        const { playerHead, CAMPAIGN } = render, places = Object.fromEntries(Object.entries(render.posters()).map(([id, poster]) => { const code = codeOf(id); return [id, code.length > 0 ? { ...poster, code } : poster]; })), title = /<title>([^<]*)</.exec(html)?.[1] ?? '', words = /(<meta name="description" content="([^"]*)">)/.exec(html);
        return guarded(html.replace('portal/campaign.js', CAMPAIGN).replace('<!-- places -->', () => JSON.stringify(places).replace(/</g, '\\u003c')).replace(words?.[1] ?? '</title>', found => `${found}\n${playerHead(title, words?.[2] ?? '')}`));
      },
    },

    configureServer(server) {
      developing = true;
      current = () => server.ssrLoadModule(RENDER) as Promise<unknown> as Promise<Renderer>;
      // Only the site's own pages listen for this (client/site.ts): a home that is open in 3D is left alone.
      server.watcher.on('change', (file) => { if (file.startsWith(join(APP, 'site')) && !/\/(client|styles|test)\//.test(file)) server.ws.send({ type: 'custom', event: 'site:changed' }); });
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        const url = new URL(req.url ?? '/', 'http://localhost'), path = url.pathname;
        if (path === '/tour') { req.url = `/tour.html${url.search}`; return next(); }
        if (path.startsWith('/portal/')) {
          const file = join(REPO, path);
          return existsSync(file) && statSync(file).isFile() ? sendFile(req, res, file) : next();
        }
        // The player's files and the workbench pages go on from here before any of the site is loaded.
        if (!answers(path)) return next();
        void (async () => {
          const site = await current(), text = BESIDE.has(path.slice(1)) ? site.files()[path.slice(1)] : undefined;
          if (text !== undefined) return send(res, 200, TYPES[extname(path)] ?? 'text/plain; charset=utf-8', text);
          const short = site.shortLinks.get(path);
          if (short) return move(res, short);
          const route = path === '/index.html' ? '' : path.slice(1).replace(/\/$/, ''), asset = (source: string): string => `/${source}`;
          if (route === 'homes' || route === 'family') return move(res, '/');
          const page = site.renderPage(route, asset);
          send(res, page === null || route === '404' ? 404 : 200, TYPES['.html'], await server.transformIndexHtml(req.url ?? '/', page ?? site.renderPage('404', asset)!));
        })().catch(next);
      });
    },

    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const built = new Map<string, string>();
        for (const item of Object.values(bundle)) {
          if (item.type === 'chunk' && item.facadeModuleId) built.set(relative(APP, item.facadeModuleId), item.fileName);
          else if (item.type === 'asset') for (const name of item.originalFileNames) built.set(name.startsWith('/') ? relative(APP, name) : name, item.fileName);
        }
        const render = await once();
        const asset = (source: string, root: string): string => {
          const name = source.startsWith('portal/') ? source : built.get(source);
          if (!name) this.error(`${source} was not built`);
          return root + name;
        };
        const texts: string[] = [];
        const write = (fileName: string, source: string): void => { texts.push(source); this.emitFile({ type: 'asset', fileName, source }); };
        for (const route of render.routes) write(`${route || 'index'}.html`, render.renderPage(route, asset)!);
        for (const [name, text] of Object.entries(render.files())) write(name, text);
        texts.push(JSON.stringify(render.posters()));
        // The tours' own stories (scripts/build-stories.mjs) name logos and pictures under portal/ as well.
        const stories = join(APP, 'public/stories');
        if (existsSync(stories)) for (const file of readdirSync(stories)) if (file.endsWith('.json')) texts.push(readFileSync(join(stories, file), 'utf8'));
        for (const file of render.portalFiles(texts)) this.emitFile({ type: 'asset', fileName: file, source: readFileSync(join(REPO, file)) });
      },
    },

    /** `vite preview` answers as Cloudflare Pages does: no .html in an address, the redirects, and the 404 page for the rest. */
    configurePreviewServer(server) {
      const out = resolve(APP, server.config.build.outDir), rules = new Map<string, string>();
      if (existsSync(join(out, '_redirects'))) for (const line of readFileSync(join(out, '_redirects'), 'utf8').split('\n')) { const [from, to] = line.split(' '); if (to) rules.set(from, to); }
      server.middlewares.use((req, res) => {
        const url = new URL(req.url ?? '/', 'http://localhost'), path = decodeURIComponent(url.pathname);
        const to = rules.get(path);
        if (to) return move(res, to.includes('?') || !url.search ? to : to + url.search);
        const file = join(out, path.includes('..') ? '/' : path);
        if (path !== '/' && path.endsWith('.html')) return move(res, path.replace(/(index)?\.html$/, '') + url.search);
        if (extname(path) && existsSync(file) && statSync(file).isFile()) return sendFile(req, res, file);
        if (path !== '/' && path.endsWith('/') && existsSync(`${file.replace(/\/$/, '')}.html`)) return move(res, path.slice(0, -1) + url.search);
        const page = path === '/' ? join(out, 'index.html') : `${file.replace(/\/$/, '')}.html`;
        if (existsSync(page)) return send(res, 200, TYPES['.html'], readFileSync(page, 'utf8'));
        const missing = join(out, '404.html');
        if (existsSync(missing)) send(res, 404, TYPES['.html'], readFileSync(missing, 'utf8'));
        else send(res, 503, 'text/plain; charset=utf-8', `No site is built in ${out}. Run "pnpm build" first.\n`);
      });
    },
  };
}

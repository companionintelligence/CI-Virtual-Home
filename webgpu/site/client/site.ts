// On every page: the gold bar's pause button, the menu on a phone, and a screenshot opened larger. All of it works without this file.
import { all, closable, icon, make, one, plainClick } from './dom.ts';

const bar = one('.ticker'), pause = one<HTMLButtonElement>('[data-ticker]');
if (bar && pause) pause.onclick = () => pause.setAttribute('aria-pressed', String(bar.toggleAttribute('data-paused')));

const menu = one<HTMLDetailsElement>('.bar-more');
if (menu) {
  const shut = (focus: boolean): void => { if (!menu.open) return; menu.open = false; if (focus) one('summary', menu)?.focus(); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(true); });
  document.addEventListener('click', (e) => { const at = e.target as Element; if (!menu.contains(at) || at.closest('a')) shut(false); });
}

let zoom: HTMLDialogElement | undefined;
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[data-zoom]'), small = link && one<HTMLImageElement>('img', link);
  if (!link || !small || !plainClick(e)) return;
  e.preventDefault();
  if (!zoom) {
    zoom = make('dialog', { class: 'zoom', 'aria-label': 'Screenshot' }, make('button', { type: 'button', class: 'player-close', 'data-close': '', 'aria-label': 'Close' }, icon('close')), make('img', { alt: '' }), make('p'));
    document.body.append(zoom);
    closable(zoom);
  }
  const picture = one<HTMLImageElement>('img', zoom)!, words = link.closest('figure')?.querySelector('figcaption');
  Object.assign(picture, { src: link.href, alt: small.alt, width: small.width, height: small.height });
  picture.style.aspectRatio = `${small.getAttribute('width')} / ${small.getAttribute('height')}`;
  one('p', zoom)!.textContent = words ? [...words.childNodes].map(n => n.textContent?.trim()).filter(Boolean).join('. ') : '';
  zoom.showModal();
});

// portal/campaign.js carries an ad's tags on to three pages of ci.computer. The products named here have pages of their own there, and their visitors came from the same ad.
const tags = Object.entries((window as { CICampaign?: { params(): Record<string, string> } }).CICampaign?.params() ?? {});
if (tags.length) for (const link of all<HTMLAnchorElement>('a[href^="https://ci.computer/"]')) {
  const url = new URL(link.href);
  if (!/^\/(hub|memory|scan|compass|store)\b/.test(url.pathname)) continue;
  for (const [key, value] of tags) if (!url.searchParams.has(key)) url.searchParams.set(key, value);
  link.href = url.href;
}

// A page that opens at an anchor is there at once; from then on it scrolls smoothly (site.css).
const settled = (): void => document.documentElement.classList.add('settled');
if (document.readyState === 'complete') settled(); else addEventListener('load', () => setTimeout(settled), { once: true });

// In development: a page or its data was edited (plugin.ts).
import.meta.hot?.on('site:changed', () => location.reload());

// An address with a moment in it (#b-…) opens what is folded away there.
const reveal = (): void => { const id = decodeURIComponent(location.hash.slice(1)); const at = id && document.getElementById(id); if (at) for (const d of all<HTMLDetailsElement>('details', at)) d.open = true; };
if (location.hash.startsWith('#b-')) reveal();
addEventListener('hashchange', () => { if (location.hash.startsWith('#b-')) reveal(); });

// Samples stay silent until requested. Switching speakers or leaving the page cancels playback.
const samples = all<HTMLButtonElement>('[data-quay-voice]');
if (samples.length && typeof Audio !== 'undefined') {
  const player = new Audio();
  let current: HTMLButtonElement | undefined;
  const stop = (): void => {
    player.onended = player.onerror = null;
    player.pause();
    current?.setAttribute('aria-pressed','false');
    current = undefined;
  };
  for (const sample of samples) {
    sample.hidden = false;
    sample.onclick = () => {
      const same = current === sample;
      stop();
      if (same) return;
      current = sample;
      const note = one('.quay-voice-note', sample.closest('li')!)!;
      note.textContent = '';
      sample.setAttribute('aria-pressed','true');
      const failed = (): void => {
        if (player.onerror !== failed) return;
        stop();
        note.textContent = 'Audio unavailable. Read the line above.';
      };
      player.src = sample.dataset.quayVoice!;
      player.onended = stop;
      player.onerror = failed;
      void player.play().catch(failed);
    };
  }
  addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  const film = one<HTMLAnchorElement>('.quay-trailer a');
  const dialog = one<HTMLDialogElement>('.quay-screen');
  const video = dialog && one<HTMLVideoElement>('video', dialog);
  if (film && dialog && video && typeof dialog.showModal === 'function') {
    closable(dialog, () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
    });
    film.onclick = event => {
      if (!plainClick(event)) return;
      event.preventDefault();
      stop();
      dialog.showModal();
      video.src = film.href;
      void video.play().catch(() => { /* The native controls are still available. */ });
    };
  }
}

// The five films play over the page. Without this file each card's link opens the film itself.
import { all, closable, one, plainClick } from './dom.ts';

export function films(): void {
  const player = one<HTMLDialogElement>('[data-player]'), video = player && one<HTMLVideoElement>('video', player);
  if (!player || !video || typeof player.showModal !== 'function') return;
  const failed = one('.player-fail', player)!, ways = one('.actions', player)!;
  closable(player, () => { video.pause(); video.removeAttribute('src'); video.load(); });
  // Taking the source away also fires "error"; only a film that was asked for can fail.
  video.addEventListener('error', () => { if (video.hasAttribute('src')) failed.hidden = false; });
  for (const card of all('[data-film]')) {
    const link = one<HTMLAnchorElement>('.film-play', card)!, room = one<HTMLAnchorElement>('.moment-go a', card)!;
    link.addEventListener('click', (e) => {
      if (!plainClick(e)) return;
      e.preventDefault();
      failed.hidden = true;
      player.setAttribute('aria-label', one('h3', card)!.textContent!);
      const way = room.cloneNode(true) as HTMLAnchorElement;
      way.className = 'btn';
      ways.replaceChildren(way);
      video.poster = one<HTMLImageElement>('img', link)!.currentSrc;
      video.src = link.href;
      player.showModal();
      void video.play().catch(() => { /* The film waits for its own play button. */ });
    });
  }
}

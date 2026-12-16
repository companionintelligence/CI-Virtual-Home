// Static family/home links remain usable without this script. On pointer,
// touch and keyboard activation, show one native detail dialog.
import { listing } from '../assets/story/app-stories.js';
import { SIGNOFF } from '../assets/story/types.js';
import { stories } from '../assets/story/uncloud.js';

const grid = document.getElementById('grid');
const dialog = document.getElementById('home-dialog');
const loading = document.getElementById('gallery-loading');
let trigger;

// Fetch a second image only when somebody shows interest. A slow or missing
// interior never hides the exterior or prevents opening the tour.
function preview(link) {
  const src = link.closest('.home-card').dataset.inside;
  if (!src || link.querySelector('.tile-inside')) return;
  const image = new Image(1280, 720);
  image.alt = '';
  image.className = 'tile-inside';
  image.onload = () => image.classList.add('loaded');
  image.onerror = () => image.remove();
  image.src = src;
  link.querySelector('img').after(image);
}

function enhance() {
  for (const link of grid.querySelectorAll('.home-tile')) {
    const { id } = link.closest('.home-card').dataset;
    const story = stories[id];
    link.id = 'home-' + id;
    link.setAttribute('aria-haspopup', 'dialog');
    if (!link.closest('[data-inside]') || !story) {
      const question = link.querySelector('.tile-hook');
      if (question) {
        const prompt = question.cloneNode(true);
        prompt.className = 'tile-question';
        link.querySelector('.tile-peek-inner').prepend(prompt);
      }
      continue;
    }
    link.setAttribute('aria-label', [link.querySelector('h2').textContent, story.question, story.action].join(' · '));
    const question = document.createElement('span');
    question.className = 'tile-question';
    question.textContent = story.question;
    link.querySelector('.tile-peek-inner').prepend(question);
    link.querySelector('.tile-invite').textContent = story.action;
    link.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') preview(link); });
    link.addEventListener('focus', () => preview(link));
  }
  const watch = document.getElementById('watch-story');
  const player = document.getElementById('story-player');
  const video = player.querySelector('video');
  const failure = player.querySelector('[role="status"]');
  const tour = document.getElementById('detail-tour');
  const storyTour = document.getElementById('story-tour');
  const replay = document.createElement('button');
  replay.type = 'button';
  replay.textContent = 'Replay';
  replay.addEventListener('click', () => {
    video.currentTime = 0;
    video.focus();
    play();
  });
  function unavailable() {
    if (!player.open) return;
    replay.remove();
    failure.hidden = false;
    video.hidden = true;
  }
  function play() {
    video.play().catch(e => {
      // A playback preference can block autoplay. Native controls still work.
      if (e.name === 'NotSupportedError') unavailable();
    });
  }
  watch.addEventListener('click', () => {
    const card = trigger.closest('.home-card');
    document.getElementById('story-title').textContent = card.querySelector('h2').textContent + ' · ' + SIGNOFF;
    storyTour.href = tour.getAttribute('href');
    storyTour.querySelector('span').textContent = stories[card.dataset.id].action;
    failure.hidden = true;
    video.hidden = false;
    player.showModal();
    video.src = card.dataset.film;
    play();
  });
  video.addEventListener('ended', () => {
    if (!player.open) return;
    player.querySelector('.story-actions').append(replay);
    storyTour.focus({ preventScroll: true });
  });
  video.addEventListener('play', () => replay.remove());
  video.addEventListener('error', unavailable);
  player.addEventListener('close', () => {
    replay.remove();
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
  grid.addEventListener('click', event => {
    const link = event.target.closest('.home-tile');
    if (!link || !dialog?.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    const card = link.closest('.home-card');
    trigger = link;
    const demo = card.dataset.film && stories[card.dataset.id];
    watch.hidden = !card.dataset.film;
    const text = selector => link.querySelector(selector)?.textContent || '';
    document.getElementById('detail-title').textContent = text('h2');
    document.getElementById('detail-family').textContent = text('.tile-family');
    const question = document.getElementById('detail-question');
    const sample = card.dataset.sample;
    question.hidden = !demo && !sample;
    question.textContent = demo ? demo.question : text('.tile-hook');
    const person = demo?.person || card.dataset.person;
    const app = demo?.app || card.dataset.label;
    tour.querySelector('span').textContent = person && app ? `See how ${person} uses ${app}` : sample ? 'Try ' + app : 'Step inside';
    document.getElementById('detail-description').textContent = text('.tile-description');
    const appId = demo?.slug || sample;
    const alternative = demo?.alternative || card.dataset.alternative;
    const compare = dialog.querySelector('.detail-compare');
    compare.hidden = !appId;
    if (appId) {
      const listingLink = document.getElementById('detail-app');
      listingLink.textContent = app;
      listingLink.href = listing(appId);
      listingLink.setAttribute('aria-label', app + ' on Companion Hub (opens in a new tab)');
      document.getElementById('detail-alternative').textContent = alternative ? 'Alternative to ' + alternative : '';
    }
    document.getElementById('detail-facts').textContent = text('.home-facts');
    const image = document.getElementById('detail-image');
    const exterior = link.querySelector('img').src;
    image.onerror = () => { image.onerror = null; image.src = exterior; };
    image.style.background = '';
    if (card.dataset.inside && exterior) {
      image.style.background = 'center / cover no-repeat url("' + exterior + '")';
    }
    image.src = card.dataset.inside || exterior;
    image.alt = `A 3D view of ${text('h2')}`;
    tour.href = sample ? './s/' + encodeURIComponent(sample) : card.dataset.tour;
    const full = document.getElementById('detail-full');
    full.hidden = !card.dataset.full;
    if (card.dataset.full) full.href = card.dataset.full;
    const apps = document.getElementById('detail-apps');
    if (apps) apps.href = './apps?place=' + encodeURIComponent(card.dataset.id);
    document.getElementById('detail-home').href = card.dataset.home;
    const story = document.getElementById('detail-story');
    story.hidden = !card.dataset.story;
    if (card.dataset.story) story.href = card.dataset.story;
    dialog.querySelector('.scene-notes').open = false;
    dialog.showModal();
    tour.focus({ preventScroll: true });
    dialog.scrollTop = 0;
  });
  dialog?.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  dialog?.addEventListener('close', () => trigger?.focus({ preventScroll: true }));
  // Back may restore the entire document, including both dialogs. The player's
  // All homes link instead makes a fresh visit, with a fragment for the tile.
  function remember(event) {
    if (!trigger?.id || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const home = { id: trigger.id, y: window.scrollY };
    history.replaceState({ ...history.state, home }, '');
    try { sessionStorage.setItem('ci-home', JSON.stringify(home)); } catch { /* fragment still identifies the home */ }
    if (player.open) player.close();
    dialog.close();
  }
  for (const link of [tour, storyTour, document.getElementById('detail-full')]) link.addEventListener('click', remember);
  function restore() {
    const id = location.hash.slice(1);
    let home = history.state?.home;
    if (!home && id.startsWith('home-')) {
      try { home = JSON.parse(sessionStorage.getItem('ci-home')); } catch { /* storage blocked */ }
      if (home?.id !== id) home = { id };
    }
    const link = home && document.getElementById(home.id);
    if (!link?.matches('.home-tile')) return;
    link.focus({ preventScroll: true });
    if (Number.isFinite(home.y)) window.scrollTo(0, home.y);
    if (link.getBoundingClientRect().bottom <= 0 || link.getBoundingClientRect().top >= innerHeight) {
      link.scrollIntoView({ block: 'center' });
    }
    history.replaceState({ ...history.state, home: null }, '', location.pathname + location.search);
  }
  window.addEventListener('pageshow', restore);
  if (document.readyState === 'complete') restore();
  loading.hidden = true;
  document.documentElement.dataset.gallery = 'ready';
}

// A raw checkout has no build-written cards. The deployed page never needs a
// request before showing the entire collection.
async function sourceGallery() {
  if (grid.children.length) return;
  const [{ displayName }, { showcase }, response] = await Promise.all([import('../assets/home-names.js'), import('../assets/showcase.js'), fetch('./content/houses/index.json')]);
  if (!response.ok) throw new Error('The homes could not be loaded.');
  const { houses } = await response.json();
  grid.dataset.showcase = '';
  for (const [i, feature] of showcase.entries()) {
    const h = houses.find(h => h.id === feature.id);
    if (!h) throw new Error('Missing home ' + feature.id);
    const card = document.createElement('li');
    card.className = 'home-card';
    card.dataset.id = h.id;
    card.dataset.film = './portal/uncloud/' + h.id + '.mp4';
    card.dataset.inside = `./portal/showcase/${feature.id}-inside.webp`;
    card.dataset.tour = `./room-creator.html?mode=view&house=${encodeURIComponent(h.id)}`;
    card.dataset.home = `./homes/${encodeURIComponent(h.id)}`;
    const link = document.createElement('a');
    link.className = 'home-tile';
    link.href = card.dataset.tour;
    link.dataset.campaign = '';
    link.setAttribute('aria-label', `Explore ${displayName(h)}`);
    const img = document.createElement('img');
    img.width = 1280; img.height = 720; img.alt = ''; img.decoding = 'async';
    if (i >= 3) img.loading = 'lazy';
    img.src = `./portal/showcase/${encodeURIComponent(h.id)}.webp`;
    const caption = document.createElement('div'); caption.className = 'tile-caption';
    const family = document.createElement('p'); family.className = 'tile-family'; family.textContent = 'Look around in 3D';
    const title = document.createElement('h2'); title.textContent = displayName(h);
    const peek = document.createElement('div'); peek.className = 'tile-peek';
    const inner = document.createElement('div'); inner.className = 'tile-peek-inner';
    const description = document.createElement('p'); description.className = 'tile-description'; description.textContent = feature.description;
    const facts = document.createElement('p'); facts.className = 'home-facts'; facts.textContent = [h.storeys ? `${h.storeys} storeys` : '', h.areaSqm ? `${h.areaSqm} m²` : ''].filter(Boolean).join(' · ');
    const invite = document.createElement('span'); invite.className = 'tile-invite'; invite.textContent = 'Explore home';
    const hook = document.createElement('p'); hook.className = 'tile-hook'; hook.textContent = feature.hook;
    const arrow = document.createElement('span'); arrow.className = 'tile-arrow'; arrow.textContent = '↗';
    inner.append(description, facts, invite); peek.append(inner); caption.append(family, title, hook, arrow, peek); link.append(img, caption); card.append(link); grid.append(card);
  }
}

sourceGallery().then(enhance).catch(error => {
  loading.textContent = `${error.message} Please refresh to try again.`;
  document.documentElement.dataset.gallery = 'error';
});

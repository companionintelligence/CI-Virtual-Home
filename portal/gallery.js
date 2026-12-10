// Static family/home links remain usable without this script. On pointer,
// touch and keyboard activation, show one native detail dialog.
const grid = document.getElementById('grid');
const dialog = document.getElementById('home-dialog');
const loading = document.getElementById('gallery-loading');
let trigger;

function enhance() {
  grid.addEventListener('click', event => {
    const link = event.target.closest('.home-tile');
    if (!link || !dialog?.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    const card = link.closest('.home-card');
    trigger = link;
    const text = selector => link.querySelector(selector)?.textContent || '';
    document.getElementById('detail-title').textContent = text('h2');
    document.getElementById('detail-family').textContent = text('.tile-family');
    document.getElementById('detail-description').textContent = text('.tile-description');
    document.getElementById('detail-facts').textContent = text('.home-facts');
    const image = document.getElementById('detail-image');
    image.src = link.querySelector('img').src;
    image.alt = `A 3D view of ${text('h2')}`;
    document.getElementById('detail-tour').href = card.dataset.tour;
    document.getElementById('detail-home').href = card.dataset.home;
    const story = document.getElementById('detail-story');
    story.hidden = !card.dataset.story;
    if (card.dataset.story) story.href = card.dataset.story;
    dialog.querySelector('.scene-notes').open = false;
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog?.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  dialog?.addEventListener('close', () => trigger?.focus({ preventScroll: true }));
  loading.hidden = true;
  document.documentElement.dataset.gallery = 'ready';
}

// A raw checkout has no build-written cards. The deployed page never needs a
// request before showing the entire collection.
async function sourceGallery() {
  if (grid.children.length) return;
  const [{ displayName }, response] = await Promise.all([import('../assets/home-names.js'), fetch('./content/houses/index.json')]);
  if (!response.ok) throw new Error('The homes could not be loaded.');
  const { houses } = await response.json();
  for (const [i, h] of houses.entries()) {
    const card = document.createElement('li');
    card.className = 'home-card';
    card.dataset.id = h.id;
    card.dataset.tour = `./room-creator.html?mode=view&house=${encodeURIComponent(h.id)}`;
    card.dataset.home = `./homes/${encodeURIComponent(h.id)}`;
    const link = document.createElement('a');
    link.className = 'home-tile';
    link.href = card.dataset.tour;
    link.dataset.campaign = '';
    link.setAttribute('aria-label', `Explore ${displayName(h)}`);
    const img = document.createElement('img');
    img.width = 640; img.height = 360; img.alt = ''; img.decoding = 'async';
    if (i >= 3) img.loading = 'lazy';
    img.src = `./portal/thumbs/${encodeURIComponent(h.id)}.webp`;
    const caption = document.createElement('div'); caption.className = 'tile-caption';
    const family = document.createElement('p'); family.className = 'tile-family'; family.textContent = 'Look around in 3D';
    const title = document.createElement('h2'); title.textContent = displayName(h);
    const peek = document.createElement('div'); peek.className = 'tile-peek';
    const inner = document.createElement('div'); inner.className = 'tile-peek-inner';
    const description = document.createElement('p'); description.className = 'tile-description'; description.textContent = h.style || '';
    const facts = document.createElement('p'); facts.className = 'home-facts'; facts.textContent = [h.storeys ? `${h.storeys} storeys` : '', h.areaSqm ? `${h.areaSqm} m²` : ''].filter(Boolean).join(' · ');
    const invite = document.createElement('span'); invite.className = 'tile-invite'; invite.textContent = 'Explore home';
    inner.append(description, facts, invite); peek.append(inner); caption.append(family, title, peek); link.append(img, caption); card.append(link); grid.append(card);
  }
}

sourceGallery().then(enhance).catch(error => {
  loading.textContent = `${error.message} Please refresh to try again.`;
  document.documentElement.dataset.gallery = 'error';
});

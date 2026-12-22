const root = document.documentElement;
if (new URLSearchParams(location.search).get('theme') === 'dark') root.classList.add('dark');
document.querySelector('[data-theme]').addEventListener('click', () => root.classList.toggle('dark'));
document.querySelector('[data-fullscreen]').addEventListener('click', async () => {
  const button = document.querySelector('[data-fullscreen]');
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    button.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen');
  } catch { button.title = 'Use your browser’s fullscreen command'; }
});
document.querySelector('[data-more]').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const expanded = button.getAttribute('aria-expanded') !== 'true';
  button.setAttribute('aria-expanded', String(expanded));
  button.setAttribute('aria-label', expanded ? 'Hide story context' : 'Show story context');
  document.querySelector('.more-content').hidden = !expanded;
});

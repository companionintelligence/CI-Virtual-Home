// The user stories of one app. The choice stands in the address, so that it can be sent to somebody.
import { all, one } from './dom.ts';

const pick = one<HTMLSelectElement>('#want-app'), count = one('#want-count'), groups = all('.want-app');
if (pick && count) {
  const show = (): void => {
    let stories = 0;
    for (const g of groups) { g.hidden = !!pick.value && g.dataset.app !== pick.value; if (!g.hidden) stories += all('.want-list > li', g).length; }
    count.textContent = `${stories} ${stories === 1 ? 'story' : 'stories'}`;
  };
  const asked = new URLSearchParams(location.search).get('app') ?? '';
  if (groups.some(g => g.dataset.app === asked)) pick.value = asked;
  pick.addEventListener('change', () => { const url = new URL(location.href); if (pick.value) url.searchParams.set('app', pick.value); else url.searchParams.delete('app'); history.replaceState(history.state, '', url); show(); });
  show();
}

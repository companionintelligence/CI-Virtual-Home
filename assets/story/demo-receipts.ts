import type { Demo, DemoContext } from './demo-types.js';
import { el } from './popup.js';

// Fictional, in-memory records. Never persist or submit visitors' searches.
const receipts = [
  { date: '18 Oct 2026', title: 'Piano tuning', detail: 'Grand piano · Annual service', total: '$185' },
  { date: '12 Sep 2025', title: 'Piano tuning', detail: 'Grand piano · Pitch correction', total: '$210' },
  { date: '21 May 2025', title: 'Bench repair', detail: 'Piano bench · Hinge replacement', total: '$65' },
];

export function receiptsDemo({ body, status }: DemoContext): Demo {
  const panel = el('div', 'demo-receipts');
  const row = el('div', 'receipt-query');
  const input = el('input');
  input.type = 'search';
  input.placeholder = 'Search receipts';
  input.autocomplete = 'off';
  input.setAttribute('aria-label', 'Search sample receipts');
  const example = el('button', '', 'Try “tuning”');
  example.type = 'button';
  const results = el('div');
  const hint = el('p', '', 'When was the piano last tuned?');
  row.append(input, example);
  panel.append(row, hint, results);
  body.append(panel);

  function search() {
    const terms = input.value.trim().toLowerCase().split(/\s+/);
    results.replaceChildren();
    if (!terms[0]) { hint.textContent = 'When was the piano last tuned?'; return; }
    for (const receipt of receipts) {
      const text = Object.values(receipt).join(' ').toLowerCase();
      if (!terms.every(term => text.includes(term))) continue;
      const result = el('details');
      const title = el('summary');
      title.append(el('strong', '', receipt.title), el('time', '', receipt.date));
      result.append(title, el('p', '', receipt.detail + ' · Paid ' + receipt.total));
      results.append(result);
    }
    const n = results.childElementCount;
    hint.textContent = n ? n + (n === 1 ? ' sample receipt' : ' sample receipts') + ' · Latest first' : 'No matches. Try “tuning” or “bench”.';
    status(hint.textContent);
  }
  input.oninput = search;
  example.onclick = () => { input.value = 'tuning'; search(); };
  return { dispose() { input.value = ''; panel.remove(); } };
}

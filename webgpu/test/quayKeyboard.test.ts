import { expect, it, vi } from 'vitest';
import { QuayKeyboard } from '../src/xr/quayKeyboard';
import { buttonAt, layoutPanel, TARGET } from '../src/xr/panelLayout';
import { QuayPanel } from '../src/xr/quayPanel';

it('keeps keys, cancel and exit reachable at every input size', () => {
  const kb = new QuayKeyboard();
  kb.open('Test message');
  for (const target of Object.values(TARGET)) {
    for (let i = 0; i < 2; i++) {
      const content = kb.content('Felix');
      const sheet = layoutPanel({ ...content, corner: { id: 'xr:exit', label: 'Exit AR' } }, target,
        (s, size) => s.length * size * 0.58);
      expect(sheet.height).toBeLessThanOrEqual(40);
      for (const b of sheet.buttons) {
        expect(buttonAt(sheet, b.x + b.w / 2, b.y + b.h / 2)?.item.id).toBe(b.item.id);
        expect(b.item.id).not.toContain('Test');
      }
      kb.press('quay:key:mode', vi.fn());
    }
  }
});

it('sends once, rejects hidden keys, drops a cancelled draft and supports corrections', () => {
  const kb = new QuayKeyboard(), send = vi.fn();
  const hit = (k: string) => kb.press('quay:key:' + k, send);
  kb.open('secret');
  hit('cancel');
  hit('send');
  kb.open('');
  for (const k of ['send','a','7','b','delete','space','mode','p','9','?', 'send','send']) hit(k);
  expect(send.mock.calls).toEqual([['a 9?']]);
  kb.open('A'.repeat(384));
  hit('a');
  hit('send');
  expect(send).toHaveBeenLastCalledWith('A'.repeat(384));
});

it('requires reading the current XR preview and invalidates the previous action', () => {
  const panel = new QuayPanel(), send = vi.fn();
  const render = (n: number) => panel.content({ title: '', rows: [] }, 'Review',
    [{ id: 'recap-send:' + n, label: 'Send once' }], 'Read this ' + 'a'.repeat(176) + ' ' + n);
  let view = render(1);
  for (let i = 0; i < 8 && view.rows[0].items[0].id === 'quay:read'; i++) {
    panel.press('quay:act:recap-send:1', send);
    expect(send).not.toHaveBeenCalled();
    panel.press('quay:read', send);
    view = render(1);
  }
  panel.press('quay:act:recap-send:1', send);
  render(2);
  panel.press('quay:act:recap-send:1', send);
  panel.press('quay:act:recap-send:2', send);
  expect(send.mock.calls).toEqual([['recap-send:1']]);
});

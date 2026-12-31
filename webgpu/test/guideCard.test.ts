import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CompanionCard } from '../src/ui/CompanionCard';
import type { Talk } from '../src/people/Companions';
import { openPage } from './support/page';

const { destroy, mount } = vi.hoisted(() => {
  const destroy = vi.fn();
  return { destroy, mount: vi.fn(() => destroy) };
});
vi.mock('../src/harbour/guideAI', () => ({ mountGuideAI: mount }));

const guide = { name: 'Rosemary', role: 'Ingrid’s companion', place: 'aurora', question: 'What should she try?' };
const talk: Talk = { guide, name: guide.name, whose: guide.role, title: null, says: 'The previous dialogue stays in the guide.',
  hue: 145, asks: [], ways: [], step: null, small: ['Scripted guide'] };

function fixture() {
  const host = document.createElement('main');
  document.body.append(host);
  const card = new CompanionCard(host, { press: vi.fn(), close: vi.fn(), meet: vi.fn() });
  card.show(talk);
  const pane = host.querySelector<HTMLElement>('.card-scroll')!;
  Object.defineProperty(host.querySelector('.card')!, 'isConnected', { value: true });
  const toggle = host.querySelector<HTMLButtonElement>('.guide-ai-open')!;
  return { card, host, pane, toggle };
}

beforeEach(() => { openPage(); vi.clearAllMocks(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe('optional model review in a guide card', () => {
  it('stays dormant until selected and passes only the fixed public guide prompt', async () => {
    const { card, pane, toggle } = fixture();
    expect(mount).not.toHaveBeenCalled();
    pane.scrollTop = 125;
    toggle.click();
    await vi.dynamicImportSettled();
    expect(mount).toHaveBeenCalledWith(expect.anything(), guide);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    card.show(talk);
    expect(destroy).not.toHaveBeenCalled();
    toggle.click();
    expect(destroy).toHaveBeenCalledOnce();
    expect(card.reviewing).toBe(false);
    expect(pane.scrollTop).toBe(125);
  });

  it('rejects a stale import after a guide switch and clears an active review on close', async () => {
    const { card, toggle } = fixture();
    toggle.click();
    card.show({ ...talk, guide: { ...guide, name: 'Thyme' }, name: 'Thyme' });
    await vi.dynamicImportSettled();
    expect(mount).not.toHaveBeenCalled();
    toggle.click();
    await vi.dynamicImportSettled();
    expect(mount).toHaveBeenCalledOnce();
    card.show(null);
    expect(destroy).toHaveBeenCalledOnce();
    expect(card.reviewing).toBe(false);
  });

  it('restores the offline card on cancellation and hides setup on ordinary demos', async () => {
    const { card, host, toggle } = fixture();
    toggle.click();
    await vi.dynamicImportSettled();
    host.querySelector('.guide-ai-slot')!.dispatchEvent(new Event('guide-ai-close'));
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(destroy).toHaveBeenCalledOnce();
    card.show({ ...talk, guide: undefined });
    expect(toggle.hidden).toBe(true);
    toggle.click();
    await vi.dynamicImportSettled();
    expect(mount).toHaveBeenCalledOnce();
  });
});

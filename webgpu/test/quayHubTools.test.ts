import { afterEach, describe, expect, it, vi } from 'vitest';
import { HubTools } from '../src/harbour/hubTools';

const example = { id: 'immich', checkedOn: '16 December 2026', privacy: 'Personal library' };
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function pending(hub: HubTools) {
  expect(hub.current?.phase).toBe('confirm');
  return hub.current!.ticket;
}

describe('one Hub listing read per visitor decision', () => {
  it('keeps a prompt inert, rejects other actions, stale approvals, other people and repeat presses', async () => {
    const get = vi.fn(async () => Response.json(example));
    vi.stubGlobal('fetch', get);
    const hub = new HubTools();
    hub.request('rose', 'install');
    expect(hub.current).toBeUndefined();
    hub.request('rose', 'alternatives');
    const first = pending(hub);
    hub.cancel();
    await hub.allow('rose', first);
    hub.request('rose', 'privacy');
    const ticket = pending(hub);
    await hub.allow('rose', first);
    await hub.allow('nell', ticket);
    expect(get).not.toHaveBeenCalled();
    await Promise.all([hub.allow('rose', ticket), hub.allow('rose', ticket)]);
    await hub.allow('rose', ticket);
    expect(get).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledWith('./quay-tools/immich-privacy.json', {
      mode: 'same-origin', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', signal: expect.any(AbortSignal),
    });
    expect(hub.current).toMatchObject({ phase: 'done', result: { summary: expect.stringContaining(example.privacy) } });
  });

  it('cancels a previous lookup and ignores a late answer', async () => {
    let resolve!: (response: Response) => void;
    const get = vi.fn((_url: string, _options: RequestInit) => new Promise<Response>(done => { resolve = done; }));
    vi.stubGlobal('fetch', get);
    const hub = new HubTools();
    hub.request('rose', 'privacy');
    const reading = hub.allow('rose', pending(hub));
    hub.request('nell', 'alternatives');
    expect(get.mock.calls[0][1].signal?.aborted).toBe(true);
    resolve(Response.json(example));
    await reading;
    expect(hub.current).toMatchObject({ resident: 'nell', phase: 'confirm' });
  });

  it('times out without retrying or exposing an error body', async () => {
    vi.useFakeTimers();
    const get = vi.fn((_url: string, options: RequestInit) => new Promise<Response>((_, reject) => {
      options.signal!.addEventListener('abort', () => reject(new Error('raw error')));
    }));
    vi.stubGlobal('fetch', get);
    const hub = new HubTools();
    hub.request('liv', 'privacy');
    const reading = hub.allow('liv', pending(hub));
    await vi.advanceTimersByTimeAsync(6501);
    await reading;
    expect(hub.current?.phase).toBe('failed');
    expect(JSON.stringify(hub.current)).not.toContain('raw error');
    expect(get).toHaveBeenCalledTimes(1);
  });

  it.each([
    { id: 'mealie', service: 'Google Photos', apps: [] },
    { id: 'immich', service: 'Paprika', apps: [] },
    { id: 'immich', service: 'Google Photos', apps: [{ id: '../../me', name: 'Bad path' }] },
    { id: 'immich', service: 'Google Photos', apps: [{ id: 'immich', name: 'Self' }] },
    { id: 'immich', service: 'Google Photos', apps: [{ id: 'foo', name: 1 }] },
    example,
  ])('rejects mismatched listings and unsafe link destinations %#', async item => {
    vi.stubGlobal('fetch', async () => Response.json({ checkedOn: example.checkedOn, ...item }));
    const hub = new HubTools();
    hub.request('rose', 'alternatives');
    await hub.allow('rose', pending(hub));
    expect(hub.current?.phase).toBe('failed');
  });
});

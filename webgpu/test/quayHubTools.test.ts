import { afterEach, describe, expect, it, vi } from 'vitest';
import { HubTools } from '../src/harbour/hubTools';
import { jobs } from '../src/harbour/uncloud';
import type { Resident } from '@opencompanion/harbour';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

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
  it.each(Object.keys(jobs) as Resident[])('requires a new grant for each %s projection, even after a successful read', async id => {
    const get = vi.fn(async (path: string, _options: RequestInit) =>
      new Response(readFileSync(join(import.meta.dirname, '../public', path), 'utf8')));
    vi.stubGlobal('fetch', get);
    const hub = new HubTools();
    let stale = '';
    for (const [i, tool] of ['privacy', 'alternatives', 'costs', 'setup'].entries()) {
      hub.request(id, tool);
      const denied = pending(hub);
      hub.cancel();
      hub.request(id, tool);
      const ticket = pending(hub);
      await hub.allow(id, denied);
      await hub.allow(id, stale);
      expect(get).toHaveBeenCalledTimes(i);
      await hub.allow(id, ticket);
      await hub.allow(id, ticket);
      expect(get).toHaveBeenCalledTimes(i + 1);
      expect(get).toHaveBeenLastCalledWith('./quay-tools/' + jobs[id].slug + '-' + tool + '.json',
        expect.objectContaining({ credentials: 'omit', referrerPolicy: 'no-referrer', mode: 'same-origin', redirect: 'error' }));
      expect(hub.current).toMatchObject({ phase: 'done', result: { summary: expect.stringContaining(jobs[id].app) } });
      hub.request(id, tool);
      expect(pending(hub)).not.toBe(ticket);
      await hub.allow(id, ticket);
      expect(get).toHaveBeenCalledTimes(i + 1);
      stale = ticket;
    }
  });

  it.each([
    ['costs', { priceLine: 'Free on Hub' }],
    ['costs', { priceLine: 'Free on Hub', costNote: '\n' }],
    ['setup', { version: 'latest', archs: [], hardware: [] }],
    ['setup', { version: 'latest', archs: ['arm64'], hardware: [123] }],
    ['setup', { version: 'latest', archs: ['arm64'], hardware: ['a'.repeat(301)] }],
  ] as const)('rejects incomplete or malformed %s snapshots %#', async (tool, fields) => {
    vi.stubGlobal('fetch', async () => Response.json({ id: 'immich', checkedOn: example.checkedOn, ...fields }));
    const hub = new HubTools();
    hub.request('rose', tool);
    await hub.allow('rose', pending(hub));
    expect(hub.current?.phase).toBe('failed');
  });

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

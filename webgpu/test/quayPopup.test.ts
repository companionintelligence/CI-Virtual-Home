import { withDeadline } from '../src/harbour/deadline';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { connectMemory, homesOrigin, MemoryConnectionError, requestMemory } from '../src/harbour/memoryLink';

const origin = 'https://memory.example.test';
const grant = () => ({ token: 'X'.repeat(43), expiresAt: Date.now() + 3_600_000, origin });

function browser() {
  const popup = {
    closed: false,
    postMessage: vi.fn<(_m: string, _target: string, _ports: MessagePort[]) => void>(),
    close: vi.fn(),
  };
  const open = vi.fn<() => typeof popup | null>(() => popup);
  const page = Object.assign(new EventTarget(), { open });
  vi.stubGlobal('window', page);
  vi.stubGlobal('location', { origin: homesOrigin });
  const ready = () => page.dispatchEvent(Object.assign(new Event('message'),
    { source: popup, origin, data: 'ci.quay.ready.v1' }));
  return { popup, open, ready };
}

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('explains blocked pop-ups, hides browser errors and accepts a fresh attempt immediately', async () => {
  const { popup, ready, open } = browser();
  open.mockReturnValueOnce(null).mockImplementationOnce(() => { throw Error('private browser error'); });
  const signal = new AbortController().signal;
  for (let i = 0; i < 2; i++) {
    const blocked = connectMemory(origin, signal);
    await expect(blocked).rejects.toBeInstanceOf(MemoryConnectionError);
    await expect(blocked).rejects.toMatchObject({ reason: 'blocked', message: expect.stringMatching(/pop-ups.*homes\.ci\.computer/i) });
    await expect(blocked).rejects.not.toThrow('private browser error');
    expect(vi.getTimerCount()).toBe(0);
  }
  const retry = connectMemory(origin, signal);
  ready();
  expect(popup.postMessage).toHaveBeenCalledOnce();
  const port = popup.postMessage.mock.calls[0][2][0];
  const permission = grant();
  port.postMessage({ type: 'ci.quay.granted.v1', ...permission });
  await expect(retry).resolves.toEqual(permission);
  expect(popup.close).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
  port.close();
});

it('distinguishes a closed window from cancellation in Memory', async () => {
  const { popup, ready } = browser();
  const result = expect(connectMemory(origin, new AbortController().signal)).rejects.toMatchObject({ reason: 'closed' });
  popup.closed = true;
  await vi.advanceTimersByTimeAsync(1000);
  await result;
  expect(vi.getTimerCount()).toBe(0);
  popup.closed = false;
  const retry = connectMemory(origin, new AbortController().signal);
  ready();
  expect(popup.postMessage).toHaveBeenCalledOnce();
  const port = popup.postMessage.mock.calls[0][2][0];
  port.postMessage({ type: 'ci.quay.cancel.v1' });
  await expect(retry).rejects.toMatchObject({ reason: 'cancelled' });
  expect(vi.getTimerCount()).toBe(0);
  port.close();
});

it.each(['timeout', 'cancelled'])('cleans up the popup and rejects late grants after %s', async reason => {
  const { popup, ready } = browser();
  const controller = new AbortController();
  const result = expect(connectMemory(origin, controller.signal)).rejects.toMatchObject({ reason });
  ready();
  const port = popup.postMessage.mock.calls[0][2][0];
  if (reason === 'timeout') await vi.advanceTimersByTimeAsync(5 * 60_000);
  else controller.abort();
  await result;
  expect(popup.close).toHaveBeenCalledOnce();
  expect(vi.getTimerCount()).toBe(0);
  ready();
  expect(popup.postMessage).toHaveBeenCalledOnce();
  port.postMessage({ type: 'ci.quay.granted.v1', ...grant() });
  port.close();
});

it('cleans up a detached popup without exposing the browser error', async () => {
  const { popup, ready } = browser();
  popup.postMessage.mockImplementation(() => { throw Error('private browser error'); });
  const connection = connectMemory(origin, new AbortController().signal);
  ready();
  await expect(connection).rejects.toMatchObject({ reason: 'unavailable' });
  await expect(connection).rejects.not.toThrow('private browser error');
  expect(vi.getTimerCount()).toBe(0);
});

it('distinguishes a malformed reply from cancellation without showing grant data', async () => {
  const { popup, ready } = browser();
  const connection = connectMemory(origin, new AbortController().signal);
  ready();
  const port = popup.postMessage.mock.calls[0][2][0];
  port.postMessage({ type: 'ci.quay.granted.v1', ...grant(), token: 'private grant' });
  await expect(connection).rejects.toMatchObject({ reason: 'invalid' });
  await expect(connection).rejects.not.toThrow('private grant');
  expect(vi.getTimerCount()).toBe(0);
  port.close();
});

it('cancels a slow Memory request after 15 seconds without AbortSignal.any or AbortSignal.timeout', async () => {
  vi.stubGlobal('AbortSignal', {});
  const fetch = vi.fn((_url: string, { signal }: RequestInit) => new Promise<Response>((_resolve, reject) => {
    signal!.addEventListener('abort', () => reject(Error('cancelled by deadline')), { once: true });
  }));
  vi.stubGlobal('fetch', fetch);
  const result = expect(requestMemory(grant(), { op: 'load' }, new AbortController().signal)).rejects.toThrow('cancelled by deadline');
  await vi.advanceTimersByTimeAsync(14999);
  expect(fetch.mock.calls[0][1].signal!.aborted).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  await result;
  expect(vi.getTimerCount()).toBe(0);
});

it('forwards cancellation, removes listeners after success and skips already cancelled work', async () => {
  const parent = new AbortController();
  const remove = vi.spyOn(parent.signal, 'removeEventListener');
  await expect(withDeadline(parent.signal, 1000, async () => 123)).resolves.toBe(123);
  expect(remove).toHaveBeenCalledWith('abort', expect.any(Function));
  expect(vi.getTimerCount()).toBe(0);

  const task = withDeadline(parent.signal, 1000, signal => new Promise<void>((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(Error('cancelled by caller')), { once: true });
  }));
  parent.abort();
  await expect(task).rejects.toThrow('cancelled by caller');
  expect(vi.getTimerCount()).toBe(0);
  const work = vi.fn(async () => {});
  await expect(withDeadline(parent.signal, 1000, work)).rejects.toMatchObject({ name: 'AbortError' });
  expect(work).not.toHaveBeenCalled();
});

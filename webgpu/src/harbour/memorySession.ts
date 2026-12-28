import { parseCheckpoint, QuayStorage, type Checkpoint } from './checkpoint';
import { MemoryError, requestMemory, type Grant } from './memoryLink';

type Status = 'loading' | 'empty' | 'available' | 'saved' | 'saving' | 'offline' | 'changed' |
  'conflict' | 'invalid' | 'expired' | 'erasing' | 'erased';

function revisionOf(value: unknown) {
  if (!value || typeof value !== 'object' || !('revision' in value) ||
      typeof value.revision !== 'number' || !Number.isSafeInteger(value.revision) || value.revision < 0)
    throw new MemoryError(422);
  return value.revision;
}

// A single writer per tab, plus server-side compare-and-swap between tabs.
// Never union two histories: the apparently missing entry may be a deletion.
export class MemorySession {
  status: Status = 'loading';
  storage?: QuayStorage;
  offered?: Checkpoint;
  revision = 0;
  dirty = false;
  private stopped = new AbortController();
  private timer?: ReturnType<typeof setTimeout>;
  private flight?: Promise<void>;
  private version = 0;
  private lifetime: ReturnType<typeof setTimeout>;

  constructor(
    readonly grant: Grant,
    private notify: () => void,
    private send = requestMemory
  ) {
    this.lifetime = setTimeout(() => this.expire(), Math.max(0, grant.expiresAt - Date.now()));
  }

  private set(status: Status) {
    if (this.stopped.signal.aborted) return;
    this.status = status;
    this.notify();
  }

  private expire() {
    this.storage = this.offered = undefined;
    this.set('expired');
    this.dispose();
  }

  private fail(error: unknown) {
    if (this.stopped.signal.aborted) return;
    const status = error instanceof MemoryError ? error.status : 0;
    if (status === 401 || status === 403) this.expire();
    else if (status === 409 || this.status === 'conflict') this.set('conflict');
    else this.set(status >= 400 && status < 500 ? 'invalid' : 'offline');
  }

  get busy() { return !!this.flight; }
  private run(task: () => Promise<void>) {
    if (this.flight || this.stopped.signal.aborted) return this.flight ?? Promise.resolve();
    this.flight = Promise.resolve().then(task).catch(error => this.fail(error)).finally(() => {
      this.flight = undefined;
      if (this.stopped.signal.aborted) return;
      if (this.dirty && this.status === 'saving') this.schedule();
      this.notify();
    });
    return this.flight;
  }

  // An existing session can check for newer progress without moving the
  // visitor out of a conversation. Only explicit user action adopts it.
  load(discard = false) {
    if (this.dirty && !discard && this.status !== 'conflict') return this.flush();
    const version = this.version;
    return this.run(async () => {
      if (!this.storage || discard) this.set('loading');
      const value = await this.send(this.grant, { op: 'load' }, this.stopped.signal);
      if (this.stopped.signal.aborted) return;
      let revision: number, checkpoint: Checkpoint | undefined;
      try {
        revision = revisionOf(value);
        const raw = (value as { checkpoint: unknown }).checkpoint;
        checkpoint = raw === null ? undefined : parseCheckpoint(raw);
      } catch { return this.set('invalid'); }
      if (this.storage && (!discard || version !== this.version)) {
        if (this.revision !== revision || this.status === 'conflict') this.set(this.dirty ? 'conflict' : 'changed');
        else this.set(this.dirty ? 'saving' : 'saved');
        return;
      }
      this.storage = undefined;
      this.dirty = false;
      this.revision = revision;
      this.offered = checkpoint;
      this.set(checkpoint ? 'available' : 'empty');
    });
  }

  // First save is explicit. Finding no record on a new device must never
  // silently import a different visitor's local game.
  start(initial?: Checkpoint) {
    if (this.stopped.signal.aborted || this.storage) return;
    if (initial ? this.status !== 'empty' : this.status !== 'available') return;
    const data = initial ?? this.offered;
    if (!data) return;
    const store = new QuayStorage(data, () => {
      if (this.storage === store) this.changed();
    });
    this.storage = store;
    this.offered = undefined;
    if (initial) this.changed();
    else this.set('saved');
    return store;
  }

  private changed() {
    if (this.stopped.signal.aborted) return;
    this.version++;
    this.dirty = true;
    if (this.status === 'conflict' || this.status === 'changed') {
      this.set('conflict');
      return;
    }
    if (['loading', 'invalid', 'erasing'].includes(this.status)) return;
    if (this.status !== 'saving') this.set('saving');
    this.schedule();
  }

  private schedule() {
    if (!this.timer) this.timer = setTimeout(() => void this.flush(), 300);
  }

  async flush() {
    clearTimeout(this.timer);
    this.timer = undefined;
    if (this.flight) await this.flight;
    if (this.stopped.signal.aborted || !this.dirty || !this.storage || this.flight ||
        !['saving', 'offline'].includes(this.status)) return;
    const storage = this.storage;
    await this.run(async () => {
      this.set('saving');
      while (this.dirty && !this.stopped.signal.aborted) {
        const version = this.version;
        const value = await this.send(this.grant, {
          op: 'save', revision: this.revision, checkpoint: storage.snapshot(),
        }, this.stopped.signal);
        if (this.stopped.signal.aborted) return;
        if (revisionOf(value) !== this.revision + 1) return this.set('invalid');
        this.revision++;
        this.dirty = this.version !== version;
      }
      this.set('saved');
    });
  }

  erase() {
    if (this.busy || this.dirty || this.status !== 'saved') return Promise.resolve();
    this.set('erasing');
    return this.run(async () => {
      if (this.dirty) return this.set('saving');
      const value = await this.send(this.grant, { op: 'erase', revision: this.revision }, this.stopped.signal);
      if (this.stopped.signal.aborted) return;
      if (revisionOf(value) !== this.revision + 1) return this.set('invalid');
      this.storage = this.offered = undefined;
      this.dirty = false;
      this.revision++;
      this.set('erased');
    });
  }

  // Close the local view immediately, even if the appliance is unreachable.
  disconnect() {
    this.dispose();
    return this.send(this.grant, { op: 'disconnect' }, AbortSignal.timeout(6500))
      .then(() => true, () => false);
  }

  dispose() {
    clearTimeout(this.lifetime);
    clearTimeout(this.timer);
    this.stopped.abort();
    this.offered = this.storage = undefined;
  }
}

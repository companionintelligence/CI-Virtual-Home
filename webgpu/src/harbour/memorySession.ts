import { withDeadline } from './deadline';
import { parseCheckpoint, QuayStorage, type Checkpoint } from './checkpoint';
import { MemoryError, requestMemory, type Grant } from './memoryLink';

type Status = 'loading' | 'empty' | 'available' | 'saved' | 'saving' | 'offline' | 'changed' |
  'conflict' | 'invalid' | 'expired' | 'erasing' | 'erased' | 'removed';

const recoveryDelays = [1000, 4000];

function transient(error: unknown) {
  return !(error instanceof MemoryError) || error.status === 408 || error.status === 429 || error.status >= 500;
}

function revisionOf(value: unknown) {
  if (!value || typeof value !== 'object' || !('revision' in value) ||
      typeof value.revision !== 'number' || !Number.isSafeInteger(value.revision) || value.revision < 0)
    throw new MemoryError(422);
  return value.revision;
}

function checkpointOf(value: unknown) {
  const raw = (value as { checkpoint: unknown }).checkpoint;
  try { return raw === null ? undefined : parseCheckpoint(raw); }
  catch { throw new MemoryError(422); }
}

// A single writer per tab, plus server-side compare-and-swap between tabs.
// Never union two histories: the apparently missing entry may be a deletion.
export class MemorySession {
  status: Status = 'loading';
  storage?: QuayStorage;
  offered?: Checkpoint;
  revision = 0;
  dirty = false;
  remoteErased = false;
  private stopped = new AbortController();
  private timer?: ReturnType<typeof setTimeout>;
  private recoveries = 0;
  private flight?: Promise<void>;
  private version = 0;
  private uncertain?: { revision: number; version: number; checkpoint: Checkpoint };
  private pendingErase = false;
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
    if (status === 'saved') this.recoveries = 0;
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
    // A failed poll cannot make a known stale account safe to use again.
    else if (this.status !== 'changed') {
      if (!transient(error)) return this.set('invalid');
      // Recover interrupted writes only. Never replay an erase, an approval,
      // or a decision to discard this tab's changes.
      const delay = recoveryDelays[this.recoveries];
      if (this.uncertain && this.dirty && !this.pendingErase && delay !== undefined) {
        this.recoveries++;
        clearTimeout(this.timer);
        this.timer = setTimeout(() => {
          this.timer = undefined;
          if (this.status === 'offline' && this.dirty) void this.recover();
        }, status === 429 ? Math.max(5000, delay) : delay);
      }
      this.set('offline');
    }
  }

  get busy() { return !!this.flight; }
  get retrying() { return this.status === 'offline' && !!this.timer; }
  // A lost response can mask a committed write or deletion. Neither new
  // local edits nor a failed read-back makes that notebook safe to share.
  get unverified() { return !!this.uncertain || this.pendingErase; }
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
      if (!this.storage || (discard && this.status !== 'changed' && this.status !== 'conflict')) this.set('loading');
      const value = await this.send(this.grant, { op: 'load' }, this.stopped.signal);
      if (this.stopped.signal.aborted) return;
      let revision: number, checkpoint: Checkpoint | undefined;
      try {
        revision = revisionOf(value);
        checkpoint = checkpointOf(value);
      } catch { return this.set('invalid'); }
      this.pendingErase = false;
      if (this.storage && (!discard || version !== this.version)) {
        // A higher revision with no checkpoint is a confirmed deletion. A new
        // account can also return null at the same revision before its first save.
        this.remoteErased = !checkpoint && revision > this.revision;
        if (this.remoteErased && !this.dirty) {
          this.storage = this.offered = undefined;
          this.revision = revision;
          this.set('removed');
          return;
        }
        if (this.revision !== revision || this.status === 'conflict') this.set(this.dirty ? 'conflict' : 'changed');
        else this.set(this.dirty ? 'saving' : 'saved');
        return;
      }
      this.storage = undefined;
      this.dirty = false;
      this.remoteErased = false;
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
    this.uncertain = undefined;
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
    if (this.retrying || ['loading', 'invalid', 'erasing'].includes(this.status)) return;
    if (this.status !== 'saving') this.set('saving');
    this.schedule();
  }

  private schedule() {
    if (!this.timer && !this.flight) this.timer = setTimeout(() => void this.flush(), 300);
  }

  // A timeout is ambiguous. Check the server first, and never adopt remote
  // content automatically. Only an exact match at the next revision counts
  // as an acknowledgement. Any later edits stay in this tab's writer queue.
  private verifiedVersion(value: unknown) {
    const pending = this.uncertain;
    if (!pending) throw new MemoryError(409);
    const revision = revisionOf(value);
    const remote = checkpointOf(value);
    this.remoteErased = !remote && revision > pending.revision;
    if (revision === pending.revision) return;
    this.uncertain = undefined;
    if (revision !== pending.revision + 1 || JSON.stringify(remote) !== JSON.stringify(pending.checkpoint))
      throw new MemoryError(409);
    return pending.version;
  }

  private recover() {
    return this.run(async () => {
      if (!this.uncertain || this.stopped.signal.aborted) return;
      this.set('saving');
      const value = await this.send(this.grant, { op: 'load' }, this.stopped.signal);
      if (this.stopped.signal.aborted) return;
      const version = this.verifiedVersion(value);
      if (version !== undefined) {
        this.revision++;
        this.dirty = this.version !== version;
      }
      this.set(this.dirty ? 'saving' : 'saved');
    });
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
        const revision = this.revision, checkpoint = storage.snapshot();
        let version = this.version, value: unknown;
        try {
          value = await this.send(this.grant, { op: 'save', revision, checkpoint }, this.stopped.signal);
        } catch (error) {
          if (this.stopped.signal.aborted) return;
          if (transient(error)) {
            // A dropped response or gateway failure may hide a successful write.
            // Keep one original snapshot in this session only, never in browser storage.
            this.uncertain ??= { revision, version, checkpoint };
            throw error;
          }
          const pending = this.uncertain;
          if (!(error instanceof MemoryError) || error.status !== 409 || pending?.revision !== revision) {
            this.uncertain = undefined;
            throw error;
          }
          // A retry at the old revision can conflict with our own write. Accept
          // only the exact next checkpoint and leave any later local edits dirty.
          value = await this.send(this.grant, { op: 'load' }, this.stopped.signal);
          if (this.stopped.signal.aborted) return;
          const verified = this.verifiedVersion(value);
          if (verified === undefined) throw error;
          version = verified;
        }
        if (this.stopped.signal.aborted) return;
        this.uncertain = undefined;
        if (revisionOf(value) !== this.revision + 1) return this.set('invalid');
        this.pendingErase = false;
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
      this.pendingErase = true;
      const value = await this.send(this.grant, { op: 'erase', revision: this.revision }, this.stopped.signal);
      if (this.stopped.signal.aborted) return;
      if (revisionOf(value) !== this.revision + 1) return this.set('invalid');
      this.pendingErase = false;
      this.storage = this.offered = undefined;
      this.dirty = false;
      this.revision++;
      this.set('erased');
    });
  }

  // Close the local view immediately, even if the appliance is unreachable.
  disconnect() {
    this.dispose();
    return withDeadline(undefined, 6500, signal => this.send(this.grant, { op: 'disconnect' }, signal))
      .then(() => true, () => false);
  }

  dispose() {
    this.uncertain = undefined;
    clearTimeout(this.lifetime);
    clearTimeout(this.timer);
    this.stopped.abort();
    this.offered = this.storage = undefined;
  }
}

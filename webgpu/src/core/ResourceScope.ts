export interface Disposable { dispose(): void }

/**
 * Owns GPU resources, listeners and child scopes. Releases them once, in reverse order of acquisition.
 * One failing release never stops the others; failures are reported together.
 */
export class ResourceScope implements Disposable {
  private readonly releases = new Map<unknown, () => void>();
  private closed = false;

  get disposed(): boolean { return this.closed; }
  get size(): number { return this.releases.size; }

  /** Takes ownership. Owning the same object twice is safe. */
  own<T extends Disposable>(resource: T): T {
    this.add(resource, () => resource.dispose());
    return resource;
  }

  defer(release: () => void): void { this.add(release, release); }

  listen(target: EventTarget, type: string, handler: (event: Event) => void, options?: AddEventListenerOptions): void {
    if (this.closed) throw new Error('ResourceScope is already disposed');
    target.addEventListener(type, handler, options);
    this.defer(() => target.removeEventListener(type, handler, options));
  }

  /** Disposes one owned resource early. */
  release(resource: Disposable): void {
    const release = this.releases.get(resource);
    if (!release) return;
    this.releases.delete(resource);
    release();
  }

  dispose(): void {
    if (this.closed) return;
    this.closed = true;
    const pending = [...this.releases.values()].reverse();
    this.releases.clear();
    const errors: unknown[] = [];
    for (const release of pending) {
      try { release(); } catch (error) { errors.push(error); }
    }
    if (errors.length > 0) throw new AggregateError(errors, `${errors.length} resource(s) failed to dispose`);
  }

  private add(key: unknown, release: () => void): void {
    if (this.closed) {
      release();
      throw new Error('ResourceScope is already disposed');
    }
    if (!this.releases.has(key)) this.releases.set(key, release);
  }
}

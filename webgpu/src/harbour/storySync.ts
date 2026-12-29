import { profiles } from '@opencompanion/harbour';
import { blankCheckpoint, readLocalCheckpoint, type Bookmark, type Checkpoint, type QuayStorage } from './checkpoint';
import { connectMemory, homesOrigin, MemoryConnectionError, memoryOrigin, previousAddress, rememberGrant, tabGrant, type Grant } from './memoryLink';
import { MemorySession } from './memorySession';

type AddAction = (id: string, label: string) => void;

function description(data: Checkpoint) {
  const { district, view, resident } = data.bookmark;
  const area = district === 'city' ? 'Port district' : 'Lantern Quay';
  const chapters = JSON.parse(data.festival ?? '[]').length;
  const beats = data.life ? JSON.parse(data.life).choices.length : 0;
  return area + ' · ' + (view === 'festival' ? 'Last Ferry' : view === 'story' ? 'Broadcast' : profiles[resident].name) +
    '\nFestival ' + chapters + '/8 · Broadcast ' + beats + '/5';
}

// The connection is shared by the flat and immersive interfaces. No browser
// profile is uploaded until the visitor explicitly chooses to copy it.
export class StorySync {
  private session?: MemorySession;
  private restoring = false;
  private opening?: AbortController;
  private error = '';
  private confirm = '';
  private queued = false;
  private ended = false;
  private readonly clock = setInterval(() => {
    if (!document.hidden) this.refresh();
  }, 60000);

  readonly address = document.createElement('label');
  readonly field = document.createElement('input');

  constructor(
    private redraw: () => void,
    private replace: (store?: QuayStorage) => void,
    private bookmark: () => Bookmark,
  ) {
    this.address.className = 'quay-address';
    this.field.type = 'text';
    this.field.inputMode = 'url';
    this.field.autocomplete = 'off';
    this.field.spellcheck = false;
    this.field.autocapitalize = 'none';
    this.field.placeholder = 'https://…';
    this.field.value = previousAddress();
    this.address.append('Your Memory web address', this.field);
    this.field.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        void this.connect();
      }
    });
    window.addEventListener('online', this.refresh);
    window.addEventListener('pageshow', this.refresh);
    window.addEventListener('pagehide', this.flush);
    document.addEventListener('visibilitychange', this.visibility);
    const grant = location.origin === homesOrigin && tabGrant();
    if (grant) void this.attach(grant, true);
  }

  get store() { return this.session?.storage; }
  // Never let a signed-in visitor write into the guest notebook while the
  // tab is waiting for its own story. Sync actions remain available.
  get locked() { return this.restoring || this.session?.status === 'erasing'; }
  get stale() {
    const s = this.session;
    return !!s?.storage && (s.status === 'changed' || s.status === 'conflict' || s.status === 'invalid' || s.remoteErased || s.unverified);
  }
  get status() {
    const s = this.session;
    if (!s) return this.error ? 'Check sync' : '';
    if (s.status === 'saved') return 'Saved to Memory';
    if (s.status === 'saving') return 'Saving…';
    if (s.status === 'changed') return 'Newer story available';
    if (s.status === 'conflict') return 'Save conflict · Open Sync';
    if (s.retrying) return 'Checking saved changes again…';
    if (s.status === 'offline') return s.dirty ? 'Not saved · Open Sync' : 'Memory offline';
    if (s.status === 'invalid') return 'Save unavailable · Open Sync';
    if (s.status === 'loading') return 'Checking Memory…';
    return s.status === 'erasing' ? 'Erasing…' : 'Open Sync to continue';
  }

  private update = () => {
    if (this.queued || this.ended) return;
    this.queued = true;
    queueMicrotask(() => {
      this.queued = false;
      if (this.ended) return;
      if (this.session?.status === 'removed') {
        this.detach('This story was erased on another device.');
      } else if (this.session?.status === 'expired') {
        this.error = 'Memory access ended. Reconnect to resume the last confirmed save.';
        this.detach();
      }
      this.redraw();
    });
  };

  private attach(grant: Grant, restore: boolean) {
    this.restoring = restore;
    const session = this.session = new MemorySession(grant, this.update);
    this.update();
    return this.check(session);
  }

  private async check(session: MemorySession) {
    await session.load();
    if (!this.restoring || this.session !== session || this.ended) return;
    if (session.status === 'available') this.start();
    if (session.status === 'empty') {
      this.detach('This story was erased on another device.');
      this.update();
    }
  }

  private async connect() {
    if (this.session || this.opening || this.ended) return;
    this.error = '';
    let origin: string;
    try { origin = memoryOrigin(this.field.value); }
    catch {
      this.error = 'Enter the HTTPS address you use for Memory, without a page path.';
      this.update();
      return;
    }
    const opening = this.opening = new AbortController();
    this.update();
    try {
      const grant = await connectMemory(origin, opening.signal);
      if (this.ended || this.opening !== opening) return;
      this.opening = undefined;
      await this.attach(grant, false);
    } catch (error) {
      if (this.opening !== opening) return;
      this.error = error instanceof MemoryConnectionError ? error.message : 'Could not connect. Check your Memory address and retry.';
      this.opening = undefined;
      this.update();
    }
  }

  private start(initial?: Checkpoint) {
    const s = this.session;
    if (!s || s.busy) return;
    const storage = s.start(initial);
    if (!storage) return;
    this.restoring = false;
    rememberGrant(s.grant);
    this.error = '';
    this.confirm = '';
    this.replace(storage);
    this.update();
  }

  private detach(message = this.error) {
    const s = this.session;
    this.session = undefined;
    this.restoring = false;
    this.confirm = '';
    this.error = message;
    rememberGrant();
    this.replace();
    if (s && s.status !== 'expired') void s.disconnect().then(revoked => {
      if (revoked || this.session || this.ended) return;
      this.error = 'Disconnected here. Memory could not confirm revocation. Sign out of Memory to end that session.';
      this.update();
    });
  }

  private visibility = () => {
    if (document.hidden) this.flush();
    else this.refresh();
  };
  private flush = () => { void this.session?.flush(); };
  private refresh = () => {
    const s = this.session;
    if (!s || s.busy || this.confirm) return;
    if (this.restoring && s.status === 'offline') {
      void this.check(s);
      return;
    }
    if (!s.storage ||
        !['saved', 'saving', 'offline', 'conflict', 'changed'].includes(s.status)) return;
    void s.load();
  };

  // The SDK's three saves and the bookmark may change in one event.
  mark(bookmark: Bookmark) { this.store?.setBookmark(bookmark); }

  async canLeave() {
    const s = this.session;
    if (!s) return true;
    await s.flush();
    return !s.dirty && s.status === 'saved' && tabGrant()?.token === s.grant.token;
  }

  cancelPrompt() { this.confirm = ''; }

  async act(action: string, immersive: boolean) {
    const s = this.session;
    if (s?.status === 'erasing') return;
    if (this.restoring && action !== 'disconnect' && action !== 'check') return;
    if (action === 'connect' && !immersive) return this.connect();
    if (action === 'cancel') {
      this.opening?.abort();
      this.opening = undefined;
      this.confirm = '';
    }
    if (!s) return this.update();
    if (action === 'disconnect') {
      if (s.dirty && this.confirm !== 'disconnect') this.confirm = 'disconnect';
      else this.detach('Disconnected. You’re back in this browser’s guest story.');
    } else if (action === 'resume' && s.status === 'available') {
      // An approval screen can sit open while another device saves, erases,
      // or signs out. Revalidate before displaying any private transcript.
      await s.load();
      if (this.session === s && s.status === 'available') this.start();
    } else if (action === 'copy' && s.status === 'empty') {
      try { this.start(readLocalCheckpoint(localStorage, this.bookmark())); }
      catch { this.error = 'Cannot read the guest story. No local data was sent.'; }
    } else if (action === 'new') this.start({ ...blankCheckpoint(), bookmark: this.bookmark() });
    else if (action === 'check') await this.check(s);
    else if (action === 'use' && (s.status === 'changed' || s.status === 'conflict')) {
      if (s.busy) return this.update();
      if (s.dirty && this.confirm !== 'use') this.confirm = 'use';
      else {
        this.confirm = '';
        this.error = '';
        this.update();
        await this.useLatest(s);
      }
    } else if (action === 'erase' && s.status === 'saved') {
      if (this.confirm !== 'erase') this.confirm = 'erase';
      else {
        this.confirm = '';
        await s.erase();
        if (this.session === s && (s.status as string) === 'erased') this.detach('The account story was erased. Guest saves are separate.');
      }
    }
    this.update();
  }

  private async useLatest(s: MemorySession) {
    await s.load(true);
    if (s !== this.session) return;
    if (s.status === 'available') this.start();
    else if (s.status === 'empty') this.detach('This story was erased on another device.');
    else this.error = 'Could not load the latest story. Your changes are still here. Try again.';
  }

  menu(add: AddAction, immersive: boolean) {
    const s = this.session;
    this.address.hidden = !!(s || this.opening || immersive || location.origin !== homesOrigin);
    if (this.opening) {
      add('sync:cancel', 'Cancel');
      return 'Approve this visit in the Memory window. Sign in there if needed.';
    }
    if (!s) {
      if (location.origin !== homesOrigin) return 'Open homes.ci.computer to connect your Companion Memory.';
      if (immersive) return 'Leave XR and open Sync to sign in. Return to XR in this tab to play your saved story.';
      add('sync:connect', 'Connect Memory');
      return this.error || 'Continue on another device. Sign in to your own Companion Memory to sync recent chats, notes, choices and relationships. Live AI stays off until you enable it.';
    }
    if (this.confirm) {
      add('sync:' + this.confirm, this.confirm === 'erase' ? 'Erase my save' :
        this.confirm === 'use' ? 'Use Memory save' : 'Discard and leave');
      add('sync:cancel', 'Keep playing');
      return this.confirm === 'erase' ? 'Erase both districts, all six notebooks and your choices from this Memory account on all devices?' :
        'Discard the changes that this tab has not saved?';
    }
    let line = this.status;
    switch (s.status) {
      case 'loading':
        if (this.restoring) line = 'Restoring your story from Memory…';
        break;
      case 'empty':
        line = this.error || 'No account save yet. Copy this browser’s guest story, including notes and recent chats, or start a separate story. The guest copy stays here.';
        add('sync:copy', 'Copy guest story');
        add('sync:new', 'Start fresh');
        break;
      case 'available':
        line = 'Your last save\n' + description(s.offered!) + '\nGuest progress stays separate.';
        add('sync:resume', 'Resume story');
        break;
      case 'saved':
        line += '\n' + description(s.storage!.snapshot()) + '\nSave access lasts for this tab for up to eight hours.';
        add('sync:check', 'Check for updates');
        add('sync:erase', 'Erase saved story');
        break;
      case 'offline':
        line = s.retrying ? 'Checking saved changes again shortly. Keep this tab open.' : this.restoring
          ? 'Memory is offline. Retry to resume your story or disconnect to play as a guest.'
          : 'Memory is unreachable. Keep this tab open and retry before switching devices.';
        if (s.unverified) line += ' Live AI is paused until the save is verified.';
        add('sync:check', 'Retry connection');
        break;
      case 'invalid':
        line = 'Memory couldn’t verify the save. Nothing has been replaced.';
        if (!s.storage) add('sync:check', 'Retry connection');
        break;
      case 'changed':
      case 'conflict':
        if (s.busy) {
          line = 'Checking the latest story in Memory…';
          break;
        }
        line = s.remoteErased
          ? 'Another device erased this story. Your unsaved changes are still in this tab. Live AI is paused.'
          : 'Another device changed this story. Load its version to continue. Live AI is paused until you do.';
        if (this.error) line += '\n' + this.error;
        add('sync:use', s.remoteErased ? 'Review and leave' : 'Load newer story');
        break;
    }
    if (s.status !== 'erasing') add('sync:disconnect', 'Disconnect');
    return line + '\n' + s.grant.origin;
  }

  dispose() {
    this.ended = true;
    clearInterval(this.clock);
    window.removeEventListener('online', this.refresh);
    window.removeEventListener('pageshow', this.refresh);
    window.removeEventListener('pagehide', this.flush);
    document.removeEventListener('visibilitychange', this.visibility);
    this.opening?.abort();
    const session = this.session;
    this.session = undefined;
    if (session) void session.flush().finally(() => session.dispose());
  }
}

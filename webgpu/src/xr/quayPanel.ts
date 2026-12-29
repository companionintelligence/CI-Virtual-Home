import type { PanelContent, PanelItem } from './panelLayout';

// Leave the lower rows free for snap turns, standing height and AR scale, even at the largest gaze target size.
const PAGE = 3;
const PREFIX = 'quay:act:';

/** A long reply can be read a few lines at a time while the menu is closed. */
function passages(speech: string, review: boolean): string[] {
  // The final card is visible beside Allow once. Keep the whole negative
  // sentence on it so "No" cannot scroll off before the decision.
  // Keep the 64-character review limit, including the added subject.
  const closing = review && speech.match(/\s(No [^.]+\.)$/)?.[1];
  const privacy = closing && ('Hub only. ' + closing).length <= 64 ? closing : '';
  const parts: string[] = [];
  // The canvas wraps by word, so preserve section breaks in briefs and permissions.
  const body = privacy ? speech.slice(0, -privacy.length) : speech;
  const tokens = body.trim().replace(/\s*\n\s*/g, ' · ').split(/\s+/);
  // Bound long identifiers in the dock. An ellipsis must never hide the end of
  // a Hub disclosure behind the approval button.
  for (const word of review ? tokens.flatMap(token => token.match(/.{1,16}/gu) ?? []) : tokens) {
    const last = parts.at(-1);
    if (last && last.length + word.length < (review ? 64 : 110)) parts[parts.length - 1] = `${last} ${word}`;
    else if (word) parts.push(word);
  }
  if (privacy) parts.push('Hub only. ' + privacy);
  return parts;
}

/** In-world access to the same choices as the page. The regular home controls remain one press away. */
export class QuayPanel {
  private home = false;
  private page = 0;
  private pages = 1;
  private menu = '';
  private speech = '';
  private ticket: string | undefined;
  private parts: string[] = [];
  private part = 0;
  private readonly shown = new Set<string>();

  content(base: PanelContent, title: string, actions: readonly { id: string; label: string }[], speech = ''): PanelContent {
    const menu = JSON.stringify(actions.map(({ id }) => id));
    if (menu !== this.menu) { this.menu = menu; this.page = 0; }
    const ticket = actions.find(item => item.id.startsWith('hub-allow:'))?.id;
    if (speech !== this.speech || ticket !== this.ticket) {
      this.ticket = ticket;
      this.speech = speech;
      this.parts = passages(speech, !!ticket);
      this.part = 0;
    }
    this.shown.clear();
    if (this.home) return { ...base, rows: [{ items: [{ id: 'quay:story', label: 'Lantern Quay' }] }, ...base.rows] };

    this.pages = Math.max(1, Math.ceil(actions.length / PAGE));
    const items = actions.slice(this.page * PAGE, (this.page + 1) * PAGE).map(({ id, label }) => {
      if (id.startsWith('hub-allow:') && this.part + 1 < this.parts.length)
        return { id: 'quay:read', label: 'Read on' };
      this.shown.add(id);
      return { id: PREFIX + id, label };
    });
    const controls: PanelItem[] = [{ id: 'quay:home', label: 'Home controls' }];
    if (this.pages > 1) {
      controls.unshift({ id: 'quay:back', label: 'Back', disabled: this.page === 0 });
      controls.push({ id: 'quay:next', label: 'More', disabled: this.page + 1 === this.pages });
    }
    const dock: PanelItem[] = [];
    if (this.parts.length > 1) dock.push({ id: 'quay:read', label: this.part + 1 < this.parts.length ? 'Read on' : 'Read again' });
    else if (items[0] && items[0].label.length <= 18) dock.push(items[0]);
    return {
      title: this.pages > 1 ? `${title} · ${this.page + 1}/${this.pages}` : title,
      rows: [{ items }, { items: controls }], dock, clearSpeaker: true,
      caption: this.parts[this.part] ?? base.caption,
    };
  }

  press(id: string, run: (actionId: string) => void): boolean {
    if (!id.startsWith('quay:')) return false;
    if (id === 'quay:home' || id === 'quay:story') this.home = id === 'quay:home';
    else if (id === 'quay:back') this.page = Math.max(0, this.page - 1);
    else if (id === 'quay:next') this.page = Math.min(this.pages - 1, this.page + 1);
    else if (id === 'quay:read' && this.parts.length) this.part = (this.part + 1) % this.parts.length;
    else if (id.startsWith(PREFIX)) {
      // A streamed reply may change the menu between pressing and releasing a button.
      const action = id.slice(PREFIX.length);
      if (this.shown.has(action)) run(action);
    }
    return true;
  }
}

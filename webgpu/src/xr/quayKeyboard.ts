import type { PanelContent, PanelItem } from './panelLayout';

const letters = 'qwertyuiopasdfghjklzxcvbnm';
const numbers = "1234567890.,!'-@/";
const prefix = 'quay:key:';
const key = (id: string, label: string, disabled = false): PanelItem => ({ id: prefix + id, label, disabled });

/** Ephemeral draft for the active resident. Neither navigation nor closing sends it. */
export class QuayKeyboard {
  private draft?: string;
  private digits = false;
  get active() { return this.draft !== undefined; }
  open(text: string) { this.draft = text.slice(0, 384); this.digits = false; }
  close() { this.draft = undefined; }
  private get keys() { return this.digits ? numbers : letters; }

  content(name: string): PanelContent {
    const text = this.draft ?? '';
    const full = text.length >= 384;
    const chars = [...text];
    return {
      typing: true, clearSpeaker: true, title: 'Write to ' + name + ' · ' + text.length + '/384',
      caption: (chars.length > 54 ? '…' : '') + chars.slice(-54).join('') + '▏',
      rows: [
        { items: [...this.keys].map(char => key(char, char.toUpperCase(), full)) },
        { items: [key('mode', this.digits ? 'ABC' : '123'), key('?', '?', full), key('space', 'Space', full),
          key('delete', 'Delete', !text), key('cancel', 'Cancel'), key('send', 'Send', !text.trim())] },
      ],
    };
  }

  press(id: string, submit: (text: string) => void) {
    if (!id.startsWith(prefix) || this.draft === undefined) return;
    const command = id.slice(prefix.length);
    if (command === 'cancel') return this.close();
    if (command === 'mode') this.digits = !this.digits;
    else if (command === 'delete') this.draft = [...this.draft].slice(0, -1).join('');
    else if (command === 'send') {
      const text = this.draft.trim();
      if (!text) return;
      this.close();
      submit(text);
    } else if (this.draft.length < 384) {
      if (command === 'space') this.draft += ' ';
      else if (command.length === 1 && (this.keys.includes(command) || command === '?')) this.draft += command;
    }
  }
}

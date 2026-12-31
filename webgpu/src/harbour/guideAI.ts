import type { ChatProvider } from '../../packages/opencompanion-worlds';
import { storyChoice } from '../people/storyChoices';
import { h } from '../ui/dom';
import { chatPrivacyAnswer, claimsChatPrivacy, claimsHubAccess, containsPrivateDetails, requestsLocalChat } from './chatPrivacy';
import { providerForm } from './providerForm';

export interface Guide {
  name: string;
  role: string;
  place: string;
  question: string;
}

const instruction = 'You are a fictional guide beside the visitor. Answer with one concrete suggestion from the clue, in one friendly sentence. Lead with the detail. Skip “I think” and “you should”. Never offer to do it yourself. No preamble, links, private knowledge, tool use or claims of actions.';

// Select by public location ID, never from the current line of dialogue.
// The one-shot adapter has no visitor text field, history or story branch.
export function guideBrief(guide: Guide) {
  const story = storyChoice(guide.place);
  const question = story?.question;
  if (!question || question !== guide.question || requestsLocalChat(question) || chatPrivacyAnswer(question, 'device'))
    return;
  return Object.freeze({ system: instruction + '\nPublic clue — ' + story.hint, question });
}

export function safeVariation(text: string, place?: string) {
  // A previous model turned Mateo’s quiet breakfast into unsupervised cooking.
  if (place === 'cocoon' && /\b(?:cook(?:ing)?|heat(?:ing)?|hot|stove(?:top)?|griddle|oven|microwave|hob|kettle|toaster|boil(?:ing)?|fry(?:ing)?|knife|knives|burner|flame)s?\b/i.test(text))
    return false;
  return !!text.trim() && !containsPrivateDetails(text) && !claimsChatPrivacy(text) && !claimsHubAccess(text)
    && !/(?:https?:\/\/|www\.)/i.test(text);
}

/** Call only when the visitor opens the optional form. Dispose on any card change. */
export function mountGuideAI(root: HTMLElement, guide: Guide): () => void {
  const box = h('div', { class: 'guide-ai' });
  const brief = guideBrief(guide);
  let provider: ChatProvider | undefined;
  let request: AbortController | undefined;
  let closed = false;
  const action = (text: string, click: () => void, primary = false) =>
    h('button', { type: 'button', class: primary ? 'btn primary' : 'btn', on: { click } }, text);
  function display(title: string, ...content: HTMLElement[]) {
    const heading = h('h3', { tabindex: -1 }, title);
    box.replaceChildren(heading, ...content);
    heading.focus();
    heading.scrollIntoView({ block: 'nearest' });
  }
  function disconnect() {
    if (closed) return;
    closed = true;
    request?.abort();
    provider = undefined;
    box.querySelector('form')?.reset();
    box.replaceChildren();
    box.remove();
    window.removeEventListener('pagehide', cancel);
    document.removeEventListener('visibilitychange', hidden);
  }
  function cancel() {
    if (closed) return;
    disconnect();
    root.dispatchEvent(new CustomEvent('guide-ai-close', { bubbles: true }));
  }
  function hidden() {
    if (document.hidden) cancel();
  }

  async function send() {
    if (closed || !brief || !provider || request || !box.isConnected || document.hidden) return;
    const controller = request = new AbortController();
    const server = provider;
    provider = undefined;
    display('Writing a variation', h('p', { role: 'status' }, 'Waiting for ' + new URL(server.endpoint).host + '…'),
      action('Cancel request', cancel));
    let text: string;
    try {
      const reply = await server.ask(brief.system, brief.question, controller.signal);
      text = safeVariation(reply, guide.place) ? reply : 'Reply withheld. Choose an ending to hear the scripted story.';
    } catch {
      text = 'No variation received. Check the server, model ID and allowed browser origins. The scripted story is still available.';
    }
    if (controller.signal.aborted || closed || !box.isConnected) return;
    display('AI variation', h('p', { role: 'status' }, text), h('p', null, 'Disconnected. The story and its choices are unchanged.'));
  }

  root.append(box);
  if (!brief) {
    display('Scripted guide', h('p', null, 'This story has no public question for a model.'));
    return disconnect;
  }
  const setup = providerForm(server => {
    if (closed || provider || !setup.isConnected || document.hidden) return;
    provider = server;
    setup.reset();
    const destination = new URL(server.endpoint);
    display('Review one request',
      h('p', null, server.model + ' at ' + destination.origin, h('wbr'), destination.pathname),
      h('strong', null, 'Instruction'), h('p', null, brief.system),
      h('strong', null, 'Public question'), h('p', null, brief.question),
      h('p', null, 'This sends both messages, model settings and any token you entered. The server may keep or charge for requests.'),
      h('div', { class: 'guide-consent', role: 'group', 'aria-label': 'Send this request?' },
        action('Keep this offline', cancel), action('Send once', send, true)));
  }, 'guide');
  display('A fresh idea for ' + guide.name,
    h('p', null, 'Choose a server to improvise on one public question. Your choices stay here. Review the request before sending.'),
    setup);
  window.addEventListener('pagehide', cancel);
  document.addEventListener('visibilitychange', hidden);
  return disconnect;
}

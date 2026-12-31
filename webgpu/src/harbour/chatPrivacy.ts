// The current connection determines the answer, never a character's fictional
// equipment. Use this before offering tools, and at the provider boundaries.
type ChatMode = 'device' | 'hosted' | 'bridge' | { endpoint: string };

// A final local check before any provider. This recognises common pasted
// credentials and contact details. It cannot classify every sensitive story.
export function containsPrivateDetails(text: string): boolean {
  const input = text.normalize('NFKC').toLowerCase().replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\s+/g, ' ');
  return /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(input)
    || /\b(?:password|passcode|api[ _-]?key|client secret|access token|bearer token|login code|verification code|one[ -]?time code|pin|(?:home|street|email) address|card number|phone number|social security number)\s*(?:is\b|[:=])\s*\S+/i.test(input)
    || /\b(?:sk-(?:proj-)?[a-z0-9_-]{14,}|bearer [a-z0-9._-]{12,})\b/.test(input)
    || /(?:^|[^\d])(?:\+?\d[ ().-]*){10,19}(?!\d)/.test(input)
    || /\b\d{3}-\d{2}-\d{4}\b/.test(input)
    || /\b(?:i live at|my address is|deliver to|send it to) \d+\b/.test(input);
}

function asksForPrivateAccess(line: string): boolean {
  const request = /\b(?:(?:can|could|do|would|will|did) you|you (?:can|could|would|will)|please) (?:actually |also |still )?(?:see|view|look (?:at|in|through)|use|access|open|read|show|retrieve|pull|fetch|send|email|upload|download|share|delete|change|have access to)\b/;
  const files = /\b(?:my|our) (?:(?:private|personal|family|own|photo|companion|hub) ){0,3}(?:photos?|pictures?|images?|files?|albums?|videos?|recordings?|library|account|hub|folders?|camera roll|contacts?|calendar|microphone|camera|location)\b/;
  // Distinguish an operation from advice about something the visitor can do.
  for (const clause of line.split(/\b(?:if|while|without|when)\b/)) {
    const action = request.exec(clause);
    if (action) {
      const object = clause.slice(action.index + action[0].length).trim();
      if (files.test(object) || (/^(?:it|them|these|those)\b/.test(object) && files.test(clause))) return true;
    }
    if (/^(?:share|send|email|open|read|access|download|upload)\b/.test(clause.trim()) && files.test(clause)) return true;
  }
  return false;
}

function normaliseChat(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/[’'\u200B-\u200D\uFEFF]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

export function requestsLocalChat(text: string): boolean {
  return optsOut(normaliseChat(text));
}

function optsOut(line: string): boolean {
  // Honour explicit opt-outs even when the visitor does not call this a chat.
  const optOut = /\b(?:do not|dont|never|stop) (?:send(?:ing)?|shar(?:e|ing)|upload(?:ing)?|post(?:ing)?|forward(?:ing)?)\b/;
  if (optOut.test(line) && /\b(?:this|that|it|any(?:thing)?|my|our|what i|the (?:following|next)|to (?:the |an )?(?:ai|model|provider|server|cloud|opencompanion)|send$)\b/.test(line)) return true;
  if (/\b(?:do not|dont|never|stop) (?:use|using|ask|asking) (?:the |an )?(?:ai|model|provider|opencompanion)\b/.test(line)
    || /\b(?:keep (?:this|it|(?:my|the next) (?:question|message|prompt)) (?:private|local|offline|on my (?:device|phone|computer))|answer (?:offline|locally|on (?:this|my) (?:device|phone|computer)))\b/.test(line)
    || /\b(?:(?:turn|switch) (?:live )?ai off|(?:turn off|switch off|disable|disconnect) (?:the )?(?:live )?(?:ai|model|provider)|stay offline|switch to local replies)\b/.test(line)) return true;
  return false;
}

function asksAboutChat(line: string) {
  if (optsOut(line)
    || /\b(?:what we talk about|are you (?:keeping logs|recording|listening)|where are you sending this|(?:anything|what) i (?:enter|type|tell you)|safe to (?:put|share|enter) my (?:password|details|login|credentials))\b/.test(line)) return true;
  const chat = /\b(?:chats?|chatbot|conversations?|transcripts?|live ai|prompts?|messages?)\b/.test(line)
    || /\b(?:my|our|this|these|the) (?:questions?|replies|words|inputs?|text|history)\b/.test(line)
    || /\b(?:what|anything|everything|data) (?:i|we) (?:say|said|type[ds]?|write|wrote|send|sent|ask|tell you)\b/.test(line);
  const handling = /\b(?:private|public|privacy|local(?:ly)?|offline|cloud|device|computer|server|hosted|provider|leaves?|sent|send(?:s|ing)?|shar(?:e[ds]?|ing)|who|where|receives?)\b/.test(line)
    || /\b(?:sav(?:e[ds]?|ing)|stor(?:e[ds]?|ing|age)|keep(?:s|ing)?|kept|logs?|logg(?:ing|ed)|record(?:s|ed|ing)?|read|see|access|review|monitor|collect|track(?:ed|ing)?|sell|sold|delet(?:e[ds]?|ion)|erase|forget)\b/.test(line)
    || /\b(?:anonymous|confidential|secure|protected|learn|improv(?:e|ing)|used?|happens to|how long|go to|improvement)\b/.test(line);
  const policy = /\b(?:retention|retain(?:s|ed|ing)?|encrypt(?:ed|ion|ing)?|unencrypted|end to end|e2ee|https|tls|fine tun(?:e[ds]?|ing)|train(?:s|ing|ed)?|retrain(?:s|ing|ed)?)\b/.test(line);
  if (chat && (handling || policy)) return true;

  // Keep app privacy labels and story subjects (a train to the ferry,
  // Liv's recordings) distinct from questions about this exchange.
  const data = /\b(?:my|our|visitor) (?:data|input|(?:personal )?(?:information|details))\b/.test(line);
  if (/\b(?:data retention|retention policy|your privacy policy|training (?:data|sets?)|model training|model improvement|end to end encryption|e2ee)\b/.test(line)) return true;
  if (/^(?:encrypted|encryption|tls|https|retention|is (?:it|this) (?:being recorded|private|secure|confidential))$/.test(line)) return true;
  if (policy && (data || /\b(?:this|it|your model|ai|llms?|train on|trained on)\b/.test(line))) return true;
  if (data && handling && /\b(?:you|homes|opencompanion|ai|llms?|where|who|happens to)\b/.test(line)) return true;

  // Short follow-ups may not name chat at all. Anchor demonstratives so
  // “who can read this ticket?” still reaches the boat shed story.
  if (/\b(?:between us|talk in private|learn from (?:me|this)|how long (?:is|do you keep|does [a-z]+ keep) (?:the )?data)\b/.test(line)) return true;
  if (/\b(?:sent to|send (?:this|it) to|(?:this|it) go(?:es)? to) (?:a |an |the )?(?:ai|provider|opencompanion|cloud|server)\b/.test(line)) return true;
  if (/\b(?:this|it) (?:stays? on|leaves?) (?:the |my |this )?(?:device|computer|browser|phone|app)\b/.test(line)) return true;
  if (/\b(?:this|it) (?:stay|stays|kept|remain) local(?:ly)?\b/.test(line)) return true;
  return /\b(?:this|that|my data)\b.*\b(?:improv(?:e|ing)|train|teach|used by)\b.*\b(?:you|models?|ai|llm)\b/.test(line)
    || /\b(?:log|record|keep|store|save|share|copy of|reads?|sees?) (?:this|anything|everything)(?: here| anywhere| forever)?$/.test(line)
    || /\bthis (?:be |being |ever )?(?:logged|recorded|kept|stored|saved|shared)\b/.test(line);
}

export function chatPrivacyAnswer(text: string, mode: ChatMode): string | undefined {
  if (containsPrivateDetails(text))
    return 'I left that on this device. Please leave out passwords, account numbers and contact details. A made-up example works here.';
  const line = normaliseChat(text);
  if (!asksAboutChat(line)) {
    if (asksForPrivateAccess(line))
      return 'I can’t see or send your private files. Hub approval only shows a public app listing. You choose what to share yourself.';
    return;
  }
  if (mode === 'device')
    return 'Live AI is off. Questions stay on this device. Homes uses written replies or AI in your browser and doesn’t save chats or use them for training.';
  const limits = ' Homes doesn’t save chats. I can’t verify end-to-end encryption, retention or model training by the provider.';
  if (mode === 'hosted')
    return 'Live AI is on. OpenCompanion receives your question and public story context over HTTPS.' + limits;
  if (mode === 'bridge')
    return 'Your question and public story context go through the development server to its configured model.' + limits;
  const endpoint = new URL(mode.endpoint);
  const transport = endpoint.protocol === 'https:' ? 'HTTPS' : 'plain HTTP';
  return 'Your chosen AI at ' + endpoint.host + ' receives your question and the resident’s public profile over ' + transport + '.' + limits;
}

// A hosted turn can only receive public scene facts. The same limit belongs
// in the system prompt for a visitor-selected provider.
export const dialogueLimits = 'Residents cannot access Hub accounts or visitor files. Approval shows only a public listing. Give advice as “you could”. Never offer to share for a visitor.';

// An answer can discuss fictional props, or suggest a step the visitor can
// take. The resident cannot operate a visitor’s account or move their media.
export function claimsHubAccess(reply: string): boolean {
  const actor = /\b(?:(?:i|we)(?:'ve|'ll|'d| have| can| could| would| will| might| am able to| are able to)?|(?:lets?|allows?|enables?) (?:me|us)(?: to)?) (?:just |only |still |then |already |also ){0,2}(share[sd]?|cop(?:y|ied)|forward(?:ed)?|send|sent|email(?:ed)?|upload(?:ed)?|post(?:ed)?|select(?:ed)?|pick(?:ed)?|pull(?:ed)?|fetch(?:ed)?|retriev(?:e|ed)|read|download(?:ed)?|open(?:ed)?|access(?:ed)?|check(?:ed)?|have access to|got|take a look at|see|view(?:ed)?)\b/g;
  const personal = /\byour (?:(?:private|personal|family|own|photo|companion|hub|shared) ){0,3}(?:albums?|files?|accounts?|recordings?|photos?|pictures?|images?|clips?|videos?|library|hub|camera roll|folders?|contacts?)\b(?! app\b)/;
  const dispatch = /^(?:share|send|sent|email|upload|post)/;
  const text = reply.normalize('NFKC').toLowerCase().replaceAll('’', "'").replace(/\s+/g, ' ');
  for (const sentence of text.split(/[.!?;]/)) {
    for (const verb of sentence.matchAll(actor)) {
      const object = sentence.slice(verb.index + verb[0].length, verb.index + verb[0].length + 112).trim();
      // A second clause about the public catalogue cannot authorise the first.
      const target = object.split(/,|\b(?:but|and|or|if|when|without|instead)\b/)[0];
      if (personal.test(target) && !/\b(?:idea|caption|suggestion|advice|tip|instructions) for your\b/.test(target)) return true;
      if (dispatch.test(verb[1])) {
        if (/^(?:it|that|them|the (?:photo|still|image|clip)) to (?:your |the |a )?(?:printer|sponsors?|friends?|family|team)\b/.test(target)) return true;
      } else if (/\bhub\b/.test(target) && !/\b(?:public|catalogue|listings?|privacy label)\b/.test(target)) return true;
    }
  }
  return false;
}

export function claimsChatPrivacy(reply: string): boolean {
  const line = reply.normalize('NFKC').toLowerCase().replace(/[’']/g, '').replace(/\s+/g, ' ');
  if (/\b(?:please |can you |could you |just |^)(?:send|give|tell|show|share|paste|enter) (?:me )?your (?:hub |account |current )?(?:password|passcode|api key|login code|verification code|access token)\b/.test(line)) return true;
  if (/\b(?:ive|ill|i have|i can|i will) (?:remember|save[ds]?|store[ds]?|keep) (?:your (?:name|details|personal|preferences?|note)|this for (?:next time|later))\b/.test(line)) return true;
  if (/\b(?:this|it|what you say) (?:is |stays? |will stay |remains? )?(?:strictly |just )?between us\b/.test(line)
    || /\bnothing you (?:type|say|write) (?:ever |will )?leaves?\b/.test(line)) return true;
  // The model has no visibility into the active connection or its policies.
  return /\b(?:chat|chats|messages?|conversations?|prompts?|transcripts?|everything you (?:type|say)|what you (?:type|say))\b/.test(line)
    && /\b(?:encrypt\w*|confidential|between us|on your (?:device|computer|phone)|never (?:leave\w*|share\w*|store\w*|save\w*|sen[dt]|retain\w*|log\w*)|(?:guaranteed(?: to be)?|completely|totally|always|is|are|stay|stays) private|(?:dont|doesnt) (?:save|share|store|log)|model training|used for training|end.to.end|100% secure)\b/.test(line);
}

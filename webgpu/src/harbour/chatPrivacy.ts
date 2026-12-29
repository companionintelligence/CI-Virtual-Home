// The current connection determines the answer, never a character's fictional
// equipment. Use this before offering tools, and at the provider boundaries.
type ChatMode = 'device' | 'hosted' | 'bridge' | { endpoint: string };

function asksAboutChat(text: string) {
  const line = text.normalize('NFKC').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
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
  if (!asksAboutChat(text)) return;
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
export const dialogueLimits = 'Residents cannot access Hub accounts or share visitor files. Approval only shows a public app listing. Suggest what the visitor could share. Speak requested intros.';

// Keep first-person file access and sharing claims out of captions, speech and XR.
// Visitors can still hear about fictional work, or how to use their own Hub.
export function claimsHubAccess(reply: string): boolean {
  // Sharing advice and fictional props is fine. A visitor’s own media is
  // never available, even when the same sentence mentions a public listing.
  const transfer = /\b(?:i|we)(?:'ve|'ll| have| can| will)? (?:just |already )?(?:shared?|send|sent|pull(?:ed)?|fetch(?:ed)?|retriev(?:e|ed)|read|download(?:ed)?|upload(?:ed)?|post(?:ed)?|select(?:ed)?|pick(?:ed)?|open(?:ed)?|access(?:ed)?) /g;
  const media = /^(?:[^,;.!?]{1,72} (?:from|in|of) )?your (?:(?:private|family|photo|own) ){0,2}(?:albums?|files?|accounts?|recordings?|photos?|images?|clips?|videos?)\b(?! app\b)/;
  const action = /\b(?:i|we)(?:'ve|'ll| have| can| will)? (?:just |already )?(?:pull(?:ed)?|fetch(?:ed)?|retriev(?:e|ed)|download(?:ed)?|open(?:ed)?|access(?:ed)?|check(?:ed)?|read|have access to|got)\b/;
  const target = /\b(?:your (?:private )?(?:files?|account|recordings?|photos?)|(?:(?:my|the|your|our) )?(?:companion )?hub)\b/;
  return reply.toLowerCase().replaceAll('’', "'").replace(/[^\S\n]+/g, ' ').split(/[.!?;\n]/).some(sentence => {
    for (const verb of sentence.matchAll(transfer)) {
      if (media.test(sentence.slice(verb.index + verb[0].length))) return true;
    }
    const claim = action.exec(sentence);
    if (!claim) return false;
    const object = sentence.slice(claim.index + claim[0].length, claim.index + claim[0].length + 96);
    return target.test(object) && !/\b(?:public|catalogue|listings?|privacy label)\b/.test(object);
  });
}

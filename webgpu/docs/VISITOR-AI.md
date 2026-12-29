# Bring a model to an OpenCompanion world

Try the [village example on your development server](http://localhost:5199/tour?harbour=village#uncloud-rose) after starting [Homes](../README.md). This page describes the current checkout. The [public player](https://homes.ci.computer/tour?harbour=village) gets new controls after a successful production release.

## A first visit

1. In Rose’s film studio, choose **Pier sketch only**. Read the caption. Choose **Include the ferry time** to compare. The two samples use [fictional material](../src/harbour/uncloud.ts) and work without a model. The Hub links open the actual app listing and [open alternatives](https://hub.ci.computer/store?category=alternatives).
2. For a cross-device story, connect **Sync** on the published site first. This is optional. A guest can use a model without signing in.
3. Choose **People → Rose → Choose my AI**. Select a chat format. Enter the full endpoint and model. Check the destination, then select **Use for this visit**. Setup makes no request. It selects the same provider for the six neighbours in this document.
4. Use **Try Immich with Rose**, pick a scope and read the proposed request. **Send example to my AI** makes a real request. Compare the result with the written draft. No poster is published and no Immich account is connected.
5. **Talk to Rose** and ask a question. A successful chat goes into the current story. Use **Disconnect my AI** to stop using the provider. Configure before entering XR. In XR choose **Write** to type with the controllers or use a prepared question. Read the preview with **Read on** before sending a Memory excerpt.

A model can be wrong. The world handles movement, branches, access and consent in code. Model text cannot approve a connection, access another file, send a message or operate the village lights.

## Follow a conversation

Tell Rose “Our sail is teal.” Then ask “What colour was our sail?” If there is an eligible exchange, the village offers a preview. You can also type any question and select **Continue with Memory** before sending. Leave the field empty for a question written for that resident.

- **Change excerpt** cycles through that resident’s recent exchanges and festival decisions, ranked locally by topic. Review the relationship label, excerpt, model and destination. Long excerpts end in an ellipsis. The question stays intact.
- **Send once** shares just that selection with the question. **Ask without Memory** sends the question alone with the usual public profile. **Cancel** restores a typed question without making a request. A follow-up needs a fresh decision. A reply can still repeat a shared detail in the story.
- Ask Rose “How much does Immich cost?” or select **Ask about Immich**. Review the proposed action. **Allow once** reads a dated public snapshot on Homes. **Deny** continues the conversation without a read. Ask about privacy, alternatives or setup for another permission decision. A resident can point you to a neighbour for a different app.

See [excerpt selection](../test/quayRecap.test.ts), [Hub questions](../test/quayHubConversation.test.ts), [headset controls](../test/quayKeyboard.test.ts) and the [provider walkthrough](../scripts/quay-provider-qa.mjs).

## Where each interaction goes

| Action | Destination and inputs | What lasts |
| --- | --- | --- |
| Family and office access previews | Browser only. Compare a question with a longer fictional scene. | No model call, app grant or story write from the preview. |
| Harbour task before sending | Browser only. Two authored choices per resident. | Leaving the example discards the selection. |
| Send example to my AI | Selected endpoint gets the name, role, instructions, selected task and visible fictional input. It also gets the model settings and any gateway token. | Draft appears in the panel. Homes keeps it out of chat and Memory. The provider can retain requests. |
| Ordinary chat with my AI | Selected endpoint gets the current question, public persona, occupation and story background. Saved notes, history, relationship and Memory grants stay out of this request. | Successful turns follow normal guest or connected storage. Subsequent hosted AI may see recent chat. |
| Continue with Memory | Only **Send once** adds one reviewed chat or festival decision and the relationship label to this question. It never sends a Memory grant. | The story stores the question and reply. The provider can keep what it received. |
| Ask about an app | A local matcher proposes a single catalog read for this resident. Only the confirmation button can allow that read. | No model request or saved permission. The lookup and result stay out of chat and Memory. |
| Notes and recall | Use **Memories** for sensitive notes. Recognised note and recall commands use the local dialogue path. Free text can still include personal information. | Saved in this browser for a guest, or in the connected story. |
| Use live AI | Separate hosted OpenCompanion mode. Includes recent notes, chat and context for this resident. | Opt in separately. Switching providers disables hosted mode. |
| Use local AI | Developer-only same-origin bridge with `HARBOUR_MODEL`. Can include resident memories. | See [the developer bridge](HARBOUR.md) before enabling. |
| Sync | A visitor’s own Companion Memory appliance handles sign-in and one Lantern Quay save. | A time-limited tab grant can survive reload. The model configuration cannot. |

See the [provider tests](../test/quayVisitorAI.test.ts), [browser walkthrough](../scripts/quay-provider-qa.mjs), [tour tests](../test/tourAccess.test.ts) and [Memory guide](../../docs/lantern-quay-memory.md). These boundaries describe model and game requests. Hosting, external links and optional voice downloads are separate network activity. The [deployment guard](../../scripts/test-deploy-workflow.mts) checks both the pages and the anti-injection headers.

```mermaid
sequenceDiagram
    actor Visitor
    participant UI as World in browser
    participant AI as Chosen endpoint
    participant Save as Guest story or Memory
    Visitor->>UI: Choose a resident and a task
    UI-->>Visitor: Compare local drafts and inspect one brief
    Visitor->>UI: Select provider for this visit
    Note over UI: Keep settings in this document
    alt Send example
        Visitor->>UI: Approve the visible fictional input
        UI->>AI: Name, role and selected brief
        AI-->>UI: Text for the panel
    else Ask a chat question
        Visitor->>UI: Send current question
        alt Follow-up with a selected excerpt
            UI-->>Visitor: Preview destination, question and excerpt
            Visitor->>UI: Send once
            UI->>AI: Public profile, question and approved excerpt
        else Ordinary turn or ask without Memory
            UI->>AI: Public profile and question
        end
        AI-->>UI: Resident reply
        opt Same story and active request
            UI->>Save: Record successful chat turn
        end
    else Ask about an app
        UI-->>Visitor: Request one public lookup
        opt Allow once
            UI->>UI: Read one snapshot from Homes
            UI-->>Visitor: Show dated result
        end
    else Cancel or change account
        UI->>UI: Abort and ignore late text
    end
```

## Ollama on a Mac

Use the [Ollama FAQ](https://docs.ollama.com/faq) for origin settings and the [chat API](https://docs.ollama.com/api/chat) for native model support. Use an installed local chat model from `ollama list`. For the desktop app on macOS, if the public origin is not already allowed, quit Ollama, set the allowed origin and reopen the app.

```sh
launchctl setenv OLLAMA_ORIGINS "https://homes.ci.computer"
open -a Ollama
ollama list
```

This command replaces the value for future launches in the login session. Preserve other required origins if you already have an allowlist. Restore the previous value when finished, or use `launchctl unsetenv OLLAMA_ORIGINS` if it was unset, then restart Ollama. A terminal-launched instance can use `OLLAMA_ORIGINS=https://homes.ci.computer ollama serve` instead. Run a single instance on the loopback port.

| Field | Value |
| --- | --- |
| Chat format | Ollama |
| Full chat endpoint | `http://127.0.0.1:11434/api/chat` |
| Model name | An installed chat tag, for example `gemma4:e4b` |
| Temporary gateway token | Leave blank for a local Ollama service |

Keep the service on loopback. Allow only origins you trust to call the local API. Depending on browser and device, a [local network permission](https://developer.chrome.com/blog/local-network-access) may appear or the browser may block the connection. An origin allowlist alone does not guarantee access. The loopback address on a phone or headset points to that device. For another computer, use an authenticated HTTPS gateway you control. Avoid a public Ollama port or a wildcard allowlist.

## Pair a local Ollama window

If the browser times out before Ollama sees a request, check site permissions and the exact allowed origin. For a browser where the public site cannot contact loopback directly, you can explicitly share a local model from a separate window. Use a trusted copy of this repository on the computer running Ollama. The [launcher](../scripts/quay-ollama-pair.mjs) uses Node 24 and the [existing browser adapter](../packages/opencompanion-worlds/index.ts). It serves three static files on loopback. It has no inference or forwarding API.

1. In `webgpu/`, run `ollama list`. Choose an installed, local chat model and run `node scripts/quay-ollama-pair.mjs gemma4:e4b`, substituting its name. Leave Ollama and this terminal running. The default Ollama port is 11434. Set `QUAY_OLLAMA_PORT` before starting the launcher for a different local port.
2. Open the printed loopback address in your browser. Check the model name. Click **Open village** or **Open port** and leave the local tab open. In the new Homes tab, connect Memory first if you want the conversation to sync.
3. Open **People**, choose a resident, then **Choose my AI → Pair local Ollama**. Leave the direct connection fields empty. A separate approval is required for each Hub read. You can ask a question before entering XR.
4. Use **Disconnect my AI** in Homes or **Stop sharing** in the local window. Close the local window and stop the static server with Ctrl+C when finished. Stopping the server alone leaves an already loaded page open.

| Scope | Boundary |
| --- | --- |
| Pairing | Only the specific Homes tab opened by the launcher can request a channel. Pair within ten minutes. Pairing lasts at most eight hours. Reopen the district after disconnect or reload. |
| Model | The local window uses the selected model at `127.0.0.1`. The Homes tab cannot supply a server, token, tools or model for these calls. If you customized Ollama’s origins, allow the exact local page origin `http://127.0.0.1:41886`. |
| Data | A turn supplies public character information and one question or approved brief. The local page receives no account grant, notebook or Hub result. The visible reply returns to Homes under the same chat and sample storage rules as direct mode. |

See the [pairing client](../src/harbour/ollamaPair.ts), [local window](../scripts/quay-pair/pair.js) and [pairing regression](../scripts/quay-pair-qa.mjs). After a build, run `node scripts/quay-pair-qa.mjs dist` to exercise both disconnect paths with fixture data. Stop any existing launcher on port 41886 before the test.

## A gateway for another provider

Use an HTTPS endpoint ending in `/chat/completions` that accepts the OpenAI-compatible chat format, or `/api/chat` for native Ollama. Check the [compatibility notes](https://docs.ollama.com/openai) before choosing a model. Keep long-lived upstream API keys on the gateway, following [API key safety guidance](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety). Issue a short-lived, restricted access token to the visitor when needed. A token entered on a web page is accessible to that page. Use a trusted host, limit requests and cost per visitor, and review the gateway’s logging policy.

| Contract | Expected behavior |
| --- | --- |
| Browser access | Permit the exact site origin, OPTIONS preflight and POST with Content-Type and optional Authorization. No cookies or redirects. No credentials or query string in the URL. |
| Request | Two messages, system and user. Non-streaming. The browser sends the optional token as a bearer credential to the chosen endpoint. |
| Response | JSON with `message.content` or `choices[0].message.content` for the selected format. Text only. |
| Limits | 384 characters for the question and any quoted excerpt together, 64 KiB response body and up to 384 displayed characters. The deadline is 30 seconds, extended to 90 seconds for a local model when the window is local or the browser confirms loopback access. A failed request never retries automatically. See [timeout tests](../test/quayVisitorAI.test.ts). |
| Troubleshooting | For a 401 or 403 check the token, origin and preflight. For empty reasoning replies use native Ollama or a concise chat model. If the browser times out and the local server saw no request, check the site’s local network permission. A browser can load the Ollama landing page while preventing a different site from sending a chat. If the request reached the server, warm up the model or select a smaller one. |
| Review a draft | Compare the reply with the visible brief. Small models can invent details or get quantities wrong. A draft never performs an action. The [prompt tests](../test/quayVisitorAI.test.ts) check what leaves the browser, and the [walkthrough](../scripts/quay-provider-qa.mjs) checks the reminder and storage boundary. |

### Check a resident’s draft

The model gets the selected example and its writing instructions. The [draft checks](../src/harbour/uncloud.ts) compare the reply with facts from that scope. If a required fact is missing or a checked detail conflicts, the visitor sees a warning instead of hearing the unverified draft. This checks selected details only. Compare the result with the example before using it. A different model or version can produce different text.

## Demo account and shared devices

Use **Sync** at [the production village](https://homes.ci.computer/tour?harbour=village#sync). Enter your own Memory HTTPS origin, confirm the intended account in the separate window and review its existing save before making changes. For a disposable test with an empty account, choose **Start fresh**. Leave a pre-existing story untouched. Use **Erase saved story** only for the disposable test you created, verify removal, disconnect and sign out on shared devices. Keep demo addresses, account IDs, grants and model tokens out of public builds and invitation links. Each visitor connects independently.

Connecting, restoring or disconnecting a story clears the model selection. A stale save pauses requests. Recheck **Sync**, then choose the provider again. On a second device connect to the same story first. Configure that device’s provider separately.

## Build another agent world

Use the [TypeScript transport](../packages/opencompanion-worlds/index.ts) in a browser host. It has no runtime dependencies. The [Lantern Quay adapter](../src/harbour/visitorAI.ts) adds the six characters and validates exact fictional prompts. The [host](../src/harbour/Harbour.ts) handles consent, cancellation, revision checks, UI and saves. For another world, supply public persona facts, allowlisted inputs and a separate deterministic action handler. See the [architecture and data flow](../../docs/agent-worlds.md).

```ts
import { createChatProvider } from './packages/opencompanion-worlds/index';

// Inside a visitor action, after the visitor has chosen this local model.
const model = createChatProvider({
  kind: 'ollama', model: 'gemma4:e4b', endpoint: 'http://127.0.0.1:11434/api/chat',
});
const turn = new AbortController(); // Abort on exit or world change.
const line = await model.ask(
  'You are the pier keeper. Give one short line for a notice board.',
  'The ferry leaves at dusk. Draft the notice.',
  turn.signal,
);
// Check the current world and turn before displaying line as text.
```

Run the [local model and fixture walkthroughs](HARBOUR.md) separately. The fixture suite exercises browser privacy boundaries. The real-model script exercises installed models. Neither signs in to a personal account.

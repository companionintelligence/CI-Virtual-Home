# Bring a model to an OpenCompanion world

Try the [village example on your development server](http://localhost:5199/tour?harbour=village#uncloud-rose) after starting [Homes](../README.md). This page describes the current checkout. The [public player](https://homes.ci.computer/tour?harbour=village) gets new controls after a successful production release.

## A first visit

1. In Rose’s film studio, choose **Pier sketch only**. Read the caption. Choose **Include the ferry time** to compare. The two samples use [fictional material](../src/harbour/uncloud.ts) and work without a model. The Hub links open the actual app listing and [open alternatives](https://hub.ci.computer/store?category=alternatives).
2. Choose **People → Rose → Voice & AI → Choose my AI**. Choose a server preset. Check the full endpoint and enter the model ID. Check the destination, then select **Use for this visit**. Setup makes no model request. It selects the same provider for the six neighbours in this tab.
3. Open **Stories & activities → Try Immich with Rose**, pick a scope and read the proposed request. **Send example to my AI** makes a real request. Compare the result with the written draft. No poster is published and no Immich account is connected.
4. Select **Talk to Rose**. Ask “What title would you give a film about the last ferry?” Use **Voice & AI → Disconnect my AI** to stop using the provider. Configure before entering XR. In XR choose **Write** to type with the controllers or use a prepared question.

A model can be wrong. The world handles movement, branches, access and consent in code. Model text cannot approve a connection, access another file, send a message or operate the village lights.

## Choose where replies come from

For [a story without a model](HARBOUR.md#play-without-a-model), leave **On this device** selected and ask “How can I help?” To use a model, open **Voice & AI**. **Use live AI** selects OpenCompanion. **Choose my AI** opens the [server form](../src/harbour/providerForm.ts) for your own model. The examples are editable. Use the address and model name from your running server.

| Server preset | Example address in Homes | Request format |
| --- | --- | --- |
| Ollama | `http://127.0.0.1:11434/api/chat` | Ollama |
| LM Studio | `http://127.0.0.1:1234/v1/chat/completions` | OpenAI-compatible |
| llama.cpp | `http://127.0.0.1:8080/v1/chat/completions` | OpenAI-compatible |
| OpenAI-compatible gateway | Enter the full HTTPS chat completions address | OpenAI-compatible |

A loopback address reaches the device running the browser. On a phone or headset, that address cannot reach a laptop. The server needs to allow this site’s origin. Use the destination shown above **Use for this visit** to review the host. Changing the address clears a temporary token. A saved selection does not prove the server is available. Try a fictional question, then use **Disconnect my AI** to return to local replies. The [preset tests](../test/quayWorkScenes.test.ts) and [provider walkthrough](../scripts/quay-provider-qa.mjs) cover the setup and transport boundaries.

## Try a guide variation

The [home and office guides](COMPANIONS.md) use written stories by default. For a separate writing exercise, open a guide card, choose **Try your AI model**, select your server, and press **Review request**. Inspect the endpoint, model, instruction and published question. The instruction includes the same [written hint](../src/people/storyChoices.ts) for both endings. **Keep this offline** discards the setup. **Send once** sends the two displayed messages plus model settings and any temporary token to your chosen server.

The [guide adapter](../src/harbour/guideAI.ts) checks the question against the [public story list](../src/people/storyChoices.ts). It does not send your chosen ending, the script’s other endings, your conversation, the tour URL or the guide’s personal profile. It offers no free-form input, upload, tools or hosted fallback. The provider can see request metadata and may retain the request. The optional result appears as plain text. The authored story remains unchanged.

**Cancel request** aborts the browser operation. It cannot undo a request that already reached a server. Closing the card, changing guides or hiding the page discards the setup. A fresh suggestion requires another review. The [unit checks](../test/guideAI.test.ts) validate the public prompts. From `webgpu`, run `node test/guideAI.browser.mjs` to compare each of the 44 previews with the two messages in an intercepted request. The [card tests](../test/guideCard.test.ts) check teardown.

## Ask about chat privacy

The [dialogue checks](../test/quayDialogue.test.ts) cover common English privacy questions, requests to stay offline, sample credentials and contact details. Detected secrets get a local warning without repeating the secret. Keep using fictional examples. These checks cannot recognise every sensitive detail or catch every misleading reply.

To stop live replies, switch off the connection in **Voice & AI**. You can also type “Keep this offline” or “Do not send the following question to the AI.” A recognized opt-out disconnects the provider before the next turn. Check for **On this device** before you continue. The [provider walkthrough](../scripts/quay-provider-qa.mjs) verifies the opt-out and the follow-up question with both connection formats.

When live AI is on, the scene context uses written story facts. Your chosen ending, past dialogue and saved gossip stay out of that prompt. A public Hub lookup grants no access to your files. If you see **AI reply withheld**, the panel shows a correction. The [provider walkthrough](../scripts/quay-provider-qa.mjs) covers a false claim about sharing an album and checks draft clearing when the connection changes or the page enters the back-forward cache.

Ask “Who sees my messages?”, “Do you train on what I type?” or “Is this chat encrypted?” Look for **Answered here · No message sent**. The [local privacy checks](../test/quayChatPrivacy.test.ts) cover these English questions before a provider or Hub can receive them. Other wording can reach an enabled provider. Switch off live AI or disconnect your provider before typing anything sensitive.

The answer identifies the active connection. An HTTPS address describes the connection to that endpoint. Homes cannot verify what the provider retains, whether it trains models with requests or whether the entire exchange has end-to-end encryption. The [provider walkthrough](../scripts/quay-provider-qa.mjs) also checks that a reply claiming to have fetched private Hub files is withheld. The original question still reached the chosen provider.

## Ask about an app

Ask Rose “How much does Immich cost?” or select **Ask about Immich**. Review the proposed action. **Allow once** reads a dated public snapshot on Homes. **Deny** continues the conversation without a read. Ask about privacy, alternatives or setup for another permission decision. A resident can point you to a neighbour for a different app.

See [Hub questions](../test/quayHubConversation.test.ts), [headset controls](../test/quayKeyboard.test.ts) and the [provider walkthrough](../scripts/quay-provider-qa.mjs).

## Where each interaction goes

The browser keeps story choices when storage is available. Homes does not save visitor chats. The selected provider may retain requests or charge for them. Use fictional details.

| Action | Destination and inputs |
| --- | --- |
| Family and office access previews | Browser only. Compare a question with a longer fictional scene. |
| Harbour task before sending | Browser only. Compare two authored choices per resident. |
| Send example to my AI | Selected endpoint gets the name, role, instructions, selected task and visible fictional input. It also gets the model settings and any gateway token. |
| Ordinary chat with my AI | Selected endpoint gets the current question and a public character description. |
| Ask about an app | A local matcher proposes a catalog read. Only the confirmation button can allow that read. The result stays out of model requests. |
| Use live AI | OpenCompanion receives the question, resident and scene context. Switching to a personal provider disables hosted mode. |
| Use local AI | The [developer bridge](HARBOUR.md#conversations) forwards a question to a locally installed Ollama model. |

See the [provider tests](../test/quayVisitorAI.test.ts), [browser walkthrough](../scripts/quay-provider-qa.mjs) and [tour tests](../test/tourAccess.test.ts). Hosting, external links and optional voice downloads are separate network activity. The [deployment guard](../../scripts/test-deploy-workflow.mts) checks both the pages and the anti-injection headers.

```mermaid
sequenceDiagram
    actor Visitor
    participant UI as World in browser
    participant AI as Chosen endpoint
    participant Hub as Public snapshot on Homes
    Visitor->>UI: Choose a resident and a task
    UI-->>Visitor: Compare local drafts and inspect one brief
    alt Recognised chat privacy question
        UI-->>Visitor: Explain current connection locally
    else Ask about an app
        UI-->>Visitor: Request one public lookup
        opt Allow once
            UI->>Hub: Read one record
            Hub-->>UI: Dated result
            UI-->>Visitor: Show result
        end
    else Use a personal model
        Visitor->>UI: Select provider for this visit
        alt Send example
            Visitor->>UI: Approve the visible fictional input
            UI->>AI: Name, role and selected brief
        else Ask a chat question
            Visitor->>UI: Send current question
            UI->>AI: Public profile and question
        end
        AI-->>UI: Text reply
        opt Same resident and active request
            UI-->>Visitor: Show reply
        end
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
2. Open the printed loopback address in your browser. Check the model name. Click **Open village** or **Open port** and leave the local tab open.
3. Open **People**, choose a resident, then **Voice & AI → Choose my AI → Pair local Ollama**. Leave the direct connection fields empty. A separate approval is required for each Hub read. You can ask a question before entering XR.
4. Use **Voice & AI → Disconnect my AI** in Homes or **Stop sharing** in the local window. Close the local window and stop the static server with Ctrl+C when finished. Stopping the server alone leaves an already loaded page open.

| Scope | Boundary |
| --- | --- |
| Pairing | Only the specific Homes tab opened by the launcher can request a channel. Pair within ten minutes. Pairing lasts at most eight hours. Reopen the district after disconnect or reload. |
| Model | The local window uses the selected model at `127.0.0.1`. The Homes tab cannot supply a server, token, tools or model for these calls. If you customized Ollama’s origins, allow the exact local page origin `http://127.0.0.1:41886`. |
| Data | A turn supplies public character information and one question or approved brief. The local page receives no Hub result. Homes displays the reply in the same panel as direct mode. |

See the [pairing client](../src/harbour/ollamaPair.ts), [local window](../scripts/quay-pair/pair.js) and [pairing regression](../scripts/quay-pair-qa.mjs). After a build, run `node scripts/quay-pair-qa.mjs dist` to exercise both disconnect paths with fixture data. Stop any existing launcher on port 41886 before the test.

## A gateway for another provider

Use an HTTPS endpoint ending in `/chat/completions` that accepts the OpenAI-compatible chat format, or `/api/chat` for native Ollama. Check the [compatibility notes](https://docs.ollama.com/openai) before choosing a model. Keep long-lived upstream API keys on the gateway, following [API key safety guidance](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety). Issue a short-lived, restricted access token to the visitor when needed. A token entered on a web page is accessible to that page. Use a trusted host, limit requests and cost per visitor, and review the gateway’s logging policy.

| Contract | Expected behavior |
| --- | --- |
| Browser access | Permit the exact site origin, OPTIONS preflight and POST with Content-Type and optional Authorization. No cookies or redirects. No credentials or query string in the URL. |
| Request | Two messages, system and user. Non-streaming. The browser sends the optional token as a bearer credential to the chosen endpoint. |
| Response | JSON with `message.content` or `choices[0].message.content` for the selected format. Text only. |
| Limits | 384 characters for the question, 64 KiB response body and up to 384 displayed characters. The deadline is 30 seconds, extended to 90 seconds for a local model when the window is local or the browser confirms loopback access. A failed request never retries automatically. See [timeout tests](../test/quayVisitorAI.test.ts). |
| Troubleshooting | For a 401 or 403 check the token, origin and preflight. For empty reasoning replies use native Ollama or a concise chat model. If the browser times out and the local server saw no request, check the site’s local network permission. A browser can load the Ollama landing page while preventing a different site from sending a chat. If the request reached the server, warm up the model or select a smaller one. |
| Review a draft | Compare the reply with the visible brief. Small models can invent details or get quantities wrong. A draft never performs an action. The [prompt tests](../test/quayVisitorAI.test.ts) check what leaves the browser, and the [walkthrough](../scripts/quay-provider-qa.mjs) checks the reminder and request boundary. |

### Check a resident’s draft

The model gets the selected example and its writing instructions. The [draft checks](../src/harbour/uncloud.ts) compare the reply with facts from that scope. If a required fact is missing or a checked detail conflicts, the visitor sees a warning instead of hearing the unverified draft. This checks selected details only. Compare the result with the example before using it. A different model or version can produce different text.

## Shared devices

Use a fresh browser profile for demos. Disconnect the model, stop any local pairing window and close the profile afterwards. Keep model tokens and account details out of shared links, screenshots and public builds. Story choices can remain in this browser.

## Build another agent world

Use the [TypeScript transport](../packages/opencompanion-worlds/index.ts) in a browser host. It has no runtime dependencies. The [Lantern Quay adapter](../src/harbour/visitorAI.ts) adds the six characters and validates exact fictional prompts. The [host](../src/harbour/Harbour.ts) handles consent, cancellation, UI and story choices. For another world, supply public persona facts, allowlisted inputs and a separate deterministic action handler. See the [architecture and data flow](../../docs/agent-worlds.md).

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

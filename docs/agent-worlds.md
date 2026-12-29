# How a Companion world works

A useful demonstration of **unclouding your life** starts with a decision. Rose needs a caption for the last ferry poster. A sketch gives her agent a subject. The ferry time gives it a reason for people to show up at dusk. Neither draft needs the family album. Visitors can compare both before deciding whether to connect a real model or save a conversation on another device.

## Three ways to try it

For the examples in this checkout, [start the local player](../webgpu/README.md#start). Production has its own [release process](../README.md#deploying). The separate [Memory approval](lantern-quay-memory.md) requires the published Homes origin.

| Start here | What to do | What is real |
| --- | --- | --- |
| [App stories](https://homes.ci.computer/apps?scope=alternatives) | Search for a familiar service, inspect the task and privacy label, then [compare Hub alternatives](https://hub.ci.computer/store?category=alternatives). | Homes uses a checked catalog snapshot. The external store has the current listing. The example runs without installing the app. |
| [Lake Cabin](http://localhost:5199/tour?home=lakecabin&family=chaudhry&beat=at-three-they-change) or [print workshop](http://localhost:5199/tour?office=agency-printworks&beat=desk-dropgate) | At an app stop, inspect what an agent would see. Compare a short task with the full scene and consider what a provider would learn. | The examples use fictional text. This exercise has no model call, permission grant or account change. |
| [Village](http://localhost:5199/tour?harbour=village#uncloud-rose) or [port](http://localhost:5199/tour?harbour=city#uncloud-rose) | Try Rose’s example. Separately, open **People**, select a resident and choose whether to connect a provider for an actual question. | The app story is simulated. **Send example to my AI** and connected chat make real requests. **Sync** has its own sign-in and covers one game save. |

Check the [page directory](../webgpu/site/test/directory.test.ts), [tour access cases](../webgpu/test/tourAccess.test.ts) and [Harbour host](../webgpu/src/harbour/Harbour.ts). The fiction describes one workflow. Running an app yourself still calls for reviewing its dependencies, telemetry and configuration. Some apps need a remote provider.

## From a file to a world

`webgpu/` builds the published pages and the player together. Its [site generator](../webgpu/site/render.ts) writes HTML that works before the 3D runtime loads. The [Vite plugin](../webgpu/site/plugin.ts) connects these pages and static assets to the build.

```mermaid
flowchart TD
    Apps["Hub snapshot and authored examples"] --> Pages["HTML pages and link directory"]
    Lives["Family stories and lives"] --> Pages
    Lives --> Tours["Tour chapters and app disclosures"]
    Apps --> Tours
    Plans["House files and office designs"] --> Worker["Plan and paint workers"]
    Pages --> Route{"Visitor opens a tour"}
    Route -->|home or office| Player["3D tour and acted scenes"]
    Tours --> Player
    Worker --> Player
    Route -->|village or city| Quay["Coastal world and district"]
    Worker --> Quay
    Cast["OpenCompanion cast and benches"] --> Quay
    Quay --> Choice["Visitor decisions and resident dialogue"]
```

| Change | Owning source | Verification |
| --- | --- | --- |
| Which tool fits a task | [Editorial inputs](app-stories.md), [catalog reader](../webgpu/site/data/apps.ts) and [directory](../webgpu/site/data/directory.ts) | [Copy checks](../webgpu/site/test/copy.test.ts) and [links](../webgpu/site/test/build.test.ts) |
| What an agent is allowed to do in a family scene | [Lives](../content/lives/README.md), [tour builder](../webgpu/scripts/build-stories.mjs) and [life captions](../webgpu/docs/LIFE.md) | [Walkthrough tests](../webgpu/test/life/tell.test.ts) |
| How people walk to props, pass them and present a choice | [Acted scenes](../webgpu/docs/ACTING.md) and [blocking](../webgpu/src/acts/blocking.ts) | [Scene tests](../webgpu/test/acts.test.ts) |
| Where a resident goes, who sees a handoff and who can recall it | [Residents](../webgpu/src/harbour/Residents.ts), [festival](../webgpu/src/harbour/festival.ts) and [workplace choices](../webgpu/src/harbour/duets.ts) | [Physical interactions](../webgpu/test/harbour.play.test.ts), [festival](../webgpu/test/festival.test.ts) and [duets](../webgpu/test/duets.test.ts) |

## One-time Hub permissions

The world owns the permission prompt. In Lantern Quay, the [controller](../webgpu/src/harbour/hubTools.ts) accepts four actions on a [resident’s featured app](../webgpu/src/harbour/uncloud.ts). The host displays those choices on the page and the XR panel. No model can supply a destination or grant itself permission. The tool reads a dated, public catalog file from Homes. A Hub login, the visitor’s installed apps and changes to their Core are outside this permission.

```mermaid
sequenceDiagram
    participant V as Visitor
    participant H as World host
    participant P as Permission prompt
    participant S as Homes public snapshot
    V->>H: Choose resident and lookup
    H->>P: Bind one prompt to this resident and action
    alt Deny or leave
        P-->>H: Drop the prompt
    else Allow once
        P->>H: Consume the current approval
        H->>S: Read one privacy label, comparison, fee summary or setup record
        alt Still active and valid
            S-->>H: Dated public result
            H-->>V: Show result and optional store links
        else Cancelled or invalid
            H-->>V: Return to job or offer a fresh attempt
        end
    end
```

See [permission tests](../webgpu/test/quayHubTools.test.ts), [catalog tests](../webgpu/test/quayHubSnapshot.test.ts) and [the visitor walkthrough](../webgpu/docs/HARBOUR.md#one-lookup-at-a-time). For a future tool that touches private data, require an account-side authorization check for the exact capability and resource. This local prompt alone is sufficient only for public information.

## Building another world

Use the [OpenCompanion Harbour package](../webgpu/vendor/opencompanion-harbour/README.md) for an existing Three.js host. It supplies a specific cast, motion clips, workbenches and story logic. The room builder, navigation, input and consent screens live in the host. A new cast needs matching actor IDs, models, profiles, animations and save validation. A new route alone cannot create a new cast.

For a world with its own cast, the [TypeScript chat adapter](../webgpu/packages/opencompanion-worlds/index.ts) can be used independently of the renderer. Its `createChatProvider` accepts provider settings. The host supplies a public character description, one user message and an abort signal to `ask`. [Lantern Quay’s wrapper](../webgpu/src/harbour/visitorAI.ts) demonstrates how to keep notebook commands off that route. The adapter is source in this repository. See the [request tests](../webgpu/test/quayVisitorAI.test.ts) and [setup guide](../webgpu/docs/VISITOR-AI.md).

1. **Define the job and boundary.** Write the problem, the material the agent may inspect, the output the visitor can approve and what must stay private. Give both outcomes an observable effect. In the existing cast, edit [personas](../webgpu/src/harbour/personas.ts) and [workplace context](../webgpu/src/harbour/villageLife.ts) together.
2. **Stage the interaction.** Use one shared Three.js instance. Load the [actor assets](../webgpu/public/opencompanion/CREDITS.txt), choose reachable marks and supply metres, yaw in radians from +Z, elapsed seconds and accumulated walking distance. Follow [the typed actor API](../webgpu/vendor/opencompanion-harbour/dist/actors.d.ts).
3. **Own the state transition.** The host checks proximity, actor readiness and the visitor’s choice. Give the notebook only witnesses who could have seen the event. For the broadcast bench, wait for both marks and the completed transfer. Treat model output as dialogue. Never use it as evidence a handoff completed or permission to send a file.
4. **Give storage a scope.** Start a separate simulation with `new HarbourLife(null)` for an in-memory notebook. Supply a separate storage namespace if it should persist. Lantern Quay’s [checkpoint](../webgpu/src/harbour/checkpoint.ts) and [approval](lantern-quay-memory.md) cover this game only. A new world needs its own consent and save contract.
5. **Test cancellation and cleanup.** Walk away during a transfer, change speakers during a reply and test an inaccessible provider. Dispose of the cast, audio and pending work when leaving. Check pointer, keyboard, touch and controller paths separately using the [device checklist](../webgpu/docs/CHECKLIST.md).

```mermaid
sequenceDiagram
    participant V as Visitor
    participant H as World host
    participant C as OpenCompanion cast
    participant S as Story and notebook
    V->>H: Join a broadcast scene
    H->>S: Read current place and choices
    H->>C: Load pair and request bench marks
    loop While the pair approaches
        H->>C: Pose on walkable paths
    end
    alt Visitor leaves
        H->>H: Pause exchange
    else Pair in place and visitor nearby
        H->>C: Advance lift, pass and placement
        C-->>H: Ready after transfer
        H-->>V: Present the available choices
        V->>H: Choose an outcome
        H->>S: Apply choice with nearby witnesses
        S-->>H: Next story state
    end
```

## Who sees what?

A private character note stays out of neighbourhood gossip. It can still be sent as context when the visitor explicitly chooses the hosted cast. The choice of model, playback of speech and saving a story are independent.

| Action | Data and destination | Verification |
| --- | --- | --- |
| Read the last exchange or recall a decision | The player reads the active story. The recall controls do not ask a model. | [Recall code](../webgpu/src/harbour/Harbour.ts) and [checkpoint tests](../webgpu/test/quayCheckpoint.test.ts) |
| Ask with no external provider enabled | Authored replies or an available browser model. A guest notebook uses browser storage when available. | [Village answers](../webgpu/src/harbour/villageLife.ts) and [festival chat](../webgpu/test/festival.chat.test.ts) |
| Ask a personal provider | The chosen endpoint gets public character facts and a question. Only **Send once** adds a reviewed chat or festival decision with the relationship label. A normal reply enters the active story. | [Visitor AI guide](../webgpu/docs/VISITOR-AI.md) and [turn handling](../webgpu/src/harbour/Harbour.ts) |
| Send an example to a personal provider | The selected brief, resident’s name and role and drafting instructions go to the chosen model. The player leaves out the backstory, alternate brief and withheld details. The resulting draft stays out of the notebook. | [Draft prompt and scope checks](../webgpu/test/quayVisitorAI.test.ts) |
| Use the hosted cast | OpenCompanion receives the question, resident and scene state, up to four notes, six other facts and two exchanges. This can include the visitor’s own words. | [SDK turn assembly](../webgpu/vendor/opencompanion-harbour/dist/index.js) and [hosted turn tests](../webgpu/test/festival.chat.test.ts) |
| Play a reply aloud | The browser downloads a voice pack from OpenCompanion, synthesizes speech locally and can fall back to a local device voice or captions. | [Voice implementation](../webgpu/src/harbour/voices.ts) and [fallback tests](../webgpu/test/quayLive.test.ts) |
| Connect Companion Memory | The approved Memory appliance receives game state, including notes and recent chat. It issues a time-limited game grant. | [Sync and erasure](lantern-quay-memory.md), [account isolation](../webgpu/test/quayMemorySync.test.ts) |

The [release guard](../scripts/test-deploy-workflow.mts) checks for tracking tags before upload. Pages use `no-transform` and restrict external scripts through [response headers](../portal/_headers). Hosting, visitor-requested services and store links still involve network traffic. Keep prompts, tokens, appliance addresses and account IDs out of URLs, shared screenshots, analytics and QA logs. Erasing a game save cannot recall text already sent to an outside provider.

[Documentation index](README.md) · [Run locally](../webgpu/README.md#start) · [Verify a release](../webgpu/docs/CHECKLIST.md)

# Virtual Homes documentation

**Start with a visitor’s question.** A family needs a receipt. A radio producer needs a safe way to share one recording. A visitor wants a resident to remember a choice. Each needs a different amount of access. [How the worlds work](agent-worlds.md) follows the data and the people involved.

Use the local player for changes under review. The public links open the last published build. Only the production Homes origin supports account approval.

| I want to… | Begin here | Check the result |
| --- | --- | --- |
| See the house, office and village examples | [App stories](app-stories.md) and the [Lantern Quay guide](../webgpu/docs/HARBOUR.md) | [Apps](https://homes.ci.computer/apps?scope=alternatives), [offices](https://homes.ci.computer/workplace), [village](https://homes.ci.computer/village) |
| Run the published site locally | [WebGPU quickstart](../webgpu/README.md#start) and [page generator](../webgpu/site/README.md) | [Pages](../webgpu/site/test/pages.test.ts), [links](../webgpu/site/test/build.test.ts) and [copy](../webgpu/site/test/copy.test.ts) |
| Make a house or change the landscape | [Start](../webgpu/docs/START.md), [design](../webgpu/docs/DESIGN.md), [land](../webgpu/docs/LAND.md), [parts](../webgpu/docs/PARTS.md), [things](../webgpu/docs/THINGS.md) | [Plan checks](../webgpu/docs/RULES.md) and [changes to existing plans](../webgpu/docs/PLANS.md) |
| Write a family’s year or stage a scene | [Lives format](../content/lives/README.md), [tour stops](../webgpu/docs/LIFE.md), [acting](../webgpu/docs/ACTING.md), [companions](../webgpu/docs/COMPANIONS.md), [ambient animation](../webgpu/docs/LIVING.md) | [Acted scenes](../webgpu/test/acts.test.ts) and [lives](../webgpu/site/test/lives.test.ts) |
| Build a playable world with OpenCompanion | [Host responsibilities](agent-worlds.md#building-another-world) and [cast package](../webgpu/vendor/opencompanion-harbour/README.md) | [Movement and choices](../webgpu/test/harbour.play.test.ts) and [XR controls](../webgpu/test/xr.test.ts) |
| Pick an AI provider or keep replies on the device | [Visitor AI](../webgpu/docs/VISITOR-AI.md) and [conversation modes](../webgpu/docs/HARBOUR.md#conversations-and-memory) | [Ollama walkthrough](../webgpu/docs/HARBOUR.md#exercise-an-installed-ollama-model), [hosted turns](../webgpu/test/festival.chat.test.ts), [speech](../webgpu/test/quayLive.test.ts) |
| Resume on a Mac, phone or headset | [Companion Memory sign-in and recovery](lantern-quay-memory.md) | [Check a lost save](../webgpu/test/quayLostAck.test.ts) and [simulate an interrupted visit](../webgpu/scripts/quay-recovery-qa.mjs) |
| Test and release a change | [Device checklist](../webgpu/docs/CHECKLIST.md) and [deployment](../README.md#deploying) | [CI](../.github/workflows/ci.yml) produces the site. [Deploy](../.github/workflows/deploy.yml) publishes the checked artifact. |

## Which system am I editing?

| Area | Scope |
| --- | --- |
| [`webgpu/`](../webgpu/README.md) | The site and player served by homes.ci.computer. Build this package to change what visitors see. |
| [Root package](../README.md#commands) | HouseSpec, the editor, validation, shots, films, floor plans and shared story sources. [Reference](../reference/README.md) separates contracts from design records. |
| [Interactive homes](interactive-homes.md) and [UnCloud films](uncloud-stories.md) | The earlier portal and filmed examples. Root `portal:build` makes the old gallery. Its UI and build steps differ from the published player. |
| [Brand Studio export](brand-studio-video-export.md) and [Core reveal](core-reveal.md) | Production workflows for editorial assets. |
| [Fleet geometry](fleet-geometry.md), [showcase geometry](showcase-geometry.md) and [Pascal comparison](pascal-editor-comparison.md) | Dated measurements and design research. Recheck the current build before making performance claims. |
| [Copy review](../copy/README.md) | Exported copy for editorial review. Change the owning source and follow its regeneration steps. |

For distribution, review [the repository notice](../NOTICE.md), [licence](../LICENSE), [third-party terms](../THIRD_PARTY.md) and [asset attribution](../ATTRIBUTION.md). An app in a fictional story has its own licence and data practices.

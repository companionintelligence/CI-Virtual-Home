# Taking a Lantern Quay story to another device

Use **Sync** to carry conversations, choices and relationships between the village and port. [Provider selection](../webgpu/docs/VISITOR-AI.md) and voice playback are separate controls. Each visitor connects their own Memory account. No public world needs a shared account.

## Playing

1. Open [Lantern Quay with Sync selected](https://homes.ci.computer/tour?harbour=village#sync) or choose **Sync** in the port district. Use the HTTPS web address of your own Companion Memory. Allow its sign-in window and check the account shown there before selecting **Allow Lantern Quay**.
2. With an empty account, choose **Copy guest story** to bring this browser’s existing village into Memory, or **Start fresh** to keep that progress separate. The guest copy stays on this device.
3. Wait for **Saved to Memory** before switching devices. On the next device, use **Sync**, approve the same account and select **Resume story**. On a headset, do this in the browser before entering VR or AR.
4. Open a resident’s chat for **Read last chat** and, after making choices, **What did we decide?**. Use **Memories** to review the relationship, correct notes or forget an encounter. Live AI and spoken replies remain separate opt-ins.

The bookmark takes you to the active broadcast, festival chapter or resident’s workplace in the right district. It resumes at a story boundary. It does not replay unfinished dialogue, microphone input, poses or movement. Each resident has a bounded notebook with up to five recent chat turns. Use a private note for a detail you want the resident to recall later.

To continue a synced conversation, pair your own model after resuming. Choose **Continue with Memory** and review the question, destination, relationship label and one chat or festival choice. **Send once** applies only to that turn. **Cancel** keeps the question local. Saved notebook entries and notebook recall turns are excluded from the selection. Review any chat for personal details before sharing it. See [the walkthrough](../webgpu/docs/VISITOR-AI.md#follow-a-conversation) and [excerpt tests](../webgpu/test/quayRecap.test.ts).

## Privacy and recovery

The game has access to one Lantern Quay save for the signed-in account. It cannot search your other Memory records. **Disconnect** before handing a shared device to another visitor. A grant expires within eight hours or when the issuing Memory session ends.

| Location | What can remain there | Control |
| --- | --- | --- |
| Browser local storage | Guest notebook, relationships, encounters and festival choices. The last approved Memory origin can also appear as an address hint. | Clear guest history in **Memories**. Use a fresh profile or clear site data if the address must also disappear. |
| Browser tab | Active account story in memory and a time-limited grant in session storage when available | **Disconnect** returns to the guest copy. Closing the tab can lose unconfirmed edits. |
| Approved Memory account | One versioned checkpoint with recent chat, notes, choices, scores and a district bookmark | **Erase saved story** affects all devices using this account. |
| Selected model | Only a real request sends the context of the chosen [conversation mode](../webgpu/docs/HARBOUR.md#conversations-and-memory). | Disconnecting Memory does not delete messages already sent to another service. |

See [grant handling](../webgpu/src/harbour/memoryLink.ts), [save fields](../webgpu/src/harbour/checkpoint.ts) and [recovery tests](../webgpu/test/quayRecovery.test.ts).

If Safari blocks the approval window, allow pop-ups for Homes and choose **Connect Memory** again. If you closed the window or approval timed out, start a new connection.

When a tab reloads with permission to resume, the village pauses while Memory checks the save. If the appliance is unreachable, choose **Retry connection** or **Disconnect** to return to the original guest story. If Memory cannot confirm a disconnect on a shared device, sign out of Memory.

Keep the tab open during an outage. Unsaved edits can be lost on close or expiry. If a save response goes missing, the tab [rechecks the server](../webgpu/test/quayLostAck.test.ts) before writing again. It can recognize an exact match at the next revision and continue with later edits. It makes up to two automatic recovery attempts after a transient failure. If you still see **Not saved**, open **Sync → Retry connection**. A conflicting save requires your decision. An erase is never replayed automatically. Wait for **Saved to Memory** before switching devices.

When another device saves a newer story, Live AI pauses. Review the warning before **Load newer story**. This discards pending edits here. If another device erased the save, the next successful check returns you to the guest story. If this tab has unsaved edits, **Review and leave** asks before discarding them. Enable Live AI again only when you are ready to share the current resident’s context.

**Erase saved story** requires confirmation and clears both districts in Memory. An existing guest copy is independent. To clear it too, return to the guest story and use **Memories → Clear all harbour history**. Erasing a story and disconnecting a tab are separate operations.

## Testing from a Mac or another workspace

**Use a disposable account with an empty Lantern Quay slot.** For a test appliance, enter its own HTTPS web origin in **Your Memory web address**. Use the address without a path, query or fragment. Sign in only in the Memory window. If **Resume story** appears on the first device, a save already exists. Disconnect and use a different test account. If **Start fresh** appears, use it to avoid copying browser history into the test. After testing, wait for a confirmed save, erase only the story created for this run and verify the second device returns to its guest copy. Sign out on shared devices.

For a manual test, use the published village above. Allow its sign-in window and enter your Memory address in the field. If the 3D view struggles, try [lower detail with WebGL](https://homes.ci.computer/tour?harbour=village&q=0&renderer=webgl#sync). To check a handoff without changing an existing story, use an empty test account. Start a fresh story, ask Rose a question, make a festival choice and wait for **Saved to Memory**. In a separate browser profile, sign into the same account and resume. Check Rose’s last chat and the decision with the resident who hosted that chapter.

To test the published site as a guest, start in a full checkout of CI-Virtual-Home with [the repository’s Node and pnpm versions](../package.json). The [OpenCompanion harbour library](../webgpu/vendor/opencompanion-harbour/README.md) is in the checkout. Run these commands from the repository root.

```sh
cd webgpu
pnpm install --frozen-lockfile
pnpm exec playwright install webkit
node scripts/quay-smoke.mjs
node scripts/quay-smoke.mjs phone
```

[The smoke test](../webgpu/scripts/quay-smoke.mjs) opens a temporary Playwright WebKit profile, checks the Sync entry point and verifies six guest chats, eight decisions and relationship labels after reload. It blocks API calls. It needs no sign-in, local server or model. Run the manual handoff above to check production account sync in Safari. Use [the local development guide](../webgpu/docs/HARBOUR.md) to test changes before publication.

### Check recovery before publication

From `webgpu` with the dependencies installed, build the local checkout and exercise both browser engines.

```sh
pnpm exec playwright install chromium webkit
pnpm run qa:quay
```

[The recovery test](../webgpu/scripts/quay-recovery-qa.mjs) uses a build under `test/qa/dist/quay`, a simulated Memory service and a fresh browser profile for each case. It checks that a slow restore cannot write to the guest notebook, that retry restores Rose’s account history, and that a remote deletion or offline disconnect returns to the original guest story. It also opens a real browser window to test the approval exchange and **Resume story** against a simulated consent page. It requires no account. Native Safari sign-in, headset controls and real cross-device sync still need the manual release check below.

## Release and verification

Publish the Companion Memory migration, API and web consent page before the Homes client. The HTTPS appliance must be reachable by the visiting browser. Only the exact origin `https://homes.ci.computer` can request a grant. The entry point is `/tour?harbour=village#sync`. Do not put a Memory server address, account ID, credential or transcript in the link.

The matching [Companion Memory setup](https://github.com/companionintelligence/Companion-Memory/blob/main/docs/lantern-quay.md) covers the migration and HTTP routes. The appliance must serve both `/lantern-quay` and `/api/authenticate/lantern-quay/sync`. The [approval exchange](../webgpu/src/harbour/memoryLink.ts) checks the popup identity and origin before opening a message channel. The [session](../webgpu/src/harbour/memorySession.ts) submits an expected revision with each write.

```mermaid
sequenceDiagram
    participant A as Homes on device A
    participant P as Memory sign-in window
    participant M as Memory appliance
    participant B as Homes on device B
    A->>P: Open approval from Sync
    P->>M: Approve the displayed account
    M-->>P: Issue a game grant for this session
    P-->>A: Hand off through the checked channel
    A->>M: Load with game grant
    M-->>A: Revision and optional checkpoint
    alt Empty account
        A->>M: Start fresh or explicitly copy guest story
    else Existing save
        A->>M: Recheck revision before resuming
    end
    A->>M: Save with last confirmed revision
    M-->>A: Confirm next revision
    B->>P: Approve separately on device B
    P-->>B: Device B receives its own grant
    B->>M: Load and resume
    B->>M: Save a change
    A->>M: Attempt a write with old revision
    M-->>A: Conflict, review before loading newer story
```

From `webgpu`, run `pnpm run test test/quay test/festival.chat.test.ts test/xr.test.ts site/test/village.test.ts`. The checkpoint suite covers the 32 broadcast branches, 256 festival paths, scoped decisions and deletion. The sync suites cover three sessions, concurrent changes, outages, access expiry and grant origin checks. See also the tests for [lost save responses](../webgpu/test/quayLostAck.test.ts), [window approval](../webgpu/test/quayPopup.test.ts) and [restoring a tab](../webgpu/test/quayRecovery.test.ts). Companion Memory has the corresponding `LanternQuay.integration.spec.ts` and `LanternQuayPage.test.tsx` suites.

For a release check, use a test account in two fresh browser profiles and a headset. Leave a different note and ask an ordinary question with each resident. Make a festival choice and a workplace choice. Confirm that only the relevant resident recalls each decision. Resume on the phone, edit a note, reload and check for the edit on desktop. Reopen in XR, ask a work question using the controller and confirm the new turn on desktop. Verify a second account cannot resume the first. Check an offline edit, a conflicting write and a confirmed erase before signing out.

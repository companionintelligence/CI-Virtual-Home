# Taking a Lantern Quay story to another device

## Playing

1. Open [Lantern Quay with Sync selected](https://homes.ci.computer/tour?harbour=village#sync) or choose **Sync** in the port district. Use the HTTPS web address of your own Companion Memory. Allow its sign-in window and check the account shown there before selecting **Allow Lantern Quay**.
2. With an empty account, choose **Copy guest story** to bring this browser’s existing village into Memory, or **Start fresh** to keep that progress separate. The guest copy stays on this device.
3. Wait for **Saved to Memory** before switching devices. On the next device, use **Sync**, approve the same account and select **Resume story**. On a headset, do this in the browser before entering VR or AR.
4. Open a resident’s chat for **Read last chat** and, after making choices, **What did we decide?**. Use **Memories** to review the relationship, correct notes or forget an encounter. Live AI and spoken replies remain separate opt-ins.

The bookmark takes you to the active broadcast, festival chapter or resident’s workplace in the right district. It resumes at a story boundary. It does not replay unfinished dialogue, microphone input, poses or movement. Each resident has a bounded notebook with up to five recent chat turns. Use a private note for a detail you want the resident to recall later.

## Privacy and recovery

The game has access to one Lantern Quay save for the signed-in account. It cannot search your other Memory records. The account notebook runs in memory in the game. A tab can retain the short-lived permission in session storage to survive a reload or district transition. **Disconnect** before handing a shared device to another visitor. A grant expires within eight hours or when the issuing Memory session ends.

Keep the tab open if the save status shows an outage. Retry when the appliance is reachable. Unsaved edits can be lost on close or expiry. If another device has saved a newer story, review the warning before **Load newer story**. That discards pending edits here. Automatic merging could put deleted notes back into the game.

**Erase saved story** requires confirmation and clears both districts in Memory. An existing guest copy is independent. To clear it too, return to the guest story and use **Memories → Clear all harbour history**. Erasing a story and disconnecting a tab are separate operations.

## Testing from a Mac or another workspace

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

## Release and verification

Publish the Companion Memory migration, API and web consent page before the Homes client. The HTTPS appliance must be reachable by the visiting browser. Only the exact origin `https://homes.ci.computer` can request a grant. The entry point is `/tour?harbour=village#sync`. Do not put a Memory server address, account ID, credential or transcript in the link.

From `webgpu`, run `pnpm run test test/quayCheckpoint.test.ts test/quayMemorySync.test.ts test/festival.chat.test.ts test/xr.test.ts site/test/village.test.ts`. The checkpoint suite covers the 32 broadcast branches, 256 festival paths, scoped decisions and deletion. The sync suite covers three sessions, concurrent changes, outages, access expiry and grant origin checks. Companion Memory has the corresponding `LanternQuay.integration.spec.ts` and `LanternQuayPage.test.tsx` suites.

For a release check, use a test account in two fresh browser profiles and a headset. Leave a different note and ask an ordinary question with each resident. Make a festival choice and a workplace choice. Confirm that only the relevant resident recalls each decision. Resume on the phone, edit a note, reload and check for the edit on desktop. Reopen in XR, ask a work question using the controller and confirm the new turn on desktop. Verify a second account cannot resume the first. Check an offline edit, a conflicting write and a confirmed erase before signing out.

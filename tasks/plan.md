# Hide the Duck Implementation Plan

**Goal** · Ship a Reddit Interactive Post that opens one illustrated scene per day, marks all eight hiding spots, and delivers a one-tap hide, a short comic reveal, and real community results.

**Architecture** · The React client renders one reusable scene and animates a result resolved by the Devvit server. The server pins each dated edition to a scene revision and search route, records one signed-in hide, and serves aggregate counts. Reddit publishing binds a custom post to its edition and uses the same publishing operation for scheduled and moderator requests.

**Tech stack** · Devvit Web, CLI, and starter 0.15.6, Node.js 24.18.0 or newer in 24.x, React 19.3.1, Hono 4.13.17, TypeScript 6.0.3, Vite 8.3.7, Devvit Redis, and the starter's Node test runner.

**Approved scope** · [Capability map](../CAPABILITY-MAP.md) · [Scene catalog](../SPEC-scene-catalog.md) · [Daily round](../SPEC-daily-round.md) · [Community reveal](../SPEC-community-reveal.md) · [Presentation](../SPEC-round-presentation.md) · [Reddit publishing](../SPEC-reddit-publishing.md)

## Global constraints

- Finish the production scene plates and initial animation layers from the approved references before starting product code. The initial scenes are Kitchen, Laundromat, and Campsite, with eight spots and four routes per scene.
- Every spot shows the same high-contrast hollow duck badge before play. Show “Tap a marked spot to hide” and keep the cat's clue visually distinct. Targets are at least 44 by 44 CSS pixels at 360 pixels wide and remain separate at 320 pixels and in landscape.
- One scene and one recorded hide per account per dated edition. Reset at midnight UTC, which is 7:00 p.m. in Bogotá. Preserve previous posts and their scene revisions.
- Sound starts muted and is enabled by a tap in the expanded experience. Visual and text feedback communicate the outcome independently.
- The hackathon deadline is December 8 at 9:00 p.m. Bogotá time. Aim to submit a verified demo by 6:00 p.m. The submission uses a publicly accessible demo in a test subreddit with fewer than 200 members, an uploaded app listing, and an English root README. [Hackathon rules](https://redditgameofday2026.devpost.com/rules) · [Submission guidance](https://redditgameofday2026.devpost.com/)

## Review focus

| Failure mode | Check and owner |
|---|---|
| An illustration looks clear at full size but two controls overlap at phone width. | Art and presentation place all eight markers on the approved silhouettes and measure targets in the expanded Reddit view at 360 and 320 CSS pixels. |
| Two tabs submit different spots or the first response is lost. | Daily round commits one receipt and one count. Both tabs get the same result after retry or refresh. |
| A previously played post opens after midnight or after an art upload. | Daily round and publishing resolve the original scene, route, and outcome from the post's pinned edition. |
| Reddit accepts a scheduled post and the response is lost, or a delayed callback arrives the next day. | Publishing reconciles the original request without another post and preserves the job's intended date. |
| An iPhone blocks audio or the hardware switch mutes it. | Presentation completes the search, caption, and result when audio fails. The effect comes on only after the player's sound tap if the device permits it. |

## Art and project setup

1. Use the [approved ImageGen references](../art/ART-DIRECTION.md) to make three clean production plates and separate cat and duck sprites. Preserve the eight prop silhouettes and their positions. Prepare a visual gag for each scene and use reusable movement, popups, and sound cues across that scene's four routes. Keep immutable revision names for the assets used by a published edition.
2. Inspect each plate at 360 and 320 pixels before integration. Reserve a quiet clue area. Place marker anchors in normalized scene coordinates and check that the eight planned buttons can fit without touching. Package a lightweight preview and a compressed full plate for each scene. Load the current plate and the shared sprites for play.
3. Set up a project-local Node runtime. The workspace currently resolves Node 24.14.0, below the Devvit quickstart's 24.18.0 minimum. Use an official Windows binary and a process-scoped path for this project. Verify `node --version` before creating the lockfile. [Devvit quickstart](https://developers.reddit.com/docs/quickstart) · [Node 24.18.0](https://nodejs.org/en/blog/release/v24.18.0)
4. Preserve the existing art and docs while bringing in the official React starter. Keep the approved dependency versions and the starter's test scripts. Link the working checkout to the supplied [GitHub repo](https://github.com/JuanCastellanos1/Reddit-Hackathon) after checking its branch state. Verify the scaffold builds and can be uploaded to the private Devvit playtest subreddit before building the full game. [React starter](https://github.com/reddit/devvit-template-react) · [Devvit CLI](https://developers.reddit.com/docs/guides/tools/devvit_cli)

## Implementation stages and checkpoints

### Scene catalog

- `src/shared/scene-catalog/catalog.ts` owns the public scene ID, revision, object labels, and marker geometry. `src/server/scene-catalog/routes.ts` owns ordered search pairs, clues, and gag cues. `src/client/assets/scenes/` owns revisioned art.
- Encode the twelve authored variants in the spec. The returned scene advances its own pair and wraps after four visits. Keep public marker and clue data apart from the private route IDs.
- **Pass when** tests verify three scenes, 24 spots, 12 distinct pairs within their scenes, and coverage of every spot. The rendered kitchen fixture shows all eight separate marks on its approved production plate.

### Daily round

- `src/shared/daily-round/contracts.ts` defines the public round and hide result. `src/server/daily-round/edition.ts` maps the UTC date to the two rotation indexes and stores an immutable edition snapshot. The round ID is the UTC edition date in `YYYY-MM-DD` format. The first live edition starts at Kitchen.
- `src/server/daily-round/store.ts` owns the official receipt and eight per-spot counters. Watch the per-account edition receipt, read the existing choice, and write the new receipt and increment its spot counter in one Redis transaction when the receipt is absent. Retry an aborted transaction with a fresh read. After an uncertain response, read the canonical receipt before considering another write. Verify that behavior in the selected Devvit version. [Devvit Redis transactions](https://developers.reddit.com/docs/capabilities/server/redis)
- The round handlers for `GET /api/round` and `POST /api/round/hide` derive the date from the post's `roundId` and the identity from server context. The POST accepts a spot ID. A guest gets the same outcome for the selected spot and can restore it through post-scoped local storage when available. Official counts use signed-in receipts.
- **Pass when** tests cover first, second, and missed searches, invalid input, 13 editions, midnight rollover, the 12-edition wrap, and two simultaneous hides on the same account. A definitely committed hide must survive upload, replay, or retry. [Post data](https://developers.reddit.com/docs/capabilities/server/post-data) · [Guest play](https://developers.reddit.com/docs/guides/logged-out-users)

### Community reveal

- `src/server/community-reveal/route.ts` reads and formats the eight counters in catalog order for a signed-in player whose hide is recorded. `src/shared/community-reveal/contracts.ts` describes totals, individual spot counts, and unavailable state.
- **Pass when** one real player shows a total of one, duplicate submissions leave that total at one, a second account increments the right spot, and an unavailable tally still leaves the personal outcome visible. Counts for separate editions stay separate.

### Round presentation

- Use separate inline preview and expanded game entrypoints. Open expanded play from the Play button's trusted click. In `src/client/round-presentation/`, build one scene stage, eight labeled button targets with visible duck badges, and a choosing → revealing → result flow. Fit the stage to a single aspect-ratio box and position the buttons in the same coordinate system. [Devvit view modes](https://developers.reddit.com/docs/capabilities/server/launch_screen_and_entry_points/view_modes_entry_points) · [Expanded launch](https://developers.reddit.com/docs/capabilities/server/launch_screen_and_entry_points/launch_screen_customization)
- Animate the ordered search from the server response and stop at the found spot. A short gag and live caption deliver the result. Provide a reduced-motion variant and restore the outcome after refresh. Hold input while a submission is in flight and allow a network retry without a second official hide.
- Enable Web Audio from the Sound control within the expanded view. Keep that toggle accessible, handle refused or interrupted playback, and show counts only when the reveal finishes. [Web Audio autoplay](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay) · [Reddit iPhone audio report](https://www.reddit.com/r/Devvit/comments/1x2clkt/ios_reddit_app_audio_play_rejected_with/)
- **Pass when** the kitchen is playable inside Reddit from feed preview through results, on a phone and desktop. Three fresh players should find a valid spot without coaching. Target a first tap within five seconds. Complete the same checks with both remaining scenes, then test keyboard focus, reduced motion, and audio opt-in and mute on the mobile Reddit apps.

### Reddit publishing and submission

- `src/server/reddit-publishing/publish.ts` reserves one post operation per edition before calling `submitCustomPost`. A confirmed creation stores the returned post ID. A known pre-create failure releases the attempt for retry. An uncertain creation stays pending until the existing post can be verified and linked or a moderator resolves that edition.
- `src/server/reddit-publishing/schedule.ts` queues the next two UTC midnights as one-off jobs with the intended round ID in the payload. A small recurring maintenance job and initial setup replenish that window. Check scheduled jobs before creating missing ones. A callback received after its edition ends records it as missed, while callbacks on its intended UTC day publish that edition. The moderator action uses the same reservation and publish path for today's missing post. [Devvit Scheduler](https://developers.reddit.com/docs/capabilities/server/scheduler)
- `devvit.json` wires the post entrypoints, scheduler, and moderator action. `README.md` covers one-tap controls, access, and the actual listing and demo links.
- **Pass when** the scheduler and moderator action racing for one date produce one post, an unknown response cannot create a duplicate, and a later callback keeps the original edition. Verify two dated scenes in Reddit, open the submitted demo as a regular viewer, and confirm the demo and subreddit links are public before submitting. [Reddit playtest workflow](https://developers.reddit.com/docs/guides/tools/playtest)

## Hackathon checkpoints

| Target in Bogotá time | Ready when |
|---|---|
| December 6 | Production plates and sprites are ready, the official starter is live in playtest, and the kitchen can complete one hide end to end. |
| December 7 | All three scenes work, phone cues and audio have been checked, and daily posting and old-post restore pass in Reddit. |
| December 8 by 6:00 p.m. | The demo is accessible from outside the owner account and the final Devpost links and English instructions are verified. |

The app slug, subreddit, dated launch, and links are recorded when the real playtest is verified. The execution checklist follows review of this plan.

## Verification commands

Run the checks from the project root with its selected Node runtime after scaffolding.

~~~powershell
node --version
npm ci
npm run test:unit
npm run test:types
npm run lint
npm run build
npx devvit whoami
npx devvit upload
npx devvit playtest
~~~

Use `npx devvit login` if authentication is needed. After the local checks pass, verify the actual published playtest surface and judge link using the checkpoints above.

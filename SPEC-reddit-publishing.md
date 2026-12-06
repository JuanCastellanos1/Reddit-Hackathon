# Spec for Reddit publishing

[Capability map](CAPABILITY-MAP.md) · Depends on [daily-round](SPEC-daily-round.md)

## Objective

Make a fresh round discoverable in one Reddit Interactive Post per day. Judges can open the submitted demo link during the judging window and play that post's dated edition.

## Publishing behavior and contract

- Use the Devvit Scheduler to publish at the daily UTC reset in the configured game subreddit. The publish operation asks the round module for the dated round and attaches its stable ID to the custom post. An edition takes its date from the post's metadata on every open.
- Keep a moderator-only action for publishing a missing edition in the configured subreddit. It must reuse the same date-specific operation as the scheduler.
- Repeated and overlapping requests for the same day return the canonical post ID or a pending state. A definite failure can be retried. If Reddit's result is uncertain, reconcile against the existing Reddit post or require a moderator to resolve that specific edition before retrying.
- A delayed job preserves its intended date or records the failure for that date. It cannot silently create a different edition or overwrite a published post. Date assignment and publishing operate on UTC.
- For the hackathon, deliver an uploaded app listing, a public test subreddit with fewer than 200 members, a working demo post URL, and an English root README. The demo remains available through judging. [Hackathon rules](https://redditgameofday2026.devpost.com/rules) · [Playtest docs](https://developers.reddit.com/docs/guides/tools/playtest)

## Tech stack and commands

Use Devvit CLI, `@devvit/web`, and `@devvit/start` 0.15.6 together, Node.js 24.18.0 or newer in the 24.x line, and Devvit Scheduler, Redis, and the Reddit API. Use the project commands after the scaffold and lockfile exist. [Devvit CLI](https://developers.reddit.com/docs/guides/tools/devvit_cli) · [Scheduler](https://developers.reddit.com/docs/capabilities/server/scheduler) · [Post data](https://developers.reddit.com/docs/capabilities/server/post-data)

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

Use `npx devvit login` if the CLI needs authentication. The hackathon workflow uses upload and playtest to deliver the demo build. [Hackathon submission guidance](https://redditgameofday2026.devpost.com/)

## Project structure and code style

- `devvit.json` declares the default and expanded entrypoints, the scheduling hook, the moderator action, and the necessary capabilities.
- `src/server/reddit-publishing/` owns publish requests and the date-to-post index.
- `README.md` explains the controls, test commands, and judging links. Colocate `*.test.ts` with publishing logic.

Use a single operation for both scheduled and moderator requests. Pass a dated round ID explicitly and log meaningful failures using dates and post IDs.

~~~ts
type GamePostData = {
  roundId: string
}
~~~

## Testing and success criteria

- With a test clock and Reddit client, assert one successful post across scheduler retries and simultaneous scheduler and moderator calls. Include failure before creation, failure while saving a returned ID, and an ambiguous Reddit response.
- Verify the configured scheduler and moderator action in a real Devvit playtest. Test two dated posts and their separate editions. Confirm the earlier one remains playable after the next day's post and after an app upload.
- Verify the submitted demo link from outside the owner account and keep the subreddit public for the judging window. Record the real listing, subreddit, and demo URLs in the submission materials.

## Boundaries

- **Always** · Confirm the intended subreddit and verify the actual demo from a regular viewer session.
- **Ask first** · Expand automatic posting to other subreddits or change the submission destination.
- **Never** · Include account credentials in project files or publish a duplicate to repair an uncertain result.

## Open questions

The Devvit app slug and test subreddit will be recorded once registered. The final submission URLs come from the verified playtest.

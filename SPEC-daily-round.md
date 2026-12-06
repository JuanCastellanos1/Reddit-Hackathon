# Spec for the daily round

[Capability map](CAPABILITY-MAP.md) · Depends on [scene-catalog](SPEC-scene-catalog.md)

## Objective

Give everyone the same one-scene challenge each day. A player chooses one hiding spot and gets a clear caught or escaped result. Reopening the post restores the player's choice.

## Round rules and contract

- A game day starts at midnight UTC. The first edition uses Kitchen, then Laundromat, then Campsite. Repeat the scene cycle and advance that scene's route on each return.
- The published post carries the dated round ID. The round record pins the scene ID, content revision, and private route. Resuming an older post always loads its dated round, including after new editions and art updates.
- The public view contains the scene, eight labeled spots, and the active clue. One tap submits a spot ID. The server uses Reddit's post context and user identity, validates the spot against the pinned scene, and returns the ordered search and outcome.
- The two checks run in order. The reveal stops the search when the cat finds the duck. A duck hidden at any other spot escapes.
- For signed-in players, the first valid selection per account and dated round wins. A repeat, double tap, or request retry returns that same outcome, even if it asks for a different spot. An old post remains playable as its own edition.
- A guest can play the dated round. A successful guest result can be restored in the same browser when storage is available. Guest choices stay outside the signed-in tally.
- Signed-in choices are canonical. Record the official choice and its tally contribution consistently under concurrent requests and retries. The community module reads the resulting spot counts without seeing the accounts behind them.

| Endpoint | Contract |
|---|---|
| `GET /api/round` | Return the pinned round's public view and restore the caller's recorded result when present. |
| `POST /api/round/hide` | Accept a spot ID and return the resolved result. Derive the round and account from server context. |

## Tech stack and commands

Use Devvit Web 0.15.6, Hono 4.13.17, TypeScript 6.0.3, Devvit Redis, and Node's built-in test runner. The project commands apply after scaffolding. [Devvit Redis](https://developers.reddit.com/docs/capabilities/server/redis) · [Post data](https://developers.reddit.com/docs/capabilities/server/post-data) · [Guest play](https://developers.reddit.com/docs/guides/logged-out-users)

~~~powershell
npm run test:unit
npm run test:types
npm run lint
npm run build
npm run dev
~~~

## Project structure and code style

- `src/server/daily-round/` owns rotation, round snapshots, choice validation, persistence, and endpoint handlers.
- `src/shared/daily-round/` contains client-safe types and rule contracts.
- Keep `*.test.ts` alongside the corresponding rules and persistence modules.

Use typed and explicit outcomes. Separate the deterministic choice rules from the clock, Reddit, and storage interfaces so tests can set the day and simulate failures.

~~~ts
type RoundOutcome = 'caught' | 'escaped'

type HideResult = {
  spotId: string
  checkedSpotIds: readonly string[]
  outcome: RoundOutcome
}
~~~

## Testing and success criteria

- Test the first five editions, a full 12-edition cycle, wraparound, and the time immediately before and after midnight UTC.
- Test a minimum of one caught-at-first-spot case, one caught-at-second-spot case, and one escape for every scene.
- Test invalid spot IDs, the logged-out flow, repeat submissions, concurrent requests, a retry after an ambiguous write, and separate accounts on the same post.
- Exercise a day rollover, asset revision change, and duplicate post view against an existing round. Each signed-in player must still see one choice and one counted result per dated edition.
- Verify in a Reddit playtest that opening the original post after an upload still resolves its pinned edition. The initial API payload contains the clue and eligible spots with the search route withheld until a hide.

## Boundaries

- **Always** · Validate against the server's pinned round and preserve successful choices after refresh and retry.
- **Ask first** · Change the daily cadence or number of official hides.
- **Never** · Trust a user ID, date, outcome, or route supplied by the client as an authoritative choice record.

## Open questions

The first numbered edition date will be set by the first authorized launch. The midnight UTC reset is the proposed default for this spec.

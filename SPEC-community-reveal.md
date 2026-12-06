# Spec for the community reveal

[Capability map](CAPABILITY-MAP.md) · Depends on [daily-round](SPEC-daily-round.md)

## Objective

After the cat finishes searching, let a player see where people hid in that day's scene. A small audience still sees an honest result, and the first player can finish the game immediately.

## Reveal behavior and contract

- Show a count at each of the eight hiding spots and the total number of signed-in players counted for that edition. For larger counts, percentages are optional. Raw counts and total are the authoritative values.
- Highlight the player's chosen spot independently from popularity. Pair heat intensity with a count, so the result is understandable without color.
- With one recorded hide, show the player's real count and a short first-player message. For unavailable counts, return a retryable state and keep the caught or escaped result visible.
- The round module owns the accepted-choice ledger and counts. This module reads counts for the current post's dated round and serves aggregates after the caller has an official hide. The client displays them after the search animation. A guest receives a solo result and can sign in to participate in the tally.
- Present community results per dated round and installation. Two posts pointing to the same dated round share the same counts.

## Tech stack and commands

Use Devvit Web 0.15.6, TypeScript 6.0.3, and Node's built-in test runner. Read the count contract from the daily round module. These project commands apply after scaffolding. [Devvit Redis](https://developers.reddit.com/docs/capabilities/server/redis)

~~~powershell
npm run test:unit
npm run test:types
npm run lint
npm run build
npm run dev
~~~

## Project structure and code style

- `src/server/community-reveal/` holds aggregate formatting and the gated read endpoint for the current round.
- `src/shared/community-reveal/` owns the read-only client contract and colocated formatting tests.

Return spot entries in the catalog's scene order. Distinguish zero activity from an unavailable response by state, and keep zero counts as numbers.

~~~ts
const tally = {
  totalHides: 28,
  spots: [{ spotId: 'breadbox', count: 4 }],
}
~~~

## Testing and success criteria

- Test all eight zero counts, the first completed hide, tied spots, and unavailable data. Returned counts are nonnegative and add up to the reported total.
- Test that duplicate saves leave the community count unchanged and a second account adds exactly one.
- Test the initial GET before a choice, a completed official choice, guest behavior, and two dated editions with separate counts.
- In playtest, verify that the map appears after the reveal, the selected spot remains identifiable without color, and one missing data request never blocks the personal outcome.

## Boundaries

- **Always** · Use real counts from accepted signed-in choices and present the sample size plainly.
- **Ask first** · Add a leaderboard, player rankings, or public attribution.
- **Never** · Fabricate crowd activity or expose player identities through aggregate responses.

## Open questions

None. The proposed initial reveal uses counts, with a color overlay as a secondary visual treatment.

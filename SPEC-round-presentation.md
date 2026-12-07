# Spec for round presentation

[Capability map](CAPABILITY-MAP.md) · Depends on [scene-catalog](SPEC-scene-catalog.md), [daily-round](SPEC-daily-round.md), and [community-reveal](SPEC-community-reveal.md)

## Objective

Let a new Reddit player understand where to tap instantly, hide with one tap, and enjoy the reveal with or without audio. One scene, one hide, and one payoff make up the whole daily round.

## Player experience

1. The inline post uses the entire Reddit frame for the game title, the day's framed illustration and characters, and a Play button. Play opens the expanded experience straight into the illustrated scene.
2. **Every valid hiding spot has a visible hollow duck badge from the first interactive frame.** Put the same high-contrast badge on or immediately beside its corresponding object. Show the instruction **Tap a marked spot to hide**. The eight badges use the same size and appearance to signal eligibility.
3. Place the separate cat clue near the cat and show it at the same time as the markers. The clue can accompany a head turn or a short line of text. A player can act immediately.
4. A tap on an object or its badge commits that hide. The cat checks its route and the scene plays a short visual gag with a caption or speech bubble and an optional sound. After the reveal, show the player's result and the crowd map for an official hide.
5. Returning players see their recorded outcome and the updated crowd counts. An optional replay of the animation uses the same recorded hide.

Each object is a labeled native button with a visible keyboard focus state. Use a target of at least 44 by 44 CSS pixels at 360 pixels wide with eight nonoverlapping hit areas. Test that targets stay separate at 320 pixels and in landscape. Keep the markers visible without hover, distinguish them from the cat clue without relying on color, and give the animated outcome a reduced-motion equivalent.

Play one meow when the cat arrives and a double sniff after it reaches each spot. Give each check a text caption, a highlighted target, and a one-second pause. Play an ascending jingle if the duck escapes and a descending phrase if the cat catches it. Sound is enabled by default and the first hide or replay gesture unlocks Web Audio. The Sound control is silent, muting stops the current cue, and the player's setting is remembered where local storage is available. A restored result stays silent until the player chooses to replay. If playback is blocked or the device is muted, the visual sequence and outcome continue. [Web Audio guidance](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) · [Reddit iPhone audio report](https://www.reddit.com/r/Devvit/comments/1x2clkt/ios_reddit_app_audio_play_rejected_with/)

## Tech stack and commands

Use Devvit Web 0.15.6 expanded views, React 19.3.1, TypeScript 6.0.3, Vite 8.3.7, CSS, and Web Audio. Use the React starter scripts after scaffolding. [React starter manifest](https://github.com/reddit/devvit-template-react/blob/main/package.json) · [Reddit view modes](https://developers.reddit.com/docs/capabilities/server/launch_screen_and_entry_points/view_modes_entry_points)

~~~powershell
npm run test:unit
npm run test:types
npm run lint
npm run build
npm run dev
~~~

## Project structure and code style

- `src/client/` contains the inline scene preview and expanded game entrypoint.
- `src/client/round-presentation/` owns scene layout, hiding markers, interaction states, cat animation, and sound.
- `public/duck-art/` and `public/duck-sfx/` hold the production art and local audio clips. Colocate `*.test.ts` with state and geometry modules.

Use one production marker component across scenes, meaningful object labels, and explicit state names for choose, reveal, and result.

~~~tsx
<button
  type="button"
  aria-label="Hide behind the breadbox"
  onClick={() => chooseSpot('breadbox')}
>
  <HideMarker aria-hidden="true" />
</button>
~~~

## Testing and success criteria

- With each scene open at phone width and with sound muted, all eight badges and the clue are visible before any tap. The first valid tap confirms one choice and starts the reveal.
- Observe at least three new playtesters. All three should identify a playable spot and make a first choice without verbal help, with a target of five seconds from the interactive scene opening.
- Verify click, touchscreen, keyboard navigation, screen-reader labels, visible focus, reduced motion, and a restore after refreshing.
- Test first tap, rapid repeated taps, a network failure before the reveal, and retry after a slow response. A successful retry shows the original result instead of a second hide.
- Test audio opt-in and hardware mute inside the Reddit iOS and Android apps and on desktop. Verify the visual outcome when playback is denied.

## Boundaries

- **Always** · Show all eight cues before play, keep the clue visible beside them, and keep the result legible when muted.
- **Ask first** · Add a second confirmation step or another required gesture.
- **Never** · Start sound from the feed preview or require hover, audio, or color perception to find a hiding spot.

## Open questions

None for the interaction. The hollow duck badge is the proposed default for the first phone playtest.

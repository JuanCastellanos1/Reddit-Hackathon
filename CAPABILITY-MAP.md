# Capability map for Hide the Duck

**Review status** · Module specs approved on December 5, 2026. [Implementation plan](tasks/plan.md) ready for review.

## Game

One Reddit post opens one illustrated scene per day. A player taps one of eight visibly marked objects to hide the duck. The cat checks up to two places, the scene plays a short reaction, and the player sees where other people hid their ducks. The hiding markers appear before the tap, alongside a separate clue from the cat.

The opening scene rotation is Kitchen → Laundromat → Campsite → Kitchen. When a scene returns, the cat uses a different pair of hiding spots from its previous visit. The daily search route is shared across players and revealed after the choice. A single hide stays recorded if the player refreshes or reopens that post.

## Module specifications

| Module ID | Responsibility | Depends on |
|---|---|---|
| [scene-catalog](SPEC-scene-catalog.md) | Own the scene art, eight visually distinct hiding targets per scene, and the authored search routes, clues, and reveal cues. | — |
| [daily-round](SPEC-daily-round.md) | Select and preserve the day's scene and search route, accept the player's first hide, resolve the outcome, and restore their result. | `scene-catalog` |
| [community-reveal](SPEC-community-reveal.md) | Read hiding counts for a completed daily round and return the counts and sample size for the reveal. | `daily-round` |
| [round-presentation](SPEC-round-presentation.md) | Render all eight hiding cues and one-tap play on Reddit, animate the cat, play reaction bubbles and opt-in sound, and display the community result. | `scene-catalog`, `daily-round`, `community-reveal` |
| [reddit-publishing](SPEC-reddit-publishing.md) | Create one playable post for each game day and keep each post linked to that day's round. | `daily-round` |

**Build order** · `scene-catalog` → `daily-round` → `community-reveal` → `round-presentation` → `reddit-publishing`

## Art references

[Art direction and prompts](art/ART-DIRECTION.md) · [Kitchen](art/references/kitchen-v2.png) · [Laundromat](art/references/laundromat-v2.png) · [Campsite](art/references/campsite-v2.png)

Use the references to prepare the scene backgrounds and separate animation layers first. The three scenes share matte gouache shapes, irregular ink contours, a bright yellow duck, and an unimpressed tuxedo cat.

# Spec for the scene catalog

[Capability map](CAPABILITY-MAP.md) · [Approved art direction](art/ART-DIRECTION.md)

## Objective

Provide three illustrated scenes with eight recognizable places to hide a rubber duck in each. Players should be able to identify every interactive object at a glance on a phone. Each room should feel fresh when it comes back into rotation.

## Content

| Scene | Eight hiding spots | Character of the scene |
|---|---|---|
| Kitchen | Breadbox, fruit bowl, potted plant, mixing bowl, cereal carton, tea kettle, cookie tin, dish towel | Cream, mint, and coral. Warm windows, dry humor, toast. |
| Laundromat | Sock pile, wicker basket, dryer, tote bag, supply caddy, folded towels, rolling cart, lost-and-found box | Lilac and pale blue. Machine dings, wheels, and the duck wearing a sock. |
| Campsite | Cooler, tent, backpack, log, marshmallow bag, sleeping mat, enamel mug, mess tin | Pine and ochre at dusk. A zipper, rustling gear, and an implausibly duck-shaped pillow. |

Use the approved v2 gouache references as the basis for production art. Prepare a clean background per scene with separate duck, cat, and reaction layers. Anchor eight identical hiding markers to the eight objects. Keep the text and interface graphics live so they can scale and remain readable.

Each scene has four authored routes, cycled independently as that scene returns. The table lists the search order and the clue that appears before the player chooses. Every prop is searched at least once over the four routes.

| Scene | Route | Cat checks | Clue |
|---|---|---|---|
| Kitchen | 1 | Breadbox → fruit bowl | Something smells like toast. |
| Kitchen | 2 | Cereal carton → potted plant | I heard something crinkle. |
| Kitchen | 3 | Tea kettle → cookie tin | That lid just rattled. |
| Kitchen | 4 | Mixing bowl → dish towel | Something brushed the cabinet. |
| Laundromat | 1 | Dryer → wicker basket | Something just dinged. |
| Laundromat | 2 | Tote bag → folded towels | Smells like fresh laundry. |
| Laundromat | 3 | Rolling cart → lost-and-found box | I heard a wheel squeak. |
| Laundromat | 4 | Sock pile → supply caddy | Something slipped off the shelf. |
| Campsite | 1 | Cooler → backpack | I smell snacks. |
| Campsite | 2 | Tent → sleeping mat | Something rustled by the tent. |
| Campsite | 3 | Marshmallow bag → mess tin | Follow the sugar. |
| Campsite | 4 | Log → enamel mug | Something clinked near the log. |

## Tech stack and commands

Use TypeScript 6.0.3 and Node.js 24.18.0 or newer in the 24.x line, with Node's built-in test runner. Use the React starter's project scripts once the scaffold exists. [React starter manifest](https://github.com/reddit/devvit-template-react/blob/main/package.json) · [Devvit quickstart](https://developers.reddit.com/docs/quickstart)

~~~powershell
npm run test:unit
npm run test:types
npm run lint
npm run build
npm run dev
~~~

## Project structure and code style

- `art/references/` holds the approved concept illustrations and `art/ART-DIRECTION.md` records their direction.
- `src/client/assets/scenes/` holds optimized production art and the scene layers.
- `src/shared/scene-catalog/` holds public scene definitions, hotspot geometry, and colocated tests.
- `src/server/scene-catalog/` holds the search routes and release-pinned catalog definitions.

Use kebab-case content IDs and camelCase TypeScript fields. Store hotspot positions relative to scene width and height so cues stay anchored when the scene resizes. The player-facing definition has a label and anchor for each object.

~~~ts
const breadbox = {
  id: 'breadbox',
  label: 'Breadbox',
  marker: { x: 0.18, y: 0.53 },
} as const
~~~

## Testing and success criteria

- Content tests verify three scenes, eight unique spots per scene, four routes per scene, and two valid distinct spots per route. The route pairs must stay different when the sequence wraps.
- Content tests verify that all eight spots appear in a search route and that clues and reveal cues exist for each route. Public definitions include the active clue and marker layout. The two search IDs come from the server after a hide.
- Visually inspect clean backgrounds and final layers against the approved references. At 360 CSS pixels wide, all eight marked objects are recognizable and have room for separate touch targets.

## Boundaries

- **Always** · Keep live marker geometry and art revisions in sync and retain the versions used by published rounds.
- **Ask first** · Replace an approved location, art direction, or character design.
- **Never** · Bake interaction markers or gameplay text into the production background.

## Open questions

None for the initial catalog.

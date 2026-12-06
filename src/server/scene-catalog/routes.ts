import type { SceneId } from '../../shared/scene-catalog/catalog.ts';

type SearchRoute = { search: readonly [string, string]; clue: string };

export const routes: Record<SceneId, readonly SearchRoute[]> = {
  kitchen: [
    { search: ['breadbox', 'fruit-bowl'], clue: 'Something smells like toast.' },
    { search: ['cereal-carton', 'potted-plant'], clue: 'I heard something crinkle.' },
    { search: ['tea-kettle', 'cookie-tin'], clue: 'That lid just rattled.' },
    { search: ['mixing-bowl', 'dish-towel'], clue: 'Something brushed the cabinet.' },
  ],
  laundromat: [
    { search: ['dryer', 'wicker-basket'], clue: 'Something just dinged.' },
    { search: ['tote-bag', 'folded-towels'], clue: 'Smells like fresh laundry.' },
    { search: ['rolling-cart', 'lost-and-found-box'], clue: 'I heard a wheel squeak.' },
    { search: ['sock-pile', 'supply-caddy'], clue: 'Something slipped off the shelf.' },
  ],
  campsite: [
    { search: ['cooler', 'backpack'], clue: 'I smell snacks.' },
    { search: ['tent', 'sleeping-mat'], clue: 'Something rustled by the tent.' },
    { search: ['marshmallow-bag', 'mess-tin'], clue: 'Follow the sugar.' },
    { search: ['log', 'enamel-mug'], clue: 'Something clinked near the log.' },
  ],
};

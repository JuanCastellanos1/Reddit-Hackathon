export type SceneId = 'kitchen' | 'laundromat' | 'campsite';

export type Spot = {
  id: string;
  label: string;
  x: number;
  y: number;
};

export type Scene = {
  id: SceneId;
  title: string;
  image: string;
  preview: string;
  retreatLine: string;
  caughtLine: string;
  spots: readonly Spot[];
};

function spot(id: string, label: string, x: number, y: number): Spot {
  return { id, label, x, y };
}

export const scenes: readonly Scene[] = [
  {
    id: 'kitchen',
    title: 'The Kitchen',
    image: '/duck-art/kitchen-r1.webp',
    preview: '/duck-art/kitchen-preview-r1.webp',
    retreatLine: 'Shh. I’m toast.',
    caughtLine: 'Aha. Toast with a side of duck.',
    spots: [
      spot('breadbox', 'Breadbox', 0.17, 0.5),
      spot('fruit-bowl', 'Fruit bowl', 0.44, 0.49),
      spot('potted-plant', 'Potted plant', 0.42, 0.22),
      spot('mixing-bowl', 'Mixing bowl', 0.24, 0.68),
      spot('cereal-carton', 'Cereal carton', 0.84, 0.47),
      spot('tea-kettle', 'Tea kettle', 0.67, 0.49),
      spot('cookie-tin', 'Cookie tin', 0.77, 0.26),
      spot('dish-towel', 'Dish towel', 0.69, 0.68),
    ],
  },
  {
    id: 'laundromat',
    title: 'The Laundromat',
    image: '/duck-art/laundromat-r1.webp',
    preview: '/duck-art/laundromat-preview-r1.webp',
    retreatLine: 'Just a sock. Move along.',
    caughtLine: 'This sock has a beak.',
    spots: [
      spot('sock-pile', 'Sock pile', 0.16, 0.49),
      spot('wicker-basket', 'Wicker basket', 0.2, 0.8),
      spot('dryer', 'Dryer', 0.47, 0.45),
      spot('tote-bag', 'Tote bag', 0.73, 0.81),
      spot('supply-caddy', 'Supply caddy', 0.75, 0.25),
      spot('folded-towels', 'Folded towels', 0.37, 0.65),
      spot('rolling-cart', 'Rolling cart', 0.76, 0.51),
      spot('lost-and-found-box', 'Lost-and-found box', 0.24, 0.26),
    ],
  },
  {
    id: 'campsite',
    title: 'The Campsite',
    image: '/duck-art/campsite-r1.webp',
    preview: '/duck-art/campsite-preview-r1.webp',
    retreatLine: 'Phew. I nearly s’mored.',
    caughtLine: 'I knew that pillow moved.',
    spots: [
      spot('cooler', 'Cooler', 0.26, 0.69),
      spot('tent', 'Tent', 0.48, 0.28),
      spot('backpack', 'Backpack', 0.8, 0.45),
      spot('log', 'Log', 0.23, 0.48),
      spot('marshmallow-bag', 'Marshmallow bag', 0.81, 0.64),
      spot('sleeping-mat', 'Sleeping mat', 0.49, 0.55),
      spot('enamel-mug', 'Enamel mug', 0.5, 0.71),
      spot('mess-tin', 'Mess tin', 0.62, 0.85),
    ],
  },
];

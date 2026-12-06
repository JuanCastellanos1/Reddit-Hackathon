import type { Scene } from '../../shared/scene-catalog/catalog.ts';
import type { Tally } from '../../shared/community-reveal/contracts.ts';

export function getTally(scene: Scene, stored: Record<string, string>): Tally {
  const spots = scene.spots.map(({ id }) => {
    const value = Number(stored[id] ?? 0);
    return { spotId: id, count: Number.isSafeInteger(value) && value > 0 ? value : 0 };
  });
  return { totalHides: spots.reduce((total, spot) => total + spot.count, 0), spots };
}

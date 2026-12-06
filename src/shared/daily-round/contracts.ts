import type { Scene } from '../scene-catalog/catalog.ts';

export type PublicRound = {
  id: string;
  number: number;
  scene: Scene;
  clue: string;
};

export type HideResult = {
  spotId: string;
  checkedSpotIds: readonly string[];
  outcome: 'caught' | 'escaped';
};

export type RoundView = {
  round: PublicRound;
  hide: HideResult | null;
  guest: boolean;
};

export type HideResponse = {
  hide: HideResult;
  guest: boolean;
};

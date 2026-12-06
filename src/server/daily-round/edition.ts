import { scenes } from '../../shared/scene-catalog/catalog.ts';
import type { HideResult, PublicRound } from '../../shared/daily-round/contracts.ts';
import { routes } from '../scene-catalog/routes.ts';

export type Edition = PublicRound & { search: readonly [string, string] };

const dayMilliseconds = 86_400_000;

export function utcRoundId(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function parseRoundId(id: unknown): string | null {
  if (typeof id !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(id)) return null;
  const date = new Date(id + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && utcRoundId(date) === id ? id : null;
}

export function shiftRoundId(id: string, days: number): string {
  return utcRoundId(new Date(Date.parse(id) + days * dayMilliseconds));
}

export function buildEdition(id: string, firstId: string): Edition {
  if (!parseRoundId(id) || !parseRoundId(firstId)) throw new Error('Invalid edition date');
  const offset = (Date.parse(id) - Date.parse(firstId)) / dayMilliseconds;
  const scene = scenes[offset % scenes.length];
  if (offset < 0 || !scene) throw new Error('Edition precedes launch');
  const sceneRoutes = routes[scene.id];
  const route = sceneRoutes[Math.floor(offset / scenes.length) % sceneRoutes.length];
  if (!route) throw new Error('Missing cat search route');
  return { id, number: offset + 1, scene, clue: route.clue, search: route.search };
}

export function publicRound(edition: Edition): PublicRound {
  return {
    id: edition.id,
    number: edition.number,
    scene: edition.scene,
    clue: edition.clue,
  };
}

export function hideDuck(edition: Edition, spotId: string): HideResult {
  if (!edition.scene.spots.some((spot) => spot.id === spotId)) {
    throw new Error('That hiding spot is not in this scene');
  }
  const foundIndex = edition.search.findIndex((spot) => spot === spotId);
  return {
    spotId,
    checkedSpotIds: foundIndex < 0 ? edition.search : edition.search.slice(0, foundIndex + 1),
    outcome: foundIndex < 0 ? 'escaped' : 'caught',
  };
}

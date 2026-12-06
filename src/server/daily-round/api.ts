import { Hono } from 'hono';
import type { HideResponse, RoundView } from '../../shared/daily-round/contracts.ts';
import { getTally } from '../community-reveal/counts.ts';
import { hideDuck, parseRoundId, publicRound } from './edition.ts';
import type { DailyStore } from './store.ts';

type Viewer = { roundId: unknown; userId?: string | undefined };

export function createGameApi(store: DailyStore, getViewer: () => Viewer) {
  const api = new Hono();

  api.get('/round', async (c) => {
    const { roundId, userId } = getViewer();
    const id = parseRoundId(roundId);
    const edition = id && await store.readEdition(id);
    if (!edition) return c.json({ error: 'This daily scene is unavailable.' }, 404);
    return c.json<RoundView>({
      round: publicRound(edition),
      hide: userId ? await store.readHide(edition.id, userId) : null,
      guest: !userId,
    });
  });

  api.post('/round/hide', async (c) => {
    const { roundId, userId } = getViewer();
    const id = parseRoundId(roundId);
    const edition = id && await store.readEdition(id);
    if (!edition) return c.json({ error: 'This daily scene is unavailable.' }, 404);
    const input = await c.req.json<{ spotId?: unknown }>().catch(() => null);
    if (typeof input?.spotId !== 'string' || !edition.scene.spots.some(({ id }) => id === input.spotId)) {
      return c.json({ error: 'Choose a marked hiding spot.' }, 400);
    }
    const result = userId
      ? await store.recordHide(edition, userId, input.spotId)
      : hideDuck(edition, input.spotId);
    return c.json<HideResponse>({ hide: result, guest: !userId });
  });

  api.get('/round/community', async (c) => {
    const { roundId, userId } = getViewer();
    const id = parseRoundId(roundId);
    const edition = id && await store.readEdition(id);
    if (!edition) return c.json({ error: 'This daily scene is unavailable.' }, 404);
    if (!userId || !await store.readHide(edition.id, userId)) {
      return c.json({ error: 'Hide your duck to see the crowd results.' }, 403);
    }
    return c.json(getTally(edition.scene, await store.counts(edition.id)));
  });

  api.onError((error, c) => {
    console.error('Hide the Duck API', error instanceof Error ? error.message : 'unknown error');
    return c.json({ error: 'Reddit didn’t finish loading this round. Try again.' }, 503);
  });

  return api;
}

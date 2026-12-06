import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameApi } from './api.ts';
import { memoryRedis } from './memory-redis.ts';
import { createDailyStore } from './store.ts';

void test('a posted edition stays pinned and exposes the clue without the search route', async () => {
  const store = createDailyStore(memoryRedis());
  await store.ensureEdition('2026-12-06');
  await store.ensureEdition('2026-12-07');
  const api = createGameApi(store, () => ({ roundId: '2026-12-06' }));
  const response = await api.request('/round');
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.round.scene.id, 'kitchen');
  assert.equal(data.round.id, '2026-12-06');
  assert.equal(data.round.clue, 'Something smells like toast.');
  assert.equal('search' in data.round, false);
});

void test('guest hides and invalid spots leave the official tally untouched', async () => {
  const id = '2026-12-06';
  const store = createDailyStore(memoryRedis());
  const edition = await store.ensureEdition(id);
  const guestApi = createGameApi(store, () => ({ roundId: id }));
  const officialApi = createGameApi(store, () => ({ roundId: id, userId: 't2_real' }));

  const submit = (spotId: string) => ({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ spotId, userId: 't2_ignored', roundId: '2030-01-01' }),
  });
  assert.equal((await officialApi.request('/round/hide', submit('dryer'))).status, 400);
  assert.equal((await officialApi.request('/round/community')).status, 403);
  assert.equal((await guestApi.request('/round/hide', submit('breadbox'))).status, 200);
  assert.equal((await guestApi.request('/round/community')).status, 403);
  assert.deepEqual(await store.counts(edition.id), {});
  assert.equal((await officialApi.request('/round/hide', submit('breadbox'))).status, 200);
  assert.equal((await officialApi.request('/round/community')).status, 200);
  assert.deepEqual(await store.counts(edition.id), { breadbox: '1' });
  assert.equal(await store.readHide(edition.id, 't2_ignored'), null);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDailyStore } from './store.ts';
import { memoryRedis } from './memory-redis.ts';

void test('concurrent different hides from one account record the same one result and one count', async () => {
  const store = createDailyStore(memoryRedis());
  const edition = await store.ensureEdition('2026-12-06');
  const [first, second] = await Promise.all([
    store.recordHide(edition, 't2_one', 'breadbox'),
    store.recordHide(edition, 't2_one', 'dish-towel'),
  ]);
  assert.deepEqual(first, second);
  assert.deepEqual(await store.counts(edition.id), { [first.spotId]: '1' });
  assert.deepEqual(await store.readHide(edition.id, 't2_one'), first);
});

void test('a lost write response restores the receipt without adding to the count again', async () => {
  const store = createDailyStore(memoryRedis(true));
  const edition = await store.ensureEdition('2026-12-06');
  const first = await store.recordHide(edition, 't2_one', 'tea-kettle');
  assert.deepEqual(await store.recordHide(edition, 't2_one', 'breadbox'), first);
  assert.deepEqual(await store.counts(edition.id), { 'tea-kettle': '1' });
});

void test('different users and edition IDs keep separate receipts while sharing only the dated tally', async () => {
  const store = createDailyStore(memoryRedis());
  const first = await store.ensureEdition('2026-12-06');
  const next = await store.ensureEdition('2026-12-07');
  assert.equal(next.scene.id, 'laundromat');
  await store.recordHide(first, 't2_one', 'breadbox');
  await store.recordHide(first, 't2_two', 'breadbox');
  await store.recordHide(next, 't2_one', 'dryer');
  assert.deepEqual(await store.counts(first.id), { breadbox: '2' });
  assert.deepEqual(await store.counts(next.id), { dryer: '1' });
  assert.equal((await store.readEdition(first.id))?.scene.id, 'kitchen');
  assert.equal((await store.readHide(first.id, 't2_one'))?.spotId, 'breadbox');
});

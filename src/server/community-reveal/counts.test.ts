import assert from 'node:assert/strict';
import { test } from 'node:test';
import { scenes } from '../../shared/scene-catalog/catalog.ts';
import { getTally } from './counts.ts';

void test('the community reveal uses scene order, real counts, and a total', () => {
  const kitchen = scenes[0]!;
  const tally = getTally(kitchen, { 'tea-kettle': '2', breadbox: '1', 'a-different-scene': '40' });
  assert.equal(tally.totalHides, 3);
  assert.deepEqual(tally.spots.map(({ spotId }) => spotId), kitchen.spots.map(({ id }) => id));
  assert.deepEqual(tally.spots.find(({ spotId }) => spotId === 'tea-kettle'), { spotId: 'tea-kettle', count: 2 });
});

void test('an empty edition has eight zero counts', () => {
  const tally = getTally(scenes[0]!, {});
  assert.equal(tally.totalHides, 0);
  assert.equal(tally.spots.length, 8);
  assert.ok(tally.spots.every(({ count }) => count === 0));
});
